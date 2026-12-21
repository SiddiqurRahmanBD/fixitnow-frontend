import axiosInstance from "@/lib/axios";

export const getAdminDashboardStats = async () => {
  const response = await axiosInstance.get("/admin/stats");
  return response.data.data;
};
