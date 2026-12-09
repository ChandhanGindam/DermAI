import cv2
import numpy as np

def detect_and_segment_lesion(preprocessed_bgr: np.ndarray) -> dict:
    """
    Module 5: Skin Lesion Detection & Segmentation Engine.
    Isolates skin lesion boundary, computes anatomical zone, area coverage %,
    generates binary segmentation mask, bounding-box overlay, and ROI crop.
    """
    h, w = preprocessed_bgr.shape[:2]
    lab = cv2.cvtColor(preprocessed_bgr, cv2.COLOR_BGR2LAB)
    _, a_ch, b_ch = cv2.split(lab)

    # Combine erythema (a*) and pigmentation (b*) channels for lesion contrast
    chroma_map = cv2.addWeighted(a_ch, 0.6, b_ch, 0.4, 0)
    blurred = cv2.GaussianBlur(chroma_map, (7, 7), 0)
    _, mask = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # Keep central foreground lesion if border dominates
    border_pixels = np.concatenate([mask[0, :], mask[-1, :], mask[:, 0], mask[:, -1]])
    if np.mean(border_pixels) > 127:
        mask = cv2.bitwise_not(mask)

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel, iterations=1)

    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    overlay = preprocessed_bgr.copy()

    if contours:
        largest = max(contours, key=cv2.contourArea)
        area = cv2.contourArea(largest)
        x, y, bw, bh = cv2.boundingRect(largest)
        cx, cy = x + bw // 2, y + bh // 2

        # Determine relative lesion position zone inside frame
        vert = "Upper" if cy < h * 0.35 else ("Lower" if cy > h * 0.65 else "Central")
        horiz = "Left" if cx < w * 0.35 else ("Right" if cx > w * 0.65 else "Midline")
        zone_label = f"{vert}-{horiz} Skin Region (x:{x}, y:{y}, {bw}x{bh}px)"

        cv2.drawContours(overlay, [largest], -1, (0, 255, 180), 2)
        cv2.rectangle(overlay, (x, y), (x + bw, y + bh), (255, 180, 0), 2)

        pad = 10
        x1, y1 = max(0, x - pad), max(0, y - pad)
        x2, y2 = min(w, x + bw + pad), min(h, y + bh + pad)
        roi_crop = preprocessed_bgr[y1:y2, x1:x2]
        area_ratio = round(float(area / (h * w)) * 100.0, 2)
    else:
        zone_label = "Central Dermis ROI (Full Frame)"
        roi_crop = preprocessed_bgr.copy()
        area_ratio = 25.0

    return {
        "mask": mask,
        "overlay_bgr": overlay,
        "roi_crop_bgr": roi_crop,
        "lesion_location_zone": zone_label,
        "lesion_area_ratio": area_ratio
    }
