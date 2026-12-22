import axiosInstance from "@/lib/axios";

// Customer Interface
export interface ReviewCustomer {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string | null;
}

// Technician Interface
export interface ReviewTechnician {
  id: string;
  user: {
    id: string;
    name: string;
    profilePhoto?: string | null;
  };
}

// Service Interface
export interface ReviewService {
  id: string;
  name: string;
}

// Review Interface
export interface Review {
  id: string;
  rating: number;
  comment: string;
  bookingId: string;
  customerId: string;
  technicianProfileId: string;

  customer: ReviewCustomer;

  technicianProfile?: ReviewTechnician | null;

  booking?: {
    id: string;

    technician?: {
      user: {
        id: string;
        name: string;
        profilePhoto?: string | null;
      };
    };

    service?: ReviewService;
  };

  createdAt: string;
  updatedAt: string;
}

// Create Review Payload
export interface CreateReviewPayload {
  bookingId: string;
  rating: number;
  comment: string;
}

interface ReviewResponse {
  success: boolean;
  message: string;
  data: Review;
}

interface ReviewsResponse {
  success: boolean;
  message: string;
  data: Review[];
}

// Get All Reviews
export const getAllReviews = async (): Promise<Review[]> => {
  const response = await axiosInstance.get<ReviewsResponse>("/reviews");

  return response.data.data;
};

// Create Review
export const createReview = async (
  payload: CreateReviewPayload,
): Promise<Review> => {
  const response = await axiosInstance.post<ReviewResponse>(
    "/reviews",
    payload,
  );

  return response.data.data;
};

// Delete Review
export const deleteReview = async (reviewId: string): Promise<void> => {
  await axiosInstance.delete(`/reviews/${reviewId}`);
};
