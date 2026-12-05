import { useState, useEffect } from "react";
import { getProjectMeetings } from "../../services/meetingService";

export default function TaskEvaluateModal({
  isOpen,
  onClose,
  onSave,
  task,
  projectId,
}) {
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("VALIDATED");
  const [meetingOpt, setMeetingOpt] = useState("");
  const [meetings, setMeetings] = useState([]);
  const [loadingMeetings, setLoadingMeetings] = useState(false);

  useEffect(() => {
    if (isOpen && projectId) {
      setLoadingMeetings(true);
      getProjectMeetings(projectId)
        .then((res) => {
          const fetched = res.data?.meetings || res.data || res.meetings || [];
          setMeetings(fetched);
        })
        .catch((err) => console.error("Error fetching meetings", err))
        .finally(() => setLoadingMeetings(false));
    }
  }, [isOpen, projectId]);

  if (!isOpen || !task) return null;

  const handleSubmit = () => {
    onSave({
      status,
      note,
      meeting: meetingOpt || null,
    });
  };

  return (
    <div className="tk-overlay" onClick={onClose}>
      <div className="tk-modal" onClick={(e) => e.stopPropagation()}>
        <div className="tk-modal-header">
          <div className="tk-modal-title">
            <span className="tk-modal-title-icon">📋</span>
            Evaluate Task
          </div>
          <button className="tk-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="tk-modal-body">
          <div className="tk-field" style={{ marginBottom: "1rem" }}>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "#94a3b8" }}>
              You are evaluating:{" "}
              <strong style={{ color: "#fff" }}>{task.title}</strong>
            </p>
          </div>

          <div className="tk-field">
            <label className="tk-label">Decision *</label>
            <select
              className="tk-select-modal"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="VALIDATED">Validate (Approve)</option>
              <option value="REJECTED">Reject (Require changes)</option>
            </select>
          </div>

          <div className="tk-field">
            <label className="tk-label">Linked Meeting (Optional)</label>
            <select
              className="tk-select-modal"
              value={meetingOpt}
              onChange={(e) => setMeetingOpt(e.target.value)}
              disabled={loadingMeetings}
            >
              <option value="">-- No Meeting (Validate Outside) --</option>
              {meetings.map((m) => (
                <option key={m._id} value={m._id}>
                  {new Date(m.date).toLocaleDateString()} -{" "}
                  {m.agenda || "Meeting"} ({m.status})
                </option>
              ))}
            </select>
          </div>

          <div className="tk-field">
            <label className="tk-label">Feedback Note</label>
            <textarea
              className="tk-textarea"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Provide constructive feedback..."
            />
          </div>
        </div>

        <div className="tk-modal-footer">
          <button className="tk-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="tk-btn-submit" onClick={handleSubmit}>
            Submit Evaluation
          </button>
        </div>
      </div>
    </div>
  );
}
