import importlib
from sqlalchemy.orm import Session

_role_tables = importlib.import_module("01_database.role_tables")
PatientRecord = _role_tables.PatientRecord
ClinicianRecord = _role_tables.ClinicianRecord
ResearcherRecord = _role_tables.ResearcherRecord
DataScientistRecord = _role_tables.DataScientistRecord
LesionCaseRecord = _role_tables.LesionCaseRecord
ModelArtifactRegistry = _role_tables.ModelArtifactRegistry
GovernanceAuditLog = _role_tables.GovernanceAuditLog

ROLE_TABLE_MAP = {
    "patient": (PatientRecord, "patient_uid"),
    "doctor": (ClinicianRecord, "clinician_uid"),
    "researcher": (ResearcherRecord, "researcher_uid"),
    "data_scientist": (DataScientistRecord, "scientist_uid"),
}


def record_audit_event(db: Session, admin_uid: int, action_code: str, table_name: str, target_uid: int, notes: str):
    log = GovernanceAuditLog(
        admin_uid=admin_uid,
        action_code=action_code,
        affected_table=table_name,
        affected_record_uid=target_uid,
        action_notes=notes
    )
    db.add(log)
    db.commit()


def admin_verify_professional(db: Session, admin_uid: int, role: str, target_uid: int, approve: bool = True):
    """Power 1: Approve or revoke verification for Doctors, Researchers, and Data Scientists."""
    if role not in ["doctor", "researcher", "data_scientist"]:
        raise ValueError("Role does not require professional verification.")
    model_cls, pk_field = ROLE_TABLE_MAP[role]
    user = db.query(model_cls).filter(getattr(model_cls, pk_field) == target_uid).first()
    if not user:
        raise ValueError("User record not found.")
    user.admin_verified = approve
    db.commit()
    record_audit_event(db, admin_uid, "VERIFY_PROFESSIONAL", model_cls.__tablename__, target_uid, f"Verified={approve}")
    return {"status": "updated", "role": role, "uid": target_uid, "admin_verified": approve}


def admin_toggle_user_status(db: Session, admin_uid: int, role: str, target_uid: int, active: bool):
    """Power 2: Suspend or reactivate any user across all isolated role tables."""
    if role not in ROLE_TABLE_MAP:
        raise ValueError("Invalid role specified.")
    model_cls, pk_field = ROLE_TABLE_MAP[role]
    user = db.query(model_cls).filter(getattr(model_cls, pk_field) == target_uid).first()
    if not user:
        raise ValueError("User record not found.")
    user.account_active = active
    db.commit()
    record_audit_event(db, admin_uid, "TOGGLE_ACCOUNT_STATUS", model_cls.__tablename__, target_uid, f"Active={active}")
    return {"status": "updated", "role": role, "uid": target_uid, "account_active": active}


def admin_assign_patient_to_doctor(db: Session, admin_uid: int, patient_uid: int, clinician_uid: int):
    """Power 3: Route/assign a patient to a verified dermatologist."""
    patient = db.query(PatientRecord).filter(PatientRecord.patient_uid == patient_uid).first()
    doctor = db.query(ClinicianRecord).filter(ClinicianRecord.clinician_uid == clinician_uid).first()
    if not patient or not doctor:
        raise ValueError("Patient or Clinician ID not found.")
    patient.assigned_clinician_uid = clinician_uid
    db.commit()
    record_audit_event(db, admin_uid, "ASSIGN_CLINICIAN", "patients_registry", patient_uid, f"Assigned Doctor UID {clinician_uid}")
    return {"status": "assigned", "patient_uid": patient_uid, "clinician_uid": clinician_uid}


def admin_switch_production_model(db: Session, admin_uid: int, artifact_uid: int):
    """Power 4: Promote or roll back the active production AI ensemble model."""
    target_model = db.query(ModelArtifactRegistry).filter(ModelArtifactRegistry.artifact_uid == artifact_uid).first()
    if not target_model:
        raise ValueError("Model artifact not found.")
    db.query(ModelArtifactRegistry).update({ModelArtifactRegistry.is_live_production: False})
    target_model.is_live_production = True
    db.commit()
    record_audit_event(db, admin_uid, "SWITCH_PRODUCTION_MODEL", "model_artifacts_registry", artifact_uid, f"Activated {target_model.bundle_name} ({target_model.version_code})")
    return {"status": "activated", "active_model": target_model.bundle_name, "version": target_model.version_code}


def admin_get_platform_overview(db: Session) -> dict:
    """Power 5: Full platform health, role counts, case analytics, user directory, and audit trail."""
    return {
        "role_counts": {
            "patients": db.query(PatientRecord).count(),
            "doctors": db.query(ClinicianRecord).count(),
            "researchers": db.query(ResearcherRecord).count(),
            "data_scientists": db.query(DataScientistRecord).count(),
        },
        "total_lesion_cases": db.query(LesionCaseRecord).count(),
        "models_registered": db.query(ModelArtifactRegistry).count(),
        "users_directory": {
            "patients": [{"uid": p.patient_uid, "name": p.full_name, "email": p.email, "active": p.account_active, "doctor_uid": p.assigned_clinician_uid} for p in db.query(PatientRecord).all()],
            "doctors": [{"uid": d.clinician_uid, "name": d.full_name, "email": d.email, "verified": d.admin_verified, "active": d.account_active} for d in db.query(ClinicianRecord).all()],
            "data_scientists": [{"uid": s.scientist_uid, "name": s.full_name, "email": s.email, "verified": s.admin_verified, "active": s.account_active} for s in db.query(DataScientistRecord).all()],
        },
        "models": [
            {
                "artifact_uid": m.artifact_uid,
                "bundle_name": m.bundle_name,
                "version_code": m.version_code,
                "train_accuracy": m.train_accuracy,
                "test_accuracy": m.test_accuracy,
                "is_live_production": m.is_live_production
            }
            for m in db.query(ModelArtifactRegistry).all()
        ],
        "recent_audit_logs": [
            {
                "audit_uid": l.audit_uid,
                "action_code": l.action_code,
                "affected_table": l.affected_table,
                "affected_record_uid": l.affected_record_uid,
                "notes": l.action_notes,
                "logged_at": str(l.logged_at)
            }
            for l in db.query(GovernanceAuditLog).order_by(GovernanceAuditLog.logged_at.desc()).limit(15).all()
        ]
    }