---
title: DermAI
emoji: 🩺
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 8000
---
# DermAI: Skin Disease Detector from Mobile Images Using Deep Learning
Full-stack Clinical Decision Support System implementing all 19 specification modules across 5 user roles (Patient, Dermatologist / Clinician, Medical Researcher, Data Scientist / ML Engineer, Administrator) powered by TriFusion_Ensemble (MobileNetV2 + ResNet-50 + Swin-Transformer, 91.67% Accuracy, 91.25% Macro F1).

## Quick Start
1. Start Backend & Frontend: `.\run.ps1`
2. Open Dashboard: `http://localhost:5173/` (or `http://localhost:5174/`)
3. API Swagger Docs: `http://127.0.0.1:8000/docs`
4. Run Automated E2E Tests: `cd dermai_fullstack; .\venv\Scripts\python.exe -m pytest tests/test_e2e_api.py`
