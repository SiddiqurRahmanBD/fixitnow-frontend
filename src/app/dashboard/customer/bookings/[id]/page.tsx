"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  getCustomerBookingDetails,
  cancelCustomerBooking,
  type CustomerBooking,
  type CustomerBookingStatus,
} from "@/services/customer.service";
import { createCheckoutSession } from "@/services/payment.service";
import { createReview, type Review } from "@/services/review.service";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Mail,
  Wrench,
  CreditCard,
  ClipboardList,
  Loader2,
  XCircle,
  AlertCircle,
  CheckCircle2,
  Star,
  MessageSquare,
} from "lucide-react";

import { toast } from "sonner";

type BookingWithReview = CustomerBooking & {
  review?: Review | null;
};

const statusStyles: Record<CustomerBookingStatus, string> = {
  REQUESTED: "bg-yellow-100 text-yellow-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  DECLINED: "bg-red-100 text-red-700",
  PAID: "bg-purple-100 text-purple-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

const statusLabels: Record<CustomerBookingStatus, string> = {
  REQUESTED: "Pending",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  PAID: "Paid",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function CustomerBookingDetailsPage() {
  const params = useParams();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<BookingWithReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Review states
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBookingDetails = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getCustomerBookingDetails(bookingId);

      setBooking(data as BookingWithReview);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to load booking details!",
      );
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    fetchBookingDetails();
  }, [fetchBookingDetails]);

  const canCancel = booking
    ? ["REQUESTED", "ACCEPTED", "PAID"].includes(booking.status)
    : false;

  // Cancel booking
  const handleCancelBooking = async () => {
    if (!booking) return;

    try {
      setCancelling(true);

      await cancelCustomerBooking(booking.id);

      toast.success("Booking cancelled successfully!");
      setShowConfirm(false);

      await fetchBookingDetails();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to cancel booking!");
    } finally {
      setCancelling(false);
    }
  };

  // Stripe payment
  const handlePayment = async () => {
    if (!booking || booking.status !== "ACCEPTED") return;

    try {
      setPaying(true);

      const checkoutUrl = await createCheckoutSession(booking.id);

      if (!checkoutUrl) {
        throw new Error("Stripe checkout URL not found!");
      }

      window.location.href = checkoutUrl;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || error.message || "Payment failed!",
      );

      setPaying(false);
    }
  };

  // Submit review
  const handleSubmitReview = async () => {
    if (!booking) return;

    if (rating < 1 || rating > 5) {
      toast.error("Please select a star rating!");
      return;
    }

    if (!comment.trim()) {
      toast.error("Please write your review!");
      return;
    }

    try {
      setSubmittingReview(true);

      await createReview({
        bookingId: booking.id,
        rating,
        comment: comment.trim(),
      });

      toast.success("Review submitted successfully!");

      setRating(0);
      setComment("");

      await fetchBookingDetails();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit review!");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-blue-600" size={36} />
          <p className="mt-3 text-sm text-gray-500">
            Loading booking details...
          </p>
        </div>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-5">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500" size={45} />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Booking Not Found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Unable to find this booking or you are not authorized to view it.
          </p>

          <Link
            href="/dashboard/customer/bookings"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to My Bookings
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-7">
          <Link
            href="/dashboard/customer/bookings"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to My Bookings
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Booking Details
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Booking ID: #{booking.id}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${statusStyles[booking.status]}`}
            >
              {statusLabels[booking.status]}
            </span>
          </div>
        </div>

        {/* Booking Overview */}
        <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Service Information */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                <Wrench size={22} />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                Service Information
              </h2>
            </div>

            <h3 className="text-xl font-bold text-gray-900">
              {booking.service.name}
            </h3>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              {booking.service.description || "No description available."}
            </p>

            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-sm text-gray-500">Service Price</p>

              <p className="mt-1 text-2xl font-bold text-blue-600">
                ${booking.service.price}
              </p>
            </div>
          </div>

          {/* Technician Information */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
                <User size={22} />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                Technician Information
              </h2>
            </div>

            <h3 className="text-xl font-bold text-gray-900">
              {booking.technician.user.name}
            </h3>

            <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
              <Mail size={17} className="text-gray-400" />
              {booking.technician.user.email}
            </div>

            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-xs text-gray-400">Technician ID</p>

              <p className="mt-1 break-all text-sm font-medium text-gray-700">
                {booking.technician.id}
              </p>
            </div>
          </div>
        </div>

        {/* Booking Schedule */}
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <CalendarDays size={22} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Booking Schedule
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Booking Date</p>

              <p className="mt-2 flex items-center gap-2 font-semibold text-gray-800">
                <CalendarDays size={18} className="text-blue-500" />
                {formatDate(booking.bookingDate)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Time Slot</p>

              <p className="mt-2 flex items-center gap-2 font-semibold text-gray-800">
                <Clock size={18} className="text-blue-500" />
                {booking.timeSlot}
              </p>
            </div>
          </div>
        </div>

        {/* Booking Summary */}
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
              <ClipboardList size={22} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Booking Summary
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Booking ID</span>

              <span className="break-all text-right font-medium text-gray-800">
                {booking.id}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Created At</span>

              <span className="font-medium text-gray-800">
                {formatDate(booking.createdAt)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Booking Status</span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
              >
                {statusLabels[booking.status]}
              </span>
            </div>

            <div className="flex justify-between border-t border-gray-100 pt-4">
              <span className="flex items-center gap-2 font-semibold text-gray-700">
                <CreditCard size={18} />
                Total Amount
              </span>

              <span className="text-xl font-bold text-blue-600">
                ${booking.service.price}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Review */}
        {booking.status === "COMPLETED" && (
          <div className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-yellow-100 p-3 text-yellow-600">
                <MessageSquare size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Your Review
                </h2>
                <p className="text-sm text-gray-500">
                  Share your experience with this service.
                </p>
              </div>
            </div>

            {booking.review ? (
              <div className="rounded-lg border border-green-100 bg-green-50 p-5">
                <div className="mb-3 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={21}
                      className={
                        index < booking.review!.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}

                  <span className="ml-2 text-sm font-semibold text-gray-700">
                    {booking.review.rating}/5
                  </span>
                </div>

                <p className="text-sm leading-6 text-gray-700">
                  {booking.review.comment}
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-medium text-green-700">
                  <CheckCircle2 size={17} />
                  You have already reviewed this booking.
                </div>
              </div>
            ) : (
              <div>
                <label className="mb-3 block text-sm font-medium text-gray-700">
                  Your Rating
                </label>

                <div className="mb-5 flex items-center gap-2">
                  {Array.from({ length: 5 }).map((_, index) => {
                    const starValue = index + 1;

                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setRating(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${starValue} stars`}
                        className="transition hover:scale-110"
                      >
                        <Star
                          size={32}
                          className={
                            starValue <= (hoverRating || rating)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }
                        />
                      </button>
                    );
                  })}

                  <span className="ml-2 text-sm text-gray-500">
                    {rating > 0 ? `${rating}/5` : "Select rating"}
                  </span>
                </div>

                <label
                  htmlFor="reviewComment"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Write Your Review
                </label>

                <textarea
                  id="reviewComment"
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us about your experience..."
                  maxLength={1000}
                  className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-2 flex justify-between text-xs text-gray-400">
                  <span>Share your honest experience.</span>
                  <span>{comment.length}/1000</span>
                </div>

                <button
                  onClick={handleSubmitReview}
                  disabled={submittingReview || rating === 0 || !comment.trim()}
                  className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingReview ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Submitting Review...
                    </>
                  ) : (
                    <>
                      <Star size={17} />
                      Submit Review
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-gray-900">Manage Your Booking</h3>

            <p className="mt-1 text-sm text-gray-500">
              {booking.status === "ACCEPTED"
                ? "Your booking has been accepted. Complete your payment to proceed."
                : booking.status === "PAID"
                  ? "Your payment has been completed successfully."
                  : canCancel
                    ? "You can cancel this booking if you no longer need the service."
                    : "No further actions are available for this booking."}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Pay Now */}
            {booking.status === "ACCEPTED" && (
              <button
                onClick={handlePayment}
                disabled={paying}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paying ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <CreditCard size={17} />
                    Pay Now - ${booking.service.price}
                  </>
                )}
              </button>
            )}

            {/* Payment Completed */}
            {booking.status === "PAID" && (
              <div className="flex items-center justify-center gap-2 rounded-lg bg-green-50 px-5 py-3 text-sm font-semibold text-green-700">
                <CheckCircle2 size={18} />
                Payment Completed
              </div>
            )}

            {/* Cancel Booking */}
            {canCancel && (
              <button
                onClick={() => setShowConfirm(true)}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <XCircle size={17} />
                Cancel Booking
              </button>
            )}
          </div>
        </div>

        {/* Cancel Confirmation Modal */}
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <AlertCircle size={28} className="text-red-600" />
              </div>

              <h2 className="mt-4 text-center text-xl font-bold text-gray-900">
                Cancel Booking?
              </h2>

              <p className="mt-2 text-center text-sm leading-6 text-gray-500">
                Are you sure you want to cancel this booking? This action will
                change your booking status to Cancelled.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  disabled={cancelling}
                  className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Keep Booking
                </button>

                <button
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {cancelling ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    "Yes, Cancel"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
