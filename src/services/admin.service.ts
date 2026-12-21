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

