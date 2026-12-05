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
  if (s === "Standby") return "⏸ Standby";
  if (s === "Done") return "✓ Done";
  return s;
}

function HistoryStatusLabel({ status }) {
  return <span className={statusClass(status)}>{statusLabel(status)}</span>;
}

export default function TaskModals({
  // create
  showCreate,
  setShowCreate,
  createForm,
  setCreateForm,
  handleCreateTask,
  // edit
  showEdit,
  setShowEdit,
  editForm,
  setEditForm,
  handleUpdateTask,
  activeTask,
  // delete
  showDelete,
  setShowDelete,
  handleDeleteTask,
  // history
  showHistory,
  setShowHistory,
  histLoading,
  historyData,
  // shared
  submitting,
}) {
  return (
    <>
      {/* ── Create ── */}
      {showCreate && (
        <div className="tk-overlay" onClick={() => setShowCreate(false)}>
          <div className="tk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tk-modal-header">
              <div className="tk-modal-title">
                <span className="tk-modal-title-icon">＋</span>Create New Task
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
                onClick={handleCreateTask}
                disabled={submitting}
              >
                {submitting ? "Creating…" : "Create Task →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit ── */}
      {showEdit && activeTask && (
        <div className="tk-overlay" onClick={() => setShowEdit(false)}>
          <div className="tk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tk-modal-header">
              <div className="tk-modal-title">
                <span className="tk-modal-title-icon">✎</span>Edit Task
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
                onClick={handleUpdateTask}
                disabled={submitting}
              >
                {submitting ? "Saving…" : "Save Changes →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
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
              ?<br />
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
                onClick={handleDeleteTask}
                disabled={submitting}
              >
                {submitting ? "Deleting…" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── History ── */}
      {showHistory && activeTask && (
        <div className="tk-overlay" onClick={() => setShowHistory(false)}>
          <div
            className="tk-history-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tk-modal-header">
              <div className="tk-history-title">
                <span className="tk-history-title-icon">🕓</span>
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
                        <HistoryStatusLabel status={h.oldStatus} />
                        <span className="tk-history-arrow">→</span>
                        <HistoryStatusLabel status={h.newStatus} />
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
    </>
  );
}
