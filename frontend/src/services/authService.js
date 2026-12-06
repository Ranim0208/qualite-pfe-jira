import Axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// header avec token
export const header = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// LOGIN
export const login = async (credentials) => {
  const result = await Axios.post(
    `${API_URL}/api/auth/login`,
    credentials,
  );
  return result.data;
};

// SIGNUP
export const signup = async (user) => {
  const result = await Axios.post(
    `${API_URL}/api/auth/signup`,
    user,
  );
  return result.data;
};
