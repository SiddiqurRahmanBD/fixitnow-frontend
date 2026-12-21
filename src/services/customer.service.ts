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

export const getMyCustomerBookings = async (): Promise<CustomerBooking[]> => {
  const response = await axiosInstance.get("/bookings");

  return response.data.data;
};
