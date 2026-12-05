import { useEffect, useState } from "react";
import { getTasksByUserStory } from "../../services/taskService";

const EMPTY_FORM = {
  date: "",
  agenda: "",
  content: "",
  referencedUserStory: "",
  referencedTask: "",
  referencedReportVersion: "",
};

export default function MeetingModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  isCompleting,
  userStories = [],
  reports = [],
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (initialData) {
      // Format date for datetime-local input
      let formattedDate = "";
      if (initialData.date) {
        const d = new Date(initialData.date);
        formattedDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
      }
      setForm({
        date: formattedDate,
        agenda: initialData.agenda || "",
        content: initialData.content || "",
        referencedUserStory:
          initialData.referencedUserStory?._id ||
          initialData.referencedUserStory ||
          "",
        referencedTask:
          initialData.referencedTask?._id || initialData.referencedTask || "",
        referencedReportVersion:
          initialData.referencedReportVersion?._id ||
          initialData.referencedReportVersion ||
          "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData, isOpen]);

  useEffect(() => {
    if (form.referencedUserStory) {
      getTasksByUserStory(form.referencedUserStory)
        .then((res) => {
          // Depending on backend, res might be {tasks: []} or just []
          setTasks(res.data?.tasks || res.data || res || []);
        })
        .catch((err) => console.error("Could not fetch tasks", err));
    } else {
      setTasks([]);
    }
  }, [form.referencedUserStory]);

  if (!isOpen) return null;

  const handleSubmit = () => onSave(form, isCompleting);

  return (
    <div className="us-modal-overlay" onClick={onClose}>
      <div className="us-modal" onClick={(e) => e.stopPropagation()}>
        <div className="us-modal-header">
          <h3 className="us-modal-title">
            {isCompleting
              ? "Complete Meeting"
              : initialData
                ? "Edit Meeting"
                : "Plan New Meeting"}
          </h3>
          <button className="us-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="mp-fields">
          {!isCompleting && (
            <>
              <div className="mp-field">
                <label className="mp-label">Date</label>
                <input
                  type="datetime-local"
                  className="mp-input"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>

              <div className="mp-field">
                <label className="mp-label">Agenda</label>
                <textarea
                  className="mp-input mp-textarea"
                  rows={2}
                  placeholder="Items to discuss..."
                  value={form.agenda}
                  onChange={(e) => setForm({ ...form, agenda: e.target.value })}
                />
              </div>

              <div className="mp-fields-row mtg-modal-row">
                <div className="mp-field">
                  <label className="mp-label">Linked User Story</label>
                  <select
                    className="mp-input mp-select"
                    value={form.referencedUserStory}
                    onChange={(e) => {
                      setForm({
                        ...form,
                        referencedUserStory: e.target.value,
                        referencedTask: "",
                      });
                    }}
                  >
                    <option value="">None</option>
                    {userStories.map((us) => (
                      <option key={us._id} value={us._id}>
                        {us.sprintName ? `[${us.sprintName}] ` : ""}
                        {us.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mp-field">
                  <label className="mp-label">Linked Task</label>
                  <select
                    className="mp-input mp-select"
                    value={form.referencedTask}
                    onChange={(e) =>
                      setForm({ ...form, referencedTask: e.target.value })
                    }
                    disabled={!form.referencedUserStory || tasks.length === 0}
                  >
                    <option value="">
                      {tasks.length === 0 && form.referencedUserStory
                        ? "No tasks found"
                        : "None"}
                    </option>
                    {tasks.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mp-field">
                <label className="mp-label">Linked Report Version</label>
                <select
                  className="mp-input mp-select"
                  value={form.referencedReportVersion}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      referencedReportVersion: e.target.value,
                    })
                  }
                >
                  <option value="">None</option>
                  {reports.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.title ||
                        `Report ${new Date(r.createdAt).toLocaleDateString()}`}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {isCompleting && (
            <div className="mp-field">
              <label className="mp-label">Meeting Content / Report</label>
              <textarea
                className="mp-input mp-textarea mtg-textarea-large"
                rows={6}
                placeholder="What was discussed..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>
          )}

          <div className="mp-edit-actions">
            <button className="mp-btn mp-btn-primary" onClick={handleSubmit}>
              {isCompleting
                ? "Complete"
                : initialData
                  ? "Save Changes"
                  : "Plan Meeting"}
            </button>
            <button className="mp-btn mp-btn-ghost" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
