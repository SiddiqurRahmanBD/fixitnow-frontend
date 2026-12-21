import axiosInstance from "@/lib/axios";

export const getAdminDashboardStats = async () => {
  const response = await axiosInstance.get("/admin/stats");
  return response.data.data;
};
export const getAllUsers = async () => {
  const response = await axiosInstance.get("/admin/users");
  return response.data.data;
};

export const updateUserStatus = async (
  userId: string,
  status: "ACTIVE" | "BLOCKED",
) => {
  const response = await axiosInstance.patch(`/admin/users/${userId}`, {
    status,
  });

  return response.data.data;
};

export const getAllBookings = async () => {
  const response = await axiosInstance.get("/admin/bookings");
  return response.data.data;
};

export const getAllCategories = async () => {
  const response = await axiosInstance.get("/admin/categories");
  return response.data.data;
};

export const createCategory = async (payload: {
  name: string;
  description?: string;
}) => {
  const response = await axiosInstance.post("/admin/categories", payload);
  return response.data.data;
};


export const getAllAdminServices = async () => {
  const response = await axiosInstance.get("/admin/services");
  return response.data.data;
};

export const createAdminService = async (payload: {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  technicianProfileId: string;
}) => {
  const response = await axiosInstance.post("/admin/services", payload);
  return response.data.data;
};

export const getAllTechniciansForAdmin = async () => {
  const response = await axiosInstance.get("/technician");
  return response.data.data;
};

// Update Admin Service
export const updateAdminService = async (
  id: string,
  payload: {
    name?: string;
    description?: string;
    price?: number;
    categoryId?: string;
    technicianProfileId?: string;
  },
) => {
  const response = await axiosInstance.patch(
    `/admin/services/${id}`,
    payload,
  );

  return response.data.data;
};

// Delete Admin Service
export const deleteAdminService = async (id: string) => {
  const response = await axiosInstance.delete(`/admin/services/${id}`);

  return response.data.data;
};