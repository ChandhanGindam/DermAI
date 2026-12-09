from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from .db_config import Base


class PatientRecord(Base):
    """Module 1 & 2: Isolated Patient Profile & Clinical History Table."""
    __tablename__ = "patients_registry"

    patient_uid = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    password_digest = Column(String(255), nullable=False)
    age_years = Column(Integer, nullable=True)
    biological_sex = Column(String(24), nullable=True)
    fitzpatrick_skin_type = Column(String(20), default="Type III")
    prior_medical_history = Column(Text, default="No prior dermatological history")
    known_allergies = Column(Text, default="None reported")
    assigned_clinician_uid = Column(Integer, ForeignKey("clinicians_registry.clinician_uid"), nullable=True)
    account_active = Column(Boolean, default=True)
    registered_on = Column(DateTime, default=datetime.utcnow)

    clinician = relationship("ClinicianRecord", back_populates="assigned_patients")
    lesion_cases = relationship("LesionCaseRecord", back_populates="patient")


class ClinicianRecord(Base):
    """Module 1 & 2: Isolated Dermatologist / Clinician Table."""
    __tablename__ = "clinicians_registry"

    clinician_uid = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    password_digest = Column(String(255), nullable=False)
    medical_council_id = Column(String(80), unique=True, nullable=False)
    specialty = Column(String(100), default="Clinical Dermatology")
    hospital_affiliation = Column(String(150), default="DermAI Partner Clinic")
    admin_verified = Column(Boolean, default=False)
    account_active = Column(Boolean, default=True)
    registered_on = Column(DateTime, default=datetime.utcnow)

    assigned_patients = relationship("PatientRecord", back_populates="clinician")
    reviewed_cases = relationship("LesionCaseRecord", back_populates="reviewing_clinician")


class ResearcherRecord(Base):
    """Module 1: Isolated Medical Researcher Table."""
    __tablename__ = "researchers_registry"

    researcher_uid = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    password_digest = Column(String(255), nullable=False)
    institution_name = Column(String(150), nullable=False)
    research_focus = Column(String(150), default="Dermoscopic Pattern Epidemiology")
    admin_verified = Column(Boolean, default=False)
    account_active = Column(Boolean, default=True)
    registered_on = Column(DateTime, default=datetime.utcnow)


class DataScientistRecord(Base):
    """Module 1 & 10: Isolated Data Scientist / ML Engineer Table."""
    __tablename__ = "data_scientists_registry"

    scientist_uid = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    password_digest = Column(String(255), nullable=False)
    ml_domain = Column(String(120), default="Multimodal Vision & Ensemble Learning")
    model_publish_privilege = Column(Boolean, default=True)
    admin_verified = Column(Boolean, default=False)
    account_active = Column(Boolean, default=True)
    registered_on = Column(DateTime, default=datetime.utcnow)

    deployed_models = relationship("ModelArtifactRegistry", back_populates="author")


class AdministratorRecord(Base):
    """Module 1 & 13: Isolated System Administrator Table."""
    __tablename__ = "administrators_registry"

    admin_uid = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    password_digest = Column(String(255), nullable=False)
    privilege_tier = Column(String(40), default="ROOT_GOVERNOR")
    account_active = Column(Boolean, default=True)
    registered_on = Column(DateTime, default=datetime.utcnow)

    governance_logs = relationship("GovernanceAuditLog", back_populates="admin")


class LesionCaseRecord(Base):
    """Modules 2-9 & 14-16: End-to-End Skin Analysis Case & Follow-Up History."""
    __tablename__ = "lesion_cases_registry"

    case_uid = Column(Integer, primary_key=True, index=True)
    patient_uid = Column(Integer, ForeignKey("patients_registry.patient_uid"), nullable=False)
    reviewing_clinician_uid = Column(Integer, ForeignKey("clinicians_registry.clinician_uid"), nullable=True)

    raw_image_uri = Column(String(255), nullable=False)
    preprocessed_image_uri = Column(String(255), nullable=True)
    segmentation_mask_uri = Column(String(255), nullable=True)
    roi_crop_uri = Column(String(255), nullable=True)
    gradcam_overlay_uri = Column(String(255), nullable=True)

    anatomical_site = Column(String(80), default="Forearm / Extremity")
    lesion_location_zone = Column(String(80), default="Central Dermis ROI")
    lesion_area_ratio = Column(Float, default=0.0)

    # Module 3 & 11: Quality Assessment
    quality_verdict = Column(String(40), default="Good Quality")
    blur_laplacian_score = Column(Float, default=0.0)
    brightness_mean = Column(Float, default=0.0)
    contrast_std = Column(Float, default=0.0)

    # Module 6 & 7: Ensemble Classification
    predicted_disease = Column(String(80), nullable=True)
    confidence_pct = Column(Float, nullable=True)
    top_predictions_json = Column(Text, nullable=True)
    model_bundle_version = Column(String(80), default="DermAI-TriFusion-v3.0")

    # Module 8: Risk & Consultation Scale (1 = Good -> 10 = Consult Doctor)
    severity_tier = Column(String(40), default="Low Risk")
    consultation_scale_score = Column(Integer, default=2)
    consultation_verdict = Column(String(80), default="Good - Routine Self-Monitoring")

    # Module 2 & 16: Clinician Notes & Follow-Up
    clinician_remarks = Column(Text, nullable=True)
    prescribed_care_plan = Column(Text, nullable=True)
    case_status = Column(String(40), default="Awaiting Clinician Review")
    captured_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("PatientRecord", back_populates="lesion_cases")
    reviewing_clinician = relationship("ClinicianRecord", back_populates="reviewed_cases")


class ModelArtifactRegistry(Base):
    """Module 10 & 18: Model Versioning & Admin Production Control."""
    __tablename__ = "model_artifacts_registry"

    artifact_uid = Column(Integer, primary_key=True, index=True)
    bundle_name = Column(String(100), nullable=False)
    version_code = Column(String(40), nullable=False)
    architecture_summary = Column(String(180), nullable=False)
    checkpoint_dir = Column(String(255), nullable=False)
    train_accuracy = Column(Float, nullable=True)
    test_accuracy = Column(Float, nullable=True)
    balanced_accuracy = Column(Float, nullable=True)
    macro_f1_score = Column(Float, nullable=True)
    created_by_scientist_uid = Column(Integer, ForeignKey("data_scientists_registry.scientist_uid"), nullable=True)
    is_live_production = Column(Boolean, default=False)
    registered_at = Column(DateTime, default=datetime.utcnow)

    author = relationship("DataScientistRecord", back_populates="deployed_models")


class GovernanceAuditLog(Base):
    """Module 1 & 13: Immutable Admin Action & Security Audit Trail."""
    __tablename__ = "governance_audit_logs"

    audit_uid = Column(Integer, primary_key=True, index=True)
    admin_uid = Column(Integer, ForeignKey("administrators_registry.admin_uid"), nullable=False)
    action_code = Column(String(80), nullable=False)
    affected_table = Column(String(60), nullable=False)
    affected_record_uid = Column(Integer, nullable=False)
    action_notes = Column(Text, nullable=True)
    logged_at = Column(DateTime, default=datetime.utcnow)

    admin = relationship("AdministratorRecord", back_populates="governance_logs")
