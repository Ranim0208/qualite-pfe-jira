import { useState, useEffect, useCallback } from "react";
import Navbar from "../../components/Navbar";
import Toast from "../../components/message/Toast";
import { listSupervisorProjects } from "../../services/projectService";
import { listSprints } from "../../services/sprintService";
import { getUserStoriesBySprint } from "../../services/userStoryService";
import { getTasksByUserStory } from "../../services/taskService";
import { createValidation } from "../../services/validationService";
import ValidationsBoard from "../../components/validations/ValidationsBoard";
import "../../styles/tasks.css";

export default function SupervisorValidationsPage() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");

  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = "success") =>
    setToasts((prev) => [...prev, { id: Date.now(), message, type }]);
  const removeToast = (id) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/";
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      const data = await listSupervisorProjects();
      setProjects(Array.isArray(data) ? data : []);
      if (data && data.length > 0) setSelectedProject(data[0]._id);
    } catch (err) {
      console.error(err);
      addToast("Failed to load supervisor projects", "error");
    }
  }, []);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const fetchTasksForValidation = useCallback(async () => {
    if (!selectedProject) return;
    setLoading(true);
    setAllTasks([]);
    try {
      const sprints = await listSprints(selectedProject);
      const sprintArr = Array.isArray(sprints) ? sprints : [];
      let tempTasks = [];

      for (const s of sprintArr) {
        const usRes = await getUserStoriesBySprint(s._id);
        const usArr = Array.isArray(usRes?.data || usRes)
          ? usRes?.data || usRes
          : [];
        for (const us of usArr) {
          const taskRes = await getTasksByUserStory(us._id);
          const tArr = Array.isArray(taskRes?.data || taskRes)
            ? taskRes?.data || taskRes
            : [];
          tempTasks = [...tempTasks, ...tArr];
        }
      }
      setAllTasks(tempTasks);
    } catch (err) {
      console.error(err);
      addToast("Failed to fetch tasks.", "error");
    } finally {
      setLoading(false);
    }
  }, [selectedProject]);

  useEffect(() => {
    void fetchTasksForValidation();
  }, [fetchTasksForValidation]);

  const handleEvaluateSubmit = async (activeTask, data) => {
    try {
      await createValidation(activeTask._id, data);
      addToast(
        `Task manually successfully ${data.status.toLowerCase()} ✓`,
        "success",
      );
      void fetchTasksForValidation();
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to evaluate task",
        "error",
      );
    }
  };

  return (
    <>
      <Navbar />
      <div className="tk-root">
        <div className="sp-orb sp-orb-1" />
        <div className="sp-orb sp-orb-2" />
        <div className="sp-grid" />

        <div className="tk-inner">
          <div className="tk-header">
            <div className="tk-title-block">
              <div className="tk-badge">Supervisor Dashboard</div>
              <h1 className="tk-title">
                Manage Academic{" "}
                <span className="tk-title-accent">Validations</span>
              </h1>
              <p className="tk-sub">
                Track and evaluate tasks that are ready for academic review.
              </p>
            </div>
            <div className="tk-select-wrap" style={{ minWidth: "250px" }}>
              <select
                className="tk-select"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
              >
                {projects.length === 0 && (
                  <option value="">— No supervised project —</option>
                )}
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ValidationsBoard
            tasks={allTasks}
            loading={loading}
            projectId={selectedProject}
            canValidate={true}
            onEvaluateSubmit={handleEvaluateSubmit}
          />
        </div>
      </div>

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
    </>
  );
}
