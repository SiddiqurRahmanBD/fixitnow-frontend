"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Star,
  Trash2,
  Loader2,
  MessageSquare,
  CalendarDays,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAllReviews,
  deleteReview,
  type Review,
} from "@/services/review.service";
import { useAuth } from "@/app/(auth)/context/auth-context";

export default function CustomerReviewsPage() {
  const { user } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getAllReviews();

      // Only show reviews created by the logged-in customer.
      const myReviews = data.filter((review) => review.customerId === user?.id);

      setReviews(myReviews);
    } catch (error) {
      console.error("Failed to load reviews:", error);
      toast.error("Failed to load your reviews.");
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

  const handleDelete = async (reviewId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(reviewId);

      await deleteReview(reviewId);

      setReviews((previous) =>
        previous.filter((review) => review.id !== reviewId),
      );

      toast.success("Review deleted successfully.");
    } catch (error) {
      console.error("Failed to delete review:", error);
      toast.error("Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={35} />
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
            Manage the reviews you have shared with technicians.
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

      {/* Summary */}
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-yellow-100 p-3">
            <Star className="fill-yellow-500 text-yellow-500" size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Reviews</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {reviews.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Reviews */}
      {reviews.length === 0 ? (
        <div className="rounded-xl border bg-white px-5 py-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
            <MessageSquare className="text-blue-600" size={30} />
          </div>

          <h3 className="text-lg font-semibold text-gray-900">
            No Reviews Yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            You haven&apos;t submitted any reviews yet. Complete a booking and
            share your experience.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div className="min-w-0 flex-1">
                  {/* Service and Technician */}
                  <h3 className="text-lg font-semibold text-gray-900">
                    {review.booking?.service?.name ?? "Service"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Technician:{" "}
                    <span className="font-medium text-gray-700">
                      {review.booking?.technician?.user?.name ??
                        review.technicianProfile?.user?.name ??
                        "Technician"}
                    </span>
                  </p>

                  {/* Rating */}
                  <div className="mt-3 flex items-center gap-1">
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
                  <div className="mt-4 rounded-lg bg-gray-50 p-4">
                    <p className="text-sm leading-6 text-gray-700">
                      {review.comment}
                    </p>
                  </div>

                  {/* Date */}
                  <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDays size={14} />
                    {new Date(review.createdAt).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </div>

                {/* Delete */}
                <div className="flex items-start sm:justify-end">
                  <button
                    onClick={() => handleDelete(review.id)}
                    disabled={deletingId === review.id}
                    className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === review.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
