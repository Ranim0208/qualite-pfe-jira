import { API_BASE_URL } from "../config.js";
import axios from "axios";

const BASE_URL = `${API_BASE_URL}/api/validation`;

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const createValidation = (taskId, data) => {
  return axios.post(`${BASE_URL}/task/${taskId}`, data, getAuthHeaders());
};

export const listValidationsForTask = (taskId) => {
  return axios.get(`${BASE_URL}/task/${taskId}`, getAuthHeaders());
};

export const listAllValidations = (params) => {
  return axios.get(`${BASE_URL}`, { ...getAuthHeaders(), params });
};

export const getValidationStats = (projectId) => {
  return axios.get(`${BASE_URL}/stats/${projectId}`, getAuthHeaders());
};
