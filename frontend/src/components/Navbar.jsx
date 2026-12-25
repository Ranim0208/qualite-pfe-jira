import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText } from "lucide-react";
import logo from "../assets/logo1.png";
import { uploadReport } from "../services/reportService";
import { listMyProjects } from "../services/projectService";
import "../styles/navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  // ── Upload modal state ──
  const [showUpload,    setShowUpload]    = useState(false);
  const [uploading,     setUploading]     = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError,   setUploadError]   = useState(null);
  const [form, setForm] = useState({ title: "", notes: "", file: null });

  // ── Home route based on role ──
  const getHomeRoute = () => {
    switch (user?.role) {
      case "supervisor": return "/supervisor";
      case "company":    return "/company";
      case "student":    return "/";
      case "admin":      return "/dashboard";
      default:           return "/";
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    void navigate("/");
  };

  const openUpload = () => {
    setForm({ title: "", notes: "", file: null });
    setUploadSuccess(false);
    setUploadError(null);
    setShowUpload(true);
  };

  const closeUpload = () => {
    setShowUpload(false);
    setUploadSuccess(false);
    setUploadError(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.title || !form.file) {
      setUploadError("Title and file are required.");
      return;
    }
    try {
      setUploading(true);
      setUploadError(null);

      const projects = await listMyProjects();
      if (!projects.length) {
        setUploadError("No project found.");
        return;
      }
      const projectId = projects[0]._id;

      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("notes", form.notes);
      formData.append("file", form.file);

      await uploadReport(projectId, formData);

      setUploadSuccess(true);
      setForm({ title: "", notes: "", file: null });

      window.dispatchEvent(new Event("report-uploaded"));

    } catch (err) {
      setUploadError(err.message || "An error occurred during upload.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg pfe-navbar">
        <div className="container-fluid px-4">

          {/* ── LOGO ── */}
          <span className="navbar-brand pfe-brand" onClick={() => navigate(getHomeRoute())}>
            <span className="pfe-logo-wrap">
              <img src={logo} alt="logo" className="pfe-logo-img" />
            </span>
          </span>

          {/* ── MOBILE TOGGLE ── */}
          <button className="navbar-toggler pfe-toggler" type="button" aria-label="Toggle navigation"
            data-bs-toggle="collapse" data-bs-target="#pfeNavbar">
            <span className="pfe-toggler-icon">
              <span></span><span></span><span></span>
            </span>
          </button>

          <div className="collapse navbar-collapse" id="pfeNavbar">

            {/* ── CENTER LINKS ── */}
            <ul className="navbar-nav mx-auto pfe-nav">

              {/* STUDENT */}
              {user?.role === "student" && (
                <>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/dashboard")}>
                      <span className="pfe-link-icon">⬡</span> Dashboard
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/my-project")}>
                      <span className="pfe-link-icon">◈</span> Project
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/my-project/meetings")}>
                      <span className="pfe-link-icon">◷</span> Meetings
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/my-project/validations")}>
                      <span className="pfe-link-icon">✓</span> Validations
                    </span>
                  </li>
                </>
              )}

              {/* SUPERVISOR */}
              {user?.role === "supervisor" && (
                <>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/dashboard")}>
                      <span className="pfe-link-icon">◈</span> Dashboard
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/supervisor/meetings")}>
                      <span className="pfe-link-icon">◷</span> Meetings
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/tasks")}>
                      <span className="pfe-link-icon">✓</span> Tasks
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/supervisor/validations")}>
                      <span className="pfe-link-icon">✓</span> Validations
                    </span>
                  </li>
                </>
              )}

              {/* COMPANY */}
              {user?.role === "company" && (
                <>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/dashboard")}>
                      <span className="pfe-link-icon">◈</span> Dashboard
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/company/meetings")}>
                      <span className="pfe-link-icon">◷</span> Meetings
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/tasks")}>
                      <span className="pfe-link-icon">✓</span> Tasks
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/company/validations")}>
                      <span className="pfe-link-icon">✓</span> Validations
                    </span>
                  </li>
                </>
              )}

              {/* ADMIN */}
              {user?.role === "admin" && (
                <>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/dashboard")}>
                      <span className="pfe-link-icon">⬡</span> Dashboard
                    </span>
                  </li>
                  <li className="nav-item">
                    <span className="nav-link pfe-link" onClick={() => navigate("/tasks")}>
                      <span className="pfe-link-icon">✓</span> Tasks
                    </span>
                  </li>
                </>
              )}
            </ul>

            {/* ── RIGHT SIDE ── */}
            <div className="pfe-right">

              {/* Upload report button — students only */}
              {user?.role === "student" && (
                <button className="pfe-report-btn" onClick={openUpload}>
                  <FileText size={14} />
                  Report
                </button>
              )}

              <div className="pfe-user-badge">
                <span className="pfe-avatar">{user?.name?.charAt(0)?.toUpperCase()}</span>
                <span className="pfe-username">{user?.name}</span>
                <span className="pfe-role-pill">{user?.role}</span>
              </div>

              <button className="pfe-logout-btn" onClick={handleLogout}>
                <span className="pfe-logout-icon">→</span> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ══════════════════════════════
           UPLOAD MODAL
      ══════════════════════════════ */}
      {showUpload && (
        <div className="report-modal-overlay" onClick={closeUpload}>
          <div className="report-modal" onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div className="report-modal-header">
              <h3>
                <span className="report-modal-icon">📄</span>
                Upload Report
              </h3>
              <button className="report-modal-close" onClick={closeUpload}>✕</button>
            </div>

            {/* ── Success ── */}
            {uploadSuccess ? (
              <div style={{ textAlign: "center", padding: "40px 28px" }}>
                <div style={{ fontSize: "56px", marginBottom: "16px" }}>✅</div>
                <p style={{ fontWeight: 700, color: "#059669", fontSize: "17px", marginBottom: "8px" }}>
                  Report uploaded successfully!
                </p>
                <p style={{ fontSize: "13px", color: "#64748b" }}>
                  The reports list has been refreshed automatically.
                </p>
                <button
                  onClick={closeUpload}
                  className="report-btn-upload"
                  style={{ marginTop: "24px" }}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <div className="report-modal-body">

                  {/* Title */}
                  <div className="report-field">
                    <label className="report-label">Title *</label>
                    <input
                      type="text"
                      className="report-input"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. final report v1"
                    />
                  </div>

                  {/* Notes */}
                  <div className="report-field">
                    <label className="report-label">Notes</label>
                    <textarea
                      className="report-textarea"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Optional notes about this version..."
                      rows={3}
                    />
                  </div>

                  {/* File */}
                  <div className="report-field">
                    <label className="report-label">PDF File *</label>
                    <input
                      type="file"
                      className="report-input"
                      accept=".pdf"
                      onChange={(e) => setForm({ ...form, file: e.target.files[0] })}
                    />
                    {form.file && (
                      <p style={{ fontSize: "12px", color: "#059669", marginTop: "4px", fontWeight: 600 }}>
                        ✓ {form.file.name}
                      </p>
                    )}
                  </div>

                  {/* Error */}
                  {uploadError && (
                    <div style={{
                      background: "#fee2e2", border: "1px solid #f87171",
                      borderRadius: "10px", padding: "10px 14px",
                      color: "#dc2626", fontSize: "13px", fontWeight: 500
                    }}>
                      ⚠️ {uploadError}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="report-modal-footer">
                  <button className="report-btn-cancel" onClick={closeUpload}>
                    Cancel
                  </button>
                  <button
                    className="report-btn-upload"
                    onClick={handleUpload}
                    disabled={uploading}
                  >
                    {uploading ? "Uploading..." : "Upload"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
