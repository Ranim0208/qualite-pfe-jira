import { API_BASE_URL } from "../config.js";
// services/projectService.js
import axios from "axios";

const API = `${API_BASE_URL}/api/projects`;

// 🔐 CONFIG AUTH
const getAuthConfig = () => {
  const token = localStorage.getItem("token");
  console.log("Token in getAuthConfig:", token ? "Present" : "Missing");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// ✅ CREATE PROJECT
export const createProject = async (data) => {
  const res = await axios.post(API, data, getAuthConfig());
  return res.data;
};

// ✅ LIST MY PROJECTS
export const listMyProjects = async () => {
  const res = await axios.get(API, getAuthConfig());
  return res.data;
};

// ✅ GET PROJECT BY ID
export const getProject = async (id) => {
  const res = await axios.get(`${API}/${id}`, getAuthConfig());
  return res.data;
};

// ✅ UPDATE PROJECT
export const updateProject = async (id, data) => {
  const res = await axios.put(`${API}/${id}`, data, getAuthConfig());
  return res.data;
};

// ✅ DELETE PROJECT
export const deleteProject = async (id) => {
  const res = await axios.delete(`${API}/${id}`, getAuthConfig());
  return res.data;
};

// ✅ LIST SUPERVISOR PROJECTS
export const listSupervisorProjects = async () => {
  try {
    const config = getAuthConfig();
    console.log("Making request to:", `${API}/supervisor`);
    const res = await axios.get(`${API}/supervisor`, config);
    console.log("Response:", res.data);
    return res.data;
  } catch (error) {
    console.error("Error in listSupervisorProjects:");
    console.error("Status:", error.response?.status);
    console.error("Data:", error.response?.data);
    console.error("Headers:", error.response?.headers);
    throw error;
  }
};

// ✅ LIST COMPANY PROJECTS
export const listCompanyProjects = async () => {
  try {
    const res = await axios.get(`${API}/company`, getAuthConfig());
    return res.data;
  } catch (error) {
    console.error("Error in listCompanyProjects:", error);
    throw error;
  }
};
