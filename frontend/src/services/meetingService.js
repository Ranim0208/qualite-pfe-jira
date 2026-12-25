import { API_BASE_URL } from "../config.js";
import axios from "axios";

const BASE_URL = `${API_BASE_URL}/api/meetings`;

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const getMyMeetings = () => {
  return axios.get(`${BASE_URL}`, getAuthHeaders());
};

export const getProjectMeetings = (projectId) => {
  return axios.get(`${BASE_URL}/project/${projectId}`, getAuthHeaders());
};

export const createMeeting = (data) => {
  return axios.post(`${BASE_URL}`, data, getAuthHeaders());
};

export const updateMeeting = (id, data) => {
  return axios.patch(`${BASE_URL}/${id}`, data, getAuthHeaders());
};

export const completeMeeting = (id, content) => {
  return axios.patch(
    `${BASE_URL}/${id}/complete`,
    { content },
    getAuthHeaders(),
  );
};

export const deleteMeetingByStudent = (id) => {
  return axios.delete(`${BASE_URL}/student/${id}`, getAuthHeaders());
};

export const validateMeetingContent = (id, data) => {
  return axios.post(`${BASE_URL}/${id}/validate`, data, getAuthHeaders());
};
