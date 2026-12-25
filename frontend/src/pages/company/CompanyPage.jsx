import { API_BASE_URL } from "../../config.js";
import { useEffect, useState, useCallback } from "react"
import { Eye, FileText, BookOpen, ChevronDown, ChevronRight } from "lucide-react"
import Navbar from "../../components/Navbar"
import { listCompanyProjects } from "../../services/projectService"
import { listSprints } from "../../services/sprintService"
import { getUserStoriesBySprint } from "../../services/userStoryService"
import { listProjectReports } from "../../services/reportService"
import "../../styles/student.css"
import "../../styles/supervisor.css"

const API = `${API_BASE_URL}/api`

export default function CompanyPage() {
  const [projects,        setProjects]        = useState([])
  const [selectedId,      setSelectedId]      = useState("")
  const [project,         setProject]         = useState(null)
  const [sprints,         setSprints]         = useState([])
  const [storiesBySprint, setStoriesBySprint] = useState({})
  const [expandedSprint,  setExpandedSprint]  = useState(null)
  const [step,            setStep]            = useState(0)
  const [loading,         setLoading]         = useState(true)
  const [loadingProject,  setLoadingProject]  = useState(false)
  const [reports,         setReports]         = useState([])
  const [loadingReports,  setLoadingReports]  = useState(false)
  const [activeTab,       setActiveTab]       = useState("sprints")
  const [viewingPdf,      setViewingPdf]      = useState(false)
  const [pdfUrl,          setPdfUrl]          = useState(null)
  const [error,           setError]           = useState(null)

  const user = JSON.parse(localStorage.getItem("user") || "{}")

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/"
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setStep(1), 100)
    return () => clearTimeout(t)
  }, [])

  // ── 1. Charger la liste des projets de la company ──
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setError(null)
        setLoading(true)
        const data = await listCompanyProjects()
        const arr = Array.isArray(data) ? data : []
        setProjects(arr)
        if (arr.length > 0) setSelectedId(arr[0]._id)
      } catch (err) {
        if (err.response?.status === 403) setError("Accès refusé. Vérifiez que vous êtes bien connecté en tant que company.")
        else if (err.response?.status === 401) {
          setError("Session expirée. Veuillez vous reconnecter.")
          setTimeout(() => { localStorage.clear(); window.location.href = "/" }, 2000)
        } else {
          setError(err.response?.data?.message || err.message || "Erreur lors du chargement")
        }
      } finally {
        setLoading(false)
      }
    }
    void fetchProjects()
  }, [])

  // ── 2. Charger les données du projet sélectionné ──
  const loadProjectData = useCallback(async () => {
    if (!selectedId) return
    setLoadingProject(true)
    setStoriesBySprint({})
    setExpandedSprint(null)
    setActiveTab("sprints")

    try {
      const found = projects.find((p) => p._id === selectedId) || null
      setProject(found)

      const sprintData = await listSprints(selectedId)
      if (Array.isArray(sprintData)) setSprints(sprintData)
      else if (sprintData?.data && Array.isArray(sprintData.data)) setSprints(sprintData.data)
      else setSprints([])

      await loadReports(selectedId)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingProject(false)
    }
  }, [selectedId, projects])

  useEffect(() => {
    void loadProjectData()
  }, [loadProjectData])

  const loadReports = async (projectId) => {
    try {
      setLoadingReports(true)
      const response = await listProjectReports(projectId)
      let reportsData = []
      if (response.data && Array.isArray(response.data)) reportsData = response.data
      else if (response.data?.data && Array.isArray(response.data.data)) reportsData = response.data.data
      else if (Array.isArray(response)) reportsData = response
      setReports(reportsData)
    } catch (err) {
      console.error("Erreur chargement reports:", err)
      setReports([])
    } finally {
      setLoadingReports(false)
    }
  }

  const toggleSprint = async (sprintId) => {
    if (expandedSprint === sprintId) { setExpandedSprint(null); return }
    setExpandedSprint(sprintId)
    if (!storiesBySprint[sprintId]) {
      try {
        const res = await getUserStoriesBySprint(sprintId)
        let storiesData = []
        if (res.data && Array.isArray(res.data)) storiesData = res.data
        else if (res.data?.data && Array.isArray(res.data.data)) storiesData = res.data.data
        else if (Array.isArray(res)) storiesData = res
        setStoriesBySprint((prev) => ({ ...prev, [sprintId]: storiesData }))
      } catch (err) {
        setStoriesBySprint((prev) => ({ ...prev, [sprintId]: [] }))
      }
    }
  }

  const viewReportPdf = async (reportId) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${API}/reports/download/${reportId}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) throw new Error("Impossible de charger le report")
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      setPdfUrl(url)
      setViewingPdf(true)
    } catch (error) {
      alert(`Erreur: ${error.message}`)
    }
  }

  const closePdfViewer = () => {
    if (pdfUrl) { window.URL.revokeObjectURL(pdfUrl); setPdfUrl(null) }
    setViewingPdf(false)
  }

  const statusColor = (status) => {
    switch (status) {
      case "Done":       return "#10b981"
      case "InProgress": return "#f59e0b"
      case "Standby":    return "#64748b"
      case "ToDo":       return "#ef4444"
      default:           return "#64748b"
    }
  }

  const formatDate = (date) => {
    if (!date) return "Date inconnue"
    return new Date(date).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
  }

  const now = new Date()
  const activeSprints = sprints.filter((s) => now >= new Date(s.startDate) && now <= new Date(s.endDate))
  const doneSprints   = sprints.filter((s) => now > new Date(s.endDate))

  const tabStyle = (tab) => ({
    padding: "10px 16px", background: "none", border: "none", cursor: "pointer",
    fontWeight: 600, fontSize: "13px",
    color: activeTab === tab ? "#38bdf8" : "#64748b",
    borderBottom: activeTab === tab ? "2px solid #38bdf8" : "2px solid transparent",
    transition: "all 0.2s", display: "flex", alignItems: "center", gap: "6px",
  })

  if (loading) return (
    <>
      <Navbar />
      <div className="sp-root">
        <div style={{ textAlign: "center", padding: "100px" }}>
          <div className="mp-spinner" style={{ margin: "0 auto", width: "40px", height: "40px" }}></div>
          <p style={{ marginTop: "16px", color: "#64748b" }}>Chargement de votre tableau de bord...</p>
        </div>
      </div>
    </>
  )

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

          {/* ── LEFT ── */}
          <div className="sp-left">
            <div className="sp-badge">Company Dashboard</div>
            <h1 className="sp-headline">Your Partner<br /><span className="sp-headline-accent">Projects</span></h1>
            <p className="sp-sub">Follow the progress of sprints and user stories.</p>
            <div className="sp-stats">
              <div className="sp-stat"><span className="sp-stat-num">{projects.length}</span><span className="sp-stat-label">Projects</span></div>
              <div className="sp-stat-divider"></div>
              <div className="sp-stat"><span className="sp-stat-num">{sprints.length}</span><span className="sp-stat-label">Sprints</span></div>
              <div className="sp-stat-divider"></div>
              <div className="sp-stat"><span className="sp-stat-num">{activeSprints.length}</span><span className="sp-stat-label">Active</span></div>
              <div className="sp-stat-divider"></div>
              <div className="sp-stat"><span className="sp-stat-num">{reports.length}</span><span className="sp-stat-label">Reports</span></div>
            </div>
            <div className="sp-user-info">
              <div className="sp-avatar">{user?.name?.charAt(0)?.toUpperCase() || "?"}</div>
              <div>
                <div className="sp-user-name">{user?.name || "Utilisateur"}</div>
                <div className="sp-user-role">Company</div>
              </div>
            </div>
          </div>

          {/* ── RIGHT ── */}
          <div className="sp-card">

            {/* ── Sélecteur de projet ── */}
            {projects.length > 1 && (
              <div style={{ marginBottom: "20px" }}>
                <label style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.7px", color: "#94a3b8", display: "block", marginBottom: "6px" }}>
                  Select Project
                </label>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: "10px",
                    border: "1px solid #e2e8f0", background: "#f8fafc",
                    fontSize: "14px", fontWeight: 600, color: "#0f172a",
                    cursor: "pointer", outline: "none",
                  }}
                >
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.title}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="sp-card-header">
              <span className="sp-card-icon">◈</span>
              <span>{project ? project.title : "No project yet"}</span>
            </div>

            {error && (
              <div style={{ background: "#fee2e2", border: "1px solid #f87171", borderRadius: "8px", padding: "12px", marginBottom: "16px", color: "#dc2626", fontSize: "13px" }}>
                ⚠️ {error}
              </div>
            )}

            {loadingProject ? (
              <div style={{ textAlign: "center", padding: "60px" }}>
                <div className="mp-spinner" style={{ margin: "0 auto", width: "32px", height: "32px" }}></div>
              </div>
            ) : !project ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <span style={{ fontSize: "48px" }}>📁</span>
                <p style={{ marginTop: "12px", color: "#64748b", fontWeight: 500 }}>No project assigned to your company yet.</p>
                <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "8px" }}>
                  When a student selects your company, their project will appear here.
                </p>
              </div>
            ) : (
              <>
                {/* ── Tabs ── */}
                <div style={{ marginBottom: "24px", display: "flex", gap: "4px", borderBottom: "2px solid #e2e8f0", overflowX: "auto" }}>
                  <button onClick={() => setActiveTab("sprints")} style={tabStyle("sprints")}>
                    <BookOpen size={15} /> Sprint & Stories
                    {sprints.length > 0 && (
                      <span style={{ background: "#38bdf8", color: "#fff", padding: "1px 7px", borderRadius: "20px", fontSize: "11px" }}>{sprints.length}</span>
                    )}
                  </button>
                  <button onClick={() => setActiveTab("reports")} style={tabStyle("reports")}>
                    <FileText size={15} /> Student Reports
                    {reports.length > 0 && (
                      <span style={{ background: "#38bdf8", color: "#fff", padding: "1px 7px", borderRadius: "20px", fontSize: "11px" }}>{reports.length}</span>
                    )}
                  </button>
                </div>

                {/* ── Sprints Tab ── */}
                {activeTab === "sprints" && (
                  sprints.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "40px" }}>
                      <span style={{ fontSize: "48px" }}>🚀</span>
                      <p style={{ marginTop: "12px", color: "#64748b" }}>No sprints created yet.</p>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {sprints.map((sprint) => (
                        <div key={sprint._id}>
                          <div
                            onClick={() => toggleSprint(sprint._id)}
                            style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                          >
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                                <strong style={{ fontSize: "16px", color: "#0f172a" }}>{sprint.name}</strong>
                                {expandedSprint === sprint._id ? <ChevronDown size={16} style={{ color: "#64748b" }} /> : <ChevronRight size={16} style={{ color: "#64748b" }} />}
                              </div>
                              {sprint.goal && <div style={{ fontSize: "13px", color: "#475569", marginBottom: "8px" }}>{sprint.goal}</div>}
                              <div style={{ fontSize: "11px", color: "#94a3b8" }}>📅 {formatDate(sprint.startDate)} → {formatDate(sprint.endDate)}</div>
                            </div>
                          </div>

                          {expandedSprint === sprint._id && (
                            <div style={{ paddingLeft: "20px", marginTop: "8px" }}>
                              {!storiesBySprint[sprint._id] ? (
                                <div style={{ textAlign: "center", padding: "20px" }}>
                                  <div className="mp-spinner" style={{ width: "24px", height: "24px", margin: "0 auto" }}></div>
                                </div>
                              ) : storiesBySprint[sprint._id].length === 0 ? (
                                <p style={{ fontSize: "12px", color: "#94a3b8", padding: "12px" }}>No user stories in this sprint.</p>
                              ) : (
                                storiesBySprint[sprint._id].map((story) => (
                                  <div key={story._id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "12px", marginBottom: "8px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                                      <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, fontSize: "14px", color: "#0f172a", marginBottom: "4px" }}>{story.title}</div>
                                        {story.description && <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px" }}>{story.description}</div>}
                                        <div style={{ fontSize: "10px", color: "#94a3b8" }}>Créé le {formatDate(story.createdAt)}</div>
                                      </div>
                                      <span style={{ fontSize: "10px", fontWeight: 600, background: statusColor(story.status), color: "#fff", padding: "4px 10px", borderRadius: "20px", whiteSpace: "nowrap" }}>
                                        {story.status === "InProgress" ? "In Progress" : story.status}
                                      </span>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* ── Reports Tab ── */}
                {activeTab === "reports" && (
                  loadingReports ? (
                    <div style={{ textAlign: "center", padding: "40px" }}>
                      <div className="mp-spinner" style={{ margin: "0 auto", width: "32px", height: "32px" }}></div>
                    </div>
                  ) : reports.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "40px" }}>
                      <span style={{ fontSize: "48px" }}>📄</span>
                      <p style={{ marginTop: "12px", color: "#64748b", fontWeight: 500 }}>No reports uploaded yet.</p>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {reports.map((report) => (
                        <div key={report._id} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap" }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600, fontSize: "15px", color: "#0f172a", marginBottom: "8px" }}>{report.title || "Sans titre"}</div>
                              {report.notes && <div style={{ fontSize: "13px", color: "#475569", marginBottom: "12px" }}>{report.notes}</div>}
                              <div style={{ display: "flex", gap: "16px", fontSize: "11px", color: "#94a3b8", flexWrap: "wrap" }}>
                                <span>📅 {formatDate(report.createdAt)}</span>
                                <span>👤 {report.uploadedBy?.name || "Student"}</span>
                                {report.sprint && <span>🏃 {report.sprint.name}</span>}
                              </div>
                            </div>
                            <button
                              onClick={() => viewReportPdf(report._id)}
                              style={{ background: "#19334c", color: "white", border: "none", borderRadius: "8px", padding: "8px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 500 }}
                              onMouseEnter={(e) => e.currentTarget.style.background = "#1e3d5a"}
                              onMouseLeave={(e) => e.currentTarget.style.background = "#19334c"}
                            >
                              <Eye size={14} /> View report
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* PDF Modal */}
      {viewingPdf && pdfUrl && (
        <div className="pdf-viewer-overlay" onClick={closePdfViewer}>
          <div className="pdf-viewer-container" onClick={(e) => e.stopPropagation()}>
            <div className="pdf-viewer-header">
              <h3 style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
                <FileText size={18} /> Visualisation du report
              </h3>
              <button onClick={closePdfViewer} style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "4px 12px", cursor: "pointer", fontSize: "14px" }}>
                ✕ Fermer
              </button>
            </div>
            <div className="pdf-viewer-content">
              <iframe src={pdfUrl} title="report PDF" width="100%" height="100%" style={{ border: "none" }} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
