import Axios from "axios";

// header avec token
export const header = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// LOGIN
export const login = async (credentials) => {
  const result = await Axios.post(
    "http://localhost:5000/api/auth/login",
    credentials,
  );
  return result.data;
};

// SIGNUP
export const signup = async (user) => {
  const result = await Axios.post(
    "http://localhost:5000/api/auth/signup",
    user,
  );
  return result.data;
};
