#!/usr/bin/env python3
import base64
import ftplib
import hashlib
import http.client
import ipaddress
import math
import re
import threading
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

UPLOAD_DIR = Path(os.environ.get("FRAME_FTP_UPLOAD_DIR", "/home/nikonftp/uploads"))
READY_DIR = Path(os.environ.get("FRAME_FTP_READY_DIR", "/home/nikonftp/ready"))
PROCESSED_DIR = Path(os.environ.get("FRAME_FTP_PROCESSED_DIR", str(Path.home() / ".frame-belabox-agent/photo-spool/processed")))
INFLIGHT_DIR = Path(os.environ.get("FRAME_FTP_INFLIGHT_DIR", str(Path.home() / ".frame-belabox-agent/photo-spool/inflight")))
STATUS_PATH = Path(os.environ.get("FRAME_PHOTO_AGENT_STATUS_PATH") or os.environ.get("FRAME_FTP_STATUS_PATH", str(Path.home() / ".frame-belabox-agent/photo-agent/status.json")))
CONFIG_PATH = Path(os.environ.get("FRAME_PHOTO_CONFIG_PATH", str(Path.home() / ".frame-belabox-agent/photo-config.json")))
EGRESS_STATUS_PATH = Path(os.environ.get("FRAME_EGRESS_STATUS_PATH", str(Path.home() / ".frame-belabox-agent/egress.json")))
TRANSFER_MODE = os.environ.get("FRAME_PHOTO_TRANSFER_MODE", "direct_ftp")
CHUNK_UPLOAD_URL = os.environ.get("FRAME_CHUNK_UPLOAD_URL", "")
CHUNK_UPLOAD_TOKEN = os.environ.get("FRAME_CHUNK_UPLOAD_TOKEN", "")
CHUNK_SIZE_BYTES = max(262144, int(os.environ.get("FRAME_CHUNK_SIZE_BYTES", str(4 * 1024 * 1024))))
CHUNK_PARALLEL_UPLOADS = min(4, max(1, int(os.environ.get("FRAME_CHUNK_PARALLEL_UPLOADS", "1"))))
CHUNK_UPLOAD_KBPS = min(1000000, max(0, int(os.environ.get("FRAME_CHUNK_UPLOAD_KBPS", "0"))))
CHUNK_EGRESS_BINDING = os.environ.get("FRAME_CHUNK_EGRESS_BINDING", "true").lower() not in {"0", "false", "no"}
CHUNK_CONNECT_TIMEOUT_SECONDS = max(0.5, float(os.environ.get("FRAME_CHUNK_CONNECT_TIMEOUT_SECONDS", "2.0")))
CHUNK_PROGRESS_TIMEOUT_SECONDS = max(0.5, float(os.environ.get("FRAME_CHUNK_PROGRESS_TIMEOUT_SECONDS", "0.75")))


def credential(name):
    # New installations keep arbitrary passwords out of shell syntax.
    encoded = os.environ.get(name + "_B64")
    return base64.b64decode(encoded).decode("utf-8") if encoded is not None else os.environ.get(name, "")


HOST = os.environ.get("FRAME_FTP_HOST", "")
PORT = int(os.environ.get("FRAME_FTP_PORT", "2121"))
USERNAME = credential("FRAME_FTP_USERNAME")
PASSWORD = credential("FRAME_FTP_PASSWORD")
REMOTE_DIR = os.environ.get("FRAME_FTP_REMOTE_DIR", "/")
CAMERA_USERNAME = os.environ.get("FRAME_CAMERA_FTP_USERNAME", "framecam")
CAMERA_PASSWORD = credential("FRAME_CAMERA_FTP_PASSWORD")
CAMERA_HOST = os.environ.get("FRAME_CAMERA_FTP_HOST", "0.0.0.0")
CAMERA_PORT = int(os.environ.get("FRAME_CAMERA_FTP_PORT", "2121"))
STABLE_SECONDS = max(1, int(os.environ.get("FRAME_FTP_STABLE_SECONDS", "3")))
IDLE_SECONDS = max(1, int(os.environ.get("FRAME_FTP_IDLE_SECONDS", "1")))
RETRY_SECONDS = max(1, int(os.environ.get("FRAME_FTP_RETRY_SECONDS", "10")))
PROGRESS_BLOCK_BYTES = max(65536, int(os.environ.get("FRAME_CHUNK_PROGRESS_BYTES", str(256 * 1024))))
EXTENSIONS = {".jpg", ".jpeg", ".png", ".heic", ".heif"}
JOURNEY_PREFIX = "FRAMEJ1_"
JOURNEY_PATTERN = re.compile(r"^FRAMEJ1_([A-Za-z0-9_-]{8,96}?)__(.+)$")
PROCESSING_DEFAULTS = {
    "enabled": False,
    "long_edge_px": 0,
    "jpeg_quality": 92,
    "max_output_mb": 0,
}
MAX_ADAPTIVE_RESIZE_ATTEMPTS = 4
MIN_ADAPTIVE_SCALE_PERCENT = 10


def env_int(name, fallback, minimum, maximum):
    try:
        parsed = int(os.environ.get(name, str(fallback)))
        return parsed if minimum <= parsed <= maximum else fallback
    except Exception:
        return fallback


PREPROCESS_AHEAD = env_int("FRAME_PHOTO_PREPROCESS_AHEAD", 2, 1, 3)
MAX_RELAY_REPLY = 8192


class UnconfirmedRelay(RuntimeError):
    """The relay did not acknowledge this upload. Keep the photo for a later retry."""


class RelayConflict(UnconfirmedRelay):
    """HTTP 409 can originate from FRAME or an intermediary."""


class RelayRetries:
    """Only keep retry timing in memory. The on-disk spool remains authoritative."""

    def __init__(self):
        self.lock = threading.Lock()
        self.pending = {}
        self.next_retry = 0
        self.last_was_retry = False

    def defer(self, path, result):
        with self.lock:
            # Returning conflicts go to the back, even if all files conflict.
            self.pending.pop(path, None)
            self.pending[path] = (time.monotonic() + max(30, RETRY_SECONDS), result)

    def active_count(self, processed):
        with self.lock:
            return sum(path not in self.pending for path in processed)

    def select(self, processed, relay):
        with self.lock:
            if not relay:
                self.pending.clear()
            for missing in self.pending.keys() - set(processed):
                del self.pending[missing]
            fresh = next((path for path in processed if path not in self.pending), None)
            if not self.pending:
                return fresh, None
            oldest = next(iter(self.pending))
            due, result = self.pending[oldest]
            now = time.monotonic()
            # Rate-limit the entire retry queue, and alternate with fresh work.
            if now >= max(due, self.next_retry) and (not fresh or not self.last_was_retry):
                self.next_retry = now + RETRY_SECONDS
                self.last_was_retry = True
                return oldest, None
            self.last_was_retry = False
            return fresh, None if fresh else (oldest, result)


relay_retries = RelayRetries()

last_completed_at = None
last_error = None
last_result = None
preprocess_state = {}
preprocess_lock = threading.Lock()


def iso_now():
    return datetime.now(timezone.utc).isoformat()


def set_preprocess_state(state="idle", file=None, status_text="Idle", **extra):
    with preprocess_lock:
        preprocess_state.clear()
        preprocess_state.update({
            "state": state,
            "file": file,
            "status_text": status_text,
            "updated_at": iso_now(),
            **extra,
        })


def preprocess_snapshot():
    with preprocess_lock:
        return dict(preprocess_state)


set_preprocess_state()


def photo_config():
    try:
        with CONFIG_PATH.open("r", encoding="utf-8") as handle:
            config = json.load(handle)
        return config if isinstance(config, dict) else {}
    except Exception:
        return {}


def transfer_mode():
    mode = str(photo_config().get("transfer_mode") or TRANSFER_MODE)
    return mode if mode in {"direct_ftp", "chunked_https"} else "direct_ftp"


def chunk_size_bytes():
    value = photo_config().get("chunk_size_bytes", CHUNK_SIZE_BYTES)
    try:
        parsed = int(value)
        return min(max(parsed, 262144), 64 * 1024 * 1024)
    except Exception:
        return CHUNK_SIZE_BYTES


def chunk_parallel_uploads(config=None):
    root = config if isinstance(config, dict) else photo_config()
    return bounded_int(root.get("chunk_parallel_uploads"), CHUNK_PARALLEL_UPLOADS, 1, 4)


def chunk_upload_kbps(config=None):
    root = config if isinstance(config, dict) else photo_config()
    return bounded_int(root.get("chunk_upload_kbps"), CHUNK_UPLOAD_KBPS, 0, 1000000)


def chunk_upload_url(config=None):
    root = config if isinstance(config, dict) else photo_config()
    value = str(root.get("chunk_upload_url") or CHUNK_UPLOAD_URL).strip()
    return value if value.startswith(("http://", "https://")) else ""


def processing_settings(config=None):
    root = config if isinstance(config, dict) else photo_config()
    raw = root.get("image_processing", {})
    source = raw if isinstance(raw, dict) else {}
    max_output_mb = bounded_float(source.get("max_output_mb"), PROCESSING_DEFAULTS["max_output_mb"], 0, 500)
    long_edge_px = bounded_int(source.get("long_edge_px"), PROCESSING_DEFAULTS["long_edge_px"], 0, 12000)
    return {
        "enabled": source.get("enabled") is True,
        "long_edge_px": long_edge_px,
        "jpeg_quality": bounded_int(source.get("jpeg_quality"), PROCESSING_DEFAULTS["jpeg_quality"], 40, 100),
        "max_output_mb": max_output_mb,
    }


def bounded_int(value, fallback, minimum, maximum):
    try:
        parsed = int(value if value is not None else fallback)
        return parsed if minimum <= parsed <= maximum else fallback
    except Exception:
        return fallback


def bounded_float(value, fallback, minimum, maximum):
    try:
        parsed = float(value if value is not None else fallback)
        return round(parsed, 3) if minimum <= parsed <= maximum else fallback
    except Exception:
        return fallback


class RateLimiter:
    def __init__(self, kbps):
        self.bytes_per_second = (kbps * 1000) / 8 if kbps > 0 else 0
        self.started = time.monotonic()
        self.reserved = 0
        self.lock = threading.Lock()

    def wait(self, byte_count):
        if self.bytes_per_second <= 0 or byte_count <= 0:
            return
        with self.lock:
            self.reserved += byte_count
            delay = self.started + (self.reserved / self.bytes_per_second) - time.monotonic()
        if delay > 0:
            time.sleep(delay)


def stream_block_size(rate_limiter=None):
    if rate_limiter and rate_limiter.bytes_per_second > 0:
        return min(PROGRESS_BLOCK_BYTES, max(8192, int(rate_limiter.bytes_per_second / 10)))
    return PROGRESS_BLOCK_BYTES


def image_processor():
    try:
        from PIL import Image  # noqa: F401
        return "pillow"
    except ImportError:
        pass
    return shutil.which("magick") or shutil.which("convert")


def image_processing_status():
    settings = processing_settings()
    processor = image_processor()
    return {
        **settings,
        "processor": "pillow" if processor == "pillow" else Path(processor).name if processor else None,
    }


def write_status(**status):
    STATUS_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "enabled": True,
        "state": "idle",
        "status_text": "Idle",
        "file": None,
        "spool_file": None,
        "journey_id": None,
        "size_bytes": 0,
        "sent_bytes": 0,
        "percent": 0,
        "elapsed": 0,
        "rate_bps": 0,
        "done": False,
        "queue_count": queue_count(),
        "processed_count": len(list_images(PROCESSED_DIR)),
        "transfer_mode": photo_config().get("transfer_mode", TRANSFER_MODE),
        "transport": photo_config().get("transfer_mode", TRANSFER_MODE),
        "chunk_size_bytes": chunk_size_bytes(),
        "chunk_parallel_uploads": chunk_parallel_uploads(),
        "chunk_upload_kbps": chunk_upload_kbps(),
        "egress_binding": "disabled",
        "egress_lane_count": 0,
        "egress_lanes": [],
        "camera_ftp": {
            "host": CAMERA_HOST,
            "port": CAMERA_PORT,
            "username": CAMERA_USERNAME,
            "password_configured": bool(CAMERA_PASSWORD),
            "upload_dir": str(UPLOAD_DIR),
        },
        "spool": {
            "incoming": str(UPLOAD_DIR),
            "ready": str(READY_DIR),
            "processed": str(PROCESSED_DIR),
            "inflight": str(INFLIGHT_DIR),
        },
        "preprocess": {
            "ahead": PREPROCESS_AHEAD,
            **preprocess_snapshot(),
        },
        "image_processing": image_processing_status(),
        "started_at": None,
        "updated_at": iso_now(),
        "last_completed_at": last_completed_at,
        "last_error": last_error,
        "last_result": last_result,
    }
    payload.update(status)
    fd, tmp = tempfile.mkstemp(prefix=".status-", dir=str(STATUS_PATH.parent))
    with os.fdopen(fd, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, separators=(",", ":"))
        handle.write("\n")
    os.replace(tmp, STATUS_PATH)


def queue_count():
    return len(list_images(UPLOAD_DIR)) + len(list_images(READY_DIR)) + len(list_images(PROCESSED_DIR))


def list_images(directory):
    if not directory.exists():
        return []
    return sorted(
        (path for path in directory.iterdir() if path.is_file() and path.suffix.lower() in EXTENSIONS),
        key=image_sort_key,
    )


def image_sort_key(path):
    try:
        return (path.stat().st_mtime_ns, path.name.lower())
    except FileNotFoundError:
        return (0, path.name.lower())


def stage_uploads():
    READY_DIR.mkdir(parents=True, exist_ok=True)
    ready_was_empty = not list_images(READY_DIR)
    staged = []
    for path in list_images(UPLOAD_DIR):
        if not is_stable(path):
            continue
        path, journey_id, original_name = ensure_journey_path(path)
        target = unique_spool_path(READY_DIR, path.name)
        shutil.move(str(path), str(target))
        info = target.stat()
        staged.append((target, info, journey_id, original_name))
    if ready_was_empty and staged:
        target, info, journey_id, original_name = staged[0]
        write_status(
            state="queued",
            status_text=f"Queued {len(staged)} photo{'s' if len(staged) != 1 else ''}",
            file=original_name,
            spool_file=target.name,
            size_bytes=info.st_size,
            transfer_id=transfer_id_for(target, info),
            journey_id=journey_id,
            queue_count=queue_count(),
        )


def is_stable(path):
    try:
        info = path.stat()
        return info.st_size > 0 and (time.time() - info.st_mtime) >= STABLE_SECONDS
    except FileNotFoundError:
        return False


def unique_spool_path(directory, name):
    target = directory / name
    if not target.exists():
        return target
    stem, suffix = target.stem, target.suffix
    counter = 2
    while True:
        candidate = directory / f"{stem}-{counter}{suffix}"
        if not candidate.exists():
            return candidate
        counter += 1


def journey_parts(name):
    match = JOURNEY_PATTERN.match(Path(name).name)
    return (match.group(1), match.group(2)) if match else (None, Path(name).name)


def journey_filename(journey_id, original_name):
    safe_name = Path(original_name).name
    existing_id, original_name = journey_parts(safe_name)
    if existing_id == journey_id:
        return safe_name
    prefix = f"{JOURNEY_PREFIX}{journey_id}__"
    parsed = Path(original_name).name
    suffix = Path(parsed).suffix
    stem = Path(parsed).stem[:max(1, 240 - len(prefix) - len(suffix))]
    return f"{prefix}{stem}{suffix}"


def ensure_journey_path(path):
    journey_id, original_name = journey_parts(path.name)
    if journey_id:
        return path, journey_id, original_name
    journey_id = uuid.uuid4().hex
    target = unique_spool_path(path.parent, journey_filename(journey_id, path.name))
    os.replace(path, target)
    return target, journey_id, path.name


def original_name_for(name):
    return journey_parts(name)[1]


def ftp_remote_names(journey_id, original_name):
    final = journey_filename(journey_id, original_name)
    return f"{final}.uploading", final


def transfer_id_for(path, info=None):
    info = info or path.stat()
    seed = f"{path.name}:{info.st_size}:{getattr(info, 'st_mtime_ns', int(info.st_mtime * 1_000_000_000))}"
    return f"belabox-{hashlib.sha256(seed.encode('utf-8')).hexdigest()[:32]}"


def upload_name_for(path, settings):
    if settings["enabled"] and path.suffix.lower() == ".png":
        return f"{path.stem}.jpg"
    return path.name


def prepare_upload(path, settings):
    if not settings["enabled"]:
        return path, path.name, None, None
    try:
        processed = process_image(path, settings)
        return processed, upload_name_for(path, settings), processed, None
    except Exception as error:
        return path, path.name, None, f"Image processing skipped: {str(error)[:120]}"


def prepare_preprocessed_upload(path, settings):
    upload_name = upload_name_for(path, settings)
    target = unique_spool_path(PROCESSED_DIR, upload_name)
    if not settings["enabled"]:
        shutil.move(str(path), str(target))
        return target, None
    try:
        processed = process_image(path, settings)
        os.replace(processed, target)
        path.unlink(missing_ok=True)
        return target, None
    except Exception as error:
        warning = f"Image processing skipped: {str(error)[:120]}"
        target = unique_spool_path(PROCESSED_DIR, path.name)
        shutil.move(str(path), str(target))
        return target, warning


def fill_processed_queue():
    global last_error
    processed = list_images(PROCESSED_DIR)
    slots = PREPROCESS_AHEAD - relay_retries.active_count(processed)
    if slots <= 0:
        set_preprocess_state(status_text=f"{len(processed)} upload-ready")
        return
    ready = list_images(READY_DIR)
    if not ready:
        set_preprocess_state()
        return
    settings = processing_settings()
    for path in ready[:slots]:
        path, journey_id, original_name = ensure_journey_path(path)
        try:
            info = path.stat()
        except FileNotFoundError:
            continue
        text = "Pre-processing image" if settings["enabled"] else "Preparing upload"
        set_preprocess_state(
            "processing",
            original_name,
            text,
            spool_file=path.name,
            size_bytes=info.st_size,
            journey_id=journey_id,
        )
        target, warning = prepare_preprocessed_upload(path, settings)
        if warning:
            last_error = warning
        set_preprocess_state(
            "queued",
            original_name_for(target.name),
            "Upload-ready",
            spool_file=target.name,
            warning=warning,
            journey_id=journey_id,
        )


def preprocess_loop():
    while True:
        try:
            fill_processed_queue()
        except Exception as error:
            set_preprocess_state("failed", None, "Pre-processing failed", error=str(error)[:160])
        time.sleep(IDLE_SECONDS)


def process_image(path, settings):
    processor = image_processor()
    if not processor:
        raise RuntimeError("ImageMagick is required for pre-transfer image processing; rerun FTP connector repair to install it")

    target = INFLIGHT_DIR / f"{transfer_id_for(path)}.processed.jpg"
    temp_target = INFLIGHT_DIR / f".{target.name}.tmp.jpg"
    max_bytes = int(settings["max_output_mb"] * 1024 * 1024) if settings["max_output_mb"] > 0 else 0
    target.unlink(missing_ok=True)
    temp_target.unlink(missing_ok=True)

    if processor == "pillow":
        try:
            return process_image_pillow(path, target, temp_target, settings, max_bytes)
        except Exception:
            temp_target.unlink(missing_ok=True)
            target.unlink(missing_ok=True)
            raise

    try:
        size = 0
        quality = settings["jpeg_quality"]
        for quality in quality_steps(settings["jpeg_quality"]):
            temp_target.unlink(missing_ok=True)
            run_imagemagick(processor, path, temp_target, settings, quality)
            os.replace(temp_target, target)
            size = target.stat().st_size
            if not max_bytes or size <= max_bytes:
                return target
        scale_percent = 100
        for _ in range(MAX_ADAPTIVE_RESIZE_ATTEMPTS):
            next_percent = next_scale_percent(scale_percent, size, max_bytes)
            if next_percent >= scale_percent:
                break
            scale_percent = next_percent
            temp_target.unlink(missing_ok=True)
            run_imagemagick(processor, path, temp_target, settings, quality, scale_percent)
            os.replace(temp_target, target)
            size = target.stat().st_size
            if size <= max_bytes:
                return target
        target.unlink(missing_ok=True)
        raise RuntimeError(f"Processed image exceeds {settings['max_output_mb']} MB after adaptive resize")
    except Exception:
        temp_target.unlink(missing_ok=True)
        raise
    raise RuntimeError("Unable to process image")


def process_image_pillow(path, target, temp_target, settings, max_bytes):
    from PIL import Image, ImageOps

    with Image.open(path) as source:
        edge = settings["long_edge_px"]
        if edge > 0:
            source.draft("RGB", (edge, edge))
        image = ImageOps.exif_transpose(source)
        if edge > 0:
            image.thumbnail((edge, edge), getattr(Image, "Resampling", Image).LANCZOS)
        if image.mode != "RGB":
            image = image.convert("RGB")
        exif = image.info.get("exif") or source.info.get("exif")
        icc = image.info.get("icc_profile") or source.info.get("icc_profile")
        base = image.copy()

    save_options = {"format": "JPEG"}
    if exif:
        save_options["exif"] = exif
    if icc:
        save_options["icc_profile"] = icc

    quality = settings["jpeg_quality"]
    size = 0
    for quality in quality_steps(settings["jpeg_quality"]):
        temp_target.unlink(missing_ok=True)
        base.save(temp_target, quality=quality, **save_options)
        size = temp_target.stat().st_size
        if not max_bytes or size <= max_bytes:
            os.replace(temp_target, target)
            return target

    scale_percent = 100
    for _ in range(MAX_ADAPTIVE_RESIZE_ATTEMPTS):
        next_percent = next_scale_percent(scale_percent, size, max_bytes)
        if next_percent >= scale_percent:
            break
        scale_percent = next_percent
        width = max(1, round(base.width * scale_percent / 100))
        height = max(1, round(base.height * scale_percent / 100))
        resized = base.resize((width, height), getattr(Image, "Resampling", Image).LANCZOS)
        temp_target.unlink(missing_ok=True)
        resized.save(temp_target, quality=quality, **save_options)
        size = temp_target.stat().st_size
        if size <= max_bytes:
            os.replace(temp_target, target)
            return target

    temp_target.unlink(missing_ok=True)
    raise RuntimeError(f"Processed image exceeds {settings['max_output_mb']} MB after adaptive resize")


def quality_steps(start):
    quality = start
    while quality >= 40:
        yield quality
        if quality == 40:
            break
        quality = max(40, quality - 5)


def next_scale_percent(current_percent, size_bytes, max_bytes):
    if size_bytes <= max_bytes or current_percent <= MIN_ADAPTIVE_SCALE_PERCENT:
        return current_percent
    estimated = int(current_percent * math.sqrt(max_bytes / max(size_bytes, 1)) * 0.95)
    return max(MIN_ADAPTIVE_SCALE_PERCENT, min(current_percent - 1, estimated))


def run_imagemagick(processor, source, target, settings, quality, scale_percent=100):
    command = imagemagick_command(processor, source, target, settings, quality, scale_percent)
    completed = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True)
    if completed.returncode != 0:
        output = (completed.stderr or completed.stdout).strip()
        if output:
            detail = output.splitlines()[-1]
        elif completed.returncode < 0:
            detail = f"ImageMagick exited by signal {-completed.returncode}"
        else:
            detail = f"ImageMagick failed with exit code {completed.returncode}"
        raise RuntimeError(detail[:160])


def imagemagick_command(processor, source, target, settings, quality, scale_percent=100):
    command = [processor]
    if settings["long_edge_px"] > 0:
        edge = str(settings["long_edge_px"])
        if source.suffix.lower() in {".jpg", ".jpeg"}:
            command.extend(["-define", f"jpeg:size={edge}x{edge}"])
    command.extend([
        str(source),
        "-auto-orient",
        "-orient",
        "TopLeft",
        "-background",
        "white",
        "-alpha",
        "remove",
        "-alpha",
        "off",
    ])
    if settings["long_edge_px"] > 0:
        edge = str(settings["long_edge_px"])
        command.extend(["-resize", f"{edge}x{edge}>"])
    if scale_percent < 100:
        command.extend(["-resize", f"{scale_percent}%"])
    command.extend(["-quality", str(quality), str(target)])
    return command


def upload_direct_ftp(path, prepared=False):
    global last_completed_at, last_error, last_result
    path, journey_id, _ = ensure_journey_path(path)
    upload_path = path
    upload_name = path.name
    display_name = original_name_for(upload_name)
    cleanup_path = None
    total = upload_path.stat().st_size
    transfer_id = transfer_id_for(path)
    sent = 0
    started = time.time()
    started_at = iso_now()

    def mark(state, text, **extra):
        elapsed = max(0.0, time.time() - started)
        rate = int(sent / elapsed) if elapsed > 0 and sent > 0 else 0
        percent = min(100.0, (sent / total) * 100) if total > 0 else 0
        write_status(
            state=state,
            status_text=text,
            file=display_name,
            spool_file=path.name,
            size_bytes=total,
            sent_bytes=sent,
            percent=percent,
            elapsed=elapsed,
            rate_bps=rate,
            started_at=started_at,
            transfer_id=transfer_id,
            journey_id=journey_id,
            **extra,
        )

    def progress(chunk):
        nonlocal sent
        sent += len(chunk)
        mark("uploading", f"Uploading {int(min(100, (sent / total) * 100)) if total else 0}%")

    try:
        last_error = None
        if not prepared:
            settings = processing_settings()
            if settings["enabled"]:
                mark("processing", "Processing image")
            upload_path, upload_name, cleanup_path, processing_warning = prepare_upload(path, settings)
            display_name = original_name_for(upload_name)
            if processing_warning:
                last_error = processing_warning
                mark("processing", "Processing skipped; uploading original", last_error=last_error)
        total = upload_path.stat().st_size
        mark("connecting", "Connecting")
        with ftplib.FTP() as ftp:
            ftp.connect(HOST, PORT, timeout=30)
            ftp.login(USERNAME, PASSWORD)
            ftp.set_pasv(True)
            if REMOTE_DIR and REMOTE_DIR != "/":
                ftp.cwd(REMOTE_DIR)
            uploading_name, remote_name = ftp_remote_names(journey_id, display_name)
            existing_size = ftp_remote_size(ftp, remote_name)
            if existing_size is not None and existing_size != total:
                raise RuntimeError(f"Remote journey {journey_id} already exists with a different size")
            if existing_size is None:
                with upload_path.open("rb") as handle:
                    ftp.storbinary(f"STOR {uploading_name}", handle, blocksize=65536, callback=progress)
                try:
                    ftp.rename(uploading_name, remote_name)
                except ftplib.all_errors:
                    if ftp_remote_size(ftp, remote_name) != total:
                        raise
                    try:
                        ftp.delete(uploading_name)
                    except ftplib.all_errors:
                        pass
            sent = total
        sent = total
        last_completed_at = iso_now()
        last_error = None
        last_result = {"status": "completed", "file": display_name, "at": last_completed_at, "transfer_id": transfer_id, "journey_id": journey_id}
        mark("complete", "Complete", done=True, last_completed_at=last_completed_at)
        path.unlink(missing_ok=True)
    except Exception as error:
        last_error = str(error)[:160]
        last_result = {
            "status": "failed",
            "file": display_name,
            "at": iso_now(),
            "error": last_error,
            "transfer_id": transfer_id,
            "journey_id": journey_id,
        }
        mark("failed", "Retrying", last_error=last_error)
        time.sleep(RETRY_SECONDS)
    finally:
        if cleanup_path and cleanup_path != path:
            cleanup_path.unlink(missing_ok=True)


def upload_chunked(path, prepared=False):
    global last_completed_at, last_error, last_result
    path, journey_id, _ = ensure_journey_path(path)
    display_name = original_name_for(path.name)
    upload_url = chunk_upload_url()
    if not upload_url or not CHUNK_UPLOAD_TOKEN:
        last_error = "Chunk upload URL/token is not configured"
        write_status(
            state="failed",
            status_text="Chunk upload not configured",
            file=display_name,
            spool_file=path.name,
            journey_id=journey_id,
            last_error=last_error,
        )
        time.sleep(RETRY_SECONDS)
        return

    upload_path = path
    upload_name = path.name
    cleanup_path = None
    total = upload_path.stat().st_size
    chunk_size = chunk_size_bytes()
    chunk_count = max(1, (total + chunk_size - 1) // chunk_size)
    parallel_limit = chunk_parallel_uploads()
    active_parallel = min(parallel_limit, chunk_count)
    upload_kbps = chunk_upload_kbps()
    transfer_id = transfer_id_for(path)
    started = time.time()
    started_at = iso_now()
    sent = 0

    def mark(state, text, **extra):
        elapsed = max(0.0, time.time() - started)
        rate = int(sent / elapsed) if elapsed > 0 and sent > 0 else 0
        percent = min(100.0, (sent / total) * 100) if total > 0 else 0
        write_status(
            state=state,
            status_text=text,
            file=display_name,
            spool_file=path.name,
            size_bytes=total,
            sent_bytes=sent,
            percent=percent,
            elapsed=elapsed,
            rate_bps=rate,
            started_at=started_at,
            transfer_id=transfer_id,
            journey_id=journey_id,
            transfer_mode="chunked_https",
            transport="chunked_https",
            chunk_size_bytes=chunk_size,
            chunk_count=chunk_count,
            chunk_parallel_uploads=active_parallel,
            chunk_upload_kbps=upload_kbps,
            **extra,
        )

    def uploading_text():
        percent_text = int(min(100, (sent / total) * 100)) if total else 0
        stream_label = "stream" if active_parallel == 1 else "streams"
        cap_text = f", {upload_kbps} kbps cap" if upload_kbps > 0 else ""
        return f"Uploading {percent_text}% ({active_parallel} {stream_label}{cap_text})"

    try:
        last_error = None
        if not prepared:
            settings = processing_settings()
            if settings["enabled"]:
                mark("processing", "Processing image")
            upload_path, upload_name, cleanup_path, processing_warning = prepare_upload(path, settings)
            display_name = original_name_for(upload_name)
            if processing_warning:
                last_error = processing_warning
                mark("processing", "Processing skipped; uploading original", last_error=last_error)
        total = upload_path.stat().st_size
        chunk_count = max(1, (total + chunk_size - 1) // chunk_size)
        active_parallel = min(parallel_limit, chunk_count)
        def live_lanes():
            return healthy_egress_lanes() if CHUNK_EGRESS_BINDING else []

        lanes = live_lanes()
        mark(
            "preparing",
            "Preparing transfer",
            egress_binding="source_ip" if lanes else "default_route",
            egress_lane_count=len(lanes),
            egress_lanes=lane_status(lanes),
        )
        manifest = build_manifest(upload_path, transfer_id, chunk_size, display_name, journey_id)
        reply = request_json_with_lanes(upload_url, "POST", manifest, lanes)
        check_relay_ack(reply, manifest, "manifest")
        sent_by_chunk = {}
        progress_lock = threading.Lock()
        limiter = RateLimiter(upload_kbps)

        def progress(chunk_index, sent_in_chunk, lane=None):
            nonlocal sent
            with progress_lock:
                sent_by_chunk[chunk_index] = sent_in_chunk
                sent = sum(sent_by_chunk.values())
            lanes = live_lanes()
            mark(
                "uploading",
                uploading_text(),
                egress_binding="source_ip" if lanes else "default_route",
                egress_lane_count=len(lanes),
                egress_lanes=lane_status(lanes),
                active_egress=lane_label(lane) if lane else None,
            )

        upload_manifest_chunks(upload_url, upload_path, transfer_id, manifest, active_parallel, limiter, progress, live_lanes)
        lanes = live_lanes()
        mark(
            "assembling",
            "Assembling on FRAME",
            egress_binding="source_ip" if lanes else "default_route",
            egress_lane_count=len(lanes),
            egress_lanes=lane_status(lanes),
        )
        reply = request_json_with_lanes(
            f"{upload_url.rstrip('/')}/{transfer_id}/complete",
            "POST",
            {"device_id": manifest["device_id"]},
            live_lanes(),
        )
        check_relay_ack(reply, manifest, "completion")
        sent = total
        last_completed_at = iso_now()
        last_error = None
        last_result = {"status": "completed", "file": display_name, "at": last_completed_at, "transfer_id": transfer_id, "journey_id": journey_id}
        mark("complete", "Complete", done=True, last_completed_at=last_completed_at)
        path.unlink(missing_ok=True)
    except Exception as error:
        last_error = str(error)[:160]
        last_result = {
            "status": "failed",
            "file": display_name,
            "at": iso_now(),
            "error": last_error,
            "transfer_id": transfer_id,
            "journey_id": journey_id,
        }
        if isinstance(error, UnconfirmedRelay):
            relay_retries.defer(path, last_result)
            mark("failed", "Saved for retry", last_error=last_error)
        else:
            mark("failed", "Retrying", last_error=last_error)
            time.sleep(RETRY_SECONDS)
    finally:
        if cleanup_path and cleanup_path != path:
            cleanup_path.unlink(missing_ok=True)


def build_manifest(path, transfer_id, chunk_size, filename=None, journey_id=None):
    chunks = []
    file_hash = hashlib.sha256()
    index = 0
    with path.open("rb") as handle:
        while True:
            body = handle.read(chunk_size)
            if not body:
                break
            file_hash.update(body)
            chunks.append({
                "index": index,
                "size_bytes": len(body),
                "sha256": hashlib.sha256(body).hexdigest(),
            })
            index += 1
    return {
        "transfer_id": transfer_id,
        "journey_id": journey_id or transfer_id,
        "device_id": os.environ.get("BELABOX_DEVICE_ID", ""),
        "filename": filename or path.name,
        "size_bytes": path.stat().st_size,
        "chunk_size_bytes": chunk_size,
        "chunk_count": len(chunks),
        "file_sha256": file_hash.hexdigest(),
        "chunks": chunks,
    }


def ftp_remote_size(ftp, filename):
    try:
        size = ftp.size(filename)
        return int(size) if size is not None else None
    except ftplib.error_perm:
        return None


def chunk_offset(chunk, chunk_size):
    return int(chunk["index"]) * chunk_size


def relay_json(body):
    try:
        parsed = json.loads(body)
        if isinstance(parsed, dict):
            return parsed
    except (ValueError, TypeError, RecursionError):
        pass
    return {}


def check_relay_ack(body, manifest, phase, index=None):
    reply = relay_json(body)
    if (reply.get("accepted") is not True
            or reply.get("transfer_id") != manifest["transfer_id"]
            or ("journey_id" in reply and reply["journey_id"] != manifest["journey_id"])
            or (index is not None and (type(reply.get("index")) is not int or reply["index"] != index))):
        raise UnconfirmedRelay(f"FRAME did not confirm the {phase}. Photo kept for retry.")


def relay_http_error(status, body=b""):
    # A proxy may substitute HTML, and server text can include private details.
    # Only translate known FRAME replies. Never copy a raw response into telemetry.
    if status == 409:
        message = relay_json(body).get("error")
        reason = "Relay conflict. Photo kept for retry."
        if message in ("Transfer ID belongs to a different photo. The existing transfer was preserved.",
                       "Completion receipt does not match this photo."):
            reason = "Photo identity mismatch. Keep the queued file and check FRAME's transfer record."
        elif message in ("FRAME could not verify the stored transfer record. The queued photo was preserved.",
                         "FRAME could not verify the completion receipt.",
                         "Completed transfer is missing its manifest. The receipt was preserved."):
            reason = "Check the transfer record on the FRAME server. The queued photo is safe."
        elif message == "Transfer is still active. Retry after the current upload finishes.":
            reason = "Transfer still active. Retrying later."
        elif message == "transfer_id is already assigned to a different chunk manifest.":
            reason = "The saved transfer has a different manifest."
        elif message == "Chunk index is already stored with different content.":
            reason = "A saved chunk does not match this photo."
        elif message == "Assembled file failed verification." or (
                isinstance(message, str) and re.fullmatch(r"Chunk [0-9]+ (is missing|failed verification)\.", message)):
            reason = "The saved photo is incomplete or failed verification."
        return RelayConflict(f"chunk upload HTTP 409: {reason}")
    return RuntimeError(f"chunk upload HTTP {status}")


def upload_one_chunk(upload_url, upload_path, transfer_id, manifest, chunk, rate_limiter, progress, lane=None):
    with upload_path.open("rb") as handle:
        handle.seek(chunk_offset(chunk, manifest["chunk_size_bytes"]))
        body = handle.read(chunk["size_bytes"])
    if len(body) != chunk["size_bytes"]:
        raise RuntimeError(f"chunk {chunk['index']} expected {chunk['size_bytes']} bytes, read {len(body)}")
    put_url = f"{upload_url.rstrip('/')}/{transfer_id}/chunks/{chunk['index']}"
    progress(chunk["index"], 0, lane)
    reply = request_bytes(
        put_url,
        "PUT",
        body,
        progress=lambda sent: progress(chunk["index"], sent, lane),
        rate_limiter=rate_limiter,
        lane=lane,
    )
    check_relay_ack(reply, manifest, "chunk", chunk["index"])
    progress(chunk["index"], len(body), lane)


def upload_manifest_chunks(upload_url, upload_path, transfer_id, manifest, parallel, rate_limiter, progress, lanes_provider):
    chunks = manifest["chunks"]
    if parallel <= 1 or len(chunks) <= 1:
        for chunk in chunks:
            upload_one_chunk_with_retry(upload_url, upload_path, transfer_id, manifest, chunk, rate_limiter, progress, lanes_provider)
        return
    with ThreadPoolExecutor(max_workers=parallel) as executor:
        futures = [
            executor.submit(upload_one_chunk_with_retry, upload_url, upload_path, transfer_id, manifest, chunk, rate_limiter, progress, lanes_provider)
            for chunk in chunks
        ]
        for future in as_completed(futures):
            future.result()


def upload_one_chunk_with_retry(upload_url, upload_path, transfer_id, manifest, chunk, rate_limiter, progress, lanes_provider):
    candidates = lane_candidates(lanes_provider(), chunk["index"])
    last_error = None
    for lane in candidates:
        try:
            return upload_one_chunk(upload_url, upload_path, transfer_id, manifest, chunk, rate_limiter, progress, lane)
        except UnconfirmedRelay:
            raise
        except Exception as error:
            last_error = error
    refreshed = lane_candidates(lanes_provider(), chunk["index"])
    attempted = {(lane or {}).get("address") for lane in candidates}
    for lane in refreshed:
        if (lane or {}).get("address") in attempted:
            continue
        try:
            return upload_one_chunk(upload_url, upload_path, transfer_id, manifest, chunk, rate_limiter, progress, lane)
        except UnconfirmedRelay:
            raise
        except Exception as error:
            last_error = error
    raise last_error or RuntimeError(f"chunk {chunk['index']} failed")


def lane_candidates(lanes, chunk_index):
    if not lanes:
        return [None]
    start = chunk_index % len(lanes)
    ordered = lanes[start:] + lanes[:start]
    return ordered + [None]


def request_json(url, method, payload, lane=None):
    body = json.dumps(payload).encode("utf-8")
    return request_bytes(url, method, body, "application/json", lane=lane)


def request_json_with_lanes(url, method, payload, lanes):
    last_error = None
    for lane in list(lanes) + [None]:
        try:
            return request_json(url, method, payload, lane)
        except UnconfirmedRelay:
            raise
        except Exception as error:
            last_error = error
    raise last_error or RuntimeError("FRAME request failed")


def request_bytes(url, method, body, content_type="application/octet-stream", progress=None, rate_limiter=None, lane=None):
    if method.upper() in {"PUT", "POST"}:
        return request_stream(url, method, body, content_type, progress or (lambda _sent: None), rate_limiter, lane)
    request = urllib.request.Request(
        url,
        data=body,
        method=method,
        headers=request_headers(content_type, len(body)),
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return response.read()
    except urllib.error.HTTPError as error:
        raise relay_http_error(error.code, error.read(MAX_RELAY_REPLY)) from error


def request_stream(url, method, body, content_type, progress, rate_limiter=None, lane=None):
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise RuntimeError("chunk upload URL must start with http:// or https://")
    path = urllib.parse.urlunsplit(("", "", parsed.path or "/", parsed.query, ""))
    connection_type = http.client.HTTPSConnection if parsed.scheme == "https" else http.client.HTTPConnection
    source_address = (lane["address"], 0) if lane and lane.get("address") else None
    connection = connection_type(parsed.hostname, parsed.port, timeout=CHUNK_CONNECT_TIMEOUT_SECONDS, source_address=source_address)
    connection._create_connection = create_ipv4_connection
    try:
        connection.connect()
        if connection.sock:
            connection.sock.settimeout(CHUNK_PROGRESS_TIMEOUT_SECONDS)
        connection.putrequest(method, path)
        for name, value in request_headers(content_type, len(body), lane).items():
            connection.putheader(name, value)
        connection.endheaders()
        view = memoryview(body)
        sent = 0
        block_size = stream_block_size(rate_limiter)
        while sent < len(view):
            next_sent = min(sent + block_size, len(view))
            block = view[sent:next_sent]
            if rate_limiter:
                rate_limiter.wait(len(block))
            connection.send(block)
            sent = next_sent
            progress(sent)
        response = connection.getresponse()
        if not 200 <= response.status < 300:
            detail = b""
            if response.status == 409:
                try:
                    detail = response.read(MAX_RELAY_REPLY)
                except (OSError, http.client.HTTPException):
                    pass
            raise relay_http_error(response.status, detail)
        try:
            detail = response.read(MAX_RELAY_REPLY + 1)
        except (OSError, http.client.HTTPException) as error:
            raise UnconfirmedRelay("Incomplete FRAME acknowledgement. Photo kept for retry.") from error
        if len(detail) > MAX_RELAY_REPLY:
            raise UnconfirmedRelay("Unexpected FRAME acknowledgement. Photo kept for retry.")
        return detail
    except (TimeoutError, socket.timeout) as error:
        raise RuntimeError(f"chunk upload stalled on {lane_label(lane)}") from error
    finally:
        connection.close()


def create_ipv4_connection(address, timeout=socket._GLOBAL_DEFAULT_TIMEOUT, source_address=None):
    host, port = address
    last_error = None
    for family, socktype, protocol, _canonname, socket_address in ipv4_socket_addresses(host, port):
        connection = socket.socket(family, socktype, protocol)
        try:
            if timeout is not socket._GLOBAL_DEFAULT_TIMEOUT:
                connection.settimeout(timeout)
            if source_address:
                connection.bind(source_address)
            connection.connect(socket_address)
            return connection
        except OSError as error:
            last_error = error
            connection.close()
    raise last_error or OSError(f"No IPv4 address found for {host}")


def ipv4_socket_addresses(host, port):
    return socket.getaddrinfo(host, port, socket.AF_INET, socket.SOCK_STREAM)


def request_headers(content_type, length, lane=None):
    headers = {
        "Authorization": f"Bearer {CHUNK_UPLOAD_TOKEN}",
        "Content-Type": content_type,
        "Content-Length": str(length),
        "Accept": "application/json",
        "User-Agent": "FRAME-Belabox-Agent/0.5 chunk-uploader",
    }
    if lane:
        headers["X-FRAME-Egress-Name"] = lane.get("name", "")
        headers["X-FRAME-Egress-Address"] = lane.get("address", "")
    return headers


def healthy_egress_lanes():
    try:
        with EGRESS_STATUS_PATH.open("r", encoding="utf-8") as handle:
            status = json.load(handle)
    except Exception:
        return []
    lanes = status.get("lanes", []) if isinstance(status, dict) else []
    healthy = []
    for lane in lanes:
        if not isinstance(lane, dict):
            continue
        if lane.get("state") != "healthy":
            continue
        address = str(lane.get("address") or "")
        try:
            ipaddress.ip_address(address)
        except Exception:
            continue
        healthy.append({
            "name": str(lane.get("name") or ""),
            "address": address,
            "route_dev": str(lane.get("route_dev") or ""),
            "route_src": str(lane.get("route_src") or ""),
        })
    return healthy


def lane_label(lane):
    if not lane:
        return "default route"
    return f"{lane.get('name') or 'egress'} {lane.get('address') or ''}".strip()


def lane_status(lanes):
    return [{"name": lane.get("name", ""), "address": lane.get("address", ""), "state": "healthy"} for lane in lanes]


def start_ftp_receiver():
    try:
        from pyftpdlib.authorizers import DummyAuthorizer
        from pyftpdlib.handlers import FTPHandler
        from pyftpdlib.servers import FTPServer
    except Exception as error:
        write_status(state="failed", status_text="FTP receiver dependency missing", last_error=str(error)[:160])
        raise

    authorizer = DummyAuthorizer()
    authorizer.add_user(CAMERA_USERNAME, CAMERA_PASSWORD, str(UPLOAD_DIR), perm="elradfmwMT")
    handler = FTPHandler
    handler.authorizer = authorizer
    handler.banner = "FRAME Belabox FTP ready"
    server = FTPServer((CAMERA_HOST, CAMERA_PORT), handler)
    thread = threading.Thread(target=server.serve_forever, kwargs={"timeout": 1, "blocking": True}, daemon=True)
    thread.start()
    return server


def main():
    if transfer_mode() == "direct_ftp" and not (HOST and USERNAME and PASSWORD):
        write_status(state="failed", status_text="Missing FRAME FTP credentials", last_error="FRAME FTP credentials are not configured")
        raise SystemExit(2)
    if not CAMERA_USERNAME or not CAMERA_PASSWORD:
        write_status(state="failed", status_text="Missing camera FTP credentials", last_error="Camera FTP credentials are not configured")
        raise SystemExit(2)
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    READY_DIR.mkdir(parents=True, exist_ok=True)
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    INFLIGHT_DIR.mkdir(parents=True, exist_ok=True)
    start_ftp_receiver()
    threading.Thread(target=preprocess_loop, daemon=True).start()
    write_status(status_text=f"Camera FTP ready on port {CAMERA_PORT}")
    while True:
        stage_uploads()
        processed = list_images(PROCESSED_DIR)
        relay = transfer_mode() == "chunked_https"
        photo, deferred = relay_retries.select(processed, relay)
        if photo:
            if relay:
                upload_chunked(photo, prepared=True)
            else:
                upload_direct_ftp(photo, prepared=True)
        elif deferred:
            path, result = deferred
            write_status(
                state="failed", status_text="Saved for retry", spool_file=path.name,
                file=result["file"], transfer_id=result["transfer_id"], journey_id=result["journey_id"],
                last_error=result["error"], last_result=result,
            )
            time.sleep(IDLE_SECONDS)
        else:
            waiting = list_images(READY_DIR)
            write_status(
                state="queued" if waiting else "idle",
                status_text="Waiting for pre-processing" if waiting else "Idle",
            )
            time.sleep(IDLE_SECONDS)


def self_test():
    global UPLOAD_DIR, READY_DIR, PROCESSED_DIR, INFLIGHT_DIR
    settings = processing_settings({"image_processing": {
        "enabled": True,
        "long_edge_px": "1600",
        "jpeg_quality": "85",
        "max_output_mb": "2.5",
    }})
    assert settings == {"enabled": True, "long_edge_px": 1600, "jpeg_quality": 85, "max_output_mb": 2.5}
    assert processing_settings({"image_processing": {"long_edge_px": "13000"}})["long_edge_px"] == 0
    assert processing_settings({"image_processing": {"enabled": True, "max_output_mb": "2"}})["long_edge_px"] == 0
    assert upload_name_for(Path("photo.png"), {"enabled": True}) == "photo.jpg"
    assert upload_name_for(Path("photo.jpeg"), {"enabled": True}) == "photo.jpeg"
    assert {".heic", ".heif"}.issubset(EXTENSIONS)
    test_journey = "a" * 32
    enveloped_png = journey_filename(test_journey, "Camera Photo.png")
    assert journey_parts(enveloped_png) == (test_journey, "Camera Photo.png")
    assert original_name_for(upload_name_for(Path(enveloped_png), {"enabled": True})) == "Camera Photo.jpg"
    assert journey_filename(test_journey, enveloped_png) == enveloped_png
    uploading_name, remote_name = ftp_remote_names(test_journey, "photo.jpg")
    assert uploading_name == f"{remote_name}.uploading"
    assert journey_parts(remote_name) == (test_journey, "photo.jpg")
    assert prepare_upload(Path("photo.jpg"), {"enabled": False}) == (Path("photo.jpg"), "photo.jpg", None, None)
    assert list(quality_steps(47)) == [47, 42, 40]
    command = imagemagick_command("convert", Path("photo.jpg"), Path("out.jpg"), {"long_edge_px": 1600}, 85)
    assert "-resize" in command
    assert "-thumbnail" not in command
    assert command[command.index("-orient") + 1] == "TopLeft"
    assert "-resize" not in imagemagick_command("convert", Path("photo.jpg"), Path("out.jpg"), {"long_edge_px": 0}, 85)
    assert "50%" in imagemagick_command("convert", Path("photo.jpg"), Path("out.jpg"), {"long_edge_px": 0}, 85, 50)
    assert next_scale_percent(100, 4 * 1024 * 1024, 1024 * 1024) == 47
    assert chunk_parallel_uploads({"chunk_parallel_uploads": "3"}) == 3
    assert chunk_parallel_uploads({"chunk_parallel_uploads": "9"}) == CHUNK_PARALLEL_UPLOADS
    assert chunk_upload_kbps({"chunk_upload_kbps": "512"}) == 512
    assert chunk_upload_kbps({"chunk_upload_kbps": "-1"}) == CHUNK_UPLOAD_KBPS
    assert chunk_upload_url({"chunk_upload_url": "https://example.test/chunks"}) == "https://example.test/chunks"
    assert chunk_upload_url({"chunk_upload_url": "ftp://example.test/chunks"}) == ""
    assert chunk_offset({"index": 2}, 4096) == 8192
    assert all(entry[0] == socket.AF_INET for entry in ipv4_socket_addresses("127.0.0.1", 443))

    original_dirs = (UPLOAD_DIR, READY_DIR, PROCESSED_DIR, INFLIGHT_DIR)
    with tempfile.TemporaryDirectory() as root:
        UPLOAD_DIR = Path(root) / "incoming"
        READY_DIR = Path(root) / "ready"
        PROCESSED_DIR = Path(root) / "processed"
        INFLIGHT_DIR = Path(root) / "inflight"
        for directory in [UPLOAD_DIR, READY_DIR, PROCESSED_DIR, INFLIGHT_DIR]:
            directory.mkdir(parents=True, exist_ok=True)
        sample = READY_DIR / "photo.jpg"
        sample.write_bytes(b"jpeg")
        assert not is_stable(sample)
        old_time = time.time() - STABLE_SECONDS - 1
        os.utime(sample, (old_time, old_time))
        assert is_stable(sample)
        sample, journey_id, original_name = ensure_journey_path(sample)
        assert original_name == "photo.jpg"
        assert ensure_journey_path(sample)[1] == journey_id
        target, warning = prepare_preprocessed_upload(sample, {"enabled": False})
        assert warning is None
        assert target.parent == PROCESSED_DIR
        assert journey_parts(target.name) == (journey_id, "photo.jpg")
        assert target.exists()
        manifest = build_manifest(target, transfer_id_for(target), 1024, original_name_for(target.name), journey_id)
        assert manifest["journey_id"] == journey_id
        assert manifest["filename"] == "photo.jpg"
        assert queue_count() == 1
    UPLOAD_DIR, READY_DIR, PROCESSED_DIR, INFLIGHT_DIR = original_dirs
    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        older = root / "older.jpg"
        newer = root / "newer.jpg"
        older.write_text("older", encoding="utf-8")
        newer.write_text("newer", encoding="utf-8")
        os.utime(older, (1, 1))
        os.utime(newer, (2, 2))
        assert [path.name for path in list_images(root)] == ["older.jpg", "newer.jpg"]


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        self_test()
    else:
        main()
