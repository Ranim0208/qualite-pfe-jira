import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const BASE_URL = `${API_URL}/api/userStories`;

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const getUserStoriesBySprint = (sprintId) => {
  return axios.get(`${BASE_URL}/${sprintId}`, getAuthHeaders());
};

export const createUserStory = (sprintId, data) => {
  return axios.post(`${BASE_URL}/${sprintId}`, data, getAuthHeaders());
};

export const updateUserStory = (id, data) => {
  console.log(id);
  return axios.put(`${BASE_URL}/id/${id}`, data, getAuthHeaders());
};

export const deleteUserStory = (id) => {
  return axios.delete(`${BASE_URL}/id/${id}`, getAuthHeaders());
};
