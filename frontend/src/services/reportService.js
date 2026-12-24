import { API_BASE_URL } from "../config.js";
// services/reportService.js
import axios from "axios";
const API_URL = API_BASE_URL;

const BASE_URL = `${API_URL}/api/reports`;

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const getGlobalReport = (projectId) => {
  return axios.get(
    `${BASE_URL}/generate/global/${projectId}`,
    getAuthHeaders(),
  );
};

export const listProjectReports = (projectId) => {
  return axios.get(`${BASE_URL}/project/${projectId}`, getAuthHeaders());
};

// Upload a new report - matches backend expectations
export const uploadReport = async (projectId, formData) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${BASE_URL}/upload/${projectId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Upload failed");
  }

  return response.json();
};

// Get all report versions for a project
export const getReportVersions = (reportId) => {
  return axios.get(`${BASE_URL}/versions/${reportId}`, getAuthHeaders());
};

// Download a specific report version (only for supervisors/admins)
export const downloadReport = (reportId) => {
  return axios.get(`${BASE_URL}/download/${reportId}`, {
    ...getAuthHeaders(),
    responseType: "blob",
  });
};

// Delete a report version (only for students who own it)
export const deleteReportVersion = (reportId) => {
  return axios.delete(`${BASE_URL}/${reportId}`, getAuthHeaders());
};

// Update a report
export const updateReport = (reportId, data) => {
  return axios.put(`${BASE_URL}/${reportId}`, data, getAuthHeaders());
};
