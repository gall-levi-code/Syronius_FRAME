"""Exercise the actual spool and HTTP client with a scripted, offline FRAME peer."""
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import time
import unittest
from unittest.mock import Mock, patch


spec = importlib.util.spec_from_file_location("photo_agent", Path(__file__).parents[1] / "agent/photo-agent.py")
agent = importlib.util.module_from_spec(spec)
spec.loader.exec_module(agent)


class Reply:
    def __init__(self, status, body):
        self.status = status
        self.body = body if isinstance(body, bytes) else json.dumps(body).encode()

    def read(self, limit):
        return self.body[:limit]


class RelayTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        root = Path(temporary.name)
        self.now = 1000
        self.sleep = Mock()
        clock = Mock(monotonic=lambda: self.now, sleep=self.sleep, time=time.time)
        settings = patch.multiple(
            agent, UPLOAD_DIR=root / "incoming", READY_DIR=root / "ready",
            PROCESSED_DIR=root / "processed", INFLIGHT_DIR=root / "inflight",
            STATUS_PATH=root / "status.json", CONFIG_PATH=root / "config.json",
            CHUNK_UPLOAD_TOKEN="fixture", CHUNK_UPLOAD_URL="http://relay.test/api/transfers",
            CHUNK_EGRESS_BINDING=False, TRANSFER_MODE="chunked_https", RETRY_SECONDS=10,
            PREPROCESS_AHEAD=2, time=clock, image_processor=lambda: None,
            relay_retries=agent.RelayRetries(), last_completed_at=None, last_error=None, last_result=None,
        )
        settings.start()
        self.addCleanup(settings.stop)
        for directory in (agent.UPLOAD_DIR, agent.READY_DIR, agent.PROCESSED_DIR, agent.INFLIGHT_DIR):
            directory.mkdir()
        connection = patch.object(agent.http.client, "HTTPConnection")
        self.http = connection.start().return_value
        self.addCleanup(connection.stop)

    def photo(self, number=0, ready=False):
        directory = agent.READY_DIR if ready else agent.PROCESSED_DIR
        path = directory / agent.journey_filename(f"journey-{number}", f"camera{number}.jpg")
        path.write_bytes(b"photo")
        os.utime(path, (100 + number, 100 + number))
        return path

    def replies(self, photo):
        ack = {"accepted": True, "transfer_id": agent.transfer_id_for(photo)}
        journey = agent.journey_parts(photo.name)[0]
        return [Reply(201, dict(ack, journey_id=journey)), Reply(200, dict(ack, index=0)), Reply(202, ack)]

    def upload(self, photo, *replies):
        self.http.getresponse.side_effect = replies
        agent.upload_chunked(photo, prepared=True)
        return json.loads(agent.STATUS_PATH.read_text(encoding="utf-8"))

    def select(self):
        return agent.relay_retries.select(agent.list_images(agent.PROCESSED_DIR), True)[0]

    def test_unconfirmed_upload_never_deletes_photo_and_restart_replays_same_transfer(self):
        for index, reply in [
            (0, Reply(200, b"<html>secret</html>")),
            (0, Reply(409, b"<html>secret</html>")),
            (1, Reply(409, {"error": "secret"})),
            (1, Reply(200, {"accepted": True, "index": 0, "transfer_id": "other"})),
            (2, Reply(202, {"accepted": False})),
            (2, Reply(204, b"")),
            (2, Reply(200, b"<html>secret</html>")),
            (2, Reply(200, b"{" + b" " * agent.MAX_RELAY_REPLY)),
        ]:
            with self.subTest(phase=index, status=reply.status):
                photo = self.photo()
                identity = agent.transfer_id_for(photo)
                status = self.upload(photo, *self.replies(photo)[:index], reply)
                self.assertEqual(status["state"], "failed")
                self.assertNotIn("secret", json.dumps(status))
                if reply.status == 409:
                    self.assertIn("chunk upload HTTP 409", status["last_error"])
                self.assertEqual(photo.read_bytes(), b"photo")
                self.assertIsNone(self.select())
                agent.relay_retries = agent.RelayRetries()  # Repair/restart drops only the delay.
                self.assertEqual(self.select(), photo)
                self.assertEqual(agent.transfer_id_for(photo), identity)
                completed = self.upload(photo, *self.replies(photo))
                self.assertEqual(completed["last_result"]["transfer_id"], identity)
                self.assertEqual(completed["state"], "complete")
                self.assertFalse(photo.exists())
        self.sleep.assert_not_called()

    def test_replies_must_acknowledge_the_right_journey_and_chunk(self):
        manifest = {"journey_id": "first", "transfer_id": "transfer"}
        for override in ({"journey_id": "other"}, {"index": 1}, {"index": False}, {"accepted": 1}):
            body = dict(manifest, accepted=True, index=0)
            body.update(override)
            with self.assertRaises(agent.UnconfirmedRelay):
                agent.check_relay_ack(json.dumps(body).encode(), manifest, "chunk", 0)
        reason = json.dumps({"error": "Chunk index is already stored with different content."}).encode()
        self.assertIn("saved chunk", str(agent.relay_http_error(409, reason)))
        for message, hint in [
            ("Transfer ID belongs to a different photo. The existing transfer was preserved.", "identity mismatch"),
            ("Completion receipt does not match this photo.", "identity mismatch"),
            ("FRAME could not verify the completion receipt.", "FRAME server"),
            ("FRAME could not verify the stored transfer record. The queued photo was preserved.", "FRAME server"),
            ("Completed transfer is missing its manifest. The receipt was preserved.", "FRAME server"),
            ("Transfer is still active. Retry after the current upload finishes.", "Retrying later"),
        ]:
            error = agent.relay_http_error(409, json.dumps({"error": message, "private": "secret"}).encode())
            self.assertIn(hint, str(error))
            self.assertNotIn("secret", str(error))

    def test_conflicts_do_not_fill_preprocessing_slots_or_starve_later_retries(self):
        names = [self.photo(i, ready=True).name for i in range(5)]
        for name in names[:4]:
            agent.fill_processed_queue()
            photo = self.select()
            self.assertEqual(photo.name, name)
            self.upload(photo, Reply(409, {}))
        last = self.select()
        self.assertEqual(last.name, names[4])
        self.upload(last, *self.replies(last))
        self.assertEqual(agent.queue_count(), 4)
        self.assertIsNone(self.select())
        self.now += 30
        first = self.select()
        self.assertEqual(first.name, names[0])
        self.upload(first, Reply(409, {}))
        self.assertIsNone(self.select(), "even overdue retries must be rate limited")
        self.now += agent.RETRY_SECONDS
        self.assertEqual(self.select().name, names[1])
        self.sleep.assert_not_called()

    def test_transient_errors_keep_normal_fifo_retry_behavior(self):
        photo = self.photo()
        self.photo(1)
        for code in (302, 503):
            status = self.upload(photo, Reply(code, {"accepted": True, "transfer_id": agent.transfer_id_for(photo)}))
            self.assertEqual(status["state"], "failed")
            self.assertEqual(self.select(), photo)
            self.sleep.assert_called_with(agent.RETRY_SECONDS)


if __name__ == "__main__":
    unittest.main()
