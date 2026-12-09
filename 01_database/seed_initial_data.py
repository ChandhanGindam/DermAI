import hashlib
from .db_config import engine, SessionLocal, Base
from .role_tables import ModelArtifactRegistry

def hash_secret(raw_password: str) -> str:
    return hashlib.sha256(f"dermai_salt_{raw_password}".encode()).hexdigest()

def initialize_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if not db.query(ModelArtifactRegistry).first():
            model_entry = ModelArtifactRegistry(
                bundle_name="DermAI-TriFusion-Ensemble",
                version_code="v3.0-prod",
                architecture_summary="MobileNetV2 + ResNet-50 + Swin-Transformer Embedding Fusion",
                checkpoint_dir="saved_models/ensemble_fusion",
                train_accuracy=81.40,
                test_accuracy=77.68,
                balanced_accuracy=76.92,
                macro_f1_score=76.15,
                is_live_production=True
            )
            db.add(model_entry)
            db.commit()
        print("Database initialized with clean empty user tables.")
    finally:
        db.close()

if __name__ == "__main__":
    initialize_database()