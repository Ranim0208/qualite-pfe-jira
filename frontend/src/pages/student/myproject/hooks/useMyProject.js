import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import {
  listMyProjects,
  updateProject,
  deleteProject,
} from "../../../../services/projectService";
import { getUsersByRole } from "../../../../services/userService";
import {
  listSprints,
  createSprint,
  updateSprint,
  deleteSprint as deleteSprintService,
} from "../../../../services/sprintService";
import { getUserStoriesBySprint } from "../../../../services/userStoryService";
import {
  createTask,
  getTasksByUserStory,
  updateTask,
  deleteTask,
  getTaskHistory,
} from "../../../../services/taskService";
import { createValidation } from "../../../../services/validationService";
import {
  getGlobalReport,
  listProjectReports,
} from "../../../../services/reportService";
import { generateAndOpenReport } from "../../../../utils/Reportgenerator";

export function useMyProject() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user?.role || "student";

  /* ── projet ── */
  const [project, setProject] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    supervisor: "",
    company: "",
  });

  /* ── sprints ── */
  const [sprints, setSprints] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSprint, setEditingSprint] = useState(null);
  const [sprintToDelete, setSprintToDelete] = useState(null);

  /* ── reports ── */
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportDetails, setShowReportDetails] = useState(false);

  /* ── tasks : sélecteurs ── */
  const [taskSprints, setTaskSprints] = useState([]);
  const [userStories, setUserStories] = useState([]);
  const [selectedSprint, setSelectedSprint] = useState("");
  const [selectedUserStory, setSelectedUserStory] = useState("");

  /* ── tasks : données ── */
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(false);

  /* ── tasks : modals ── */
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [showValidationHistory, setShowValidationHistory] = useState(false);
  const [showEvaluate, setShowEvaluate] = useState(false);

  /* ── tasks : forms ── */
  const [createForm, setCreateForm] = useState({ title: "", description: "" });
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    status: "",
  });
  const [submitting, setSubmitting] = useState(false);

  /* ── UI ── */
  const [toasts, setToasts] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeTab, setActiveTab] = useState(
    sessionStorage.getItem("myproject_tab") || "project",
  );

  /* ── toasts ── */
  const addToast = (message, type = "success") =>
    setToasts((p) => [...p, { id: Date.now(), message, type }]);
  const removeToast = (id) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  const switchTab = (tab) => {
    setActiveTab(tab);
    sessionStorage.setItem("myproject_tab", tab);
  };

  /* ── auth guard ── */
  useEffect(() => {
    if (!localStorage.getItem("token")) window.location.href = "/";
  }, []);

  /* ── chargement initial ── */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sup, comp] = await Promise.all([
          getUsersByRole("supervisor"),
          getUsersByRole("company"),
        ]);
        setSupervisors(sup);
        setCompanies(comp);

        const projects = await listMyProjects();
        if (!projects.length) {
          window.location.href = "/student";
          return;
        }

        const p = projects[0];
        const supervisorObj = sup.find((s) => s._id === p.supervisor);
        const companyObj = comp.find((c) => c._id === p.company);

        setProject({ ...p, supervisor: supervisorObj, company: companyObj });
        setForm({
          title: p.title,
          description: p.description,
          supervisor: supervisorObj?._id || "",
          company: companyObj?._id || "",
        });

        await loadSprints(p._id);
        await loadReports(p._id);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    void fetchData();
  }, []);

  /* ── écoute l'event "report-uploaded" depuis la Navbar ── */
  useEffect(() => {
    const handler = () => {
      if (project?._id) void loadReports(project._id);
    };
    window.addEventListener("report-uploaded", handler);
    return () => window.removeEventListener("report-uploaded", handler);
  }, [project]);

  /* ── sprints ── */
  const loadSprints = async (id) => {
    try {
      const data = await listSprints(id);
      setSprints(data);
      setTaskSprints(data);
    } catch (e) {
      console.error(e);
    }
  };

  const goToSprint = (sprint) => {
    localStorage.setItem(`sprint_name_${sprint._id}`, sprint.name);
    localStorage.setItem(`sprint_goal_${sprint._id}`, sprint.goal || "");
    localStorage.setItem(`sprint_start_${sprint._id}`, sprint.startDate);
    localStorage.setItem(`sprint_end_${sprint._id}`, sprint.endDate);
    sessionStorage.setItem("myproject_tab", "sprints");
    void navigate(`/sprint/${sprint._id}/userstories`);
  };

  const openNewSprint = () => {
    setEditingSprint(null);
    setModalOpen(true);
  };
  const openEditSprint = (s) => {
    setEditingSprint(s);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditingSprint(null);
  };

  const handleSaveSprint = async (data) => {
    try {
      if (editingSprint) {
        await updateSprint(editingSprint._id, data);
        addToast("Sprint updated", "success");
      } else {
        await createSprint(project._id, data);
        addToast("Sprint created", "success");
      }
      closeModal();
      await loadSprints(project._id);
    } catch (err) {
      addToast(err.response?.data?.message || "Sprint error", "error");
    }
  };

  const askDeleteSprint = (id) => setSprintToDelete(id);
  const confirmDeleteSprintYes = async () => {
    try {
      await deleteSprintService(sprintToDelete);
      addToast("Sprint deleted", "success");
      await loadSprints(project._id);
    } catch {
      addToast("Delete error", "error");
    }
    setSprintToDelete(null);
  };

  /* ── reports ── */
  const loadReports = async (projectId) => {
    try {
      setLoadingReports(true);
      const response = await listProjectReports(projectId);
      // Correction: extraire correctement les données
      const reportsData = response?.data?.data || response?.data || [];
      setReports(reportsData);
      console.log("Reports loaded:", reportsData);
    } catch (e) {
      console.error("Error loading reports:", e);
      addToast("Erreur lors du chargement des reports", "error");
      setReports([]);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      const res = await getGlobalReport(project._id);
      generateAndOpenReport(res.data);
    } catch {
      addToast("Erreur lors de la génération du report", "error");
    }
  };

  const viewReportDetails = (report) => {
    setSelectedReport(report);
    setShowReportDetails(true);
  };

  /* ── projet CRUD ── */
  const handleUpdate = async () => {
    try {
      const updated = await updateProject(project._id, form);
      const supervisorObj = supervisors.find(
        (s) => s._id === updated.supervisor,
      );
      const companyObj = companies.find((c) => c._id === updated.company);
      setProject({
        ...updated,
        supervisor: supervisorObj,
        company: companyObj,
      });
      setEditMode(false);
      addToast("Project updated successfully!", "success");
    } catch (err) {
      addToast(err.response?.data?.message || "Update error", "error");
    }
  };

  const confirmDeleteProjectYes = async () => {
    try {
      await deleteProject(project._id);
      addToast("Project deleted!", "success");
      setTimeout(() => (window.location.href = "/student"), 500);
    } catch {
      addToast("Delete error", "error");
    }
    setConfirmDelete(false);
  };

  /* ── tasks : cascade sprint → user story ── */
  useEffect(() => {
    if (!selectedSprint) {
      setUserStories([]);
      setSelectedUserStory("");
      setTasks([]);
      return;
    }
    const fetch = async () => {
      try {
        const res = await getUserStoriesBySprint(selectedSprint);
        const data = res?.data ?? res;
        setUserStories(Array.isArray(data) ? data : []);
        setSelectedUserStory("");
        setTasks([]);
      } catch (e) {
        console.error(e);
      }
    };
    void fetch();
  }, [selectedSprint]);

  const fetchTasks = useCallback(async () => {
    if (!selectedUserStory) {
      setTasks([]);
      return;
    }
    setTaskLoading(true);
    try {
      const res = await getTasksByUserStory(selectedUserStory);
      const data = res?.data ?? res;
      setTasks(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      addToast("Failed to load tasks", "error");
    } finally {
      setTaskLoading(false);
    }
  }, [selectedUserStory]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  /* ── tasks CRUD ── */
  const handleCreateTask = async () => {
    if (!createForm.title.trim()) {
      addToast("Title is required", "error");
      return;
    }
    setSubmitting(true);
    try {
      await createTask(selectedUserStory, createForm);
      addToast("Task created ✓", "success");
      setShowCreate(false);
      setCreateForm({ title: "", description: "" });
      void fetchTasks();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to create task", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const openEditTask = (task) => {
    setActiveTask(task);
    setEditForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
    });
    setShowEdit(true);
  };

  const handleUpdateTask = async () => {
    if (!editForm.title.trim()) {
      addToast("Title is required", "error");
      return;
    }
    setSubmitting(true);
    try {
      await updateTask(selectedUserStory, activeTask._id, editForm);
      addToast("Task updated ✓", "success");
      setShowEdit(false);
      void fetchTasks();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to update task", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteTask = (task) => {
    setActiveTask(task);
    setShowDelete(true);
  };

  const handleDeleteTask = async () => {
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

  const openHistory = async (task) => {
    setActiveTask(task);
    setShowHistory(true);
    setHistLoading(true);
    try {
      const res = await getTaskHistory(selectedUserStory, task._id);
      const data = res?.data ?? res;
      setHistoryData(Array.isArray(data) ? data : []);
    } catch {
      addToast("Failed to load history", "error");
      setHistoryData([]);
    } finally {
      setHistLoading(false);
    }
  };

  const handleEvaluateSubmit = async (data) => {
    setSubmitting(true);
    try {
      await createValidation(activeTask._id, data);
      addToast(`Task ${data.status.toLowerCase()} ✓`, "success");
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

  /* ── stats ── */
  const today = new Date().toISOString().slice(0, 10);
  const activeSprints = sprints.filter((s) => {
    const st = (s.startDate || "").slice(0, 10),
      en = (s.endDate || "").slice(0, 10);
    return today >= st && today <= en;
  });
  const doneSprints = sprints.filter(
    (s) => (s.endDate || "").slice(0, 10) < today,
  );
  const taskStats = {
    ToDo: tasks.filter((t) => t.status === "ToDo").length,
    InProgress: tasks.filter((t) => t.status === "InProgress").length,
    Standby: tasks.filter((t) => t.status === "Standby").length,
    Done: tasks.filter((t) => t.status === "Done").length,
  };

  /* ── permissions ── */
  const canCreate = role === "student" || role === "admin";
  const canEdit = role === "student" || role === "admin";
  const canDelete = role === "admin";
  const canValidate =
    role === "company" || role === "supervisor" || role === "admin";

  return {
    // projet
    project,
    supervisors,
    companies,
    loading,
    editMode,
    setEditMode,
    form,
    setForm,
    handleUpdate,
    confirmDeleteProjectYes,
    confirmDelete,
    setConfirmDelete,
    handleGenerateReport,

    // tabs
    activeTab,
    switchTab,

    // sprints
    sprints,
    activeSprints,
    doneSprints,
    modalOpen,
    editingSprint,
    openNewSprint,
    openEditSprint,
    closeModal,
    handleSaveSprint,
    sprintToDelete,
    setSprintToDelete,
    askDeleteSprint,
    confirmDeleteSprintYes,
    goToSprint,

    // reports
    reports,
    loadReports,
    loadingReports,
    selectedReport,
    showReportDetails,
    setShowReportDetails,
    viewReportDetails,

    // tasks
    taskSprints,
    userStories,
    tasks,
    taskLoading,
    taskStats,
    canCreate,
    canEdit,
    canDelete,
    canValidate,
    selectedSprint,
    setSelectedSprint,
    selectedUserStory,
    setSelectedUserStory,
    createForm,
    setCreateForm,
    editForm,
    setEditForm,
    submitting,
    showCreate,
    setShowCreate,
    showEdit,
    setShowEdit,
    showDelete,
    setShowDelete,
    showHistory,
    setShowHistory,
    showValidationHistory,
    setShowValidationHistory,
    showEvaluate,
    setShowEvaluate,
    activeTask,
    setActiveTask,
    historyData,
    histLoading,
    handleCreateTask,
    openEditTask,
    handleUpdateTask,
    openDeleteTask,
    handleDeleteTask,
    openHistory,
    handleEvaluateSubmit,

    // toasts
    toasts,
    addToast,
    removeToast,
  };
}
