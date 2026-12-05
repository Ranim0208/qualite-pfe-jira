import { useEffect, useState } from "react";
import { listValidationsForTask } from "../../services/validationService";

export default function TaskValidationHistoryModal({ isOpen, onClose, task }) {
  const [validations, setValidations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && task) {
      setLoading(true);
      listValidationsForTask(task._id)
        .then((res) => {
          const data = res.data?.validations || res.data || [];
          setValidations(Array.isArray(data) ? data : []);
        })
        .catch((err) => console.error("Failed to load validations", err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, task]);

  if (!isOpen || !task) return null;

  return (
    <div className="tk-overlay" onClick={onClose}>
      <div className="tk-history-modal" onClick={(e) => e.stopPropagation()}>
        <div className="tk-modal-header">
          <div className="tk-history-title">
            <span className="tk-history-title-icon">⟲</span>
            Validation Details
            <span
              style={{
                fontSize: "13px",
                fontWeight: 500,
                color: "rgba(255,255,255,0.4)",
              }}
            >
              — {task.title}
            </span>
          </div>
          <button className="tk-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {loading ? (
          <div className="tk-loading" style={{ padding: "30px" }}>
            <div className="tk-spinner" />
            Loading validation feedback…
          </div>
        ) : validations.length === 0 ? (
          <div className="tk-history-empty">
            No validation feedback has been submitted yet.
          </div>
        ) : (
          <div className="tk-history-list">
            {validations.map((v, i) => (
              <div
                key={v._id || i}
                className="tk-history-item"
                style={{ alignItems: "flex-start" }}
              >
                <div className="tk-history-line" style={{ height: "100%" }}>
                  <div className="tk-history-dot" />
                  <div className="tk-history-vline" />
                </div>
                <div
                  className="tk-history-content"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.4rem",
                    paddingBottom: "1.2rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: "bold",
                        background:
                          v.status === "VALIDATED"
                            ? "rgba(16, 185, 129, 0.15)"
                            : "rgba(239, 68, 68, 0.15)",
                        color: v.status === "VALIDATED" ? "#10b981" : "#ef4444",
                        padding: "0.2rem 0.5rem",
                        borderRadius: "4px",
                      }}
                    >
                      {v.status}
                    </span>
                    <span style={{ fontSize: "11px", color: "#64748b" }}>
                      {new Date(v.date || v.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: "0.9rem",
                      color: "#f8fafc",
                      background: "rgba(255,255,255,0.05)",
                      padding: "0.75rem",
                      borderRadius: "6px",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    {v.note || (
                      <em style={{ color: "#64748b" }}>No note provided.</em>
                    )}
                  </div>

                  <div
                    className="tk-history-meta"
                    style={{ marginTop: "0.2rem" }}
                  >
                    {v.author?.role && (
                      <span className="tk-history-role">{v.author.role}</span>
                    )}
                    {v.author?.name && <span>by {v.author.name}</span>}
                    {v.meeting && (
                      <span
                        style={{
                          marginLeft: "auto",
                          fontSize: "10px",
                          background: "rgba(56, 189, 248, 0.1)",
                          color: "#38bdf8",
                          padding: "0.15rem 0.4rem",
                          borderRadius: "4px",
                        }}
                      >
                        In Meeting:{" "}
                        {new Date(v.meeting.date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
