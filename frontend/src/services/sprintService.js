import { API_BASE_URL } from "../config.js";
import axios from "axios";

const API = `${API_BASE_URL}/api/sprints`;

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const listSprints = async (projectId) => {
  const res = await axios.get(`${API}/${projectId}`, getAuthHeaders());
  return res.data;
};

export const createSprint = async (projectId, data) => {
  const res = await axios.post(`${API}/${projectId}`, data, getAuthHeaders());
  return res.data;
};

export const updateSprint = async (id, data) => {
  const res = await axios.put(`${API}/id/${id}`, data, getAuthHeaders());
  return res.data;
};

export const deleteSprint = async (id) => {
  const res = await axios.delete(`${API}/id/${id}`, getAuthHeaders());
  return res.data;
};
