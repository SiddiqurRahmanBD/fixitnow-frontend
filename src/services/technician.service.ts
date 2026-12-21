import axiosInstance from "@/lib/axios";

export type BookingStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "DECLINED"
  | "PAID"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface TechnicianBooking {
  id: string;
  status: BookingStatus;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  service: {
    id: string;
    name: string;
    price: number;
    description?: string;
  };
}

export const getMyBookings = async (): Promise<TechnicianBooking[]> => {
  const response = await axiosInstance.get("/technician/bookings");

  return response.data.data;
};

export interface TechnicianProfilePayload {
  bio?: string;
  skills?: string[];
  experience?: string;
  pricing?: number;
}

export const updateMyTechnicianProfile = async (
  payload: TechnicianProfilePayload,
) => {
  const response = await axiosInstance.put("/technician/profile", payload);

  return response.data;
};

export const getMyTechnicianProfile = async () => {
  const response = await axiosInstance.get("/technician/profile");

  return response.data.data;
};

export interface TechnicianService {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  technicianProfileId: string;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    description?: string;
  };
}

export const getMyServices = async (): Promise<TechnicianService[]> => {
  const response = await axiosInstance.get("/technician/services");
  return response.data.data;
};

export const updateMyBookingStatus = async (
  bookingId: string,
  status: BookingStatus,
) => {
  const response = await axiosInstance.patch(
    `/technician/bookings/${bookingId}`,
    { status },
  );

  return response.data;
};

export interface TechnicianAvailability {
  id: string;
  slot: string;
  isAvailable: boolean;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

export const getMyAvailability = async (): Promise<
  TechnicianAvailability[]
> => {
  const response = await axiosInstance.get("/technician/profile");

  return response.data.data.availabilities;
};

export const updateMyAvailability = async (
  availabilities: {
    slot: string;
    startTime: string;
    endTime: string;
  }[],
) => {
  const response = await axiosInstance.put("/technician/availability", {
    availabilities,
  });

  return response.data;
};