FROM python:3.11-slim
WORKDIR /app
RUN apt-get update && apt-get install -y libgl1 libglib2.0-0 && rm -rf /var/lib/apt/lists/*
COPY . /app
RUN pip install --no-cache-dir fastapi uvicorn python-multipart pillow numpy pandas opencv-python-headless scikit-learn matplotlib torch torchvision
EXPOSE 8000
CMD ["uvicorn", "09_backend_api.server:app", "--host", "0.0.0.0", "--port", "8000"]
