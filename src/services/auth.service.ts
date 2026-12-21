import axiosInstance from "@/lib/axios";

// Types
export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: "CUSTOMER" | "TECHNICIAN";
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "TECHNICIAN" | "ADMIN";
  status: "ACTIVE" | "BLOCKED";
  createdAt?: string;
  updatedAt?: string;
}

// Register API
export const registerUser = async (payload: RegisterPayload) => {
  const response = await axiosInstance.post("/auth/register", payload);
  return response.data;
};

// Login API
export const loginUser = async (payload: LoginPayload) => {
  const response = await axiosInstance.post("/auth/login", payload);
  return response.data;
};

// Get Current User API
export const getCurrentUser = async () => {
  const response = await axiosInstance.get("/auth/me");
  return response.data;
};

// Logout API
export const logoutUser = async () => {
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
};

// Update Current User Profile API
export const updateMyProfile = async (payload: {
  name?: string;
  email?: string;
}) => {
  const response = await axiosInstance.patch("/auth/me", payload);
  return response.data;
};

// Change Password API
export const changeMyPassword = async (payload: {
  currentPassword: string;
  newPassword: string;
}) => {
  const response = await axiosInstance.patch(
    "/auth/change-password",
    payload,
  );

  return response.data;
};