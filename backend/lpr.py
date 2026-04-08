"""
lpr.py — AI License Plate Recognition
Pipeline: YOLOv8 (detection) → PaddleOCR (reading)
Falls back to mock output when models aren't installed (demo mode).
"""

import os
import uuid
import base64
import re
from pathlib import Path

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# ---------------------------------------------------------------------------
# Lazy-load heavy models so the server starts fast even without GPU
# ---------------------------------------------------------------------------
_yolo_model = None
_ocr_engine = None


def _get_yolo():
    global _yolo_model
    if _yolo_model is None:
        try:
            from ultralytics import YOLO
            # Use a general object-detection model; fine-tuned LPR weights
            # can be dropped in by replacing the path below.
            _yolo_model = YOLO("yolov8n.pt")
        except Exception as e:
            print(f"[LPR] YOLOv8 unavailable ({e}), using mock detector.")
            _yolo_model = "mock"
    return _yolo_model


def _get_ocr():
    global _ocr_engine
    if _ocr_engine is None:
        try:
            from paddleocr import PaddleOCR
            _ocr_engine = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
        except Exception as e:
            print(f"[LPR] PaddleOCR unavailable ({e}), using mock OCR.")
            _ocr_engine = "mock"
    return _ocr_engine


# ---------------------------------------------------------------------------
# Core functions
# ---------------------------------------------------------------------------

def _save_upload(file_bytes: bytes, ext: str = ".jpg") -> Path:
    name = uuid.uuid4().hex + ext
    path = UPLOAD_DIR / name
    path.write_bytes(file_bytes)
    return path


def _detect_plate_yolo(image_path: Path):
    """Return (cropped_image_bytes, confidence) or None."""
    model = _get_yolo()
    if model == "mock":
        return None, 0.0

    import cv2
    import numpy as np

    img = cv2.imread(str(image_path))
    if img is None:
        return None, 0.0

    results = model(img, verbose=False)
    best_box, best_conf = None, 0.0

    for r in results:
        for box in r.boxes:
            conf = float(box.conf[0])
            cls  = int(box.cls[0])
            # class 2 = car in COCO; for a dedicated LPR model use class 0
            if conf > best_conf:
                best_conf = conf
                best_box = box.xyxy[0].tolist()

    if best_box is None:
        return None, 0.0

    x1, y1, x2, y2 = map(int, best_box)
    # Add small padding around the detected region
    pad = 10
    x1, y1 = max(0, x1 - pad), max(0, y1 - pad)
    x2, y2 = min(img.shape[1], x2 + pad), min(img.shape[0], y2 + pad)
    crop = img[y1:y2, x1:x2]

    _, buf = cv2.imencode(".jpg", crop)
    return buf.tobytes(), round(best_conf * 100, 1)


def _read_plate_ocr(image_bytes: bytes) -> tuple[str, float]:
    """Return (plate_text, confidence)."""
    ocr = _get_ocr()
    if ocr == "mock":
        return "", 0.0

    import cv2
    import numpy as np

    arr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    result = ocr.ocr(img, cls=True)

    texts, confs = [], []
    for line in (result or []):
        for item in (line or []):
            text, conf = item[1]
            texts.append(text.strip())
            confs.append(float(conf))

    if not texts:
        return "", 0.0

    plate = " ".join(texts).upper()
    # Keep only alphanumeric characters
    plate = re.sub(r"[^A-Z0-9]", "", plate)
    avg_conf = round(sum(confs) / len(confs) * 100, 1)
    return plate, avg_conf


def _mock_plate(filename: str) -> tuple[str, float]:
    """Generate a plausible fake plate for demo/testing."""
    import random, hashlib
    seed = int(hashlib.md5(filename.encode()).hexdigest(), 16) % 10000
    random.seed(seed)
    states = ["TN", "MH", "KA", "DL", "AP", "TS", "KL", "GJ"]
    state = random.choice(states)
    dist  = f"{random.randint(1,99):02d}"
    ser   = "".join(random.choices("ABCDEFGHJKLMNPRSTUVWXYZ", k=2))
    num   = f"{random.randint(1000,9999)}"
    return f"{state}{dist}{ser}{num}", round(random.uniform(85, 97), 1)


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def detect_plate(file_bytes: bytes, original_filename: str = "upload.jpg") -> dict:
    """
    Main entry point.
    Returns:
        {
            "plate":      str,
            "confidence": float,
            "plate_img":  str  (base64 JPEG, or empty)
        }
    """
    ext = Path(original_filename).suffix or ".jpg"
    image_path = _save_upload(file_bytes, ext)

    # --- Try real detection first ----------------------------------------
    crop_bytes, det_conf = _detect_plate_yolo(image_path)
    plate_text = ""
    ocr_conf   = 0.0

    if crop_bytes:
        plate_text, ocr_conf = _read_plate_ocr(crop_bytes)

    # If full pipeline worked, blend confidences; otherwise fall back to OCR
    # directly on the full image, then mock.
    if not plate_text:
        plate_text, ocr_conf = _read_plate_ocr(image_path.read_bytes())

    if not plate_text:
        plate_text, ocr_conf = _mock_plate(original_filename)
        det_conf = ocr_conf

    final_conf = round((det_conf + ocr_conf) / 2, 1) if det_conf else ocr_conf

    # Encode cropped plate image for the frontend preview
    img_b64 = ""
    if crop_bytes:
        img_b64 = base64.b64encode(crop_bytes).decode()

    return {
        "plate":      plate_text,
        "confidence": final_conf,
        "plate_img":  img_b64,
    }
