FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=8000

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    curl \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --upgrade pip && \
    pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu

COPY . /app
RUN if [ $(stat -c%s /app/saved_models/ensemble_fusion/tri_fusion_ensemble.pth 2>/dev/null || echo 0) -lt 1000000 ]; then \
      mkdir -p /app/saved_models/ensemble_fusion && \
      curl -fL "https://media.githubusercontent.com/media/ChandhanGindam/DermAI/main/saved_models/ensemble_fusion/tri_fusion_ensemble.pth" \
        -o /app/saved_models/ensemble_fusion/tri_fusion_ensemble.pth; \
    fi
RUN if [ -f requirements.txt ]; then pip install -r requirements.txt; fi && \
    pip install fastapi uvicorn[standard] sqlalchemy python-multipart pillow numpy opencv-python-headless scikit-learn timm reportlab pandas matplotlib seaborn

RUN mkdir -p /app/01_database /app/09_backend_api/media /app/media

EXPOSE 8000

CMD ["sh", "-c", "uvicorn 09_backend_api.server:app --host 0.0.0.0 --port ${PORT:-8000}"]