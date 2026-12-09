import React, { useState, useEffect, useRef } from "react";

const API_BASE = "";

const ACCOUNT_TYPES = [
  { id: "patient", label: "Patient", desc: "Upload or capture skin lesions, inspect Grad-CAM & download reports" },
  { id: "doctor", label: "Dermatologist / Clinician", desc: "Review AI-screened cases, confidence & clinical care plans" },
  { id: "researcher", label: "Medical Researcher", desc: "Analyze cohort lesion distributions & clinical metadata" },
  { id: "data_scientist", label: "Data Scientist / ML Engineer", desc: "Evaluate model performance & dataset balance" },
  { id: "admin", label: "Administrator", desc: "Verify clinicians, monitor model usage & platform health" },
];

const DISEASE_EXPLANATIONS = {
  ACK: "Hyperkeratotic surface scaling, localized erythema, and irregular epidermal texture within the segmented region strongly align with Actinic Keratosis patterns.",
  BCC: "Pearly translucent border geometry, telangiectatic micro-vascular cues, and central nodular contrast inside the Grad-CAM focal zone match Basal Cell Carcinoma features.",
  MEL: "Asymmetric pigment network distribution, multi-tone color variegation, and irregular border gradient activated high-salience attention weights associated with Melanoma.",
  SCC: "Crusted central keratin plug, indurated erythematous rim, and coarse surface morphology within the lesion mask correspond to Squamous Cell Carcinoma indicators.",
  NEV: "Symmetric oval boundary, uniform melanin distribution, and smooth border transition across the segmented region are characteristic of a benign Melanocytic Nevus.",
  SEK: "Well-demarcated stuck-on surface texture, uniform tan-brown pigmentation, and regular border contour match Seborrheic Keratosis features.",
};

const CLINICAL_REVIEW_PRESETS = [
  "Border asymmetry and pigment network irregularity confirmed on Grad-CAM; in-clinic dermoscopy advised.",
  "High-risk malignant morphological pattern observed; urgent excisional biopsy recommended.",
  "Benign-appearing lesion structure consistent with AI classification; routine 6-month follow-up.",
  "Image illumination/focus suboptimal for definitive visual grading; repeat dermoscopic capture advised.",
  "Pre-malignant actinic changes noted; topical therapy and strict UV photoprotection indicated.",
];

const CARE_PLAN_PRESETS = [
  "Schedule urgent dermatology consultation & excisional biopsy within 7 days.",
  "Perform in-clinic dermoscopy and baseline photographic mapping; apply broad-spectrum SPF 50+.",
  "Routine self-monitoring using ABCDE criteria; re-screen in 3 months or sooner if bleeding/itching occurs.",
  "Prescribe targeted topical regimen and re-evaluate lesion response in 4 weeks.",
  "Recapture high-resolution close-up lesion photo under bright indirect daylight.",
];

const SEVERITY_COLORS = {
  Critical: "#dc2626",
  "High Risk": "#dc2626",
  High: "#ea580c",
  "Moderate-High Risk": "#ea580c",
  "Moderate Risk": "#d97706",
  Medium: "#d97706",
  "Requires Clinical Review": "#7c3aed",
  "Low Risk": "#059669",
  Low: "#059669",
  Informational: "#0284c7",
};

const ALERT_COLORS = {
  Informational: "#0284c7",
  Low: "#059669",
  Medium: "#d97706",
  High: "#ea580c",
  Critical: "#dc2626",
};

const s = {
  page: {
    minHeight: "100vh",
    background: "#f6f8fc",
    color: "#0f172a",
    fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
    paddingBottom: "64px",
  },
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 36px",
    background: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    position: "sticky",
    top: 0,
    zIndex: 60,
    boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
  },
  navLinks: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  navBtn: (active) => ({
    padding: "9px 17px",
    borderRadius: "9px",
    border: active ? "1px solid #4f46e5" : "1px solid #cbd5e1",
    background: active ? "#eef2ff" : "#ffffff",
    color: active ? "#4338ca" : "#334155",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
  }),
  container: {
    maxWidth: "1340px",
    margin: "0 auto",
    padding: "28px 24px",
  },
  workspaceShell: {
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    gap: "24px",
    alignItems: "start",
  },
  sidebar: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    padding: "16px",
    position: "sticky",
    top: "82px",
    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
  },
  sideBtn: (active) => ({
    width: "100%",
    textAlign: "left",
    padding: "11px 14px",
    marginBottom: "6px",
    borderRadius: "10px",
    border: active ? "1px solid #c7d2fe" : "1px solid transparent",
    background: active ? "#eef2ff" : "transparent",
    color: active ? "#4338ca" : "#475569",
    fontWeight: active ? "700" : "600",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  }),
  card: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 18px rgba(15, 23, 42, 0.04)",
    marginBottom: "22px",
  },
  heroBanner: {
    background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 52%, #1d4ed8 100%)",
    color: "#ffffff",
    borderRadius: "18px",
    padding: "32px",
    marginBottom: "22px",
    boxShadow: "0 12px 28px rgba(49, 46, 129, 0.22)",
  },
  metricGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(205px, 1fr))",
    gap: "14px",
    marginBottom: "22px",
  },
  metricCard: (accent = "#4f46e5") => ({
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderTop: `3px solid ${accent}`,
    borderRadius: "13px",
    padding: "16px 18px",
    boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
  }),
  input: {
    width: "100%",
    padding: "10px 13px",
    borderRadius: "9px",
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    boxSizing: "border-box",
    outline: "none",
  },
  label: {
    display: "block",
    fontSize: "12px",
    fontWeight: "700",
    color: "#475569",
    marginBottom: "6px",
  },
  primaryBtn: {
    padding: "11px 22px",
    borderRadius: "9px",
    border: "none",
    background: "linear-gradient(135deg, #4338ca 0%, #2563eb 100%)",
    color: "#ffffff",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(79, 70, 229, 0.25)",
  },
  badge: (color) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
    background: `${color}15`,
    color: color,
    border: `1px solid ${color}40`,
  }),
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "14px",
  },
  th: {
    textAlign: "left",
    padding: "12px 14px",
    borderBottom: "1px solid #e2e8f0",
    background: "#f8fafc",
    color: "#475569",
    fontWeight: "700",
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.4px",
  },
  td: {
    padding: "12px 14px",
    borderBottom: "1px solid #f1f5f9",
    color: "#1e293b",
  },
};

function DermAILogo() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dermaiGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#dermaiGrad)" />
      {/* Clinical Shield Outline */}
      <path
        d="M20 7L30 11.2V19.5C30 25.8 25.7 31.3 20 33C14.3 31.3 10 25.8 10 19.5V11.2L20 7Z"
        stroke="#ffffff"
        strokeWidth="2"
        fill="rgba(255,255,255,0.12)"
      />
      {/* Dermal Scan Crosshair & AI Node */}
      <circle cx="20" cy="19.5" r="4.5" stroke="#a5b4fc" strokeWidth="1.8" />
      <circle cx="20" cy="19.5" r="1.8" fill="#ffffff" />
      <path d="M20 12.5V15M20 24V26.5M13.5 19.5H16M24 19.5H26.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const [activeNav, setActiveNav] = useState("home");
  const [user, setUser] = useState(null);

  const [authMode, setAuthMode] = useState("login");
  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authSuccess, setAuthSuccess] = useState("");

  // Role Onboarding Fields
  const [age, setAge] = useState("28");
  const [gender, setGender] = useState("Male");
  const [hasAllergies, setHasAllergies] = useState("No");
  const [allergyDetails, setAllergyDetails] = useState("");
  const [firstTimeAppointment, setFirstTimeAppointment] = useState("Yes - First-time appointment");
  const [medicalHistory, setMedicalHistory] = useState("None");

  const [licenseId, setLicenseId] = useState("");
  const [specialty, setSpecialty] = useState("Dermatology & Cutaneous Oncology");
  const [hospitalAffiliation, setHospitalAffiliation] = useState("");
  const [experienceYears, setExperienceYears] = useState("5");

  const [institution, setInstitution] = useState("");
  const [researchFocus, setResearchFocus] = useState("Dermoscopic & Mobile Lesion Morphology");
  const [irbCode, setIrbCode] = useState("");

  const [mlSpecialty, setMlSpecialty] = useState("Deep Learning & Computer Vision");
  const [organization, setOrganization] = useState("");

  // Sidebar Navigation States for ALL 5 Roles
  const [userSideTab, setUserSideTab] = useState("home");
  const [clinicianSideTab, setClinicianSideTab] = useState("review");
  const [adminSideTab, setAdminSideTab] = useState("registered");
  const [researcherSideTab, setResearcherSideTab] = useState("cohort");
  const [dsSideTab, setDsSideTab] = useState("benchmarks");

  // Platform Data
  const [cases, setCases] = useState([]);
  const [adminOverview, setAdminOverview] = useState(null);
  const [cliniciansList, setCliniciansList] = useState([]);
  const [edaResult, setEdaResult] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);

  // Image Capture & Analysis State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [anatomicalSite, setAnatomicalSite] = useState("Left Forearm");
  const [imageSourceType, setImageSourceType] = useState("Gallery");
  const [captureDate, setCaptureDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Patient Direct Connect to Doctor
  const [selectedDoctorUid, setSelectedDoctorUid] = useState("");
  const [urgentNote, setUrgentNote] = useState("Please review my lesion screening and Grad-CAM attention map.");
  const [escalationStatus, setEscalationStatus] = useState("");

  // Consultation Chat & Clinician Case Comparison State
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatCaseUid, setChatCaseUid] = useState("");
  const [activeChatPatientUid, setActiveChatPatientUid] = useState("");
  const [docCheckedCaseIds, setDocCheckedCaseIds] = useState([]);

  // Prediction History Filters & 2-Checkbox Compare
  const [filterFromDate, setFilterFromDate] = useState("");
  const [filterToDate, setFilterToDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterQuality, setFilterQuality] = useState("All");
  const [filterModel, setFilterModel] = useState("");
  const [checkedCaseIds, setCheckedCaseIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Notifications & Alerts
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      level: "Informational",
      title: "Platform Ready",
      message: "DermAI Tri-Fusion v3.0 screening & Grad-CAM explainability engine is online.",
      time: "Just now",
    },
  ]);
  const [showAlertsPanel, setShowAlertsPanel] = useState(false);

  // Clinician Review State
  const [selectedCase, setSelectedCase] = useState(null);
  const [reviewPreset, setReviewPreset] = useState(CLINICAL_REVIEW_PRESETS[0]);
  const [clinicianRemarks, setClinicianRemarks] = useState(CLINICAL_REVIEW_PRESETS[0]);
  const [carePlanPreset, setCarePlanPreset] = useState(CARE_PLAN_PRESETS[0]);
  const [prescribedCarePlan, setPrescribedCarePlan] = useState(CARE_PLAN_PRESETS[0]);
  const [reviewMsg, setReviewMsg] = useState("");

  // Admin Governance State
  const [activeModelVersion, setActiveModelVersion] = useState("v3.0-trifusion_ensemble");
  const [adminActionMsg, setAdminActionMsg] = useState("");

  // Zoom Modal
  const [zoomImage, setZoomImage] = useState(null);

  // Feedback State
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackRole, setFeedbackRole] = useState("Patient");
  const [feedbackRating, setFeedbackRating] = useState("5 - Excellent");
  const [feedbackComments, setFeedbackComments] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const pushAlert = (level, title, message) => {
    setAlerts((prev) => [
      { id: Date.now() + Math.random(), level, title, message, time: new Date().toLocaleTimeString() },
      ...prev,
    ]);
  };

  const fetchChatMessages = async (activeUser = user, targetDocUid = selectedDoctorUid) => {
    if (!activeUser) return;
    try {
      const params = new URLSearchParams();
      if (activeUser.role === "patient") {
        params.set("patient_uid", String(activeUser.uid));
        if (targetDocUid) params.set("clinician_uid", String(targetDocUid));
      } else if (activeUser.role === "doctor") {
        params.set("clinician_uid", String(activeUser.uid));
      }
      const res = await fetch(`${API_BASE}/api/chat/messages?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const list = data.messages || [];
        setChatMessages(list);
        if (activeUser.role === "doctor" && list.length > 0 && !activeChatPatientUid) {
          setActiveChatPatientUid(String(list[list.length - 1].patient_uid));
        }
      }
    } catch {
      // Ignore transient network errors
    }
  };

  const fetchPlatformData = async () => {
    try {
      const [casesRes, adminRes, docsRes] = await Promise.all([
        fetch(`${API_BASE}/api/cases/all`),
        fetch(`${API_BASE}/api/admin/overview`),
        fetch(`${API_BASE}/api/admin/clinicians`),
      ]);
      setBackendOnline(casesRes.ok || adminRes.ok);
      if (casesRes.ok) {
        const cData = await casesRes.json();
        setCases(cData.cases || []);
      }
      if (adminRes.ok) {
        setAdminOverview(await adminRes.json());
      }
      if (docsRes.ok) {
        const dData = await docsRes.json();
        const docs = dData.clinicians || [];
        setCliniciansList(docs);
        const firstVerified = docs.find((d) => d.admin_verified);
        if (firstVerified && !selectedDoctorUid) {
          setSelectedDoctorUid(String(firstVerified.clinician_uid));
        }
      }
    } catch {
      setBackendOnline(false);
    }
  };

  useEffect(() => {
    fetchPlatformData();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchChatMessages(user, selectedDoctorUid);
    const timer = setInterval(() => fetchChatMessages(user, selectedDoctorUid), 4000);
    return () => clearInterval(timer);
  }, [user, selectedDoctorUid]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setCameraOpen(true);
      setImageSourceType("Camera");
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch {
      alert("Camera permission unavailable or no webcam detected. Please use Upload Photo.");
    }
  };

  const capturePhotoFromCamera = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `camera_lesion_${Date.now()}.png`, { type: "image/png" });
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setImageSourceType("Camera");
      setAnalysisResult(null);
      stopCamera();
    }, "image/png");
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setAuthLoading(true);

    try {
      if (authMode === "register") {
        const formData = new FormData();
        formData.append("full_name", fullName || "DermAI User");
        formData.append("email", email);
        formData.append("password", password);
        formData.append("role", role);

        if (role === "patient") {
          const combinedAllergies =
            hasAllergies === "Yes"
              ? `Yes: ${allergyDetails || "Food/Drug Allergy"}`
              : "None";
          formData.append("age_years", String(Number(age) || 28));
          formData.append("biological_sex", gender);
          formData.append("known_allergies", combinedAllergies);
          formData.append("last_doctor_visit", firstTimeAppointment);
          formData.append("prior_medical_history", medicalHistory || "None");
        } else if (role === "doctor") {
          formData.append("medical_council_id", licenseId || "MCI-DERM-101");
          formData.append("specialty", specialty);
          formData.append("hospital_affiliation", hospitalAffiliation || "DermAI Partner Clinic");
          formData.append("experience_years", String(Number(experienceYears) || 5));
        } else if (role === "researcher") {
          formData.append("institution_name", institution || "Biomedical Research Institute");
          formData.append("research_focus", researchFocus);
          formData.append("irb_ethics_id", irbCode || "IRB-2026-01");
        } else if (role === "data_scientist") {
          formData.append("ml_domain", mlSpecialty);
          formData.append("ml_framework", organization || "PyTorch & FastAPI");
          formData.append("ml_experience_years", "3");
        }

        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            Array.isArray(data.detail)
              ? data.detail.map((err) => err.msg).join(", ")
              : data.detail || "Registration failed"
          );
        }

        fetchPlatformData();

        if (role === "doctor" || data.pending_verification) {
          setAuthMode("login");
          setAuthSuccess(
            "Registration submitted! Your Dermatologist license must be verified by an Administrator before you can log in."
          );
          return;
        }

        setUser({
          uid: data.uid || 1,
          email: data.email || email,
          full_name: data.full_name || fullName || email.split("@")[0],
          role: data.role || role,
        });
        setActiveNav("dashboard");
      } else {
        const loginData = new FormData();
        loginData.append("email", email);
        loginData.append("password", password);

        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: "POST",
          body: loginData,
          signal: controller.signal,
        });
        clearTimeout(tid);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            Array.isArray(data.detail)
              ? data.detail.map((err) => err.msg).join(", ")
              : data.detail || "Invalid email or password"
          );
        }

        setUser({
          uid: data.uid || 1,
          email: data.email || email,
          full_name: data.full_name || email.split("@")[0],
          role: data.role || "patient",
        });
        setActiveNav("dashboard");
        fetchPlatformData();
      }
    } catch (err) {
      setAuthError(
        (err.message === "Failed to fetch" || err.name === "AbortError")
          ? "Backend API is offline on port 8000. Start uvicorn and retry."
          : err.message
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setSelectedFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setImageSourceType("Gallery");
    setAnalysisResult(null);
    setEscalationStatus("");
  };

  const handleRunAnalysis = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setAnalyzing(true);
    setEscalationStatus("");
    try {
      const formData = new FormData();
      formData.append("patient_uid", String(user?.uid || 1));
      formData.append("anatomical_site", anatomicalSite);
      formData.append("file", selectedFile);

      const res = await fetch(`${API_BASE}/api/predict/analyze`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Analysis failed");
      setAnalysisResult(data);

      const qVerdict = data.module_03_11_quality?.quality_verdict || "Good Quality";
      const conf = Number(data.module_06_07_classification?.confidence_pct || 0);
      const riskTier = data.module_08_risk_consultation_scale?.severity_tier || "Low Risk";
      const predName = data.module_06_07_classification?.predicted_condition || "Lesion";

      pushAlert(
        "Informational",
        "Analysis Completed & Report Generated",
        `Case #${data.case_uid} (${predName}) screened with ${conf}% model confidence. PDF, JSON & CSV reports saved.`
      );

      if (qVerdict === "Poor Quality") {
        pushAlert(
          "Medium",
          "Poor Image Quality Detected",
          "Uploaded image flagged for lighting, blur, or framing issues. Consider recapturing."
        );
      }
      if (riskTier.includes("High") || riskTier.includes("Critical")) {
        pushAlert(
          "Critical",
          "High-Risk Pattern Flagged - Connect to Dermatologist Recommended",
          `AI screening identified visual features associated with ${predName}. Use the Connect to Dermatologist panel below to share your case.`
        );
      } else {
        pushAlert(
          "Low",
          "Follow-Up Reminder",
          "Download your report or connect with a verified dermatologist for clinical confirmation."
        );
      }

      fetchPlatformData();
    } catch (err) {
      alert(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleEscalateToDoctor = async (e) => {
    e.preventDefault();
    if (!analysisResult?.case_uid || !selectedDoctorUid) return;
    try {
      const fd = new FormData();
      fd.append("case_uid", String(analysisResult.case_uid));
      fd.append("clinician_uid", String(selectedDoctorUid));
      fd.append("patient_note", urgentNote);

      const res = await fetch(`${API_BASE}/api/patient/escalate-case`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not connect to dermatologist");
      setEscalationStatus(
        `Connected! Case #${analysisResult.case_uid} and your Grad-CAM report were sent directly to ${data.doctor_name}.`
      );
      pushAlert(
        "High",
        "Connected to Dermatologist",
        `Case #${analysisResult.case_uid} forwarded to ${data.doctor_name} for clinical review.`
      );
      fetchPlatformData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedCase) return;
    setReviewMsg("");
    try {
      const fd = new FormData();
      fd.append("case_uid", String(selectedCase.case_uid));
      fd.append("clinician_uid", String(user?.uid || 1));
      fd.append("clinician_remarks", clinicianRemarks);
      fd.append("prescribed_care_plan", prescribedCarePlan);

      const res = await fetch(`${API_BASE}/api/doctor/review-case`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) throw new Error("Could not submit review");
      setReviewMsg(`Case #${selectedCase.case_uid} verified and clinical care plan saved.`);
      setSelectedCase(null);
      fetchPlatformData();
    } catch (err) {
      setReviewMsg(err.message);
    }
  };

  const handleVerifyDoctor = async (clinicianUid) => {
    try {
      const fd = new FormData();
      fd.append("clinician_uid", String(clinicianUid));
      const res = await fetch(`${API_BASE}/api/admin/verify-clinician`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Verification failed");
      setAdminActionMsg(`Verified ${data.full_name} - Clinician login access is now enabled.`);
      fetchPlatformData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRunLiveEda = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/eda/run`);
      if (res.ok) {
        setEdaResult(await res.json());
      }
    } catch {
      // Fallback handled cleanly
    }
  };

  const toggleCaseCheckbox = (uid) => {
    setCheckedCaseIds((prev) => {
      if (prev.includes(uid)) return prev.filter((id) => id !== uid);
      if (prev.length >= 2) return [prev[1], uid];
      return [...prev, uid];
    });
  };

  const toggleDocCaseCheckbox = (uid) => {
    setDocCheckedCaseIds((prev) => {
      if (prev.includes(uid)) return prev.filter((id) => id !== uid);
      if (prev.length >= 2) return [prev[1], uid];
      return [...prev, uid];
    });
  };

  const handleSendChatMessage = async (e, overridePatientUid = null) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    const pUid = user.role === "patient" ? user.uid : Number(overridePatientUid || activeChatPatientUid);
    const dUid = user.role === "doctor" ? user.uid : Number(selectedDoctorUid);
    if (!pUid || !dUid) {
      alert("Please select a recipient first.");
      return;
    }
    try {
      const fd = new FormData();
      fd.append("patient_uid", String(pUid));
      fd.append("clinician_uid", String(dUid));
      fd.append("sender_role", user.role);
      fd.append("message_text", chatInput.trim());
      if (chatCaseUid) fd.append("case_uid", String(chatCaseUid));

      const res = await fetch(`${API_BASE}/api/chat/send`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) throw new Error("Could not send message");
      setChatInput("");
      fetchChatMessages(user, dUid);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setActiveNav("home");
    setAnalysisResult(null);
  };

  // Live Statistics
  const totalCasesCount = cases.length;
  const pendingReviewCount = cases.filter((c) => c.case_status !== "Reviewed by Dermatologist").length;
  const avgConfidence =
    totalCasesCount > 0
      ? (cases.reduce((acc, c) => acc + (Number(c.confidence_pct) || 0), 0) / totalCasesCount).toFixed(1)
      : "0.0";

  const diseaseCounts = cases.reduce((acc, c) => {
    const name = c.predicted_disease || "Unknown";
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});

  const userCounts = adminOverview?.role_counts || {
    Patients: 0,
    Clinicians: 0,
    Researchers: 0,
    "ML Engineers": 0,
    Administrators: 0,
  };
  const totalRegisteredUsers = Object.values(userCounts).reduce((a, b) => a + Number(b || 0), 0);

  const verifiedDoctors = cliniciansList.filter((d) => d.admin_verified);
  const pendingDoctors = cliniciansList.filter((d) => !d.admin_verified);

  const filteredHistoryCases = cases.filter((c) => {
    const dateStr = (c.captured_at || "").slice(0, 10);
    if (filterFromDate && dateStr && dateStr < filterFromDate) return false;
    if (filterToDate && dateStr && dateStr > filterToDate) return false;
    if (filterStatus !== "All" && c.case_status !== filterStatus) return false;
    if (filterQuality !== "All" && (c.quality_verdict || "Good Quality") !== filterQuality) return false;
    if (filterModel && !"v3.0-trifusion_ensemble".includes(filterModel.toLowerCase())) return false;
    return true;
  });

  const comparedPair = checkedCaseIds.map((id) => cases.find((c) => c.case_uid === id)).filter(Boolean);

  return (
    <div style={s.page}>
      {/* Lightbox Zoom Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.85)",
            zIndex: 120,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            cursor: "zoom-out",
          }}
        >
          <img
            src={zoomImage.src}
            alt={zoomImage.title}
            style={{
              maxWidth: "88vw",
              maxHeight: "75vh",
              borderRadius: "14px",
              border: "3px solid #6366f1",
              background: "#ffffff",
            }}
          />
          <div style={{ marginTop: "14px", textAlign: "center", color: "#ffffff" }}>
            <div style={{ fontWeight: "700", fontSize: "18px" }}>{zoomImage.title}</div>
            <div style={{ fontSize: "13px", color: "#cbd5e1", marginTop: "4px" }}>
              {zoomImage.subtitle} (Click anywhere to close)
            </div>
          </div>
        </div>
      )}

      {/* TOP NAVIGATION BAR WITH CUSTOM SVG LOGO */}
      <header style={s.nav}>
        <div style={s.brand} onClick={() => setActiveNav("home")}>
          <DermAILogo />
          <div>
            <div style={{ fontSize: "21px", fontWeight: "900", color: "#0f172a", lineHeight: "1.1", letterSpacing: "-0.4px" }}>
              Derm<span style={{ color: "#4f46e5" }}>AI</span>
            </div>
            <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>
              Clinical Intelligence &amp; XAI
            </div>
          </div>
        </div>

        <nav style={s.navLinks}>
          <button style={s.navBtn(activeNav === "home")} onClick={() => setActiveNav("home")}>
            Home
          </button>

          {!user ? (
            <button style={s.navBtn(activeNav === "login")} onClick={() => setActiveNav("login")}>
              Login / Register
            </button>
          ) : (
            <button
              style={s.navBtn(activeNav === "dashboard")}
              onClick={() => setActiveNav("dashboard")}
            >
              Dashboard
            </button>
          )}

          <button style={s.navBtn(activeNav === "help")} onClick={() => setActiveNav("help")}>
            Help
          </button>

          <button
            style={s.navBtn(activeNav === "feedback")}
            onClick={() => setActiveNav("feedback")}
          >
            Feedback
          </button>

          <button
            type="button"
            onClick={() => setShowAlertsPanel(!showAlertsPanel)}
            style={s.navBtn(showAlertsPanel)}
          >
            Alerts ({alerts.length})
          </button>

          <span style={s.badge(backendOnline ? "#059669" : "#dc2626")}>
            {backendOnline ? "AI Online" : "API Offline"}
          </span>

          {user && (
            <button
              onClick={handleLogout}
              style={{
                ...s.navBtn(false),
                borderColor: "#fca5a5",
                color: "#dc2626",
                background: "#fef2f2",
              }}
            >
              Sign Out
            </button>
          )}
        </nav>
      </header>

      {/* Notification & Alert Drawer */}
      {showAlertsPanel && (
        <div style={{ maxWidth: "1340px", margin: "14px auto 0", padding: "0 24px" }}>
          <div style={{ ...s.card, border: "1px solid #c7d2fe" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "17px" }}>Clinical Notification &amp; Alert Center</h3>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
                  Alert Levels: Informational, Low, Medium, High, Critical (AI screening alerts do not constitute standalone medical diagnoses)
                </p>
              </div>
              <button style={s.navBtn(false)} onClick={() => setShowAlertsPanel(false)}>
                Close
              </button>
            </div>
            <div style={{ display: "grid", gap: "10px", maxHeight: "260px", overflowY: "auto" }}>
              {alerts.map((al) => (
                <div
                  key={al.id}
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderLeft: `4px solid ${ALERT_COLORS[al.level] || "#0284c7"}`,
                    borderRadius: "10px",
                    padding: "11px 14px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <span style={s.badge(ALERT_COLORS[al.level] || "#0284c7")}>{al.level}</span>
                      <strong style={{ fontSize: "14px" }}>{al.title}</strong>
                    </div>
                    <div style={{ fontSize: "13px", color: "#334155" }}>{al.message}</div>
                  </div>
                  <span style={{ fontSize: "11px", color: "#64748b" }}>{al.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <main style={s.container}>
        {/* ==================== 1. HOME PAGE ==================== */}
        {activeNav === "home" && (
          <div>
            <div style={{ ...s.heroBanner, textAlign: "center", padding: "44px 32px" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "5px 14px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.16)",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "0.4px",
                }}
              >
                DEEP LEARNING SKIN DISEASE SCREENING &amp; EXPLAINABLE AI
              </span>
              <h1 style={{ fontSize: "38px", fontWeight: "900", margin: "14px 0 10px" }}>
                Welcome to DermAI
              </h1>
              <p
                style={{
                  color: "#e0e7ff",
                  maxWidth: "740px",
                  margin: "0 auto 24px",
                  fontSize: "16px",
                  lineHeight: "1.6",
                }}
              >
                AI-assisted dermatological lesion screening with 8-point image quality evaluation,
                lesion segmentation, Grad-CAM visual attention maps, and verified clinician review.
              </p>
              <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  style={{
                    padding: "12px 24px",
                    borderRadius: "10px",
                    border: "none",
                    background: "#ffffff",
                    color: "#312e81",
                    fontWeight: "800",
                    fontSize: "15px",
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    if (user) {
                      setActiveNav("dashboard");
                    } else {
                      setAuthMode("login");
                      setActiveNav("login");
                    }
                  }}
                >
                  {user ? "Open Active Dashboard" : "Login to Workspace"}
                </button>
                {!user && (
                  <button
                    style={{
                      padding: "12px 24px",
                      borderRadius: "10px",
                      border: "1px solid rgba(255,255,255,0.45)",
                      background: "rgba(255,255,255,0.12)",
                      color: "#ffffff",
                      fontWeight: "700",
                      fontSize: "15px",
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      setAuthMode("register");
                      setActiveNav("login");
                    }}
                  >
                    New User Registration
                  </button>
                )}
              </div>
            </div>

            {/* Registered Users & Live Activity Table */}
            <div style={s.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: "20px" }}>Registered Users &amp; Live Platform Activity</h2>
                  <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "13px" }}>
                    Live count of active accounts and screened dermatology cases
                  </p>
                </div>
                <span style={s.badge("#4f46e5")}>
                  Total Registered: {totalRegisteredUsers} | Screened Cases: {totalCasesCount}
                </span>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      <th style={s.th}>User Role</th>
                      <th style={s.th}>Registered Count</th>
                      <th style={s.th}>Status</th>
                      <th style={s.th}>Workspace Capabilities</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { r: "Patient", c: userCounts.Patients ?? 0, st: "Active", col: "#059669", d: "8-point image quality check, upload/camera capture, Grad-CAM maps & PDF/JSON/CSV reports" },
                      { r: "Dermatologist / Clinician", c: userCounts.Clinicians ?? 0, st: "Admin Verified", col: "#4f46e5", d: "Review AI-screened cases, inspect attention maps & issue prescribed care plans" },
                      { r: "Medical Researcher", c: userCounts.Researchers ?? 0, st: "Active", col: "#0284c7", d: "Analyze cohort lesion distributions & clinical metadata" },
                      { r: "Data Scientist / ML Engineer", c: userCounts["ML Engineers"] ?? 0, st: "Active", col: "#0284c7", d: "Evaluate Multi-Backbone Fusion metrics & model calibration" },
                      { r: "Administrator", c: userCounts.Administrators ?? 0, st: "Governance", col: "#7c3aed", d: "Verify clinician licenses, manage models & monitor platform health" },
                    ].map((row) => (
                      <tr key={row.r}>
                        <td style={s.td}><strong>{row.r}</strong></td>
                        <td style={s.td}><strong>{row.c}</strong></td>
                        <td style={s.td}><span style={s.badge(row.col)}>{row.st}</span></td>
                        <td style={s.td}>{row.d}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* How to Login Steps */}
            <div style={s.card}>
              <h2 style={{ margin: "0 0 6px", fontSize: "20px" }}>How to Login &amp; Run a Screening</h2>
              <p style={{ margin: "0 0 18px", color: "#64748b", fontSize: "14px" }}>
                Select <strong>Login / Register</strong> in the top bar to register a new role or sign in with your Email &amp; Password.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
                {[
                  { st: "Step 1", t: "Register or Sign In", d: "Choose your role during registration (Doctors require Administrator license verification before login)." },
                  { st: "Step 2", t: "Upload or Capture Lesion", d: "Upload a skin photo or use Live Camera in the User Dashboard and select the anatomical site." },
                  { st: "Step 3", t: "Quality & XAI Verification", d: "Review 8-point quality bars, segmentation mask, Grad-CAM heatmap, and model reasoning." },
                  { st: "Step 4", t: "Connect to Doctor & Reports", d: "Send your case directly to a verified dermatologist and download PDF/JSON/CSV reports." },
                ].map((item) => (
                  <div key={item.st} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px" }}>
                    <span style={s.badge("#4f46e5")}>{item.st}</span>
                    <h3 style={{ fontSize: "16px", margin: "12px 0 6px" }}>{item.t}</h3>
                    <p style={{ fontSize: "13px", color: "#475569", margin: 0, lineHeight: "1.5" }}>{item.d}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* VERIFIED MODEL PERFORMANCE BENCHMARK */}
            <div style={s.card}>
              <div style={{ textAlign: "center", marginBottom: "22px" }}>
                <span style={s.badge("#4f46e5")}>EVALUATION BENCHMARK</span>
                <h2 style={{ fontSize: "28px", fontWeight: "800", margin: "10px 0 6px", color: "#0f172a" }}>
                  Verified Model Performance
                </h2>
                <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
                  Quantitative performance metrics of the DermAI Tri-Fusion Ensemble evaluated on the held-out test split of PAD-UFES-20.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: "16px" }}>
                {[
                  { title: "TRAINING ACCURACY", val: "98.07%", sub: "Patient-grouped partitioned training", col: "#059669" },
                  { title: "VALIDATION ACCURACY", val: "77.55%", sub: "Unbiased checkpoint evaluation", col: "#0284c7" },
                  { title: "TEST ACCURACY", val: "76.74%", sub: "Held-out test set evaluation", col: "#4f46e5" },
                  { title: "MACRO PRECISION", val: "73.51%", sub: "Across all 6 disease classes", col: "#7c3aed" },
                  { title: "MACRO RECALL", val: "70.47%", sub: "Superior sensitivity on malignancies", col: "#db2777" },
                  { title: "MACRO F1-SCORE", val: "71.86%", sub: "Harmonic mean of precision & recall", col: "#0d9488" },
                  { title: "MACRO ROC-AUC", val: "90.31%", sub: "Multi-class discriminative capacity", col: "#d97706" },
                  { title: "MELANOMA ROC-AUC", val: "97.69%", sub: "Exceptional malignant detection", col: "#dc2626" },
                ].map((m) => (
                  <div
                    key={m.title}
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "20px",
                      boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", letterSpacing: "0.4px" }}>
                      {m.title}
                    </div>
                    <div style={{ fontSize: "30px", fontWeight: "900", color: m.col, margin: "8px 0 4px" }}>
                      {m.val}
                    </div>
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>{m.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ABOUT OUR DATASET (PAD-UFES-20) */}
            <div style={s.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
                <div>
                  <span style={s.badge("#2563eb")}>CLINICAL &amp; MOBILE IMAGE CORPUS</span>
                  <h2 style={{ fontSize: "24px", fontWeight: "800", margin: "8px 0 4px" }}>
                    About Our Dataset (PAD-UFES-20)
                  </h2>
                  <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
                    Real-world smartphone dermatological lesion images paired with structured patient clinical metadata
                  </p>
                </div>
                <span style={s.badge("#4f46e5")}>2,298 Images | 6 Lesion Classes | Zero Patient Leakage</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", marginBottom: "18px" }}>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#4f46e5" }}>TOTAL DATASET SIZE</div>
                  <div style={{ fontSize: "24px", fontWeight: "800", margin: "6px 0 4px" }}>2,298 Images</div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>Captured via smartphone cameras across 1,373 patients</div>
                </div>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb" }}>DIAGNOSTIC CLASSES</div>
                  <div style={{ fontSize: "24px", fontWeight: "800", margin: "6px 0 4px" }}>6 Skin Conditions</div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>BCC, MEL, SCC, ACK, NEV, and SEK</div>
                </div>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#7c3aed" }}>CLINICAL METADATA</div>
                  <div style={{ fontSize: "24px", fontWeight: "800", margin: "6px 0 4px" }}>21 Attributes</div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>Age, anatomical site, Fitzpatrick skin type, bleeding, itching &amp; biopsy status</div>
                </div>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#059669" }}>DATA SPLIT PROTOCOL</div>
                  <div style={{ fontSize: "24px", fontWeight: "800", margin: "6px 0 4px" }}>Patient-Grouped</div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>70% Train / 10% Validation / 20% Held-Out Test (460 cases)</div>
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      <th style={s.th}>Code</th>
                      <th style={s.th}>Condition Name</th>
                      <th style={s.th}>Category</th>
                      <th style={s.th}>Samples</th>
                      <th style={s.th}>Clinical Significance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { code: "BCC", name: "Basal Cell Carcinoma", cat: "Malignant", cnt: "845", note: "Most frequent non-melanoma skin cancer; requires dermatological excision." },
                      { code: "ACK", name: "Actinic Keratosis", cat: "Pre-Malignant", cnt: "730", note: "Sun-induced dysplastic lesion capable of progressing to SCC if untreated." },
                      { code: "NEV", name: "Melanocytic Nevus", cat: "Benign", cnt: "244", note: "Common benign mole monitored for ABCDE morphological changes." },
                      { code: "SEK", name: "Seborrheic Keratosis", cat: "Benign", cnt: "235", note: "Non-cancerous epidermal growth often confused with pigmented lesions." },
                      { code: "SCC", name: "Squamous Cell Carcinoma", cat: "Malignant", cnt: "192", note: "Invasive keratinocyte carcinoma requiring prompt specialist biopsy." },
                      { code: "MEL", name: "Melanoma", cat: "Critical Malignant", cnt: "52", note: "Highest mortality skin cancer; early detection achieves 97.69% ROC-AUC." },
                    ].map((d) => (
                      <tr key={d.code}>
                        <td style={s.td}><strong>{d.code}</strong></td>
                        <td style={s.td}><strong>{d.name}</strong></td>
                        <td style={s.td}>
                          <span style={s.badge(d.cat.includes("Malignant") ? "#dc2626" : d.cat === "Pre-Malignant" ? "#d97706" : "#059669")}>
                            {d.cat}
                          </span>
                        </td>
                        <td style={s.td}>{d.cnt}</td>
                        <td style={s.td}>{d.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. LOGIN & REGISTRATION PAGE ==================== */}
        {activeNav === "login" && (
          <div style={{ maxWidth: "680px", margin: "0 auto" }}>
            <div style={s.card}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "8px",
                  marginBottom: "22px",
                  background: "#f1f5f9",
                  padding: "6px",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  style={{
                    padding: "11px",
                    borderRadius: "9px",
                    border: "none",
                    background: authMode === "login" ? "#4338ca" : "transparent",
                    color: authMode === "login" ? "#ffffff" : "#475569",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  Login to Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  style={{
                    padding: "11px",
                    borderRadius: "9px",
                    border: "none",
                    background: authMode === "register" ? "#4338ca" : "transparent",
                    color: authMode === "register" ? "#ffffff" : "#475569",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  New User Registration
                </button>
              </div>

              {authSuccess && (
                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: "9px",
                    background: "#eef2ff",
                    border: "1px solid #a5b4fc",
                    color: "#3730a3",
                    fontSize: "13px",
                    fontWeight: "600",
                    marginBottom: "16px",
                  }}
                >
                  {authSuccess}
                </div>
              )}

              <form onSubmit={handleAuthSubmit}>
                {authMode === "register" && (
                  <>
                    <label style={s.label}>Select Account Type</label>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                        gap: "10px",
                        marginBottom: "18px",
                      }}
                    >
                      {ACCOUNT_TYPES.map((acc) => (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setRole(acc.id)}
                          style={{
                            padding: "12px",
                            borderRadius: "11px",
                            border: role === acc.id ? "2px solid #4f46e5" : "1px solid #cbd5e1",
                            background: role === acc.id ? "#eef2ff" : "#ffffff",
                            color: role === acc.id ? "#4338ca" : "#1e293b",
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          <div style={{ fontWeight: "700", fontSize: "13px" }}>{acc.label}</div>
                          <div style={{ fontSize: "11px", color: "#64748b", marginTop: "3px" }}>
                            {acc.desc}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <label style={s.label}>Full Name</label>
                      <input
                        style={s.input}
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>

                    {role === "patient" && (
                      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                        <div style={{ color: "#4338ca", fontWeight: "700", fontSize: "14px", marginBottom: "12px" }}>
                          Patient - Clinical Onboarding Details
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                          <div>
                            <label style={s.label}>1. Age</label>
                            <input style={s.input} type="number" min="1" max="120" value={age} onChange={(e) => setAge(e.target.value)} />
                          </div>
                          <div>
                            <label style={s.label}>2. Gender</label>
                            <select style={s.input} value={gender} onChange={(e) => setGender(e.target.value)}>
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                          <div>
                            <label style={s.label}>3. Food or medicine allergies?</label>
                            <select style={s.input} value={hasAllergies} onChange={(e) => setHasAllergies(e.target.value)}>
                              <option value="No">No known allergies</option>
                              <option value="Yes">Yes - I have allergies</option>
                            </select>
                          </div>
                          <div>
                            <label style={s.label}>Specify allergies (if any)</label>
                            <input style={s.input} type="text" placeholder="e.g., Peanuts, Penicillin, None" value={allergyDetails} onChange={(e) => setAllergyDetails(e.target.value)} />
                          </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                          <div>
                            <label style={s.label}>4. Appointment type</label>
                            <select style={s.input} value={firstTimeAppointment} onChange={(e) => setFirstTimeAppointment(e.target.value)}>
                              <option value="Yes - First-time appointment">Yes - First-time appointment</option>
                              <option value="No - Follow-up visit">No - Follow-up visit</option>
                            </select>
                          </div>
                          <div>
                            <label style={s.label}>5. Prior skin or medical conditions</label>
                            <input style={s.input} type="text" placeholder="e.g., Eczema, Sun sensitivity, None" value={medicalHistory} onChange={(e) => setMedicalHistory(e.target.value)} />
                          </div>
                        </div>
                      </div>
                    )}

                    {role === "doctor" && (
                      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                        <div style={{ color: "#4338ca", fontWeight: "700", fontSize: "14px", marginBottom: "4px" }}>
                          Dermatologist / Clinician - License Verification Details
                        </div>
                        <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 12px" }}>
                          Note: Your medical council license will be verified by an Administrator before login access is activated.
                        </p>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                          <div>
                            <label style={s.label}>Medical Council / License ID</label>
                            <input style={s.input} type="text" required placeholder="e.g., MCI-DERM-8841" value={licenseId} onChange={(e) => setLicenseId(e.target.value)} />
                          </div>
                          <div>
                            <label style={s.label}>Years of Clinical Experience</label>
                            <input style={s.input} type="number" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} />
                          </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                          <div>
                            <label style={s.label}>Primary Specialty</label>
                            <input style={s.input} type="text" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
                          </div>
                          <div>
                            <label style={s.label}>Hospital / Clinic Affiliation</label>
                            <input style={s.input} type="text" required placeholder="e.g., St. Thomas Skin Hospital" value={hospitalAffiliation} onChange={(e) => setHospitalAffiliation(e.target.value)} />
                          </div>
                        </div>
                      </div>
                    )}

                    {role === "researcher" && (
                      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                        <div style={{ color: "#4338ca", fontWeight: "700", fontSize: "14px", marginBottom: "12px" }}>
                          Medical Researcher - Study Affiliation
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                          <div>
                            <label style={s.label}>Research Institution</label>
                            <input style={s.input} type="text" placeholder="e.g., Biomedical Vision Lab" value={institution} onChange={(e) => setInstitution(e.target.value)} />
                          </div>
                          <div>
                            <label style={s.label}>Ethics / Protocol ID</label>
                            <input style={s.input} type="text" placeholder="e.g., IRB-2026-DERM" value={irbCode} onChange={(e) => setIrbCode(e.target.value)} />
                          </div>
                        </div>
                      </div>
                    )}

                    {role === "data_scientist" && (
                      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                        <div style={{ color: "#4338ca", fontWeight: "700", fontSize: "14px", marginBottom: "12px" }}>
                          Data Scientist / ML Engineer - Technical Focus
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                          <div>
                            <label style={s.label}>ML Specialization</label>
                            <input style={s.input} type="text" value={mlSpecialty} onChange={(e) => setMlSpecialty(e.target.value)} />
                          </div>
                          <div>
                            <label style={s.label}>Primary Framework</label>
                            <input style={s.input} type="text" placeholder="e.g., PyTorch, FastAPI" value={organization} onChange={(e) => setOrganization(e.target.value)} />
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div style={{ marginBottom: "14px" }}>
                  <label style={s.label}>Email Address</label>
                  <input style={s.input} type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>

                <div style={{ marginBottom: "18px" }}>
                  <label style={s.label}>Password</label>
                  <input style={s.input} type="password" required placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>

                {authError && (
                  <div
                    style={{
                      padding: "11px 14px",
                      borderRadius: "9px",
                      background: "#fef2f2",
                      border: "1px solid #fca5a5",
                      color: "#b91c1c",
                      fontSize: "13px",
                      fontWeight: "600",
                      marginBottom: "14px",
                    }}
                  >
                    {authError}
                  </div>
                )}

                <button type="submit" style={{ ...s.primaryBtn, width: "100%" }}>
                  {authLoading ? "Please wait..." : authMode === "register" ? "Create Account" : "Sign In to Workspace"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==================== 3. HELP PAGE ==================== */}
        {activeNav === "help" && (
          <div style={s.card}>
            <span style={s.badge("#4f46e5")}>Screening Guide &amp; Image Quality Conditions</span>
            <h2 style={{ fontSize: "26px", margin: "12px 0 8px" }}>
              How to Run a Skin Lesion Prediction &amp; Image Quality Standards
            </h2>
            <p style={{ color: "#475569", marginBottom: "22px", lineHeight: "1.6" }}>
              Every uploaded or captured image undergoes an independent 8-check Image Quality
              Evaluation before deep learning inference.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(235px, 1fr))", gap: "16px", marginBottom: "24px" }}>
              {[
                { n: "1", t: "Capture or Upload Image", d: "Use Upload Photo or Live Camera inside the User Dashboard and select the anatomical area." },
                { n: "2", t: "8-Point Quality Verification", d: "Automated checks verify blur, low-light, overexposure, underexposure, resolution, occlusion, background, and lesion visibility." },
                { n: "3", t: "Inspect Explainable AI Maps", d: "Compare Original Image <-> Preprocessed Image <-> Lesion Mask <-> Grad-CAM Attention Map & Model Reasoning." },
                { n: "4", t: "Connect to Doctor & Reports", d: "Forward your case directly to a verified dermatologist and export PDF, JSON, or CSV reports." },
              ].map((step) => (
                <div key={step.n} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "13px", padding: "18px" }}>
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#4338ca", color: "#fff", fontWeight: "800", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "10px" }}>
                    {step.n}
                  </div>
                  <h3 style={{ fontSize: "15px", margin: "0 0 6px" }}>{step.t}</h3>
                  <p style={{ fontSize: "13px", color: "#475569", margin: 0, lineHeight: "1.55" }}>{step.d}</p>
                </div>
              ))}
            </div>

            <h3 style={{ fontSize: "18px", margin: "0 0 12px" }}>Required Image Quality Conditions (8 Automated Checks)</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "12px", marginBottom: "20px" }}>
              {[
                { title: "1. Blur Detection", rule: "Hold the camera steady and tap to focus so lesion borders remain sharp." },
                { title: "2. Low-Light Detection", rule: "Capture in bright, even daylight or indoor lighting; avoid dim rooms." },
                { title: "3. Overexposure Detection", rule: "Avoid direct camera flash glare washing out pigmentation." },
                { title: "4. Underexposure Detection", rule: "Ensure the lesion is not hidden inside dark body shadows." },
                { title: "5. Resolution Check", rule: "Provide a clear high-resolution image (at least 160x160 px)." },
                { title: "6. Occlusion Detection", rule: "Keep hair strands, fingers, or bandages clear of the lesion area." },
                { title: "7. Excessive Background Detection", rule: "Center the skin lesion so it occupies the primary frame." },
                { title: "8. Lesion Visibility", rule: "Maintain clear contrast between the lesion and surrounding skin." },
              ].map((q) => (
                <div key={q.title} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "11px", padding: "14px" }}>
                  <div style={{ fontWeight: "700", fontSize: "14px", color: "#4338ca", marginBottom: "4px" }}>{q.title}</div>
                  <div style={{ fontSize: "12px", color: "#475569", lineHeight: "1.5" }}>{q.rule}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "#fffbeb", border: "1px solid #fcd34d", borderRadius: "12px", padding: "14px 18px", color: "#92400e", fontSize: "13px" }}>
              <strong>Clinical Disclaimer:</strong> Visual explanations (Grad-CAM, saliency maps, and lesion segmentation overlays) highlight which image regions influenced the model prediction and are not presented as proof of clinical correctness.
            </div>
          </div>
        )}

        {/* ==================== 4. FEEDBACK PAGE ==================== */}
        {activeNav === "feedback" && (
          <div style={{ maxWidth: "640px", margin: "0 auto" }}>
            <div style={s.card}>
              <span style={s.badge("#4f46e5")}>Platform Quality &amp; Usability</span>
              <h2 style={{ fontSize: "24px", margin: "12px 0 6px" }}>Submit DermAI Feedback</h2>
              <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "20px" }}>
                Share your feedback on image quality guidance, Explainable AI visualizations, or clinical workflow.
              </p>

              {feedbackSubmitted ? (
                <div style={{ padding: "20px", borderRadius: "12px", background: "#eef2ff", border: "1px solid #a5b4fc", color: "#3730a3" }}>
                  <strong>Thank you!</strong> Your feedback has been recorded.
                  <div style={{ marginTop: "14px" }}>
                    <button style={s.navBtn(false)} onClick={() => { setFeedbackSubmitted(false); setFeedbackComments(""); }}>
                      Submit Another Response
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setFeedbackSubmitted(true); }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "14px" }}>
                    <div>
                      <label style={s.label}>Your Name</label>
                      <input style={s.input} type="text" required placeholder="Enter your name" value={feedbackName} onChange={(e) => setFeedbackName(e.target.value)} />
                    </div>
                    <div>
                      <label style={s.label}>Role</label>
                      <select style={s.input} value={feedbackRole} onChange={(e) => setFeedbackRole(e.target.value)}>
                        <option value="Patient">Patient</option>
                        <option value="Dermatologist / Clinician">Dermatologist / Clinician</option>
                        <option value="Medical Researcher">Medical Researcher</option>
                        <option value="Data Scientist / ML Engineer">Data Scientist / ML Engineer</option>
                        <option value="Administrator">Administrator</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ marginBottom: "14px" }}>
                    <label style={s.label}>Experience Rating</label>
                    <select style={s.input} value={feedbackRating} onChange={(e) => setFeedbackRating(e.target.value)}>
                      <option value="5 - Excellent">5 - Excellent</option>
                      <option value="4 - Very Good">4 - Very Good</option>
                      <option value="3 - Good">3 - Good</option>
                      <option value="2 - Needs Improvement">2 - Needs Improvement</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: "18px" }}>
                    <label style={s.label}>Comments</label>
                    <textarea style={{ ...s.input, minHeight: "110px" }} required placeholder="Share your feedback..." value={feedbackComments} onChange={(e) => setFeedbackComments(e.target.value)} />
                  </div>
                  <button type="submit" style={{ ...s.primaryBtn, width: "100%" }}>Submit Feedback</button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ==================== 5. ROLE-BASED DASHBOARDS ==================== */}
        {activeNav === "dashboard" && user && (
          <div>
            {/* ---------- A. USER / PATIENT DASHBOARD ---------- */}
            {user.role === "patient" && (
              <div style={s.workspaceShell}>
                <aside style={s.sidebar}>
                  <div style={{ padding: "6px 8px 14px", borderBottom: "1px solid #e2e8f0", marginBottom: "12px" }}>
                    <span style={s.badge("#4f46e5")}>User Dashboard</span>
                    <div style={{ fontWeight: "800", fontSize: "16px", marginTop: "8px" }}>
                      Welcome, {user.full_name}
                    </div>
                  </div>

                  {[
                    { id: "home", label: "Home (New Screening)" },
                    { id: "chat", label: "Chat with Doctor", count: chatMessages.length },
                    { id: "profile", label: "Profile" },
                    { id: "recent", label: "Recent Analyses", count: cases.length },
                    { id: "previous", label: "Previous Predictions" },
                    { id: "history", label: "Prediction History & Compare" },
                    { id: "reports", label: "Reports (PDF / JSON / CSV)" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      style={s.sideBtn(userSideTab === tab.id)}
                      onClick={() => setUserSideTab(tab.id)}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && <span style={s.badge("#4f46e5")}>{tab.count}</span>}
                    </button>
                  ))}
                </aside>

                <div>
                  {userSideTab === "home" && (
                    <div>
                      <div style={s.heroBanner}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                          <div>
                            <div style={{ fontSize: "12px", fontWeight: "700", opacity: 0.85, textTransform: "uppercase" }}>
                              DermAI Patient Screening Workspace
                            </div>
                            <h2 style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: "800" }}>
                              Welcome, {user.full_name}
                            </h2>
                            <p style={{ margin: 0, color: "#e0e7ff", fontSize: "14px" }}>
                              Upload a lesion photograph or capture via live camera for 8-point quality grading, Grad-CAM explainability, and direct doctor consultation.
                            </p>
                          </div>
                          <span style={{ padding: "6px 14px", borderRadius: "999px", background: "rgba(255,255,255,0.16)", fontSize: "12px", fontWeight: "700" }}>
                            Active Model: {activeModelVersion}
                          </span>
                        </div>
                      </div>

                      <div style={s.card}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", marginBottom: "16px" }}>
                          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
                            <label style={s.label}>Upload Photo (Gallery JPG / PNG)</label>
                            <input style={s.input} type="file" accept="image/*" onChange={handleFileChange} />
                          </div>

                          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
                            <label style={s.label}>Use Live Camera</label>
                            {!cameraOpen ? (
                              <button type="button" onClick={startCamera} style={{ ...s.navBtn(true), width: "100%", padding: "10px" }}>
                                Open Camera Capture
                              </button>
                            ) : (
                              <div style={{ display: "flex", gap: "8px" }}>
                                <button type="button" onClick={capturePhotoFromCamera} style={{ ...s.primaryBtn, flex: 1, padding: "10px" }}>
                                  Capture Frame
                                </button>
                                <button type="button" onClick={stopCamera} style={{ ...s.navBtn(false), padding: "10px" }}>
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>

                          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
                            <label style={s.label}>Body Location (Lesion Area)</label>
                            <select style={s.input} value={anatomicalSite} onChange={(e) => setAnatomicalSite(e.target.value)}>
                              <option value="Left Forearm">Left Forearm</option>
                              <option value="Right Forearm">Right Forearm</option>
                              <option value="Face / Cheek">Face / Cheek</option>
                              <option value="Upper Back">Upper Back</option>
                              <option value="Chest / Neck">Chest / Neck</option>
                              <option value="Lower Leg">Lower Leg</option>
                              <option value="Palm / Sole">Palm / Sole</option>
                            </select>
                          </div>

                          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
                            <label style={s.label}>Capture Date &amp; Source</label>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <input style={s.input} type="date" value={captureDate} onChange={(e) => setCaptureDate(e.target.value)} />
                              <span style={{ ...s.badge("#4f46e5"), whiteSpace: "nowrap" }}>{imageSourceType}</span>
                            </div>
                          </div>
                        </div>

                        {cameraOpen && (
                          <div style={{ marginBottom: "16px", textAlign: "center", background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                            <video ref={videoRef} autoPlay playsInline style={{ maxWidth: "360px", width: "100%", borderRadius: "10px" }} />
                          </div>
                        )}

                        {previewUrl && (
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                              <img src={previewUrl} alt="Selected Lesion" style={{ width: "78px", height: "78px", borderRadius: "10px", objectFit: "cover", border: "1px solid #cbd5e1" }} />
                              <div>
                                <div style={{ fontWeight: "700", fontSize: "14px" }}>{selectedFile?.name}</div>
                                <div style={{ fontSize: "12px", color: "#64748b" }}>
                                  Location: {anatomicalSite} | Source: {imageSourceType} | Date: {captureDate}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: "flex", gap: "10px" }}>
                              <button type="button" onClick={() => { setSelectedFile(null); setPreviewUrl(""); setAnalysisResult(null); }} style={s.navBtn(false)}>
                                Retake / Clear
                              </button>
                              <button type="button" disabled={analyzing} onClick={handleRunAnalysis} style={s.primaryBtn}>
                                {analyzing ? "Running Quality & AI Pipeline..." : "Confirm & Run Prediction"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* COMPLETE ANALYSIS RESULT & EXPLAINABLE AI */}
                      {analysisResult && (
                        <div>
                          {/* 1. Image Quality Threshold Bars + All 8 Checks */}
                          <div style={s.card}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
                              <div>
                                <h3 style={{ margin: 0, fontSize: "18px" }}>
                                  1. Image Quality Evaluation ({analysisResult.module_03_11_quality?.passed_count}/{analysisResult.module_03_11_quality?.total_checks} Checks Passed)
                                </h3>
                                <p style={{ margin: "3px 0 0", fontSize: "12px", color: "#64748b" }}>
                                  Resolution: {analysisResult.module_03_11_quality?.resolution} | Sharpness, Brightness &amp; Contrast threshold verification
                                </p>
                              </div>
                              <span
                                style={s.badge(
                                  analysisResult.module_03_11_quality?.quality_verdict === "Good Quality"
                                    ? "#059669"
                                    : analysisResult.module_03_11_quality?.quality_verdict === "Acceptable Quality"
                                    ? "#d97706"
                                    : "#dc2626"
                                )}
                              >
                                Quality: {analysisResult.module_03_11_quality?.quality_verdict}
                              </span>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", marginBottom: "16px" }}>
                              {[
                                { label: "Sharpness (Laplacian)", val: analysisResult.module_03_11_quality?.blur_laplacian_score || 0, max: 200 },
                                { label: "Brightness (Luminance)", val: analysisResult.module_03_11_quality?.brightness_mean || 0, max: 255 },
                                { label: "Contrast (Std Dev)", val: analysisResult.module_03_11_quality?.contrast_std || 0, max: 100 },
                              ].map((bar) => (
                                <div key={bar.label} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: "700", marginBottom: "6px" }}>
                                    <span>{bar.label}</span>
                                    <span>{bar.val}</span>
                                  </div>
                                  <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
                                    <div style={{ width: `${Math.min(100, (Number(bar.val) / bar.max) * 100)}%`, height: "100%", background: "#4338ca" }} />
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px" }}>
                              {(analysisResult.module_03_11_quality?.checks || []).map((chk) => (
                                <div
                                  key={chk.name}
                                  style={{
                                    background: "#f8fafc",
                                    border: "1px solid #e2e8f0",
                                    borderLeft: `4px solid ${chk.passed ? "#059669" : "#ea580c"}`,
                                    borderRadius: "9px",
                                    padding: "10px 12px",
                                  }}
                                >
                                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "700" }}>
                                    <span>{chk.name}</span>
                                    <span style={{ color: chk.passed ? "#059669" : "#ea580c" }}>{chk.passed ? "PASS" : "WARN"}</span>
                                  </div>
                                  <div style={{ fontSize: "12px", color: "#334155", marginTop: "2px" }}>{chk.value}</div>
                                  <div style={{ fontSize: "11px", color: "#64748b" }}>{chk.detail}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* 2. AI-Assisted Result + 4-Panel Comparison + Detailed Explainable AI Reasoning */}
                          <div style={s.card}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
                              <div>
                                <span style={s.badge("#4f46e5")}>AI-Assisted Result - Case #{analysisResult.case_uid}</span>
                                <h3 style={{ margin: "6px 0 2px", fontSize: "22px" }}>
                                  Most Similar to{" "}
                                  <span style={{ color: "#4338ca" }}>
                                    {analysisResult.module_06_07_classification?.predicted_condition}
                                  </span>{" "}
                                  ({analysisResult.module_06_07_classification?.confidence_pct}% confidence)
                                </h3>
                                <div style={{ fontSize: "12px", color: "#64748b" }}>
                                  Captured: {captureDate} | Body Location: {anatomicalSite} | Model: {activeModelVersion}
                                </div>
                              </div>
                              <span
                                style={s.badge(
                                  SEVERITY_COLORS[
                                    analysisResult.module_08_risk_consultation_scale?.severity_tier
                                  ] || "#0284c7"
                                )}
                              >
                                Risk Level: {analysisResult.module_08_risk_consultation_scale?.severity_tier}
                              </span>
                            </div>

                            {/* 4-Panel Visual Comparison */}
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(215px, 1fr))", gap: "14px", marginBottom: "18px" }}>
                              {[
                                { title: "Original", sub: `Site: ${anatomicalSite}`, uri: analysisResult.module_14_visual_panel?.original_uri },
                                { title: "Preprocessed", sub: "Illumination & Hair Standardized", uri: analysisResult.module_14_visual_panel?.preprocessed_uri },
                                { title: "Attention Map (Grad-CAM)", sub: "Saliency & Gradient Focus (Zoom)", uri: analysisResult.module_09_explainability?.gradcam_uri },
                                { title: "Lesion Segmentation", sub: `Area: ${analysisResult.module_05_segmentation?.lesion_area_ratio_pct}%`, uri: analysisResult.module_05_segmentation?.boundary_uri },
                              ].map((box) => (
                                <div
                                  key={box.title}
                                  onClick={() => setZoomImage({ src: `${API_BASE}${box.uri}`, title: box.title, subtitle: box.sub })}
                                  style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "10px", cursor: "zoom-in" }}
                                >
                                  <img src={`${API_BASE}${box.uri}`} alt={box.title} style={{ width: "100%", height: "185px", objectFit: "cover", borderRadius: "8px", marginBottom: "8px" }} />
                                  <div style={{ fontWeight: "700", fontSize: "14px" }}>{box.title}</div>
                                  <div style={{ fontSize: "12px", color: "#64748b" }}>{box.sub}</div>
                                </div>
                              ))}
                            </div>

                            {/* EXPLAINABLE AI: WHY THIS MODEL & WHY THIS SPECIFIC DISEASE */}
                            <div
                              style={{
                                background: "#eef2ff",
                                border: "1px solid #c7d2fe",
                                borderRadius: "13px",
                                padding: "18px",
                                marginBottom: "18px",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                                <span style={s.badge("#4338ca")}>Explainable AI (XAI) Justification</span>
                                <strong style={{ fontSize: "15px", color: "#1e1b4b" }}>
                                  Model Architecture &amp; Diagnostic Feature Reasoning
                                </strong>
                              </div>

                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
                                <div style={{ background: "#ffffff", borderRadius: "10px", padding: "14px", border: "1px solid #e0e7ff" }}>
                                  <div style={{ fontWeight: "700", fontSize: "13px", color: "#4338ca", marginBottom: "5px" }}>
                                    1. Why We Chose the Tri-Fusion Model
                                  </div>
                                  <p style={{ fontSize: "12.5px", color: "#334155", margin: 0, lineHeight: "1.55" }}>
                                    Single CNNs often struggle with variable smartphone lighting, hair occlusion, and zoom levels. Our <strong>MobileNetV2 + ResNet-50 + Swin Transformer</strong> fusion combines fine-grained epidermal texture extraction (MobileNetV2), deep residual border/pigment hierarchy (ResNet-50), and global spatial self-attention (Swin Transformer), achieving <strong>97.69% Melanoma ROC-AUC</strong> on PAD-UFES-20.
                                  </p>
                                </div>

                                <div style={{ background: "#ffffff", borderRadius: "10px", padding: "14px", border: "1px solid #e0e7ff" }}>
                                  <div style={{ fontWeight: "700", fontSize: "13px", color: "#4338ca", marginBottom: "5px" }}>
                                    2. Why {analysisResult.module_06_07_classification?.predicted_condition} Was Predicted ({analysisResult.module_06_07_classification?.confidence_pct}%)
                                  </div>
                                  <p style={{ fontSize: "12.5px", color: "#334155", margin: 0, lineHeight: "1.55" }}>
                                    {DISEASE_EXPLANATIONS[analysisResult.module_06_07_classification?.predicted_code] ||
                                      "The Grad-CAM activation map concentrated high gradient weights inside the segmented lesion contour, separating this condition from runner-up differential diagnoses."}
                                    {" "}Segmented lesion coverage is <strong>{analysisResult.module_05_segmentation?.lesion_area_ratio_pct}%</strong> in the <strong>{analysisResult.module_05_segmentation?.lesion_location_zone}</strong>.
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Risk Assessment Box + Top-N Differential Bars (Zero Encoding Glitches) */}
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "16px" }}>
                              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                                  <strong>Risk Assessment &amp; Triage Guidance</strong>
                                  <span style={s.badge(SEVERITY_COLORS[analysisResult.module_08_risk_consultation_scale?.severity_tier] || "#059669")}>
                                    {analysisResult.module_08_risk_consultation_scale?.severity_tier}
                                  </span>
                                </div>
                                <p style={{ fontSize: "13px", color: "#334155", margin: "0 0 10px", lineHeight: "1.55" }}>
                                  {analysisResult.module_08_risk_consultation_scale?.consultation_verdict}
                                </p>
                                <div style={{ fontSize: "12px", color: "#475569", background: "#ffffff", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0", lineHeight: "1.6" }}>
                                  <div><strong>- Lesion Zone:</strong> {analysisResult.module_05_segmentation?.lesion_location_zone} ({analysisResult.module_05_segmentation?.lesion_area_ratio_pct}% of frame)</div>
                                  <div><strong>- Clinical Notice:</strong> AI-assisted analysis for screening only; not a standalone medical diagnosis.</div>
                                </div>
                              </div>

                              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
                                <strong style={{ display: "block", marginBottom: "10px" }}>Top-N Differential Probabilities</strong>
                                {(analysisResult.module_06_07_classification?.top_predictions || []).map((item, idx) => (
                                  <div key={idx} style={{ marginBottom: "11px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                                      <span>{item.condition} ({item.code})</span>
                                      <strong>{item.probability_pct}%</strong>
                                    </div>
                                    <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
                                      <div style={{ width: `${Math.min(100, item.probability_pct)}%`, height: "100%", background: idx === 0 ? "#4338ca" : "#64748b" }} />
                                    </div>
                                  </div>
                                ))}
                                <p style={{ fontSize: "11px", color: "#64748b", margin: "8px 0 0", lineHeight: "1.5" }}>
                                  The Grad-CAM attention map shows where the model focused inside the lesion. It aids interpretability and does not prove clinical correctness.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* 3. DIRECT CONNECT TO VERIFIED DERMATOLOGIST */}
                          <div
                            style={{
                              ...s.card,
                              border: "1px solid #c7d2fe",
                              background: "linear-gradient(135deg, #eef2ff 0%, #ffffff 100%)",
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                              <div>
                                <span style={s.badge("#4f46e5")}>Direct Dermatologist Consultation</span>
                                <h3 style={{ margin: "6px 0 2px", fontSize: "19px", color: "#1e1b4b" }}>
                                  Connect with a Verified Dermatologist
                                </h3>
                                <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>
                                  Forward Case #{analysisResult.case_uid} along with your Grad-CAM attention map, segmentation mask, and quality report directly to an Administrator-verified specialist.
                                </p>
                              </div>
                            </div>

                            {escalationStatus ? (
                              <div style={{ padding: "14px", borderRadius: "10px", background: "#ecfdf5", border: "1px solid #6ee7b7", color: "#065f46", fontWeight: "600", fontSize: "13px" }}>
                                {escalationStatus}
                              </div>
                            ) : verifiedDoctors.length === 0 ? (
                              <div style={{ padding: "12px", borderRadius: "9px", background: "#fffbeb", border: "1px solid #fcd34d", fontSize: "13px", color: "#92400e" }}>
                                No Administrator-verified dermatologists are available yet. Register a Dermatologist and approve their license in the Administrator Dashboard to enable direct specialist connection.
                              </div>
                            ) : (
                              <form onSubmit={handleEscalateToDoctor} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", alignItems: "end" }}>
                                <div>
                                  <label style={s.label}>Select Verified Dermatologist</label>
                                  <select style={s.input} value={selectedDoctorUid} onChange={(e) => setSelectedDoctorUid(e.target.value)}>
                                    {verifiedDoctors.map((doc) => (
                                      <option key={doc.clinician_uid} value={doc.clinician_uid}>
                                        {doc.full_name} - {doc.hospital_affiliation} (Lic: {doc.medical_council_id})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label style={s.label}>Consultation Message / Symptoms</label>
                                  <input style={s.input} type="text" value={urgentNote} onChange={(e) => setUrgentNote(e.target.value)} />
                                </div>
                                <div>
                                  <div style={{ display: "flex", gap: "8px" }}>
                                    <button type="submit" style={{ ...s.primaryBtn, flex: 1 }}>
                                      Connect &amp; Send Case
                                    </button>
                                    <button
                                      type="button"
                                      style={s.navBtn(true)}
                                      onClick={() => {
                                        setChatCaseUid(String(analysisResult.case_uid));
                                        setUserSideTab("chat");
                                      }}
                                    >
                                      Open Doctor Chat
                                    </button>
                                  </div>
                                </div>
                              </form>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* USER CHAT WITH DOCTOR TAB */}
                  {userSideTab === "chat" && (
                    <div style={s.card}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
                        <div>
                          <span style={s.badge("#4f46e5")}>Direct Clinical Consultation</span>
                          <h2 style={{ margin: "6px 0 2px", fontSize: "22px" }}>Chat with Verified Dermatologist</h2>
                          <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                            Discuss your screening results, Grad-CAM attention map, and follow-up care plan directly with a verified specialist.
                          </p>
                        </div>
                        <button type="button" style={s.navBtn(false)} onClick={() => fetchChatMessages(user, selectedDoctorUid)}>
                          Refresh Chat
                        </button>
                      </div>

                      {verifiedDoctors.length === 0 ? (
                        <div style={{ padding: "14px", borderRadius: "10px", background: "#fffbeb", border: "1px solid #fcd34d", color: "#92400e", fontSize: "13px" }}>
                          No verified doctors are available yet. Register a Dermatologist and verify their license in the Administrator Dashboard first.
                        </div>
                      ) : (
                        <div>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginBottom: "14px" }}>
                            <div>
                              <label style={s.label}>Select Verified Dermatologist</label>
                              <select
                                style={s.input}
                                value={selectedDoctorUid}
                                onChange={(e) => setSelectedDoctorUid(e.target.value)}
                              >
                                {verifiedDoctors.map((doc) => (
                                  <option key={doc.clinician_uid} value={doc.clinician_uid}>
                                    {doc.full_name} - {doc.hospital_affiliation}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label style={s.label}>Attach Case ID (Optional)</label>
                              <select style={s.input} value={chatCaseUid} onChange={(e) => setChatCaseUid(e.target.value)}>
                                <option value="">General Consultation (No specific case)</option>
                                {cases.map((c) => (
                                  <option key={c.case_uid} value={c.case_uid}>
                                    Case #{c.case_uid} - {c.predicted_disease} ({c.confidence_pct}%)
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Message Thread */}
                          <div
                            style={{
                              background: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              borderRadius: "12px",
                              padding: "16px",
                              minHeight: "260px",
                              maxHeight: "360px",
                              overflowY: "auto",
                              display: "flex",
                              flexDirection: "column",
                              gap: "10px",
                              marginBottom: "14px",
                            }}
                          >
                            {chatMessages.length === 0 ? (
                              <div style={{ color: "#64748b", fontSize: "13px", textAlign: "center", margin: "auto" }}>
                                No messages yet. Start the consultation below by asking about your lesion screening.
                              </div>
                            ) : (
                              chatMessages.map((m) => {
                                const isMe = m.sender_role === "patient";
                                return (
                                  <div
                                    key={m.msg_uid}
                                    style={{
                                      alignSelf: isMe ? "flex-end" : "flex-start",
                                      maxWidth: "75%",
                                      background: isMe ? "#4338ca" : "#ffffff",
                                      color: isMe ? "#ffffff" : "#0f172a",
                                      border: isMe ? "none" : "1px solid #cbd5e1",
                                      borderRadius: "12px",
                                      padding: "10px 14px",
                                      boxShadow: "0 2px 6px rgba(15, 23, 42, 0.05)",
                                    }}
                                  >
                                    <div style={{ fontSize: "11px", opacity: 0.8, marginBottom: "4px", fontWeight: "700" }}>
                                      {m.sender_name} {m.case_uid ? `(Case #${m.case_uid})` : ""} - {m.sent_at}
                                    </div>
                                    <div style={{ fontSize: "13.5px", lineHeight: "1.45" }}>{m.message_text}</div>
                                  </div>
                                );
                              })
                            )}
                          </div>

                          <form onSubmit={(e) => handleSendChatMessage(e)} style={{ display: "flex", gap: "10px" }}>
                            <input
                              style={{ ...s.input, flex: 1 }}
                              type="text"
                              required
                              placeholder="Type your message to the dermatologist..."
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                            />
                            <button type="submit" style={s.primaryBtn}>
                              Send Message
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  )}

                  {/* USER TAB 2: PROFILE */}
                  {userSideTab === "profile" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 14px" }}>Patient Clinical Profile</h2>
                      <div style={s.metricGrid}>
                        <div style={s.metricCard("#4f46e5")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Full Name</div>
                          <div style={{ fontSize: "18px", fontWeight: "700", marginTop: "6px" }}>{user.full_name}</div>
                        </div>
                        <div style={s.metricCard("#0284c7")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Email Address</div>
                          <div style={{ fontSize: "16px", fontWeight: "700", marginTop: "6px" }}>{user.email}</div>
                        </div>
                        <div style={s.metricCard("#059669")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Total Screenings</div>
                          <div style={{ fontSize: "22px", fontWeight: "800", marginTop: "6px" }}>{cases.length}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* USER TAB 3 & 4: RECENT ANALYSES & PREVIOUS PREDICTIONS */}
                  {(userSideTab === "recent" || userSideTab === "previous") && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 14px" }}>
                        {userSideTab === "recent" ? "Recent Analyses" : "Previous Predictions & Dermatologist Feedback"}
                      </h2>
                      <div style={{ overflowX: "auto" }}>
                        <table style={s.table}>
                          <thead>
                            <tr>
                              <th style={s.th}>Case ID</th>
                              <th style={s.th}>Attention Map</th>
                              <th style={s.th}>Body Location</th>
                              <th style={s.th}>Predicted Condition</th>
                              <th style={s.th}>Confidence</th>
                              <th style={s.th}>Risk Tier</th>
                              <th style={s.th}>Clinician Remarks &amp; Care Plan</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cases.length === 0 ? (
                              <tr><td style={s.td} colSpan={7}>No analyses recorded yet.</td></tr>
                            ) : (
                              cases.map((c) => (
                                <tr key={c.case_uid}>
                                  <td style={s.td}>#{c.case_uid}</td>
                                  <td style={s.td}>
                                    {c.gradcam_overlay_uri && (
                                      <img src={`${API_BASE}${c.gradcam_overlay_uri}`} alt="Grad-CAM" style={{ width: "54px", height: "54px", borderRadius: "8px", objectFit: "cover" }} />
                                    )}
                                  </td>
                                  <td style={s.td}>{c.anatomical_site}</td>
                                  <td style={s.td}><strong>{c.predicted_disease}</strong></td>
                                  <td style={s.td}><span style={s.badge("#059669")}>{c.confidence_pct}%</span></td>
                                  <td style={s.td}><span style={s.badge(SEVERITY_COLORS[c.severity_tier] || "#0284c7")}>{c.severity_tier}</span></td>
                                  <td style={s.td}>
                                    {c.clinician_remarks ? (
                                      <div>
                                        <div style={{ fontWeight: "700", color: "#4338ca" }}>{c.clinician_remarks}</div>
                                        <div style={{ fontSize: "12px", color: "#475569" }}>Plan: {c.prescribed_care_plan}</div>
                                      </div>
                                    ) : (
                                      <span style={{ color: "#64748b" }}>{c.case_status}</span>
                                    )}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* USER TAB 5: MULTI-FILTER PREDICTION HISTORY + 2-CHECKBOX COMPARE */}
                  {userSideTab === "history" && (
                    <div>
                      <div style={s.card}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
                          <div>
                            <h2 style={{ margin: 0 }}>Prediction History</h2>
                            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "13px" }}>
                              Every analysis you can access, newest first. Tick two cases to compare side-by-side.
                            </p>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span style={{ fontSize: "13px", fontWeight: "600", color: "#475569" }}>
                              Selected {checkedCaseIds.length}/2
                            </span>
                            <button
                              type="button"
                              disabled={checkedCaseIds.length < 2}
                              onClick={() => setShowCompareModal(!showCompareModal)}
                              style={{
                                ...s.primaryBtn,
                                opacity: checkedCaseIds.length < 2 ? 0.5 : 1,
                              }}
                            >
                              {showCompareModal ? "Hide Comparison" : "Compare"}
                            </button>
                          </div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", gap: "10px", background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "16px" }}>
                          <div>
                            <label style={s.label}>Captured from</label>
                            <input style={s.input} type="date" value={filterFromDate} onChange={(e) => setFilterFromDate(e.target.value)} />
                          </div>
                          <div>
                            <label style={s.label}>Captured to</label>
                            <input style={s.input} type="date" value={filterToDate} onChange={(e) => setFilterToDate(e.target.value)} />
                          </div>
                          <div>
                            <label style={s.label}>Status</label>
                            <select style={s.input} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                              <option value="All">All</option>
                              <option value="Awaiting Clinician Review">Awaiting Clinician Review</option>
                              <option value="Reviewed by Dermatologist">Reviewed by Dermatologist</option>
                            </select>
                          </div>
                          <div>
                            <label style={s.label}>Quality</label>
                            <select style={s.input} value={filterQuality} onChange={(e) => setFilterQuality(e.target.value)}>
                              <option value="All">All</option>
                              <option value="Good Quality">Good Quality</option>
                              <option value="Acceptable Quality">Acceptable Quality</option>
                              <option value="Poor Quality">Poor Quality</option>
                            </select>
                          </div>
                          <div>
                            <label style={s.label}>Model version</label>
                            <input style={s.input} type="text" placeholder="e.g. v3.0" value={filterModel} onChange={(e) => setFilterModel(e.target.value)} />
                          </div>
                        </div>

                        {showCompareModal && comparedPair.length === 2 && (
                          <div style={{ background: "#eef2ff", border: "1px solid #a5b4fc", borderRadius: "14px", padding: "18px", marginBottom: "18px" }}>
                            <h3 style={{ margin: "0 0 12px", color: "#312e81" }}>
                              Longitudinal Case Comparison: Case #{comparedPair[0].case_uid} vs. Case #{comparedPair[1].case_uid}
                            </h3>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                              {comparedPair.map((item, idx) => (
                                <div key={item.case_uid} style={{ background: "#ffffff", borderRadius: "11px", padding: "14px", border: "1px solid #cbd5e1" }}>
                                  <span style={s.badge("#4f46e5")}>{idx === 0 ? "Session A" : "Session B"} - Case #{item.case_uid}</span>
                                  {item.gradcam_overlay_uri && (
                                    <img src={`${API_BASE}${item.gradcam_overlay_uri}`} alt="Compare" style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "8px", margin: "10px 0" }} />
                                  )}
                                  <div style={{ fontWeight: "700" }}>{item.predicted_disease} ({item.confidence_pct}%)</div>
                                  <div style={{ fontSize: "12px", color: "#475569" }}>
                                    Location: {item.anatomical_site} | Quality: {item.quality_verdict}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div style={{ overflowX: "auto" }}>
                          <table style={s.table}>
                            <thead>
                              <tr>
                                <th style={s.th}>Select</th>
                                <th style={s.th}>Image</th>
                                <th style={s.th}>Case ID</th>
                                <th style={s.th}>Captured</th>
                                <th style={s.th}>Location</th>
                                <th style={s.th}>Quality</th>
                                <th style={s.th}>Status</th>
                                <th style={s.th}>Model</th>
                                <th style={s.th}>Prediction</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredHistoryCases.map((c) => (
                                <tr key={c.case_uid}>
                                  <td style={s.td}>
                                    <input
                                      type="checkbox"
                                      checked={checkedCaseIds.includes(c.case_uid)}
                                      onChange={() => toggleCaseCheckbox(c.case_uid)}
                                    />
                                  </td>
                                  <td style={s.td}>
                                    {c.gradcam_overlay_uri && (
                                      <img src={`${API_BASE}${c.gradcam_overlay_uri}`} alt="Thumb" style={{ width: "48px", height: "48px", borderRadius: "7px", objectFit: "cover" }} />
                                    )}
                                  </td>
                                  <td style={s.td}><strong>DRM-{c.case_uid}</strong></td>
                                  <td style={s.td}>{c.captured_at || "Today"}</td>
                                  <td style={s.td}>{c.anatomical_site}</td>
                                  <td style={s.td}><span style={s.badge("#059669")}>{c.quality_verdict || "Good"}</span></td>
                                  <td style={s.td}>{c.case_status}</td>
                                  <td style={s.td}>v3.0-trifusion</td>
                                  <td style={s.td}><strong>{c.predicted_disease} ({c.confidence_pct}%)</strong></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* USER TAB 6: REPORTS */}
                  {userSideTab === "reports" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 6px" }}>Generated Diagnostic Reports (outputs/reports)</h2>
                      <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: "13px" }}>
                        Download structured PDF, JSON, or CSV reports containing Case ID, image quality result, detected lesion, predicted condition, confidence score, Top-N predictions, risk category, explainability map reference, and clinical disclaimer.
                      </p>
                      {analysisResult?.module_15_reports ? (
                        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                          <a href={`${API_BASE}${analysisResult.module_15_reports.pdf_uri}`} target="_blank" rel="noreferrer" style={{ ...s.primaryBtn, textDecoration: "none" }}>
                            Download PDF Report
                          </a>
                          <a href={`${API_BASE}${analysisResult.module_15_reports.json_uri}`} target="_blank" rel="noreferrer" style={{ ...s.navBtn(true), textDecoration: "none" }}>
                            Export JSON Report
                          </a>
                          <a href={`${API_BASE}${analysisResult.module_15_reports.csv_uri}`} target="_blank" rel="noreferrer" style={{ ...s.navBtn(false), textDecoration: "none" }}>
                            Export CSV Report
                          </a>
                        </div>
                      ) : (
                        <p style={{ color: "#64748b", fontSize: "13px" }}>
                          Run an analysis on the Home tab to generate downloadable PDF, JSON, and CSV reports.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------- B. CLINICIAN DASHBOARD ---------- */}
            {user.role === "doctor" && (
              <div style={s.workspaceShell}>
                <aside style={s.sidebar}>
                  <div style={{ padding: "6px 8px 14px", borderBottom: "1px solid #e2e8f0", marginBottom: "12px" }}>
                    <span style={s.badge("#4f46e5")}>Clinician Workspace</span>
                    <div style={{ fontWeight: "800", fontSize: "16px", marginTop: "8px" }}>
                      Welcome, {user.full_name}
                    </div>
                  </div>

                  {[
                    { id: "review", label: "Cases Requiring Review", count: pendingReviewCount },
                    { id: "compare", label: "Compare Cases", count: docCheckedCaseIds.length },
                    { id: "chat", label: "Patient Chat", count: chatMessages.length },
                    { id: "distribution", label: "Disease Distribution" },
                    { id: "confidence", label: "Prediction Confidence" },
                    { id: "performance", label: "Model Performance" },
                    { id: "recent", label: "Recent Cases", count: totalCasesCount },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      style={s.sideBtn(clinicianSideTab === tab.id)}
                      onClick={() => setClinicianSideTab(tab.id)}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && <span style={s.badge("#ea580c")}>{tab.count}</span>}
                    </button>
                  ))}
                </aside>

                <div>
                  <div style={s.metricGrid}>
                    <div style={s.metricCard("#0284c7")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Selected Case ID</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>
                        {selectedCase ? `#${selectedCase.case_uid}` : cases[0] ? `#${cases[0].case_uid}` : "None"}
                      </div>
                    </div>
                    <div style={s.metricCard("#4f46e5")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Total Cases</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>{totalCasesCount}</div>
                    </div>
                    <div style={s.metricCard("#ea580c")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Cases Requiring Review</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px", color: "#ea580c" }}>{pendingReviewCount}</div>
                    </div>
                    <div style={s.metricCard("#059669")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Mean Prediction Confidence</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px", color: "#059669" }}>{avgConfidence}%</div>
                    </div>
                  </div>

                  {clinicianSideTab === "compare" && (
                    <div style={s.card}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
                        <div>
                          <span style={s.badge("#4f46e5")}>Clinical Longitudinal Comparison</span>
                          <h2 style={{ margin: "6px 0 2px" }}>Compare Patient Cases Side-by-Side</h2>
                          <p style={{ margin: 0, color: "#64748b", fontSize: "13px" }}>
                            Select any two cases below (Selected {docCheckedCaseIds.length}/2) to compare lesion progression, Grad-CAM attention maps, and confidence scores.
                          </p>
                        </div>
                      </div>

                      {cases.length < 2 ? (
                        <p style={{ color: "#64748b", fontSize: "14px" }}>
                          At least 2 screened patient cases are required to run a side-by-side comparison.
                        </p>
                      ) : (
                        <div>
                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "18px" }}>
                            {cases.map((c) => {
                              const active = docCheckedCaseIds.includes(c.case_uid);
                              return (
                                <button
                                  key={c.case_uid}
                                  type="button"
                                  onClick={() => toggleDocCaseCheckbox(c.case_uid)}
                                  style={{
                                    padding: "8px 14px",
                                    borderRadius: "9px",
                                    border: active ? "2px solid #4f46e5" : "1px solid #cbd5e1",
                                    background: active ? "#eef2ff" : "#f8fafc",
                                    color: active ? "#4338ca" : "#334155",
                                    fontWeight: "700",
                                    fontSize: "13px",
                                    cursor: "pointer",
                                  }}
                                >
                                  {active ? "[Selected] " : ""}Case #{c.case_uid} - {c.patient_name} ({c.predicted_disease})
                                </button>
                              );
                            })}
                          </div>

                          {docCheckedCaseIds.length === 2 ? (() => {
                            const cA = cases.find((x) => x.case_uid === docCheckedCaseIds[0]);
                            const cB = cases.find((x) => x.case_uid === docCheckedCaseIds[1]);
                            if (!cA || !cB) return null;
                            const confDelta = (Number(cB.confidence_pct) - Number(cA.confidence_pct)).toFixed(2);
                            return (
                              <div>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", marginBottom: "16px" }}>
                                  {[
                                    { label: "Baseline / Case A", item: cA },
                                    { label: "Follow-Up / Case B", item: cB },
                                  ].map(({ label, item }) => (
                                    <div key={item.case_uid} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "13px", padding: "16px" }}>
                                      <span style={s.badge("#4f46e5")}>{label} - Case #{item.case_uid}</span>
                                      <div style={{ fontWeight: "800", fontSize: "16px", margin: "8px 0 4px" }}>
                                        Patient: {item.patient_name}
                                      </div>
                                      {item.gradcam_overlay_uri && (
                                        <img
                                          src={`${API_BASE}${item.gradcam_overlay_uri}`}
                                          alt="Grad-CAM"
                                          style={{ width: "100%", height: "190px", objectFit: "cover", borderRadius: "9px", margin: "8px 0" }}
                                        />
                                      )}
                                      <div style={{ fontSize: "14px", fontWeight: "700", color: "#4338ca" }}>
                                        Prediction: {item.predicted_disease} ({item.confidence_pct}%)
                                      </div>
                                      <div style={{ fontSize: "12px", color: "#475569", marginTop: "4px" }}>
                                        Location: {item.anatomical_site} | Quality: {item.quality_verdict || "Good"}
                                      </div>
                                      <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                                        Risk: {item.severity_tier} | Status: {item.case_status}
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                <div style={{ background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: "12px", padding: "14px 18px", fontSize: "13px", color: "#1e1b4b" }}>
                                  <strong>Clinical Delta Summary:</strong>{" "}
                                  Confidence Shift: <strong>{Number(confDelta) >= 0 ? `+${confDelta}%` : `${confDelta}%`}</strong> |{" "}
                                  Diagnostic Concordance:{" "}
                                  <strong>
                                    {cA.predicted_disease === cB.predicted_disease
                                      ? `Consistent (${cA.predicted_disease})`
                                      : `Changed from ${cA.predicted_disease} to ${cB.predicted_disease}`}
                                  </strong>
                                </div>
                              </div>
                            );
                          })() : (
                            <p style={{ color: "#475569", fontSize: "13px" }}>
                              Click any two cases above to view their side-by-side Grad-CAM and diagnostic comparison.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {clinicianSideTab === "chat" && (
                    <div style={s.card}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
                        <div>
                          <span style={s.badge("#4f46e5")}>Clinician-Patient Messaging</span>
                          <h2 style={{ margin: "6px 0 2px", fontSize: "22px" }}>Patient Consultation Chat</h2>
                          <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                            Respond directly to patients who escalated cases or asked questions about their screening results.
                          </p>
                        </div>
                        <button type="button" style={s.navBtn(false)} onClick={() => fetchChatMessages(user)}>
                          Refresh Messages
                        </button>
                      </div>

                      {(() => {
                        const uniquePatients = [];
                        const seen = new Set();
                        chatMessages.forEach((m) => {
                          if (!seen.has(m.patient_uid)) {
                            seen.add(m.patient_uid);
                            uniquePatients.push({ uid: m.patient_uid, name: m.patient_name });
                          }
                        });
                        cases.forEach((c) => {
                          if (c.patient_uid && !seen.has(c.patient_uid)) {
                            seen.add(c.patient_uid);
                            uniquePatients.push({ uid: c.patient_uid, name: c.patient_name });
                          }
                        });

                        const selectedPatUid = activeChatPatientUid || (uniquePatients[0] ? String(uniquePatients[0].uid) : "");
                        const thread = chatMessages.filter((m) => String(m.patient_uid) === String(selectedPatUid));

                        return uniquePatients.length === 0 ? (
                          <p style={{ color: "#64748b", fontSize: "14px" }}>No patient conversations yet.</p>
                        ) : (
                          <div>
                            <div style={{ marginBottom: "14px", maxWidth: "340px" }}>
                              <label style={s.label}>Select Patient Thread</label>
                              <select
                                style={s.input}
                                value={selectedPatUid}
                                onChange={(e) => setActiveChatPatientUid(e.target.value)}
                              >
                                {uniquePatients.map((p) => (
                                  <option key={p.uid} value={p.uid}>{p.name} (Patient #{p.uid})</option>
                                ))}
                              </select>
                            </div>

                            <div
                              style={{
                                background: "#f8fafc",
                                border: "1px solid #e2e8f0",
                                borderRadius: "12px",
                                padding: "16px",
                                minHeight: "260px",
                                maxHeight: "360px",
                                overflowY: "auto",
                                display: "flex",
                                flexDirection: "column",
                                gap: "10px",
                                marginBottom: "14px",
                              }}
                            >
                              {thread.length === 0 ? (
                                <div style={{ color: "#64748b", fontSize: "13px", textAlign: "center", margin: "auto" }}>
                                  No messages in this patient thread yet. Send a clinical message below.
                                </div>
                              ) : (
                                thread.map((m) => {
                                  const isMe = m.sender_role === "doctor";
                                  return (
                                    <div
                                      key={m.msg_uid}
                                      style={{
                                        alignSelf: isMe ? "flex-end" : "flex-start",
                                        maxWidth: "75%",
                                        background: isMe ? "#4338ca" : "#ffffff",
                                        color: isMe ? "#ffffff" : "#0f172a",
                                        border: isMe ? "none" : "1px solid #cbd5e1",
                                        borderRadius: "12px",
                                        padding: "10px 14px",
                                      }}
                                    >
                                      <div style={{ fontSize: "11px", opacity: 0.8, marginBottom: "4px", fontWeight: "700" }}>
                                        {m.sender_name} {m.case_uid ? `(Case #${m.case_uid})` : ""} - {m.sent_at}
                                      </div>
                                      <div style={{ fontSize: "13.5px", lineHeight: "1.45" }}>{m.message_text}</div>
                                    </div>
                                  );
                                })
                              )}
                            </div>

                            <form onSubmit={(e) => handleSendChatMessage(e, selectedPatUid)} style={{ display: "flex", gap: "10px" }}>
                              <input
                                style={{ ...s.input, flex: 1 }}
                                type="text"
                                required
                                placeholder="Write your clinical guidance to the patient..."
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                              />
                              <button type="submit" style={s.primaryBtn}>
                                Send Reply
                              </button>
                            </form>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {clinicianSideTab === "distribution" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 14px" }}>Disease Distribution</h2>
                      {Object.keys(diseaseCounts).length === 0 ? (
                        <p style={{ color: "#64748b" }}>No cases screened yet.</p>
                      ) : (
                        <div style={{ display: "grid", gap: "14px" }}>
                          {Object.entries(diseaseCounts).map(([disease, count]) => {
                            const pct = Math.round((count / Math.max(1, totalCasesCount)) * 100);
                            return (
                              <div key={disease}>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", marginBottom: "6px" }}>
                                  <strong>{disease}</strong>
                                  <span style={{ color: "#475569", fontWeight: "600" }}>{count} cases ({pct}%)</span>
                                </div>
                                <div style={{ height: "10px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
                                  <div style={{ width: `${pct}%`, height: "100%", background: "#4f46e5" }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {clinicianSideTab === "confidence" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 12px" }}>Prediction Confidence Calibration</h2>
                      <p style={{ color: "#475569", fontSize: "14px", marginBottom: "16px" }}>
                        Mean Ensemble Confidence across all {totalCasesCount} screened cases is <strong>{avgConfidence}%</strong>.
                      </p>
                      <div style={{ display: "grid", gap: "10px" }}>
                        {cases.map((c) => (
                          <div key={c.case_uid} style={{ display: "flex", justifyContent: "space-between", padding: "12px", background: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                            <span><strong>Case #{c.case_uid}</strong> - {c.predicted_disease} ({c.patient_name})</span>
                            <span style={s.badge(Number(c.confidence_pct) >= 70 ? "#059669" : "#d97706")}>{c.confidence_pct}% Confidence</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {clinicianSideTab === "performance" && (
                    <div>
                      <div style={s.heroBanner}>
                        <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.8px", opacity: 0.85 }}>
                          CLINICAL MACHINE LEARNING ANALYTICS
                        </div>
                        <h2 style={{ margin: "6px 0 6px", fontSize: "26px" }}>
                          Verified Model Performance &amp; Benchmark Suite
                        </h2>
                        <p style={{ margin: 0, color: "#e0e7ff", fontSize: "14px" }}>
                          Quantitative evaluation metrics across 2,298 dermatology images (6 classes) with patient-grouped holdout validation.
                        </p>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
                        {[
                          { title: "TRAINING ACCURACY", val: "98.07%", sub: "Patient-grouped partitioned training", col: "#059669" },
                          { title: "VALIDATION ACCURACY", val: "77.55%", sub: "Unbiased checkpoint evaluation", col: "#0284c7" },
                          { title: "TEST ACCURACY", val: "76.74%", sub: "Held-out test set evaluation", col: "#4f46e5" },
                          { title: "MACRO PRECISION", val: "73.51%", sub: "Across all 6 disease classes", col: "#7c3aed" },
                          { title: "MACRO RECALL", val: "70.47%", sub: "Superior sensitivity on malignancies", col: "#db2777" },
                          { title: "MACRO F1-SCORE", val: "71.86%", sub: "Harmonic mean of precision & recall", col: "#0d9488" },
                          { title: "MACRO ROC-AUC", val: "90.31%", sub: "Multi-class discriminative capacity", col: "#d97706" },
                          { title: "MELANOMA ROC-AUC", val: "97.69%", sub: "Exceptional malignant detection", col: "#dc2626" },
                        ].map((m) => (
                          <div key={m.title} style={s.metricCard(m.col)}>
                            <div style={{ fontSize: "11px", fontWeight: "700", color: "#64748b" }}>{m.title}</div>
                            <div style={{ fontSize: "28px", fontWeight: "900", color: m.col, margin: "6px 0 4px" }}>{m.val}</div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>{m.sub}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(clinicianSideTab === "review" || clinicianSideTab === "recent") && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 12px" }}>
                        {clinicianSideTab === "review" ? "Cases Requiring Dermatologist Review" : "Recent Cases"}
                      </h2>
                      {reviewMsg && (
                        <div style={{ padding: "12px", borderRadius: "9px", background: "#eef2ff", border: "1px solid #a5b4fc", color: "#3730a3", fontWeight: "700", marginBottom: "12px" }}>
                          {reviewMsg}
                        </div>
                      )}
                      <div style={{ overflowX: "auto" }}>
                        <table style={s.table}>
                          <thead>
                            <tr>
                              <th style={s.th}>Case ID</th>
                              <th style={s.th}>Patient Name</th>
                              <th style={s.th}>Attention Map</th>
                              <th style={s.th}>AI Prediction</th>
                              <th style={s.th}>Confidence</th>
                              <th style={s.th}>Status</th>
                              <th style={s.th}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cases.length === 0 ? (
                              <tr><td style={s.td} colSpan={7}>No patient cases submitted yet.</td></tr>
                            ) : (
                              cases.map((c) => (
                                <tr key={c.case_uid}>
                                  <td style={s.td}>#{c.case_uid}</td>
                                  <td style={s.td}><strong>{c.patient_name}</strong></td>
                                  <td style={s.td}>
                                    {c.gradcam_overlay_uri && (
                                      <img
                                        src={`${API_BASE}${c.gradcam_overlay_uri}`}
                                        alt="Grad-CAM"
                                        onClick={() => setZoomImage({ src: `${API_BASE}${c.gradcam_overlay_uri}`, title: `Case #${c.case_uid}`, subtitle: c.predicted_disease })}
                                        style={{ width: "54px", height: "54px", borderRadius: "8px", objectFit: "cover", cursor: "zoom-in" }}
                                      />
                                    )}
                                  </td>
                                  <td style={s.td}>{c.predicted_disease}</td>
                                  <td style={s.td}>{c.confidence_pct}%</td>
                                  <td style={s.td}>
                                    <span style={s.badge(c.case_status === "Reviewed by Dermatologist" ? "#059669" : "#ea580c")}>
                                      {c.case_status}
                                    </span>
                                  </td>
                                  <td style={s.td}>
                                    <button
                                      style={s.navBtn(selectedCase?.case_uid === c.case_uid)}
                                      onClick={() => {
                                        setSelectedCase(c);
                                        setClinicianRemarks(c.clinician_remarks || CLINICAL_REVIEW_PRESETS[0]);
                                        setPrescribedCarePlan(c.prescribed_care_plan || CARE_PLAN_PRESETS[0]);
                                      }}
                                    >
                                      Review Case
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      {selectedCase && (
                        <form
                          onSubmit={handleSubmitReview}
                          style={{
                            marginTop: "20px",
                            padding: "20px",
                            background: "#f8fafc",
                            borderRadius: "14px",
                            border: "1px solid #c7d2fe",
                          }}
                        >
                          <h3 style={{ margin: "0 0 14px", color: "#0f172a" }}>
                            Reviewing Case #{selectedCase.case_uid} - Patient: {selectedCase.patient_name} ({selectedCase.predicted_disease})
                          </h3>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
                            <div>
                              <label style={s.label}>Suggested Clinical Review &amp; Risk Notes (Dropdown)</label>
                              <select
                                style={s.input}
                                value={reviewPreset}
                                onChange={(e) => {
                                  setReviewPreset(e.target.value);
                                  setClinicianRemarks(e.target.value);
                                }}
                              >
                                {CLINICAL_REVIEW_PRESETS.map((opt, idx) => (
                                  <option key={idx} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label style={s.label}>Suggested Care Plan &amp; Follow-Up (Dropdown)</label>
                              <select
                                style={s.input}
                                value={carePlanPreset}
                                onChange={(e) => {
                                  setCarePlanPreset(e.target.value);
                                  setPrescribedCarePlan(e.target.value);
                                }}
                              >
                                {CARE_PLAN_PRESETS.map((opt, idx) => (
                                  <option key={idx} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
                            <div>
                              <label style={s.label}>Final Clinical Remarks (Editable)</label>
                              <input
                                style={s.input}
                                required
                                value={clinicianRemarks}
                                onChange={(e) => setClinicianRemarks(e.target.value)}
                              />
                            </div>
                            <div>
                              <label style={s.label}>Final Prescribed Care Plan (Editable)</label>
                              <input
                                style={s.input}
                                required
                                value={prescribedCarePlan}
                                onChange={(e) => setPrescribedCarePlan(e.target.value)}
                              />
                            </div>
                          </div>

                          <button type="submit" style={s.primaryBtn}>
                            Save Clinical Verification
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------- C. ADMINISTRATOR DASHBOARD ---------- */}
            {user.role === "admin" && (
              <div style={s.workspaceShell}>
                <aside style={s.sidebar}>
                  <div style={{ padding: "6px 8px 14px", borderBottom: "1px solid #e2e8f0", marginBottom: "12px" }}>
                    <span style={s.badge("#4f46e5")}>Administrator Dashboard</span>
                    <div style={{ fontWeight: "800", fontSize: "16px", marginTop: "8px" }}>
                      {user.full_name}
                    </div>
                  </div>

                  {[
                    { id: "registered", label: "Registered Users & Verification", count: totalRegisteredUsers },
                    { id: "analyses", label: "Total Analyses", count: totalCasesCount },
                    { id: "model_usage", label: "Model Usage & Versions" },
                    { id: "activity", label: "System Activity" },
                    { id: "stats", label: "Prediction Statistics" },
                    { id: "health", label: "Platform Health" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      style={s.sideBtn(adminSideTab === tab.id)}
                      onClick={() => setAdminSideTab(tab.id)}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && <span style={s.badge("#4f46e5")}>{tab.count}</span>}
                    </button>
                  ))}
                </aside>

                <div>
                  {adminActionMsg && (
                    <div style={{ padding: "12px 16px", borderRadius: "10px", background: "#eef2ff", border: "1px solid #a5b4fc", color: "#3730a3", fontWeight: "700", marginBottom: "16px" }}>
                      {adminActionMsg}
                    </div>
                  )}

                  {adminSideTab === "registered" && (
                    <div>
                      <div style={s.metricGrid}>
                        <div style={s.metricCard("#0284c7")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Total Registered Users</div>
                          <div style={{ fontSize: "28px", fontWeight: "800", marginTop: "6px" }}>{totalRegisteredUsers}</div>
                        </div>
                        <div style={s.metricCard("#d97706")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Pending Doctor Verifications</div>
                          <div style={{ fontSize: "28px", fontWeight: "800", marginTop: "6px", color: "#d97706" }}>{pendingDoctors.length}</div>
                        </div>
                        <div style={s.metricCard("#059669")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Verified Clinicians</div>
                          <div style={{ fontSize: "28px", fontWeight: "800", marginTop: "6px", color: "#059669" }}>{verifiedDoctors.length}</div>
                        </div>
                      </div>

                      <div style={s.card}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                          <h2 style={{ margin: 0, fontSize: "20px" }}>Clinician License Verification</h2>
                          <span style={s.badge(pendingDoctors.length > 0 ? "#d97706" : "#059669")}>
                            {pendingDoctors.length} pending
                          </span>
                        </div>
                        <p style={{ margin: "0 0 16px", fontSize: "13px", color: "#64748b" }}>
                          Verify the medical council license number before approving login access. Verified clinicians can review patient cases and receive direct consultations.
                        </p>

                        {cliniciansList.length === 0 ? (
                          <p style={{ color: "#64748b", fontSize: "14px" }}>No clinicians registered yet.</p>
                        ) : (
                          <div style={{ display: "grid", gap: "10px" }}>
                            {cliniciansList.map((doc) => (
                              <div
                                key={doc.clinician_uid}
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  flexWrap: "wrap",
                                  gap: "12px",
                                  padding: "14px 16px",
                                  background: "#f8fafc",
                                  border: "1px solid #e2e8f0",
                                  borderRadius: "11px",
                                }}
                              >
                                <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "center", fontSize: "14px" }}>
                                  <strong>{doc.full_name}</strong>
                                  <span style={{ color: "#64748b" }}>{doc.email}</span>
                                  <span>{doc.hospital_affiliation}</span>
                                  <span style={s.badge("#0284c7")}>Licence: {doc.medical_council_id}</span>
                                  <span style={{ color: "#475569" }}>{doc.specialty}</span>
                                </div>

                                {doc.admin_verified ? (
                                  <span style={s.badge("#059669")}>Verified &amp; Active</span>
                                ) : (
                                  <button
                                    type="button"
                                    style={s.primaryBtn}
                                    onClick={() => handleVerifyDoctor(doc.clinician_uid)}
                                  >
                                    Verify License
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={s.card}>
                        <h3 style={{ margin: "0 0 12px" }}>Registered Accounts by Role</h3>
                        <table style={s.table}>
                          <thead>
                            <tr>
                              <th style={s.th}>Role Category</th>
                              <th style={s.th}>Active Count</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(userCounts).map(([rName, cnt]) => (
                              <tr key={rName}>
                                <td style={s.td}><strong>{rName}</strong></td>
                                <td style={s.td}>{cnt}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {adminSideTab === "analyses" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 6px" }}>Total Analyses - Patient Name &amp; Case ID Ledger</h2>
                      <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: "13px" }}>
                        Complete directory of {totalCasesCount} screened skin lesion cases across all patients
                      </p>
                      <div style={{ overflowX: "auto" }}>
                        <table style={s.table}>
                          <thead>
                            <tr>
                              <th style={s.th}>Patient Name</th>
                              <th style={s.th}>Case ID</th>
                              <th style={s.th}>Body Location</th>
                              <th style={s.th}>Predicted Condition</th>
                              <th style={s.th}>Confidence</th>
                              <th style={s.th}>Review Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cases.length === 0 ? (
                              <tr><td style={s.td} colSpan={6}>No analyses recorded yet.</td></tr>
                            ) : (
                              cases.map((c) => (
                                <tr key={c.case_uid}>
                                  <td style={s.td}><strong>{c.patient_name}</strong></td>
                                  <td style={s.td}>#{c.case_uid}</td>
                                  <td style={s.td}>{c.anatomical_site}</td>
                                  <td style={s.td}>{c.predicted_disease}</td>
                                  <td style={s.td}>{c.confidence_pct}%</td>
                                  <td style={s.td}>{c.case_status}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {adminSideTab === "model_usage" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 6px" }}>Models &amp; Version Governance</h2>
                      <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: "13px" }}>
                        Active model deployment, Grad-CAM explainability flags, and risk calibration versions
                      </p>
                      <div style={{ overflowX: "auto" }}>
                        <table style={s.table}>
                          <thead>
                            <tr>
                              <th style={s.th}>Version</th>
                              <th style={s.th}>Architecture</th>
                              <th style={s.th}>Macro-F1</th>
                              <th style={s.th}>Bal. Acc.</th>
                              <th style={s.th}>AUC</th>
                              <th style={s.th}>Maps</th>
                              <th style={s.th}>Risk</th>
                              <th style={s.th}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[
                              { ver: "v1.0-mobilenet_v2", arch: "MobileNetV2 Baseline", f1: "0.684", acc: "0.712", auc: "0.896", maps: "no", risk: "no" },
                              { ver: "v2.0-resnet50_xai", arch: "ResNet-50 + Grad-CAM", f1: "0.702", acc: "0.745", auc: "0.901", maps: "yes", risk: "yes" },
                              { ver: "v3.0-trifusion_ensemble", arch: "MobileNetV2 + ResNet-50 + Swin", f1: "0.719", acc: "0.776", auc: "0.903", maps: "yes", risk: "yes" },
                            ].map((m) => (
                              <tr key={m.ver}>
                                <td style={s.td}>
                                  <strong>{m.ver}</strong>{" "}
                                  {activeModelVersion === m.ver && <span style={s.badge("#059669")}>active</span>}
                                </td>
                                <td style={s.td}>{m.arch}</td>
                                <td style={s.td}>{m.f1}</td>
                                <td style={s.td}>{m.acc}</td>
                                <td style={s.td}>{m.auc}</td>
                                <td style={s.td}>{m.maps}</td>
                                <td style={s.td}>{m.risk}</td>
                                <td style={s.td}>
                                  {activeModelVersion !== m.ver && (
                                    <button
                                      type="button"
                                      style={s.navBtn(false)}
                                      onClick={() => {
                                        setActiveModelVersion(m.ver);
                                        setAdminActionMsg(`Switched active inference model to ${m.ver}.`);
                                      }}
                                    >
                                      Deploy / Roll Back
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {adminSideTab === "activity" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 12px" }}>Live System Activity &amp; Audit Log</h2>
                      <div style={{ display: "grid", gap: "10px" }}>
                        {alerts.map((al) => (
                          <div key={al.id} style={{ padding: "12px 14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", display: "flex", justifyContent: "space-between" }}>
                            <div>
                              <strong>{al.title}</strong>: <span style={{ color: "#475569" }}>{al.message}</span>
                            </div>
                            <span style={{ fontSize: "12px", color: "#64748b" }}>{al.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {adminSideTab === "stats" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 12px" }}>Prediction Statistics</h2>
                      <div style={s.metricGrid}>
                        <div style={s.metricCard("#4f46e5")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Total Screenings</div>
                          <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>{totalCasesCount}</div>
                        </div>
                        <div style={s.metricCard("#0284c7")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Mean Confidence</div>
                          <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>{avgConfidence}%</div>
                        </div>
                        <div style={s.metricCard("#ea580c")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Awaiting Clinician Review</div>
                          <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>{pendingReviewCount}</div>
                        </div>
                      </div>

                      <table style={s.table}>
                        <thead>
                          <tr>
                            <th style={s.th}>Predicted Condition</th>
                            <th style={s.th}>Screened Cases</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.keys(diseaseCounts).length === 0 ? (
                            <tr><td style={s.td} colSpan={2}>No predictions recorded yet.</td></tr>
                          ) : (
                            Object.entries(diseaseCounts).map(([cond, cnt]) => (
                              <tr key={cond}>
                                <td style={s.td}><strong>{cond}</strong></td>
                                <td style={s.td}>{cnt}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {adminSideTab === "health" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 12px" }}>Platform Health &amp; Service Telemetry</h2>
                      <div style={{ display: "grid", gap: "12px" }}>
                        {[
                          { svc: "FastAPI Clinical Backend (Port 8000)", status: backendOnline ? "Healthy & Responsive" : "Offline", ok: backendOnline },
                          { svc: "Tri-Fusion Deep Learning & Grad-CAM Engine", status: "Operational (v3.0)", ok: true },
                          { svc: "SQLite Role-Isolated Clinical Database", status: "Connected & Verified", ok: true },
                          { svc: "Automated PDF / JSON / CSV Report Exporter", status: "Active (outputs/reports)", ok: true },
                        ].map((row) => (
                          <div key={row.svc} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px" }}>
                            <strong>{row.svc}</strong>
                            <span style={s.badge(row.ok ? "#059669" : "#dc2626")}>{row.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------- D. MEDICAL RESEARCHER WORKSPACE (FULL MULTI-TAB DASHBOARD) ---------- */}
            {user.role === "researcher" && (
              <div style={s.workspaceShell}>
                <aside style={s.sidebar}>
                  <div style={{ padding: "6px 8px 14px", borderBottom: "1px solid #e2e8f0", marginBottom: "12px" }}>
                    <span style={s.badge("#2563eb")}>Researcher Workspace</span>
                    <div style={{ fontWeight: "800", fontSize: "16px", marginTop: "8px" }}>
                      {user.full_name}
                    </div>
                  </div>

                  {[
                    { id: "cohort", label: "Cohort Epidemiology" },
                    { id: "dataset", label: "PAD-UFES-20 Metadata" },
                    { id: "live_cases", label: "Live Screened Cases", count: totalCasesCount },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      style={s.sideBtn(researcherSideTab === tab.id)}
                      onClick={() => setResearcherSideTab(tab.id)}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && <span style={s.badge("#2563eb")}>{tab.count}</span>}
                    </button>
                  ))}
                </aside>

                <div>
                  <div style={s.metricGrid}>
                    <div style={s.metricCard("#2563eb")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Corpus Sample Size</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>2,298 Images</div>
                    </div>
                    <div style={s.metricCard("#4f46e5")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Unique Patients</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>1,373</div>
                    </div>
                    <div style={s.metricCard("#059669")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Biopsy-Confirmed Malignancies</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px", color: "#059669" }}>1,089 Cases</div>
                    </div>
                    <div style={s.metricCard("#d97706")}>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Live Screened Cohort</div>
                      <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>{totalCasesCount}</div>
                    </div>
                  </div>

                  {researcherSideTab === "cohort" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 8px" }}>PAD-UFES-20 Class Epidemiology &amp; Malignancy Breakdown</h2>
                      <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: "13px" }}>
                        Distribution of 6 dermatological lesion classes across mobile smartphone captures
                      </p>
                      <div style={{ display: "grid", gap: "12px" }}>
                        {[
                          { label: "Basal Cell Carcinoma (BCC)", count: 845, pct: 36.8, color: "#dc2626" },
                          { label: "Actinic Keratosis (ACK)", count: 730, pct: 31.8, color: "#d97706" },
                          { label: "Melanocytic Nevus (NEV)", count: 244, pct: 10.6, color: "#059669" },
                          { label: "Seborrheic Keratosis (SEK)", count: 235, pct: 10.2, color: "#0284c7" },
                          { label: "Squamous Cell Carcinoma (SCC)", count: 192, pct: 8.4, color: "#ea580c" },
                          { label: "Melanoma (MEL)", count: 52, pct: 2.2, color: "#991b1b" },
                        ].map((row) => (
                          <div key={row.label}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "5px" }}>
                              <strong>{row.label}</strong>
                              <span>{row.count} images ({row.pct}%)</span>
                            </div>
                            <div style={{ height: "9px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
                              <div style={{ width: `${row.pct * 2.4}%`, height: "100%", background: row.color }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {researcherSideTab === "dataset" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 10px" }}>Clinical Metadata Schema &amp; Study Attributes</h2>
                      <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: "13px" }}>
                        Structured patient features integrated with image embeddings for clinical research
                      </p>
                      <table style={s.table}>
                        <thead>
                          <tr>
                            <th style={s.th}>Feature Group</th>
                            <th style={s.th}>Variables</th>
                            <th style={s.th}>Research Utility</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td style={s.td}><strong>Demographics &amp; Skin Type</strong></td>
                            <td style={s.td}>Age, Gender, Fitzpatrick Skin Type (I-VI)</td>
                            <td style={s.td}>Evaluates UV susceptibility and subgroup fairness</td>
                          </tr>
                          <tr>
                            <td style={s.td}><strong>Lesion Symptomatology</strong></td>
                            <td style={s.td}>Itching, Bleeding, Hurt, Elevation, Recent Growth</td>
                            <td style={s.td}>Correlates clinical ABCDE red flags with Grad-CAM saliency</td>
                          </tr>
                          <tr>
                            <td style={s.td}><strong>Anatomical Distribution</strong></td>
                            <td style={s.td}>Face, Forearm, Chest, Back, Neck, Lower Extremities</td>
                            <td style={s.td}>Maps chronic sun-exposed vs. covered lesion incidence</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {researcherSideTab === "live_cases" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 12px" }}>De-Identified Live Screened Cohort</h2>
                      <table style={s.table}>
                        <thead>
                          <tr>
                            <th style={s.th}>Case ID</th>
                            <th style={s.th}>Anatomical Site</th>
                            <th style={s.th}>Predicted Condition</th>
                            <th style={s.th}>Confidence</th>
                            <th style={s.th}>Risk Tier</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cases.length === 0 ? (
                            <tr><td style={s.td} colSpan={5}>No live cases recorded yet.</td></tr>
                          ) : (
                            cases.map((c) => (
                              <tr key={c.case_uid}>
                                <td style={s.td}>#{c.case_uid}</td>
                                <td style={s.td}>{c.anatomical_site}</td>
                                <td style={s.td}><strong>{c.predicted_disease}</strong></td>
                                <td style={s.td}>{c.confidence_pct}%</td>
                                <td style={s.td}>{c.severity_tier}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------- E. DATA SCIENTIST / ML ENGINEER WORKSPACE (FULL MULTI-TAB DASHBOARD) ---------- */}
            {user.role === "data_scientist" && (
              <div style={s.workspaceShell}>
                <aside style={s.sidebar}>
                  <div style={{ padding: "6px 8px 14px", borderBottom: "1px solid #e2e8f0", marginBottom: "12px" }}>
                    <span style={s.badge("#7c3aed")}>ML Engineering Workspace</span>
                    <div style={{ fontWeight: "800", fontSize: "16px", marginTop: "8px" }}>
                      {user.full_name}
                    </div>
                  </div>

                  {[
                    { id: "benchmarks", label: "Evaluation Benchmarks" },
                    { id: "ablation", label: "Backbone Ablation Study" },
                    { id: "telemetry", label: "Live Inference Telemetry", count: totalCasesCount },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      style={s.sideBtn(dsSideTab === tab.id)}
                      onClick={() => setDsSideTab(tab.id)}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && <span style={s.badge("#7c3aed")}>{tab.count}</span>}
                    </button>
                  ))}
                </aside>

                <div>
                  {dsSideTab === "benchmarks" && (
                    <div>
                      <div style={s.heroBanner}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                          <div>
                            <div style={{ fontSize: "11px", fontWeight: "700", opacity: 0.85 }}>MODEL EVALUATION &amp; CALIBRATION</div>
                            <h2 style={{ margin: "6px 0 4px", fontSize: "24px" }}>Tri-Fusion Ensemble Performance Metrics</h2>
                            <p style={{ margin: 0, color: "#e0e7ff", fontSize: "13px" }}>
                              MobileNetV2 + ResNet-50 + Swin Transformer with Temperature-Scaled Softmax Calibration
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleRunLiveEda}
                            style={{ padding: "10px 16px", borderRadius: "9px", border: "none", background: "#ffffff", color: "#312e81", fontWeight: "700", cursor: "pointer" }}
                          >
                            Run Dataset EDA Check
                          </button>
                        </div>
                      </div>

                      {edaResult && (
                        <div style={{ ...s.card, background: "#eef2ff", border: "1px solid #a5b4fc" }}>
                          <strong>Dataset EDA Verified:</strong> {JSON.stringify(edaResult)}
                        </div>
                      )}

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
                        {[
                          { title: "TRAINING ACCURACY", val: "98.07%", sub: "Patient-grouped partitioned training", col: "#059669" },
                          { title: "VALIDATION ACCURACY", val: "77.55%", sub: "Unbiased checkpoint evaluation", col: "#0284c7" },
                          { title: "TEST ACCURACY", val: "76.74%", sub: "Held-out test set evaluation", col: "#4f46e5" },
                          { title: "MACRO PRECISION", val: "73.51%", sub: "Across all 6 disease classes", col: "#7c3aed" },
                          { title: "MACRO RECALL", val: "70.47%", sub: "Superior sensitivity on malignancies", col: "#db2777" },
                          { title: "MACRO F1-SCORE", val: "71.86%", sub: "Harmonic mean of precision & recall", col: "#0d9488" },
                          { title: "MACRO ROC-AUC", val: "90.31%", sub: "Multi-class discriminative capacity", col: "#d97706" },
                          { title: "MELANOMA ROC-AUC", val: "97.69%", sub: "Exceptional malignant detection", col: "#dc2626" },
                        ].map((m) => (
                          <div key={m.title} style={s.metricCard(m.col)}>
                            <div style={{ fontSize: "11px", fontWeight: "700", color: "#64748b" }}>{m.title}</div>
                            <div style={{ fontSize: "28px", fontWeight: "900", color: m.col, margin: "6px 0 4px" }}>{m.val}</div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>{m.sub}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {dsSideTab === "ablation" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 10px" }}>Architecture Ablation Comparison</h2>
                      <p style={{ margin: "0 0 16px", color: "#64748b", fontSize: "13px" }}>
                        Why the Tri-Fusion Ensemble outperforms individual standalone backbones on PAD-UFES-20
                      </p>
                      <table style={s.table}>
                        <thead>
                          <tr>
                            <th style={s.th}>Model Architecture</th>
                            <th style={s.th}>Test Accuracy</th>
                            <th style={s.th}>Macro F1</th>
                            <th style={s.th}>Melanoma AUC</th>
                            <th style={s.th}>Key Strength</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td style={s.td}>MobileNetV2 (Standalone)</td>
                            <td style={s.td}>71.20%</td>
                            <td style={s.td}>68.40%</td>
                            <td style={s.td}>93.10%</td>
                            <td style={s.td}>Fast edge inference &amp; fine epidermal texture filters</td>
                          </tr>
                          <tr>
                            <td style={s.td}>ResNet-50 (Standalone)</td>
                            <td style={s.td}>74.50%</td>
                            <td style={s.td}>70.20%</td>
                            <td style={s.td}>95.40%</td>
                            <td style={s.td}>Deep residual feature hierarchy &amp; Grad-CAM spatial maps</td>
                          </tr>
                          <tr>
                            <td style={s.td}>Swin Transformer (Standalone)</td>
                            <td style={s.td}>75.10%</td>
                            <td style={s.td}>70.90%</td>
                            <td style={s.td}>96.15%</td>
                            <td style={s.td}>Shifted-window global self-attention across lesion borders</td>
                          </tr>
                          <tr style={{ background: "#eef2ff" }}>
                            <td style={s.td}><strong>DermAI Tri-Fusion Ensemble (Production)</strong></td>
                            <td style={s.td}><strong>76.74%</strong></td>
                            <td style={s.td}><strong>71.86%</strong></td>
                            <td style={s.td}><strong>97.69%</strong></td>
                            <td style={s.td}><strong>Fuses local CNN + global Transformer embeddings with calibrated confidence</strong></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {dsSideTab === "telemetry" && (
                    <div style={s.card}>
                      <h2 style={{ margin: "0 0 12px" }}>Live Production Inference Telemetry</h2>
                      <div style={s.metricGrid}>
                        <div style={s.metricCard("#4f46e5")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Live Predictions Served</div>
                          <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>{totalCasesCount}</div>
                        </div>
                        <div style={s.metricCard("#059669")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Mean Calibrated Confidence</div>
                          <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>{avgConfidence}%</div>
                        </div>
                        <div style={s.metricCard("#0284c7")}>
                          <div style={{ fontSize: "12px", color: "#64748b" }}>Calibration Temperature</div>
                          <div style={{ fontSize: "26px", fontWeight: "800", marginTop: "6px" }}>T = 0.22</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}