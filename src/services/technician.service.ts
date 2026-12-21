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
