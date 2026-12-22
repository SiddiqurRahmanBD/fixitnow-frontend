"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Star,
  Trash2,
  Loader2,
  MessageSquare,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  Users,
  TrendingUp,
  Search,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAllReviews,
  deleteReview,
  type Review,
} from "@/services/review.service";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState("ALL");

  // Fetch Reviews
  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getAllReviews();

      setReviews(data);
    } catch (err) {
      console.error("Failed to load reviews:", err);
      setError(true);
      toast.error("Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReviews();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchReviews]);

  // Delete Review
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
    } catch (err) {
      console.error("Failed to delete review:", err);
      toast.error("Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  // Statistics
  const averageRating = useMemo(() => {
    if (reviews.length === 0) return "0.0";

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);

    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const ratingCounts = useMemo(() => {
    return [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: reviews.filter((review) => review.rating === rating).length,
    }));
  }, [reviews]);

  // Search and Filter
  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const customerName = review.customer?.name || "";
      const technicianName =
        review.booking?.technician?.user?.name ||
        review.technicianProfile?.user?.name ||
        "";
      const serviceName = review.booking?.service?.name || "";

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        customerName.toLowerCase().includes(search) ||
        technicianName.toLowerCase().includes(search) ||
        serviceName.toLowerCase().includes(search) ||
        review.comment.toLowerCase().includes(search);

      const matchesRating =
        ratingFilter === "ALL" || review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, searchTerm, ratingFilter]);

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={35} />
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="flex min-h-[350px] flex-col items-center justify-center rounded-xl border bg-white p-6 text-center">
        <AlertCircle className="mb-3 text-red-500" size={40} />

        <h2 className="text-lg font-semibold text-gray-900">
          Failed to Load Reviews
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Something went wrong while loading reviews.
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
          <h1 className="text-2xl font-bold text-gray-900">
            Review Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage all customer reviews.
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Total Reviews */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3">
              <MessageSquare className="text-blue-600" size={25} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Reviews</p>

              <h2 className="text-2xl font-bold text-gray-900">
                {reviews.length}
              </h2>
            </div>
          </div>
        </div>

        {/* Average Rating */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-yellow-100 p-3">
              <Star className="fill-yellow-500 text-yellow-500" size={25} />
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
                      size={14}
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

        {/* Rating Distribution */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-green-100 p-3">
              <TrendingUp className="text-green-600" size={25} />
            </div>

            <div>
              <p className="text-sm text-gray-500">5 Star Reviews</p>

              <h2 className="text-2xl font-bold text-gray-900">
                {ratingCounts.find((item) => item.rating === 5)?.count || 0}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-5 font-semibold text-gray-900">
          Rating Distribution
        </h2>

        <div className="space-y-3">
          {ratingCounts.map((item) => (
            <div key={item.rating} className="flex items-center gap-3">
              <div className="flex w-14 items-center gap-1 text-sm font-medium text-gray-600">
                {item.rating}
                <Star size={14} className="fill-yellow-400 text-yellow-400" />
              </div>

              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-yellow-400 transition-all"
                  style={{
                    width: `${
                      reviews.length > 0
                        ? (item.count / reviews.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <span className="w-8 text-right text-sm text-gray-500">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search customer, technician, service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="relative sm:w-48">
          <Filter
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="w-full appearance-none rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Reviews List */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">All Reviews</h2>

          <span className="text-sm text-gray-500">
            {filteredReviews.length} results
          </span>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="rounded-xl border bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
              <MessageSquare className="text-blue-600" size={30} />
            </div>

            <h3 className="text-lg font-semibold text-gray-900">
              No Reviews Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No reviews match your search or filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.map((review) => {
              const technicianName =
                review.booking?.technician?.user?.name ||
                review.technicianProfile?.user?.name ||
                "Technician";

              return (
                <div
                  key={review.id}
                  className="rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="min-w-0 flex-1 space-y-3">
                      {/* Customer */}
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
                          {review.customer?.name?.charAt(0)?.toUpperCase() ||
                            "C"}
                        </div>

                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {review.customer?.name || "Customer"}
                          </h3>

                          <p className="text-xs text-gray-500">
                            {review.customer?.email}
                          </p>
                        </div>
                      </div>

                      {/* Service and Technician */}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-gray-500">Service</p>

                          <p className="mt-1 text-sm font-medium text-gray-800">
                            {review.booking?.service?.name || "Service"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">Technician</p>

                          <p className="mt-1 text-sm font-medium text-gray-800">
                            {technicianName}
                          </p>
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            size={17}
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

                        {new Date(review.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )}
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
