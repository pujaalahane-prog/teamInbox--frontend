import api from "./api";

export const employeeService = {
  // Get all employees
  getEmployees: async (params = {}) => {
    const response = await api.get("/employees", {
      params,
    });

    return response.data;
  },

  // Get employee by ID
  getEmployeeById: async (id) => {
    const response = await api.get(`/employees/${id}`);

    return response.data;
  },

  // Create employee
  createEmployee: async (data) => {
    const response = await api.post("/employees", data);

    return response.data;
  },

  // Update employee
  updateEmployee: async ({ id, data }) => {
    const response = await api.put(`/employees/${id}`, data);

    return response.data;
  },

  // Update employee status
  updateEmployeeStatus: async ({ id, isActive }) => {
    const response = await api.patch(`/employees/${id}/status`, {
      isActive,
    });

    return response.data;
  },

  // Delete employee
  deleteEmployee: async (id) => {
    const response = await api.delete(`/employees/${id}`);

    return response.data;
  },
};
