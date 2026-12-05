import Navbar from "../../../components/Navbar";
import Toast from "../../../components/message/Toast";
import ToastConfirm from "../../../components/message/ToastConfirm";
import SprintModal from "../../../components/sprint/SprintModal";
import TaskValidationHistoryModal from "../../../components/tasks/TaskValidationHistoryModal";
import TaskEvaluateModal from "../../../components/tasks/TaskEvaluateModal";

import TabProject from "./tabs/TabProject";
import TabSprints from "./tabs/TabSprints";
import TabReports from "./tabs/TabReports";
import TaskModals from "../../../components/tasks/Taskmodals";

import { useMyProject } from "./hooks/useMyProject";

import "../../../styles/myproject.css";

export default function MyProjectPage() {
  const p = useMyProject();

  if (p.loading)
    return (
      <div className="mp-loading">
        <div className="mp-spinner"></div>
        <span>Loading your project…</span>
      </div>
    );

  const today = new Date().toISOString().slice(0, 10);
  const activeSprints = p.sprints.filter(s => {
    const st = (s.startDate || "").slice(0, 10),
      en = (s.endDate || "").slice(0, 10);
    return today >= st && today <= en;
  });
  const doneSprints = p.sprints.filter(s => (s.endDate || "").slice(0, 10) < today);

  return (
    <>
      <Navbar />

      <div className="mp-root">
        <div className="mp-watermark" aria-hidden="true">PFE APP</div>
        <div className="mp-orb mp-orb-1"></div>
        <div className="mp-orb mp-orb-2"></div>
        <div className="mp-grid" aria-hidden="true"></div>

        <div className="mp-wrapper">

          {/* ══ HEADER ══ */}
          <header className="mp-header">
            <div className="mp-header-left">
              <span className="mp-badge-pill">Student Dashboard</span>
              <h1 className="mp-title">My <span className="mp-title-accent">Project</span></h1>
              <p className="mp-subtitle">{p.project.title}</p>
            </div>
            <div className="mp-header-stats">
              <div className="mp-stat"><span className="mp-stat-num">{p.sprints.length}</span><span className="mp-stat-lbl">Sprints</span></div>
              <div className="mp-stat-div"></div>
              <div className="mp-stat"><span className="mp-stat-num">{activeSprints.length}</span><span className="mp-stat-lbl">Active</span></div>
              <div className="mp-stat-div"></div>
              <div className="mp-stat"><span className="mp-stat-num">{doneSprints.length}</span><span className="mp-stat-lbl">Done</span></div>
            </div>
          </header>

          {/* ══ TABS ══ */}
          <div className="mp-tabs">
            {[
              { key: "project", icon: "◈", label: "Project Info" },
              { key: "sprints", icon: "⚡", label: "Sprints", count: p.sprints.length },
              { key: "reports", icon: "📄", label: "Reports", count: p.reports.length },
            ].map(({ key, icon, label, count }) => (
              <button key={key}
                className={`mp-tab ${p.activeTab === key ? "mp-tab-active" : ""}`}
                onClick={() => p.switchTab(key)}>
                <span>{icon}</span> {label}
                {count > 0 && <span className="mp-tab-count">{count}</span>}
              </button>
            ))}
          </div>

          {/* ══ TAB CONTENT ══ */}
          {p.activeTab === "project" && (
            <TabProject
              project={p.project}
              supervisors={p.supervisors}
              companies={p.companies}
              editMode={p.editMode}
              setEditMode={p.setEditMode}
              form={p.form}
              setForm={p.setForm}
              handleUpdate={p.handleUpdate}
              setConfirmDelete={p.setConfirmDelete}
              handleGenerateReport={p.handleGenerateReport}
            />
          )}

          {p.activeTab === "sprints" && (
            <TabSprints
              sprints={p.sprints}
              goToSprint={p.goToSprint}
              openNewSprint={p.openNewSprint}
              openEditSprint={p.openEditSprint}
              askDeleteSprint={p.askDeleteSprint}
            />
          )}

          {p.activeTab === "reports" && (
            <TabReports
              reports={p.reports}
              loadingReports={p.loadingReports}
              showReportDetails={p.showReportDetails}
              selectedReport={p.selectedReport}
              setShowReportDetails={p.setShowReportDetails}
              viewReportDetails={p.viewReportDetails}
              onReportDeleted={() => p.loadReports(p.project?._id)}
               onReportUpdated={() => p.loadReports(p.project?._id)}  
              addToast={p.addToast}
            />
          )}

        </div>

        {/* ══ TASK MODALS ══ */}
        <TaskModals
          showCreate={p.showCreate} setShowCreate={p.setShowCreate}
          createForm={p.createForm} setCreateForm={p.setCreateForm}
          handleCreateTask={p.handleCreateTask}
          showEdit={p.showEdit} setShowEdit={p.setShowEdit}
          editForm={p.editForm} setEditForm={p.setEditForm}
          handleUpdateTask={p.handleUpdateTask}
          showDelete={p.showDelete} setShowDelete={p.setShowDelete}
          handleDeleteTask={p.handleDeleteTask}
          showHistory={p.showHistory} setShowHistory={p.setShowHistory}
          histLoading={p.histLoading} historyData={p.historyData}
          activeTask={p.activeTask}
          submitting={p.submitting}
        />

        {/* ══ TOASTS ══ */}
        <div className="toast-container">
          {p.toasts.map(t => (
            <Toast key={t.id} message={t.message} type={t.type} onClose={() => p.removeToast(t.id)} />
          ))}
          {p.confirmDelete && (
            <ToastConfirm message="Delete this project permanently?"
              onConfirm={p.confirmDeleteProjectYes}
              onCancel={() => p.setConfirmDelete(false)} />
          )}
          {p.sprintToDelete && (
            <ToastConfirm message="Delete this sprint permanently?"
              onConfirm={p.confirmDeleteSprintYes}
              onCancel={() => p.setSprintToDelete(null)} />
          )}
        </div>

        {/* ══ SPRINT MODAL ══ */}
        <SprintModal
          isOpen={p.modalOpen}
          onClose={p.closeModal}
          onSave={p.handleSaveSprint}
          initialData={p.editingSprint}
        />

        {/* ══ TASK VALIDATION MODALS ══ */}
        <TaskValidationHistoryModal
          isOpen={p.showValidationHistory}
          onClose={() => p.setShowValidationHistory(false)}
          task={p.activeTask}
        />

        <TaskEvaluateModal
          isOpen={p.showEvaluate}
          onClose={() => p.setShowEvaluate(false)}
          onSave={p.handleEvaluateSubmit}
          task={p.activeTask}
          projectId={p.project?._id}
        />

      </div>
    </>
  );
}