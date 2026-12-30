
import {
  Users,
  Search,
  RefreshCw,
  UserPlus,
  LoaderCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { employeeService } from "../../services/employeeService";

function Employees() {
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["employees", search],
    queryFn: () =>
      employeeService.getEmployees({
        search,
        page: 1,
        limit: 10,
      }),
  });
const queryClient = useQueryClient();

const [showAddModal, setShowAddModal] = useState(false);

const [formData, setFormData] = useState({
  name: "",
  email: "",
  phone: "",
  password: "",
});

const createMutation = useMutation({
  mutationFn: employeeService.createEmployee,

  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["employees"],
    });

    setShowAddModal(false);

    setFormData({
      name: "",
      email: "",
      phone: "",
      password: "",
    });
  },
});
  
  const [editingEmployee, setEditingEmployee] = useState(null);

  const updateMutation = useMutation({
    mutationFn: employeeService.updateEmployee,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["employees"],
      });

      setShowAddModal(false);
      setEditingEmployee(null);

      setFormData({
        name: "",
        email: "",
        phone: "",
        password: "",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: employeeService.deleteEmployee,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["employees"],
      });
    },
  });


  const handleEdit = (employee) => {
    setEditingEmployee(employee);

    setFormData({
      name: employee.name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      password: "",
    });

    createMutation.reset();
    updateMutation.reset();

    setShowAddModal(true);
  };
    const employees = data?.data || [];
    

  return (
    <div className="min-h-screen bg-[#f4f5f7] p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Management
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Manage your GPGS Connect team members.
            </p>
          </div>

          <button
            onClick={() => {
              setFormData({
                name: "",
                email: "",
                phone: "",
                password: "",
              });
              createMutation.reset();
              setShowAddModal(true);
            }}
            type="button"
            className="h-11 px-5 flex items-center justify-center gap-2 rounded-xl bg-black text-white text-sm font-medium hover:bg-gray-800 transition"
          >
            <UserPlus size={18} />
            Add Employee
          </button>
        </div>

        {/* Employee Card */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
          {/* Search */}
          <div className="p-4 sm:p-5 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email or phone..."
                  className="w-full h-11 pl-11 pr-4 rounded-xl border border-gray-300 text-sm outline-none focus:border-black focus:ring-2 focus:ring-gray-100"
                />
              </div>

              <button
                type="button"
                onClick={() => refetch()}
                className="h-11 px-4 flex items-center justify-center gap-2 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-20 gap-3 text-gray-500">
                <LoaderCircle size={20} className="animate-spin" />
                Loading employees...
              </div>
            ) : isError ? (
              <div className="text-center py-16">
                <p className="text-sm text-red-600">
                  {error?.response?.data?.message ||
                    "Unable to load employees."}
                </p>

                <button
                  onClick={() => refetch()}
                  className="mt-4 text-sm font-medium underline"
                >
                  Try again
                </button>
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-16">
                <Users size={35} className="mx-auto text-gray-300" />

                <p className="mt-3 text-sm font-medium text-gray-700">
                  No employees found
                </p>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4">Employee</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Last Login</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {employees.map((employee) => (
                    <tr
                      key={employee._id}
                      className="hover:bg-gray-50 transition"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-900">
                          {employee.name}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {employee.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {employee.phone || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs font-medium text-gray-700 capitalize">
                          {employee.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            employee.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {employee.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {employee.lastLogin
                          ? new Date(employee.lastLogin).toLocaleString()
                          : "Never"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(employee)}
                            title="Edit Employee"
                            className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            disabled={deleteMutation.isPending}
                            onClick={() => {
                              const confirmed = window.confirm(
                                `Are you sure you want to deactivate ${employee.name}?`,
                              );

                              if (confirmed) {
                                deleteMutation.mutate(employee._id);
                              }
                            }}
                            title="Delete Employee"
                            className="h-9 w-9 flex items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                {editingEmployee ? "Edit Employee" : "Add Employee"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  createMutation.reset();
                }}
                className="text-gray-400 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();

                if (editingEmployee) {
                  const updateData = { ...formData };

                  if (!updateData.password) {
                    delete updateData.password;
                  }

                  updateMutation.mutate({
                    id: editingEmployee._id,
                    data: updateData,
                  });
                } else {
                  createMutation.mutate(formData);
                }
              }}
              className="space-y-4"
            >
              {[
                { name: "name", label: "Full Name", type: "text" },
                { name: "email", label: "Email Address", type: "email" },
                { name: "phone", label: "Phone Number", type: "tel" },
                { name: "password", label: "Password", type: "password" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {field.label}
                  </label>

                  <input
                    type={field.type}
                    value={formData[field.name]}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        [field.name]: e.target.value,
                      }))
                    }
                    required={field.name !== "phone"}
                    minLength={field.name === "password" ? 8 : undefined}
                    className="w-full h-11 px-4 rounded-xl border border-gray-300 text-sm outline-none focus:border-black"
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                  />
                </div>
              ))}

              {(createMutation.isError || updateMutation.isError) && (
                <p className="text-sm text-red-600">
                  {(editingEmployee
                    ? updateMutation.error
                    : createMutation.error
                  )?.response?.data?.message || "Unable to save employee."}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-11 px-5 rounded-xl border border-gray-300 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                  className="h-11 px-5 rounded-xl bg-black text-white text-sm disabled:opacity-60"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingEmployee
                      ? "Update Employee"
                      : "Create Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
