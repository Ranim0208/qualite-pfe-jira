import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { fetchDashboard } from "../../services/Dashboardservice";
import "../../styles/Dashboard.css";

// ══════════════════════════════════════════
// CONSTANTS
// ══════════════════════════════════════════
const ROLE_LABELS = {
  student:    "Student Dashboard",
  supervisor: "Supervisor Dashboard",
  company:    "Company Dashboard",
  admin:      "Admin Dashboard",
};

const ROLE_SUBTITLES = {
  student:    "Track your project's progress and tasks.",
  supervisor: "Monitor the projects you are supervising.",
  company:    "Follow the progress of your partner projects.",
  admin:      "Overview of all active projects.",
};

// ══════════════════════════════════════════
// STAT CARD
// ══════════════════════════════════════════
function StatCard({ label, value, accent = false }) {
  return (
    <div className={`dashboard-stat-card ${accent ? "dashboard-stat-card-accent" : ""}`}>
      <span className="dashboard-stat-value">{value ?? "—"}</span>
      <span className="dashboard-stat-label">{label}</span>
    </div>
  );
}

// ══════════════════════════════════════════
// PROGRESS BAR
// ══════════════════════════════════════════
function ProgressBar({ value = 0, label, color = "#38bdf8" }) {
  return (
    <div>
      <div className="dashboard-progress-header">
        <span className="dashboard-progress-label">{label}</span>
        <span className="dashboard-progress-pct">{value}%</span>
      </div>
      <div className="dashboard-progress-track">
        <div
          className="dashboard-progress-fill"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// PROJECT CARD
// ══════════════════════════════════════════
function ProjectCard({ item }) {
  const [open, setOpen] = useState(false);
  const {
    stats, title, description,
    student, supervisor, company,
    latestMeetings, latestReports, sprintsCount,
  } = item;

  const badgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case "completed": return "dashboard-recent-badge dashboard-recent-badge-completed";
      case "planned":   return "dashboard-recent-badge dashboard-recent-badge-planned";
      default:          return "dashboard-recent-badge";
    }
  };

  return (
    <div className={`dashboard-project-card ${open ? "dashboard-project-card-open" : ""}`}>

      {/* ── Header ── */}
      <div className="dashboard-project-header" onClick={() => setOpen((v) => !v)}>
        <div className="dashboard-project-title-wrap">
          <span className="dashboard-project-icon">◈</span>
          <div>
            <div className="dashboard-project-title">{title}</div>
            <div className="dashboard-project-sub">{description}</div>
          </div>
        </div>
        <div className="dashboard-project-meta">
          <span className="dashboard-pill">
            {sprintsCount} sprint{sprintsCount !== 1 ? "s" : ""}
          </span>
          <span className="dashboard-pill dashboard-pill-blue">
            {stats.completionRate}% done
          </span>
          <span className="dashboard-chevron">{open ? "▲" : "▼"}</span>
        </div>
      </div>

      {/* ── Body collapsible ── */}
      {open && (
        <div className="dashboard-project-body">

          {/* People */}
          <div className="dashboard-people-row">
            {student && (
              <span className="dashboard-person">
                <span className="dashboard-person-dot" style={{ background: "#38bdf8" }} />
                {student.name}
                <span className="dashboard-person-role">Student</span>
              </span>
            )}
            {supervisor && (
              <span className="dashboard-person">
                <span className="dashboard-person-dot" style={{ background: "#a78bfa" }} />
                {supervisor.name}
                <span className="dashboard-person-role">Supervisor</span>
              </span>
            )}
            {company && (
              <span className="dashboard-person">
                <span className="dashboard-person-dot" style={{ background: "#34d399" }} />
                {company.name}
                <span className="dashboard-person-role">Company</span>
              </span>
            )}
          </div>

          {/* Stats grid */}
          <div className="dashboard-stats-grid">
            <StatCard label="Total tasks"        value={stats.totalTasks} />
            <StatCard label="To do"              value={stats.todoTasks} />
            <StatCard label="In progress"        value={stats.inProgressTasks} />
            <StatCard label="Done"               value={stats.doneTasks} />
            <StatCard label="Validated"          value={stats.validatedTasks} accent />
            <StatCard label="Pending validation" value={stats.pendingValidation} />
          </div>

          {/* Progress bars */}
          <div className="dashboard-bars">
            <ProgressBar value={stats.completionRate} label="Completion rate" color="#38bdf8" />
            <ProgressBar value={stats.validationRate} label="Validation rate" color="#a78bfa" />
          </div>

          {/* Recent meetings & reports */}
          <div className="dashboard-recent-row">
            {latestMeetings?.length > 0 && (
              <div className="dashboard-recent-block">
                <div className="dashboard-recent-title">📅 Recent meetings</div>
                {latestMeetings.map((m) => (
                  <div key={m._id} className="dashboard-recent-item">
                    <span className="dashboard-recent-name">{m.agenda || "—"}</span>
                    <span className={badgeClass(m.status)}>{m.status}</span>
                  </div>
                ))}
              </div>
            )}
            {latestReports?.length > 0 && (
              <div className="dashboard-recent-block">
                <div className="dashboard-recent-title">📄 Recent reports</div>
                {latestReports.map((r) => (
                  <div key={r._id} className="dashboard-recent-item">
                    <span className="dashboard-recent-name">{r.title || "—"}</span>
                    <span className="dashboard-recent-badge">v{r.version}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════
// DASHBOARD PAGE
// ══════════════════════════════════════════
export default function DashboardPage() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [step, setStep]           = useState(0);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user?.role || "student";

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/";
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setStep(1), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDashboard();
        if (data.success) setDashboard(data.dashboard || []);
        else setError("Unable to load dashboard.");
      } catch {
        setError("Server error.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  // Global totals
  const totals = dashboard.reduce(
    (acc, item) => {
      acc.tasks     += item.stats.totalTasks;
      acc.done      += item.stats.doneTasks;
      acc.validated += item.stats.validatedTasks;
      acc.pending   += item.stats.pendingValidation;
      return acc;
    },
    { tasks: 0, done: 0, validated: 0, pending: 0 }
  );

  const globalCompletion =
    totals.tasks > 0 ? Math.round((totals.done / totals.tasks) * 100) : 0;

  return (
    <>
      <Navbar />
      <div className="dashboard-root">
        <div className="dashboard-watermark">PFE APP</div>
        <div className="dashboard-orb dashboard-orb1" />
        <div className="dashboard-orb dashboard-orb2" />
        <div className="dashboard-orb dashboard-orb3" />

        <div className={`dashboard-inner ${step >= 1 ? "dashboard-visible" : ""}`}>

          {/* ── Header ── */}
          <div className="dashboard-header">
            <div className="dashboard-badge">
              ● {ROLE_LABELS[role] || "Dashboard"}
            </div>
            <h1 className="dashboard-headline">
              Project <span className="dashboard-headline-accent">Overview</span>
            </h1>
            <p className="dashboard-subtitle">{ROLE_SUBTITLES[role]}</p>

            <div className="dashboard-user-info">
              <div className="dashboard-avatar">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <div className="dashboard-user-name">{user?.name}</div>
                <div className="dashboard-user-role">{role}</div>
              </div>
            </div>
          </div>

          {/* ── Global stats ── */}
          {!loading && !error && (
            <div className="dashboard-top-stats">
              <div className="dashboard-top-stat">
                <span className="dashboard-top-stat-num">{dashboard.length}</span>
                <span className="dashboard-top-stat-label">
                  Project{dashboard.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="dashboard-top-stat">
                <span className="dashboard-top-stat-num">{totals.tasks}</span>
                <span className="dashboard-top-stat-label">Total tasks</span>
              </div>
              <div className="dashboard-top-stat">
                <span className="dashboard-top-stat-num" style={{ color: "#38bdf8" }}>
                  {globalCompletion}%
                </span>
                <span className="dashboard-top-stat-label">Completion</span>
              </div>
              <div className="dashboard-top-stat">
                <span className="dashboard-top-stat-num" style={{ color: "#a78bfa" }}>
                  {totals.validated}
                </span>
                <span className="dashboard-top-stat-label">Validated</span>
              </div>
              <div className="dashboard-top-stat">
                <span className="dashboard-top-stat-num" style={{ color: "#f59e0b" }}>
                  {totals.pending}
                </span>
                <span className="dashboard-top-stat-label">Pending</span>
              </div>
            </div>
          )}

          {/* ── Project list ── */}
          <div className="dashboard-section-title">Projects</div>

          {loading ? (
            <div className="dashboard-loader">
              <div className="dashboard-spinner" />
              Loading dashboard…
            </div>
          ) : error ? (
            <div className="dashboard-empty">
              <div className="dashboard-empty-icon">⚠</div>
              {error}
            </div>
          ) : dashboard.length === 0 ? (
            <div className="dashboard-empty">
              <div className="dashboard-empty-icon">📭</div>
              No projects found yet.
            </div>
          ) : (
            dashboard.map((item) => (
              <ProjectCard key={item.projectId} item={item} />
            ))
          )}

        </div>
      </div>
    </>
  );
}
