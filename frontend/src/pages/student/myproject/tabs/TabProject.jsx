import { FileText } from "lucide-react";

export default function TabProject({
  project, supervisors, companies,
  editMode, setEditMode,
  form, setForm,
  handleUpdate,
  setConfirmDelete,
  handleGenerateReport,
}) {
  return (
    <div className="mp-card mp-card-animate">
      <div className="mp-card-top">
        <div className="mp-card-title"><span className="mp-card-icon">◈</span>Project Details</div>
        {!editMode && (
          <div className="mp-card-actions">
            <button className="mp-btn mp-btn-ghost"  onClick={() => setEditMode(true)}>Edit</button>
            <button className="mp-btn mp-btn-danger" onClick={() => setConfirmDelete(true)}>Delete</button>
            <button className="mp-btn mp-btn-ghost"  onClick={handleGenerateReport}>
              <FileText size={14} /> report
            </button>
          </div>
        )}
      </div>

      <div className="mp-fields">
        <div className="mp-field">
          <label className="mp-label">Title</label>
          <input className="mp-input" value={form.title} readOnly={!editMode}
            onChange={e => setForm({ ...form, title: e.target.value })} />
        </div>

        <div className="mp-field">
          <label className="mp-label">Description</label>
          <textarea className="mp-input mp-textarea" rows={3} value={form.description} readOnly={!editMode}
            onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>

        <div className="mp-fields-row">
          <div className="mp-field">
            <label className="mp-label">Supervisor</label>
            {editMode ? (
              <select className="mp-input mp-select" value={form.supervisor}
                onChange={e => setForm({ ...form, supervisor: e.target.value })}>
                <option value="">Select supervisor</option>
                {supervisors.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            ) : (
              <div className="mp-info-pill">
                <span className="mp-info-avatar">{project.supervisor?.name?.charAt(0)}</span>
                {project.supervisor?.name || "—"}
              </div>
            )}
          </div>

          <div className="mp-field">
            <label className="mp-label">Company</label>
            {editMode ? (
              <select className="mp-input mp-select" value={form.company}
                onChange={e => setForm({ ...form, company: e.target.value })}>
                <option value="">Select company</option>
                {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            ) : (
              <div className="mp-info-pill">
                <span className="mp-info-avatar mp-info-avatar-purple">{project.company?.name?.charAt(0)}</span>
                {project.company?.name || "—"}
              </div>
            )}
          </div>
        </div>

        {editMode && (
          <div className="mp-edit-actions">
            <button className="mp-btn mp-btn-primary" onClick={handleUpdate}>Save Changes</button>
            <button className="mp-btn mp-btn-ghost"   onClick={() => setEditMode(false)}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
}
