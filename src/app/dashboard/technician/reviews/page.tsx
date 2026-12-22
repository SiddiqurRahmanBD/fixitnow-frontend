"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Star,
  Loader2,
  MessageSquare,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  Award,
} from "lucide-react";
import { toast } from "sonner";

import { getAllReviews, type Review } from "@/services/review.service";
import { useAuth } from "@/app/(auth)/context/auth-context";

export default function TechnicianReviewsPage() {
  const { user } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getAllReviews();

      // Show only reviews for the logged-in technician.
      const myReviews = data.filter(
        (review) => review.technicianProfile?.user?.id === user?.id,
      );

      setReviews(myReviews);
    } catch (err) {
      console.error("Failed to load technician reviews:", err);
      setError(true);
      toast.error("Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    const timer = setTimeout(() => {
      fetchReviews();
    }, 0);

    return () => clearTimeout(timer);
  }, [user?.id, fetchReviews]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={35} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[350px] flex-col items-center justify-center rounded-xl border bg-white p-6 text-center">
        <AlertCircle className="mb-3 text-red-500" size={40} />

        <h2 className="text-lg font-semibold text-gray-900">
          Failed to Load Reviews
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Something went wrong while loading your reviews.
        </p>

        <button
          onClick={fetchReviews}
          className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Reviews</h1>

          <p className="mt-1 text-sm text-gray-500">
            See what customers are saying about your services.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-yellow-100 p-3">
              <Star size={25} className="fill-yellow-500 text-yellow-500" />
            </div>

            <div>
              <p className="text-sm text-gray-500">Average Rating</p>

              <div className="mt-1 flex items-center gap-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {averageRating}
                </h2>

                <div className="flex">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={15}
                      className={
                        index < Math.round(Number(averageRating))
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3">
              <MessageSquare className="text-blue-600" size={25} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Reviews</p>

              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                {reviews.length}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Review List */}
      {reviews.length === 0 ? (
        <div className="rounded-xl border bg-white px-5 py-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
            <Award className="text-blue-600" size={30} />
          </div>

          <h3 className="text-lg font-semibold text-gray-900">
            No Reviews Yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            You haven&apos;t received any customer reviews yet. Complete your
            bookings and provide excellent service.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-4">
                {/* Customer Information */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-600">
                      {review.customer?.name?.charAt(0)?.toUpperCase() || "C"}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-gray-900">
                        {review.customer?.name || "Customer"}
                      </h3>

                      <p className="text-xs text-gray-500">Customer Review</p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    Verified
                  </span>
                </div>

                {/* Service */}
                <div>
                  <p className="text-sm text-gray-500">Service</p>

                  <p className="mt-1 font-medium text-gray-800">
                    {review.booking?.service?.name || "Service"}
                  </p>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={18}
                      className={
                        index < review.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}

                  <span className="ml-2 text-sm font-semibold text-gray-700">
                    {review.rating}/5
                  </span>
                </div>

                {/* Comment */}
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-sm leading-6 text-gray-700">
                    {review.comment}
                  </p>
                </div>

                {/* Date */}
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <CalendarDays size={14} />

                  {new Date(review.createdAt).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
