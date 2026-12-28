import api from "./api";

export const authService = {
  login: async (credentials) => {
    const response = await api.post("/employees/login", credentials);

    return response.data;
  },

  logout: () => {
    localStorage.removeItem("gpgs_token");
    localStorage.removeItem("gpgs_employee");
  },

  getCurrentEmployee: () => {
    const employee = localStorage.getItem("gpgs_employee");

    return employee ? JSON.parse(employee) : null;
  },
};
