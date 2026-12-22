import { API_BASE_URL } from "../config.js";
import axios from "axios";

const BASE_URL = `${API_BASE_URL}/api/tasks`;

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// POST /api/tasks/:userstoryId
export const createTask = (userstoryId, data) =>
  axios.post(`${BASE_URL}/${userstoryId}`, data, getAuthHeaders());

// GET /api/tasks/:userstoryId/tasks
export const getTasksByUserStory = (userstoryId) =>
  axios.get(`${BASE_URL}/${userstoryId}/tasks`, getAuthHeaders());

// PATCH /api/tasks/:userstoryId/:taskId
export const updateTask = (userstoryId, taskId, data) =>
  axios.patch(`${BASE_URL}/${userstoryId}/${taskId}`, data, getAuthHeaders());

// DELETE /api/tasks/:userstoryId/:taskId
export const deleteTask = (userstoryId, taskId) =>
  axios.delete(`${BASE_URL}/${userstoryId}/${taskId}`, getAuthHeaders());

// GET /api/tasks/:userstoryId/:taskId/history
export const getTaskHistory = (userstoryId, taskId) =>
  axios.get(`${BASE_URL}/${userstoryId}/${taskId}/history`, getAuthHeaders());
