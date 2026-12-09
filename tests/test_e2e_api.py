import numpy as np
import cv2
from fastapi.testclient import TestClient
import importlib
app = importlib.import_module('09_backend_api.server').app

client = TestClient(app)

def _sample_png_bytes():
    img = np.full((224, 224, 3), 140, dtype=np.uint8)
    cv2.circle(img, (112, 112), 45, (45, 65, 110), -1)
    _, buf = cv2.imencode(".png", img)
    return buf.tobytes()

def test_image_quality_module11():
    res = client.post("/api/m4/quality-check", files={"file": ("lesion.png", _sample_png_bytes(), "image/png")})
    assert res.status_code == 200
    assert "quality_label" in res.json()

def test_end_to_end_analysis_and_reports_modules14_15():
    res = client.post(
        "/api/m4/analyze",
        files={"file": ("lesion.png", _sample_png_bytes(), "image/png")},
        data={
            "patient_email": "test@dermai.local",
            "patient_name": "Test Patient",
            "age": "29",
            "gender": "Male",
            "body_location": "Arm",
            "allergies": "None",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert "case_id" in body and len(body["top3"]) == 3
    cid = body["case_id"]
    assert client.get(f"/api/m4/reports/{cid}?fmt=json").status_code == 200
    assert client.get(f"/api/m4/reports/{cid}?fmt=csv").status_code == 200
    assert client.get(f"/api/m4/reports/{cid}?fmt=html").status_code == 200

def test_ml_metrics_and_registry_modules10_12_18():
    res = client.get("/api/m4/ml-metrics")
    assert res.status_code == 200
    data = res.json()
    assert len(data["benchmarks"]) >= 5
    assert len(data["registry"]) >= 5
