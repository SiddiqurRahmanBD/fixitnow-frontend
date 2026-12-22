import axiosInstance from "@/lib/axios";

export interface CheckoutResponse {
  success: boolean;
  message: string;
  data: string;
}

// Create Stripe Checkout Session
export const createCheckoutSession = async (
  bookingId: string,
): Promise<string> => {
  const response = await axiosInstance.post<CheckoutResponse>(
    "/payment/checkout",
    { bookingId },
  );

  return response.data.data;
};
