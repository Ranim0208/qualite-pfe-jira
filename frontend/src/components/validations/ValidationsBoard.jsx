import { useState } from "react";
import TaskEvaluateModal from "../../components/tasks/TaskEvaluateModal";
import TaskValidationHistoryModal from "../../components/tasks/TaskValidationHistoryModal";
import "../../styles/tasks.css";

export default function ValidationsBoard({
  tasks = [],
  loading = false,
  projectId = "",
  canValidate = false,
  onEvaluateSubmit, // parent provides the API submit handler if allowed
}) {
  const [filter, setFilter] = useState("ALL"); // ALL, PENDING, VALIDATED, REJECTED

  const [showHistory, setShowHistory] = useState(false);
  const [showEvaluate, setShowEvaluate] = useState(false);
  const [activeTask, setActiveTask] = useState(null);

  const isRejected = (t) =>
    t.status === "ToDo" &&
    t.history &&
    t.history.some((h) => h.oldStatus === "Done" && h.newStatus === "ToDo");

  // Determine categories
  const classifiedTasks = tasks
    .map((t) => {
      if (t.validated === true) return { ...t, vCategory: "VALIDATED" };
      if (t.status === "Done" && t.validated === false)
        return { ...t, vCategory: "PENDING" };
      if (isRejected(t)) return { ...t, vCategory: "REJECTED" };
      return { ...t, vCategory: "IGNORE" };
    })
    .filter((t) => t.vCategory !== "IGNORE");

  const displayTasks = classifiedTasks.filter((t) => {
    if (filter === "ALL") return true;
    return t.vCategory === filter;
  });

  const statsCount = {
    ALL: classifiedTasks.length,
    PENDING: classifiedTasks.filter((t) => t.vCategory === "PENDING").length,
    VALIDATED: classifiedTasks.filter((t) => t.vCategory === "VALIDATED")
      .length,
    REJECTED: classifiedTasks.filter((t) => t.vCategory === "REJECTED").length,
  };

  const openHistory = (task) => {
    setActiveTask(task);
    setShowHistory(true);
  };
  const openEvaluate = (task) => {
    setActiveTask(task);
    setShowEvaluate(true);
  };

  const handleEvaluateSubmit = async (data) => {
    if (onEvaluateSubmit) {
      await onEvaluateSubmit(activeTask, data);
      setShowEvaluate(false);
    }
  };

  return (
    <>
      <div
        className="tk-stats-bar"
        style={{
          gap: "1rem",
          cursor: "pointer",
          justifyContent: "flex-start",
          marginBottom: "2rem",
        }}
      >
        <div
          className={`tk-stat-chip ${filter === "ALL" ? "chip-inprog" : ""}`}
          onClick={() => setFilter("ALL")}
          style={{ opacity: filter === "ALL" ? 1 : 0.6 }}
        >
          <div className="tk-stat-chip-dot" style={{ background: "#94a3b8" }} />
          <span className="tk-stat-chip-num">{statsCount.ALL}</span> All
        </div>

        <div
          className={`tk-stat-chip ${filter === "PENDING" ? "chip-standby" : ""}`}
          onClick={() => setFilter("PENDING")}
          style={{ opacity: filter === "PENDING" ? 1 : 0.6 }}
        >
          <div className="tk-stat-chip-dot" style={{ background: "#eab308" }} />
          <span className="tk-stat-chip-num">{statsCount.PENDING}</span> Pending
        </div>

        <div
          className={`tk-stat-chip ${filter === "VALIDATED" ? "chip-done" : ""}`}
          onClick={() => setFilter("VALIDATED")}
          style={{ opacity: filter === "VALIDATED" ? 1 : 0.6 }}
        >
          <div className="tk-stat-chip-dot" style={{ background: "#10b981" }} />
          <span className="tk-stat-chip-num">{statsCount.VALIDATED}</span>{" "}
          Validated
        </div>

        <div
          className={`tk-stat-chip ${filter === "REJECTED" ? "chip-todo" : ""}`}
          onClick={() => setFilter("REJECTED")}
          style={{ opacity: filter === "REJECTED" ? 1 : 0.6 }}
        >
          <div className="tk-stat-chip-dot" style={{ background: "#ef4444" }} />
          <span className="tk-stat-chip-num">{statsCount.REJECTED}</span>{" "}
          Invalidated
        </div>
      </div>

      <div className="tk-grid">
        {loading ? (
          <div className="tk-loading">
            <div className="tk-spinner" /> Fetching tasks...
          </div>
        ) : displayTasks.length === 0 ? (
          <div className="tk-empty">
            <div className="tk-empty-icon">📭</div>
            <div className="tk-empty-text">
              No tasks found for "{filter}" filter.
            </div>
          </div>
        ) : (
          displayTasks.map((task) => (
            <div
              key={task._id}
              className="tk-card"
              style={{
                borderColor:
                  task.vCategory === "VALIDATED"
                    ? "rgba(16,185,129,0.3)"
                    : task.vCategory === "REJECTED"
                      ? "rgba(239,68,68,0.3)"
                      : "rgba(255,255,255,0.1)",
              }}
            >
              <div className="tk-card-top">
                <div className="tk-card-title">{task.title}</div>
              </div>
              {task.description && (
                <div className="tk-card-desc">{task.description}</div>
              )}

              <div
                style={{
                  padding: "0.5rem 0",
                  display: "flex",
                  gap: "0.5rem",
                  alignItems: "center",
                }}
              >
                {task.vCategory === "VALIDATED" && (
                  <span
                    style={{
                      fontSize: "12px",
                      background: "rgba(16,185,129,0.15)",
                      color: "#10b981",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "4px",
                    }}
                  >
                    ✓ Fully Validated
                  </span>
                )}
                {task.vCategory === "REJECTED" && (
                  <span
                    style={{
                      fontSize: "12px",
                      background: "rgba(239,68,68,0.15)",
                      color: "#ef4444",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "4px",
                    }}
                  >
                    ✕ Invalidated / Rejected
                  </span>
                )}
                {task.vCategory === "PENDING" && (
                  <span
                    style={{
                      fontSize: "12px",
                      background: "rgba(234,179,8,0.15)",
                      color: "#eab308",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "4px",
                    }}
                  >
                    ○ Pending Validation
                  </span>
                )}
              </div>

              <div className="tk-card-actions">
                {canValidate && task.vCategory === "PENDING" && (
                  <button
                    className="tk-btn-sm"
                    onClick={() => openEvaluate(task)}
                    style={{
                      background: "rgba(56, 189, 248, 0.15)",
                      color: "#38bdf8",
                      borderColor: "transparent",
                      flex: 1,
                    }}
                  >
                    ✎ Evaluate
                  </button>
                )}
                <button
                  className="tk-btn-sm tk-btn-history"
                  onClick={() => openHistory(task)}
                  style={{
                    background: "transparent",
                    borderColor: "rgba(255,255,255,0.2)",
                    color: "#cbd5e1",
                  }}
                >
                  ⟲ Validations
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <TaskValidationHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        task={activeTask}
      />

      {canValidate && (
        <TaskEvaluateModal
          isOpen={showEvaluate}
          onClose={() => setShowEvaluate(false)}
          onSave={handleEvaluateSubmit}
          task={activeTask}
          projectId={projectId}
        />
      )}
    </>
  );
}
