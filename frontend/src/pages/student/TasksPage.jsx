import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Toast from "../../components/message/Toast";
import {
  createTask,
  getTasksByUserStory,
  updateTask,
  deleteTask,
  getTaskHistory,
} from "../../services/taskService";
import {
  listMyProjects,
  listSupervisorProjects,
  listCompanyProjects,
} from "../../services/projectService";
import { listSprints } from "../../services/sprintService";
import { getUserStoriesBySprint } from "../../services/userStoryService";
import { createValidation } from "../../services/validationService";
import TaskValidationHistoryModal from "../../components/tasks/TaskValidationHistoryModal";
import TaskEvaluateModal from "../../components/tasks/TaskEvaluateModal";
import "../../styles/tasks.css";

/* ── helpers ── */
const user = () => JSON.parse(localStorage.getItem("user") || "{}");

const STATUS_LIST = ["ToDo", "InProgress", "Standby", "Done"];

function statusClass(s) {
  if (s === "ToDo") return "tk-status tk-status-todo";
  if (s === "InProgress") return "tk-status tk-status-inprogress";
  if (s === "Standby") return "tk-status tk-status-standby";
  if (s === "Done") return "tk-status tk-status-done";
  return "tk-status tk-status-todo";
}

function statusLabel(s) {
  if (s === "ToDo") return "⬡ To Do";
  if (s === "InProgress") return "◈ In Progress";
  if (s === "Standby") return "⏸Standby";
  if (s === "Done") return "✓ Done";
  return s;
}

function historyStatusLabel(s) {
  return <span className={statusClass(s)}>{statusLabel(s)}</span>;
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function TasksPage() {
  const u = user();
  const role = u?.role;

  // selector state
  const [projects, setProjects] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [userStories, setUserStories] = useState([]);

  const { userStoryId: urlUserStoryId } = useParams();
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedSprint, setSelectedSprint] = useState("");
  const [selectedUserStoryState, setSelectedUserStoryState] = useState("");

  const selectedUserStory = urlUserStoryId || selectedUserStoryState;

  // task state
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  // modals
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [activeTask, setActiveTask] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [histLoading, setHistLoading] = useState(false);

  const [showValidationHistory, setShowValidationHistory] = useState(false);
  const [showEvaluate, setShowEvaluate] = useState(false);

  // forms
  const [createForm, setCreateForm] = useState({ title: "", description: "" });
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    status: "",
  });
  const [submitting, setSubmitting] = useState(false);

  // toasts
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = "success") =>
    setToasts((prev) => [...prev, { id: Date.now(), message, type }]);
  const removeToast = (id) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  // ── auth guard ──
  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/";
  }, []);

  // ── load projects based on role ──
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        let data = [];
        if (role === "student") data = await listMyProjects();
        else if (role === "supervisor") data = await listSupervisorProjects();
        else if (role === "company") data = await listCompanyProjects();
        else if (role === "admin") data = await listMyProjects();
        setProjects(Array.isArray(data) ? data : []);
        if (data && data.length === 1) setSelectedProject(data[0]._id);
      } catch (err) {
        console.error(err);
        addToast("Failed to load projects", "error");
      }
    };
    void fetchProjects();
  }, [role]);

  // ── load sprints when project changes ──
  useEffect(() => {
    if (urlUserStoryId) return; // skip cascade when URL provides the story
    if (!selectedProject) {
      setSprints([]);
      setSelectedSprint("");
      return;
    }
    const fetchSprints = async () => {
      try {
        const data = await listSprints(selectedProject);
        setSprints(Array.isArray(data) ? data : []);
        setSelectedSprint("");
        setSelectedUserStoryState("");
        setUserStories([]);
        setTasks([]);
      } catch (err) {
        console.error(err);
        addToast("Failed to load sprints", "error");
      }
    };
    void fetchSprints();
  }, [selectedProject, urlUserStoryId]);

  // ── load user stories when sprint changes ──
  useEffect(() => {
    if (urlUserStoryId) return; // skip cascade when URL provides the story
    if (!selectedSprint) {
      setUserStories([]);
      setSelectedUserStoryState("");
      return;
    }
    const fetchStories = async () => {
      try {
        const res = await getUserStoriesBySprint(selectedSprint);
        const data = res?.data ?? res;
        setUserStories(Array.isArray(data) ? data : []);
        setSelectedUserStoryState("");
        setTasks([]);
      } catch (err) {
        console.error(err);
        addToast("Failed to load user stories", "error");
      }
    };
    void fetchStories();
  }, [selectedSprint, urlUserStoryId]);

  // ── load tasks when user story changes ──
  const fetchTasks = useCallback(async () => {
    if (!selectedUserStory) {
      setTasks([]);
      return;
    }
    setLoading(true);
    try {
      const res = await getTasksByUserStory(selectedUserStory);
      const data = res?.data ?? res;
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      addToast("Failed to load tasks", "error");
    } finally {
      setLoading(false);
    }
  }, [selectedUserStory]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  // ── STATS ──
  const stats = {
    ToDo: tasks.filter((t) => t.status === "ToDo").length,
    InProgress: tasks.filter((t) => t.status === "InProgress").length,
    Standby: tasks.filter((t) => t.status === "Standby").length,
    Done: tasks.filter((t) => t.status === "Done").length,
  };

  /* ─────────── CREATE ─────────── */
  const handleCreate = async () => {
    if (!createForm.title.trim()) {
      addToast("Title is required", "error");
      return;
    }
    setSubmitting(true);
    try {
      await createTask(selectedUserStory, createForm);
      addToast("Task created successfully! ✓", "success");
      setShowCreate(false);
      setCreateForm({ title: "", description: "" });
      void fetchTasks();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to create task", "error");
    } finally {
      setSubmitting(false);
    }
  };

  /* ─────────── EDIT ─────────── */
  const openEdit = (task) => {
    setActiveTask(task);
    setEditForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
    });
    setShowEdit(true);
  };

  const handleUpdate = async () => {
    if (!editForm.title.trim()) {
      addToast("Title is required", "error");
      return;
    }
    setSubmitting(true);
    try {
      await updateTask(selectedUserStory, activeTask._id, editForm);
      addToast("Task updated! ✓", "success");
      setShowEdit(false);
      void fetchTasks();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to update task", "error");
    } finally {
      setSubmitting(false);
    }
  };

  /* ─────────── DELETE ─────────── */
  const openDelete = (task) => {
    setActiveTask(task);
    setShowDelete(true);
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await deleteTask(selectedUserStory, activeTask._id);
      addToast("Task deleted.", "success");
      setShowDelete(false);
      void fetchTasks();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to delete task", "error");
    } finally {
      setSubmitting(false);
    }
  };

  /* ─────────── HISTORY ─────────── */
  const openHistory = async (task) => {
    setActiveTask(task);
    setShowHistory(true);
    setHistLoading(true);
    try {
      const res = await getTaskHistory(selectedUserStory, task._id);
      const data = res?.data ?? res;
      setHistoryData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      addToast("Failed to load history", "error");
      setHistoryData([]);
    } finally {
      setHistLoading(false);
    }
  };

  const canCreate = role === "student" || role === "admin";
  const canEdit = role === "student" || role === "admin";
  const canDelete = role === "admin" || role === "student";
  const canValidate =
    role === "company" || role === "supervisor" || role === "admin";

  const openValidationHistory = (task) => {
    setActiveTask(task);
    setShowValidationHistory(true);
  };

  const openEvaluate = (task) => {
    setActiveTask(task);
    setShowEvaluate(true);
  };

  const handleEvaluateSubmit = async (data) => {
    setSubmitting(true);
    try {
      await createValidation(activeTask._id, data);
      addToast(`Task successfully ${data.status.toLowerCase()} ✓`, "success");
      setShowEvaluate(false);
      void fetchTasks();
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to evaluate task",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ══════════════ RENDER ══════════════ */
  return (
    <>
      <Navbar />
      <div className="tk-root">
        <div className="sp-orb sp-orb-1" />
        <div className="sp-orb sp-orb-2" />
        <div className="sp-grid" />

        <div className="tk-inner">
          {/* ── PAGE HEADER ── */}
          <div className="tk-header">
            <div className="tk-title-block">
              <div className="tk-badge">Task Management</div>
              <h1 className="tk-title">
                Manage your <span className="tk-title-accent">Tasks</span>
              </h1>
              <p className="tk-sub">
                Browse tasks by project → sprint → user story. Manage progress
                in real time.
              </p>
            </div>

            {canCreate && selectedUserStory && (
              <button
                className="tk-btn-create"
                onClick={() => setShowCreate(true)}
              >
                <span className="tk-btn-icon">＋</span>
                New Task
              </button>
            )}
          </div>

          {/* ── SELECTORS ── */}
          {!urlUserStoryId && (
            <div className="tk-selectors">
              <div className="tk-select-wrap">
                <span className="tk-select-label">Project</span>
                <select
                  className="tk-select"
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                >
                  <option value="">— Select project —</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tk-select-wrap">
                <span className="tk-select-label">Sprint</span>
                <select
                  className="tk-select"
                  value={selectedSprint}
                  onChange={(e) => setSelectedSprint(e.target.value)}
                  disabled={!selectedProject}
                >
                  <option value="">— Select sprint —</option>
                  {sprints.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tk-select-wrap">
                <span className="tk-select-label">User Story</span>
                <select
                  className="tk-select"
                  value={selectedUserStory}
                  onChange={(e) => setSelectedUserStoryState(e.target.value)}
                  disabled={!selectedSprint}
                >
                  <option value="">— Select user story —</option>
                  {userStories.map((us) => (
                    <option key={us._id} value={us._id}>
                      {us.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* ── STATS BAR ── */}
          {selectedUserStory && tasks.length > 0 && (
            <div className="tk-stats-bar">
              <div className="tk-stat-chip chip-todo">
                <div className="tk-stat-chip-dot" />
                <span className="tk-stat-chip-num">{stats.ToDo}</span>
                To Do
              </div>
              <div className="tk-stat-chip chip-inprog">
                <div className="tk-stat-chip-dot" />
                <span className="tk-stat-chip-num">{stats.InProgress}</span>
                In Progress
              </div>
              <div className="tk-stat-chip chip-standby">
                <div className="tk-stat-chip-dot" />
                <span className="tk-stat-chip-num">{stats.Standby}</span>
                Standby
              </div>
              <div className="tk-stat-chip chip-done">
                <div className="tk-stat-chip-dot" />
                <span className="tk-stat-chip-num">{stats.Done}</span>
                Done
              </div>
            </div>
          )}

          {/* ── TASKS GRID ── */}
          <div className="tk-grid">
            {!selectedUserStory ? (
              <div className="tk-empty">
                <div className="tk-empty-icon">✎</div>
                <div className="tk-empty-text">
                  Select a user story to view tasks
                </div>
                <div className="tk-empty-sub">
                  Use the dropdowns above to navigate
                </div>
              </div>
            ) : loading ? (
              <div className="tk-loading">
                <div className="tk-spinner" />
                Loading tasks…
              </div>
            ) : tasks.length === 0 ? (
              <div className="tk-empty">
                <div className="tk-empty-icon">🗂️</div>
                <div className="tk-empty-text">No tasks yet</div>
                {canCreate && (
                  <div className="tk-empty-sub">
                    Click "New Task" to create the first one
                  </div>
                )}
              </div>
            ) : (
              tasks.map((task) => (
                <div
                  key={task._id}
                  className="tk-card"
                  data-status={task.status}
                >
                  <div className="tk-card-top">
                    <div className="tk-card-title">{task.title}</div>
                    <span className={statusClass(task.status)}>
                      {statusLabel(task.status)}
                    </span>
                  </div>

                  {task.description && (
                    <div className="tk-card-desc">{task.description}</div>
                  )}

                  <div
                    className={`tk-card-validation ${task.validated ? "tk-validation-yes" : "tk-validation-no"}`}
                  >
                    {task.validated ? "✓ Validated" : "○ Not validated"}
                  </div>

                  <div className="tk-card-actions">
                    {canValidate &&
                      task.status === "Done" &&
                      !task.validated && (
                        <button
                          className="tk-btn-sm"
                          onClick={() => openEvaluate(task)}
                          style={{
                            background: "rgba(56, 189, 248, 0.15)",
                            color: "#38bdf8",
                            borderColor: "transparent",
                          }}
                        >
                          ✎ Evaluate
                        </button>
                      )}
                    <button
                      className="tk-btn-sm tk-btn-history"
                      onClick={() => openValidationHistory(task)}
                      style={{
                        background: "transparent",
                        borderColor: "rgba(255,255,255,0.2)",
                        color: "#cbd5e1",
                      }}
                    >
                      ⟲ Validations
                    </button>
                    {canEdit && (
                      <button
                        className="tk-btn-sm tk-btn-edit"
                        onClick={() => openEdit(task)}
                      >
                        ✎ Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        className="tk-btn-sm tk-btn-delete"
                        onClick={() => openDelete(task)}
                      >
                        🗑 Delete
                      </button>
                    )}
                    <button
                      className="tk-btn-sm tk-btn-history"
                      onClick={() => openHistory(task)}
                    >
                      ⏱ History
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ════════════ MODALS ════════════ */}

      {/* ── CREATE MODAL ── */}
      {showCreate && (
        <div className="tk-overlay" onClick={() => setShowCreate(false)}>
          <div className="tk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tk-modal-header">
              <div className="tk-modal-title">
                <span className="tk-modal-title-icon">＋</span>
                Create New Task
              </div>
              <button
                className="tk-modal-close"
                onClick={() => setShowCreate(false)}
              >
                ✕
              </button>
            </div>
            <div className="tk-modal-body">
              <div className="tk-field">
                <label className="tk-label">Title *</label>
                <input
                  className="tk-input"
                  placeholder="Task title…"
                  value={createForm.title}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, title: e.target.value })
                  }
                />
              </div>
              <div className="tk-field">
                <label className="tk-label">Description</label>
                <textarea
                  className="tk-textarea"
                  placeholder="Optional description…"
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      description: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="tk-modal-footer">
              <button
                className="tk-btn-cancel"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </button>
              <button
                className="tk-btn-submit"
                onClick={handleCreate}
                disabled={submitting}
              >
                {submitting ? "Creating…" : "Create Task →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT MODAL ── */}
      {showEdit && activeTask && (
        <div className="tk-overlay" onClick={() => setShowEdit(false)}>
          <div className="tk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tk-modal-header">
              <div className="tk-modal-title">
                <span className="tk-modal-title-icon">✎</span>
                Edit Task
              </div>
              <button
                className="tk-modal-close"
                onClick={() => setShowEdit(false)}
              >
                ✕
              </button>
            </div>
            <div className="tk-modal-body">
              <div className="tk-field">
                <label className="tk-label">Title *</label>
                <input
                  className="tk-input"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                />
              </div>
              <div className="tk-field">
                <label className="tk-label">Description</label>
                <textarea
                  className="tk-textarea"
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                />
              </div>
              <div className="tk-field">
                <label className="tk-label">Status</label>
                <select
                  className="tk-select-modal"
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                >
                  {STATUS_LIST.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="tk-modal-footer">
              <button
                className="tk-btn-cancel"
                onClick={() => setShowEdit(false)}
              >
                Cancel
              </button>
              <button
                className="tk-btn-submit"
                onClick={handleUpdate}
                disabled={submitting}
              >
                {submitting ? "Saving…" : "Save Changes →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRM ── */}
      {showDelete && activeTask && (
        <div className="tk-overlay" onClick={() => setShowDelete(false)}>
          <div
            className="tk-confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tk-confirm-icon">🗑️</div>
            <div className="tk-confirm-title">Delete Task</div>
            <div className="tk-confirm-sub">
              Are you sure you want to delete{" "}
              <strong style={{ color: "#f0f8ff" }}>"{activeTask.title}"</strong>
              ?
              <br />
              This action cannot be undone.
            </div>
            <div className="tk-confirm-footer">
              <button
                className="tk-btn-cancel"
                onClick={() => setShowDelete(false)}
              >
                Cancel
              </button>
              <button
                className="tk-btn-danger"
                onClick={handleDelete}
                disabled={submitting}
              >
                {submitting ? "Deleting…" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── HISTORY PANEL ── */}
      {showHistory && activeTask && (
        <div className="tk-overlay" onClick={() => setShowHistory(false)}>
          <div
            className="tk-history-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tk-modal-header">
              <div className="tk-history-title">
                <span className="tk-history-title-icon">⏱</span>
                Task History
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "rgba(255,255,255,0.4)",
                  }}
                >
                  — {activeTask.title}
                </span>
              </div>
              <button
                className="tk-modal-close"
                onClick={() => setShowHistory(false)}
              >
                ✕
              </button>
            </div>

            {histLoading ? (
              <div className="tk-loading" style={{ padding: "30px" }}>
                <div className="tk-spinner" />
                Loading history…
              </div>
            ) : historyData.length === 0 ? (
              <div className="tk-history-empty">No history recorded yet.</div>
            ) : (
              <div className="tk-history-list">
                {historyData.map((h, i) => (
                  <div key={i} className="tk-history-item">
                    <div className="tk-history-line">
                      <div className="tk-history-dot" />
                      <div className="tk-history-vline" />
                    </div>
                    <div className="tk-history-content">
                      <div className="tk-history-change">
                        {historyStatusLabel(h.oldStatus)}
                        <span className="tk-history-arrow">→</span>
                        {historyStatusLabel(h.newStatus)}
                        {h.oldValidated !== h.newValidated && (
                          <span
                            style={{
                              fontSize: "11px",
                              color: h.newValidated ? "#10b981" : "#94a3b8",
                              marginLeft: "6px",
                            }}
                          >
                            {h.newValidated ? "✓ Validated" : "○ Unvalidated"}
                          </span>
                        )}
                      </div>
                      <div className="tk-history-meta">
                        <span>
                          {h.changedAt
                            ? new Date(h.changedAt).toLocaleString()
                            : "—"}
                        </span>
                        {h.role && (
                          <span className="tk-history-role">{h.role}</span>
                        )}
                        {h.changedBy?.name && (
                          <span>by {h.changedBy.name}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TOASTS ── */}
      <div className="tk-toast-container">
        {toasts.map((t) => (
          <Toast
            key={t.id}
            message={t.message}
            type={t.type}
            onClose={() => removeToast(t.id)}
          />
        ))}
      </div>

      <TaskValidationHistoryModal
        isOpen={showValidationHistory}
        onClose={() => setShowValidationHistory(false)}
        task={activeTask}
      />

      <TaskEvaluateModal
        isOpen={showEvaluate}
        onClose={() => setShowEvaluate(false)}
        onSave={handleEvaluateSubmit}
        task={activeTask}
        projectId={selectedProject}
      />
    </>
  );
}
