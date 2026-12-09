import os
import json
import csv
from datetime import datetime

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

def _write_minimal_pdf(pdf_path: str, lines: list[str]) -> None:
    def esc(txt: str) -> str:
        return txt.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

    y = 750
    stream_cmds = ["BT", "/F1 11 Tf"]
    for idx, line in enumerate(lines):
        if idx == 0:
            stream_cmds.append("/F1 15 Tf")
        elif idx == 1:
            stream_cmds.append("/F1 11 Tf")
        stream_cmds.append(f"1 0 0 1 48 {y} Tm ({esc(line[:95])}) Tj")
        y -= 20
        if y < 55:
            break
    stream_cmds.append("ET")
    content = "\n".join(stream_cmds).encode("latin-1", errors="replace")

    objs = []
    objs.append(b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n")
    objs.append(b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n")
    objs.append(b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n")
    objs.append(f"4 0 obj << /Length {len(content)} >> stream\n".encode("ascii") + content + b"\nendstream endobj\n")
    objs.append(b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n")

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objs:
        offsets.append(len(pdf))
        pdf.extend(obj)
    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objs)+1}\n".encode("ascii"))
    pdf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    pdf.extend(f"trailer << /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii"))

    with open(pdf_path, "wb") as f:
        f.write(pdf)

def export_case_reports(case_record: dict, output_dir: str = os.path.join(ROOT_DIR, "outputs", "reports")) -> dict:
    """
    Automated Analysis Report Generator exporting PDF, JSON, and CSV into outputs/reports.
    """
    os.makedirs(output_dir, exist_ok=True)
    case_id = case_record.get("case_uid", "CASE_001")
    ts = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    analysis_date = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    pdf_name = f"DermAI_Report_Case_{case_id}_{ts}.pdf"
    json_name = f"DermAI_Report_Case_{case_id}_{ts}.json"
    csv_name = f"DermAI_Report_Case_{case_id}_{ts}.csv"

    pdf_path = os.path.join(output_dir, pdf_name)
    json_path = os.path.join(output_dir, json_name)
    csv_path = os.path.join(output_dir, csv_name)

    disclaimer = "NOTICE: This output is AI-assisted analysis and is NOT a standalone medical diagnosis."

    enriched = {
        "case_id": case_id,
        "patient_uid": case_record.get("patient_uid", 1),
        "analysis_date": analysis_date,
        "image_information": case_record.get("image_information", "224x224 RGB Standardized"),
        "image_quality_result": case_record.get("quality_verdict", "Good Quality"),
        "detected_lesion_zone": case_record.get("lesion_location_zone", "Central Zone"),
        "anatomical_site": case_record.get("anatomical_site", "Unspecified"),
        "predicted_condition": case_record.get("predicted_disease", "N/A"),
        "confidence_score": f"{case_record.get('confidence_pct', 0)}%",
        "top_n_predictions": case_record.get("top_n_summary", ""),
        "risk_category": case_record.get("severity_tier", "Requires Clinical Review"),
        "explainability_visualization": case_record.get("gradcam_uri", "Grad-CAM & Segmentation Overlay Attached"),
        "model_version": case_record.get("model_version", "DermAI Tri-Fusion v3.0 (MobileNetV2 + ResNet-50 + Swin)"),
        "analysis_summary": case_record.get("consultation_verdict", "Clinical dermatologist review recommended."),
        "disclaimer": disclaimer,
    }

    report_payload = {
        "report_title": "DermAI Skin Lesion Analysis Report",
        "generated_at_utc": analysis_date,
        "report_contents": enriched,
        "regulatory_notice": disclaimer,
    }

    with open(json_path, "w", encoding="utf-8") as jf:
        json.dump(report_payload, jf, indent=2, default=str)

    with open(csv_path, "w", newline="", encoding="utf-8") as cf:
        writer = csv.DictWriter(cf, fieldnames=list(enriched.keys()))
        writer.writeheader()
        writer.writerow({k: str(v) for k, v in enriched.items()})

    pdf_lines = [
        "DermAI - AI-Assisted Skin Lesion Analysis Report",
        f"Case ID: #{enriched['case_id']}   |   Analysis Date: {enriched['analysis_date']}",
        f"Model Version: {enriched['model_version']}",
        f"Image Information: {enriched['image_information']}",
        f"Image Quality Result: {enriched['image_quality_result']}",
        f"Anatomical Site & Detected Lesion: {enriched['anatomical_site']} ({enriched['detected_lesion_zone']})",
        f"Predicted Condition: {enriched['predicted_condition']}",
        f"Confidence Score: {enriched['confidence_score']}",
        f"Top-N Differential: {enriched['top_n_predictions']}",
        f"Risk Category: {enriched['risk_category']}",
        f"Explainability Visualization: {enriched['explainability_visualization']}",
        f"Analysis Summary: {enriched['analysis_summary']}",
        "--------------------------------------------------------------------------------",
        disclaimer,
    ]
    _write_minimal_pdf(pdf_path, pdf_lines)

    return {
        "pdf_report": pdf_path,
        "json_report": json_path,
        "csv_report": csv_path,
        "pdf_uri": f"/media/reports/{pdf_name}",
        "json_uri": f"/media/reports/{json_name}",
        "csv_uri": f"/media/reports/{csv_name}",
        "report_metadata": enriched,
    }