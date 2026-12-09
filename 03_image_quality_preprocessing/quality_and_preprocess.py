import cv2
import numpy as np

def evaluate_image_quality(image_bgr: np.ndarray) -> dict:
    """
    Independent Image Quality Assessment Engine covering all 8 clinical mobile checks:
    1. Blur detection
    2. Low-light detection
    3. Overexposure detection
    4. Underexposure detection
    5. Resolution check
    6. Occlusion detection
    7. Excessive background detection
    8. Lesion visibility
    """
    h, w = image_bgr.shape[:2]
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)

    blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    brightness = float(np.mean(gray))
    contrast = float(np.std(gray))

    # Occlusion check (dark hair/finger/border artifact ratio)
    dark_pixel_ratio = float(np.mean(gray < 28)) * 100.0

    # Center lesion prominence vs outer border background ratio
    ch1, ch2 = int(h * 0.2), int(h * 0.8)
    cw1, cw2 = int(w * 0.2), int(w * 0.8)
    center_sat = float(np.mean(hsv[ch1:ch2, cw1:cw2, 1]))
    border_mask = np.ones((h, w), dtype=bool)
    border_mask[ch1:ch2, cw1:cw2] = False
    border_sat = float(np.mean(hsv[:, :, 1][border_mask])) if np.any(border_mask) else center_sat
    lesion_prominence = abs(center_sat - border_sat) + (contrast * 0.35)

    checks = [
        {
            "name": "Blur Detection",
            "passed": blur_score >= 40.0,
            "value": f"Sharpness {round(blur_score, 1)}",
            "detail": "Sharp focus" if blur_score >= 40.0 else "Motion/focus blur detected"
        },
        {
            "name": "Low-Light Detection",
            "passed": brightness >= 55.0,
            "value": f"Luminance {round(brightness, 1)}/255",
            "detail": "Adequate ambient light" if brightness >= 55.0 else "Low-light environment detected"
        },
        {
            "name": "Overexposure Detection",
            "passed": brightness <= 220.0,
            "value": f"Peak Mean {round(brightness, 1)}",
            "detail": "Balanced highlights" if brightness <= 220.0 else "Overexposed / flash glare detected"
        },
        {
            "name": "Underexposure Detection",
            "passed": brightness >= 38.0,
            "value": f"Shadow Floor {round(brightness, 1)}",
            "detail": "No severe shadow clipping" if brightness >= 38.0 else "Severely underexposed frame"
        },
        {
            "name": "Resolution Check",
            "passed": (w >= 160 and h >= 160),
            "value": f"{w} x {h} px",
            "detail": "Meets minimum spatial detail" if (w >= 160 and h >= 160) else "Low resolution (<160px)"
        },
        {
            "name": "Occlusion Detection",
            "passed": dark_pixel_ratio < 22.0,
            "value": f"{round(dark_pixel_ratio, 1)}% dark artifact",
            "detail": "Clear unobstructed skin field" if dark_pixel_ratio < 22.0 else "Possible hair/finger/shadow occlusion"
        },
        {
            "name": "Excessive Background Detection",
            "passed": lesion_prominence >= 12.0,
            "value": f"Focus Ratio {round(lesion_prominence, 1)}",
            "detail": "Lesion well-framed in center" if lesion_prominence >= 12.0 else "Excessive surrounding background; move closer"
        },
        {
            "name": "Lesion Visibility",
            "passed": contrast >= 20.0,
            "value": f"Contrast SD {round(contrast, 1)}",
            "detail": "Distinct lesion boundary contrast" if contrast >= 20.0 else "Low contrast / faint lesion visibility"
        },
    ]

    failed_checks = [c["detail"] for c in checks if not c["passed"]]
    passed_count = sum(1 for c in checks if c["passed"])

    if passed_count >= 7 and blur_score >= 60.0:
        verdict = "Good Quality"
    elif passed_count >= 5 and blur_score >= 30.0:
        verdict = "Acceptable Quality"
    else:
        verdict = "Poor Quality"

    return {
        "quality_verdict": verdict,
        "passed_count": passed_count,
        "total_checks": len(checks),
        "resolution": f"{w}x{h}",
        "blur_laplacian_score": round(blur_score, 2),
        "brightness_mean": round(brightness, 2),
        "contrast_std": round(contrast, 2),
        "detected_issues": failed_checks,
        "checks": checks,
    }

def preprocess_dermatology_image(image_bgr: np.ndarray, target_size: int = 224) -> np.ndarray:
    resized = cv2.resize(image_bgr, (target_size, target_size), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (9, 9))
    blackhat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, kernel)
    _, hair_mask = cv2.threshold(blackhat, 15, 255, cv2.THRESH_BINARY)
    hair_cleaned = cv2.inpaint(resized, hair_mask, 1, cv2.INPAINT_TELEA)

    lab = cv2.cvtColor(hair_cleaned, cv2.COLOR_BGR2LAB)
    l_ch, a_ch, b_ch = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l_norm = clahe.apply(l_ch)
    enhanced_bgr = cv2.cvtColor(cv2.merge((l_norm, a_ch, b_ch)), cv2.COLOR_LAB2BGR)
    denoised_bgr = cv2.bilateralFilter(enhanced_bgr, d=5, sigmaColor=35, sigmaSpace=35)
    return denoised_bgr