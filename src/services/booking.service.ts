import axiosInstance from "@/lib/axios";

export type CustomerBookingStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "DECLINED"
  | "PAID"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface CustomerBooking {
  id: string;
  bookingDate: string;
  timeSlot: string;
  status: CustomerBookingStatus;
  createdAt: string;

  service: {
    id: string;
    name: string;
    description: string;
    price: number;
  };

  technician: {
    id: string;
    user: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export interface CreateBookingPayload {
  technicianProfileId: string;
  serviceId: string;
  bookingDate: string;
  timeSlot: string;
}

export const createCustomerBooking = async (payload: CreateBookingPayload) => {
  const response = await axiosInstance.post("/bookings", payload);
  return response.data;
};

export const getMyCustomerBookings = async (): Promise<CustomerBooking[]> => {
  const response = await axiosInstance.get("/bookings");
  return response.data.data;
};

export const getCustomerBookingDetails = async (
  bookingId: string,
): Promise<CustomerBooking> => {
  const response = await axiosInstance.get(`/bookings/${bookingId}`);
  return response.data.data;
};

export const cancelCustomerBooking = async (bookingId: string) => {
  const response = await axiosInstance.patch(`/bookings/${bookingId}/cancel`);

  return response.data;
};
