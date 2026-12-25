import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Toast from "../../components/message/Toast";
import { createProject, listMyProjects } from "../../services/projectService";
import { getUsersByRole } from "../../services/userService";
import { parseApiError } from "../../utils/apiError";
import "../../styles/student.css";

export default function StudentPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    supervisor: "",
    company: "",
  });

  const [supervisors, setSupervisors] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [focused, setFocused] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [hasError, setHasError] = useState(false);   // ← bouton rouge
  const [step, setStep] = useState(0);
  const [toasts, setToasts] = useState([]);           // ← toasts

  const user = JSON.parse(localStorage.getItem("user"));

  // ── helpers toasts ────────────────────────────────
  const addToast = (message, type = "success") =>
    setToasts((prev) => [...prev, { id: Date.now(), message, type }]);

  const removeToast = (id) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  //  vérifier login
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) window.location.href = "/";
  }, []);

  //  vérifier si l'étudiant a déjà un projet
  useEffect(() => {
    const checkProject = async () => {
      try {
        const projects = await listMyProjects();
        if (projects.length > 0) void navigate("/my-project");
      } catch (err) {
        console.error(err);
      }
    };
    void checkProject();
  }, [navigate]);

  // charger supervisors et companies
  useEffect(() => {
    const fetchData = async () => {
      try {
        const sup = await getUsersByRole("supervisor");
        const comp = await getUsersByRole("company");
        setSupervisors(sup);
        setCompanies(comp);
      } catch (err) {
        addToast(parseApiError(err), "error");
      }
    };
    void fetchData();
  }, []);

  // animation
  useEffect(() => {
    const t = setTimeout(() => setStep(1), 100);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHasError(false);

    try {
      await createProject(form);
      setSubmitted(true);  // ✅ vert SEULEMENT si succès
      addToast("Project created successfully!", "success");
      setTimeout(() => navigate("/my-project"), 1200);
    } catch (err) {
      setHasError(true);   // ✅ rouge directement si erreur                              // ← bouton devient rouge
      addToast(parseApiError(err), "error");          // ← toast erreur
    }
  };

  const fields = [
    {
      key: "title",
      label: "Project Title",
      type: "input",
      placeholder: "e.g. AI-Powered PFE Tracker",
    },
    {
      key: "description",
      label: "Description",
      type: "input",
      placeholder: "Brief overview of your project...",
    },
    {
      key: "supervisor",
      label: "Supervisor",
      type: "select",
      options: supervisors,
      placeholder: "Select a supervisor",
    },
    {
      key: "company",
      label: "Partner Company",
      type: "select",
      options: companies,
      placeholder: "Select a company",
    },
  ];

  return (
    <>
      <Navbar />

      <div className="sp-root">
        <div className="sp-watermark">PFE APP</div>

        <div className="sp-orb sp-orb-1"></div>
        <div className="sp-orb sp-orb-2"></div>
        <div className="sp-orb sp-orb-3"></div>

        <div className="sp-grid"></div>

        <div className={`sp-layout ${step >= 1 ? "sp-visible" : ""}`}>
          <div className="sp-left">
            <div className="sp-badge">Student Dashboard</div>

            <h1 className="sp-headline">
              Launch your
              <br />
              <span className="sp-headline-accent">PFE Project</span>
            </h1>

            <p className="sp-sub">
              Fill in your project details, assign a supervisor and a company
              partner to get started.
            </p>

            <div className="sp-stats">
              <div className="sp-stat">
                <span className="sp-stat-num">01</span>
                <span className="sp-stat-label">Active Project</span>
              </div>

              <div className="sp-stat-divider"></div>

              <div className="sp-stat">
                <span className="sp-stat-num">{supervisors.length || "—"}</span>
                <span className="sp-stat-label">Supervisors</span>
              </div>

              <div className="sp-stat-divider"></div>

              <div className="sp-stat">
                <span className="sp-stat-num">{companies.length || "—"}</span>
                <span className="sp-stat-label">Companies</span>
              </div>
            </div>

            <div className="sp-user-info">
              <div className="sp-avatar">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <div className="sp-user-name">{user?.name}</div>
                <div className="sp-user-role">Student</div>
              </div>
            </div>
          </div>

          <div className="sp-card">
            <div className="sp-card-header">
              <span className="sp-card-icon">◈</span>
              <span>New Project</span>
            </div>

            <form onSubmit={handleSubmit} className="sp-form">
              {fields.map((f, i) => (
                <div
                  key={f.key}
                  className={`sp-field ${focused === f.key ? "sp-field-focused" : ""} ${form[f.key] ? "sp-field-filled" : ""}`}
                  style={{ animationDelay: `${i * 0.07 + 0.1}s` }}
                >
                  <label className="sp-label">{f.label}</label>

                  {f.type === "input" ? (
                    <input
                      className="sp-input"
                      placeholder={f.placeholder}
                      onFocus={() => setFocused(f.key)}
                      onBlur={() => setFocused(null)}
                      onChange={(e) => {
                        setForm({ ...form, [f.key]: e.target.value });
                        setHasError(false); // reset erreur en retapant
                      }}
                    />
                  ) : (
                    <select
                      className="sp-input sp-select"
                      onFocus={() => setFocused(f.key)}
                      onBlur={() => setFocused(null)}
                      onChange={(e) => {
                        setForm({ ...form, [f.key]: e.target.value });
                        setHasError(false);
                      }}
                    >
                      <option value="">{f.placeholder}</option>
                      {f.options?.map((o) => (
                        <option key={o._id} value={o._id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ))}

              {/* bouton : vert si succès, rouge si erreur, navy par défaut */}
              <button
                type="submit"
                className={`sp-btn ${submitted ? "sp-btn-success" : ""} ${hasError ? "sp-btn-error" : ""}`}
              >
                {submitted ? (
                  <>
                    <span className="sp-btn-check">✓</span> Project Created!
                  </>
                ) : hasError ? (
                  <>
                    <span className="sp-btn-check">✕</span> Try Again
                  </>
                ) : (
                  <>
                    <span className="sp-btn-arrow">→</span> Create Project
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* ── Toasts ── */}
        <div className="toast-container">
          {toasts.map((t) => (
            <Toast
              key={t.id}
              message={t.message}
              type={t.type}
              onClose={() => removeToast(t.id)}
            />
          ))}
        </div>
      </div>
    </>
  );
}
