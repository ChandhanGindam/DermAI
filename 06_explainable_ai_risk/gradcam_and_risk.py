import cv2
import numpy as np
import torch

CLINICAL_RISK_MATRIX = {
    "MEL": ("High Risk", 9, "Urgent - Consult Dermatologist Immediately"),
    "SCC": ("High Risk", 8, "High Priority - Specialist Biopsy Evaluation Recommended"),
    "BCC": ("Moderate-High Risk", 7, "Consult Dermatologist Within 1-2 Weeks"),
    "ACK": ("Moderate Risk", 6, "Moderate - Schedule Preventive Dermatology Check"),
    "SEK": ("Low Risk", 3, "Good / Benign Pattern - Routine Skin Monitoring"),
    "NEV": ("Low Risk", 2, "Good / Benign Pattern - Annual Skin Check")
}

def generate_explainable_heatmap(image_bgr: np.ndarray, model=None, input_tensor=None) -> np.ndarray:
    """
    Module 9: Explainable AI (Grad-CAM / Saliency Attention Overlay).
    Computes activation gradients from the ResNet-50 convolutional block when weights are loaded,
    or falls back to lesion-salient chromatic activation map if running in cold-start mode.
    """
    h, w = image_bgr.shape[:2]
    cam_map = None

    if model is not None and input_tensor is not None:
        try:
            activations, gradients = [], []
            target_layer = model.resnet.layer4[-1]

            fwd_handle = target_layer.register_forward_hook(lambda m, i, o: activations.append(o))
            bwd_handle = target_layer.register_full_backward_hook(lambda m, gi, go: gradients.append(go[0]))

            model.eval()
            output = model(input_tensor)
            pred_idx = output.argmax(dim=1).item()
            model.zero_grad()
            output[0, pred_idx].backward()

            fwd_handle.remove()
            bwd_handle.remove()

            grads = gradients[0].mean(dim=(2, 3), keepdim=True)
            weighted_acts = (grads * activations[0]).sum(dim=1).squeeze().detach().cpu().numpy()
            weighted_acts = np.maximum(weighted_acts, 0)
            if weighted_acts.max() > 0:
                cam_map = cv2.resize(weighted_acts / weighted_acts.max(), (w, h))
        except Exception:
            cam_map = None

    if cam_map is None:
        lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
        _, a_ch, b_ch = cv2.split(lab)
        sal = cv2.GaussianBlur(cv2.addWeighted(a_ch, 0.65, b_ch, 0.35, 0), (15, 15), 0)
        cam_map = cv2.normalize(sal.astype(np.float32), None, 0.0, 1.0, cv2.NORM_MINMAX)

    heatmap_uint8 = np.uint8(255 * cam_map)
    heatmap_color = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)
    overlay = cv2.addWeighted(image_bgr, 0.58, heatmap_color, 0.42, 0)
    return overlay

def compute_severity_and_consultation_scale(disease_code: str, confidence_pct: float, quality_verdict: str) -> dict:
    """
    Module 8: Severity & Risk Assessment + Good-to-Doctor-Consultation Scale (1-10).
    """
    base_risk, base_scale, base_verdict = CLINICAL_RISK_MATRIX.get(
        disease_code, ("Requires Clinical Review", 6, "Consult Dermatologist for Verification")
    )

    scale_score = base_scale
    if quality_verdict == "Poor Quality" or confidence_pct < 55.0:
        base_risk = "Requires Clinical Review"
        scale_score = max(scale_score, 7)
        base_verdict = "Low AI Confidence / Image Quality - Consult Dermatologist"

    return {
        "severity_tier": base_risk,
        "consultation_scale_score": scale_score,
        "consultation_scale_max": 10,
        "consultation_verdict": base_verdict,
        "clinical_disclaimer": "AI-assisted decision support only; not a standalone medical diagnosis."
    }
