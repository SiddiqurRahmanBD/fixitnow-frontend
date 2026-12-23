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
  Hash,
  ShieldCheck,
  Copy,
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

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatAmount = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response;

    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

const getPaymentStatus = (status: CustomerBookingStatus) => {
  if (status === "PAID" || status === "IN_PROGRESS" || status === "COMPLETED") {
    return {
      label: "Payment Completed",
      description: "Your payment has been successfully completed.",
      className: "bg-green-100 text-green-700",
      icon: CheckCircle2,
    };
  }

  if (status === "ACCEPTED") {
    return {
      label: "Payment Pending",
      description: "Your booking is accepted. Complete payment to proceed.",
      className: "bg-yellow-100 text-yellow-700",
      icon: Clock,
    };
  }

  if (status === "CANCELLED") {
    return {
      label: "Cancelled",
      description: "This booking has been cancelled.",
      className: "bg-gray-100 text-gray-600",
      icon: XCircle,
    };
  }

  if (status === "DECLINED") {
    return {
      label: "Not Applicable",
      description: "This booking was declined.",
      className: "bg-red-100 text-red-700",
      icon: AlertCircle,
    };
  }

  return {
    label: "Not Paid",
    description: "Payment will be available after technician acceptance.",
    className: "bg-gray-100 text-gray-600",
    icon: Clock,
  };
};

/* Booking Timeline */
const bookingTimeline = [
  {
    status: "REQUESTED",
    title: "Booking Requested",
    description: "Your booking request has been submitted.",
  },
  {
    status: "ACCEPTED",
    title: "Booking Accepted",
    description: "The technician has accepted your booking.",
  },
  {
    status: "PAID",
    title: "Payment Completed",
    description: "Your payment has been successfully completed.",
  },
  {
    status: "IN_PROGRESS",
    title: "Service In Progress",
    description: "The technician is working on your service.",
  },
  {
    status: "COMPLETED",
    title: "Service Completed",
    description: "Your service has been completed successfully.",
  },
] as const;

const getTimelineProgress = (status: CustomerBookingStatus) => {
  const statusOrder = [
    "REQUESTED",
    "ACCEPTED",
    "PAID",
    "IN_PROGRESS",
    "COMPLETED",
  ];

  return statusOrder.indexOf(status);
};

export default function CustomerBookingDetailsPage() {
  const params = useParams();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<BookingWithReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchBookingDetails = useCallback(async () => {
    if (!bookingId) return;

    try {
      setLoading(true);

      const data = await getCustomerBookingDetails(bookingId);

      setBooking(data as BookingWithReview);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to load booking details!"));
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    void fetchBookingDetails();
  }, [fetchBookingDetails]);

  const canCancel = booking
    ? ["REQUESTED", "ACCEPTED", "PAID"].includes(booking.status)
    : false;

  const paymentStatus = booking ? getPaymentStatus(booking.status) : null;

  const handleCopyBookingId = async () => {
    if (!booking) return;

    try {
      await navigator.clipboard.writeText(booking.id);
      toast.success("Booking ID copied!");
    } catch {
      toast.error("Unable to copy Booking ID.");
    }
  };

  const handleCancelBooking = async () => {
    if (!booking) return;

    try {
      setCancelling(true);

      await cancelCustomerBooking(booking.id);

      toast.success("Booking cancelled successfully!");
      setShowConfirm(false);

      await fetchBookingDetails();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to cancel booking!"));
    } finally {
      setCancelling(false);
    }
  };

  const handlePayment = async () => {
    if (!booking || booking.status !== "ACCEPTED") return;

    try {
      setPaying(true);

      const checkoutUrl = await createCheckoutSession(booking.id);

      if (!checkoutUrl) {
        throw new Error("Stripe checkout URL not found!");
      }

      window.location.href = checkoutUrl;
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Payment failed!"));
      setPaying(false);
    }
  };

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
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to submit review!"));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-blue-600" size={38} />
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
        <div className="max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500" size={48} />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Booking Not Found
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Unable to find this booking or you are not authorized to view it.
          </p>

          <Link
            href="/dashboard/customer/bookings"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to My Bookings
          </Link>
        </div>
      </main>
    );
  }

  const PaymentIcon = paymentStatus?.icon ?? CreditCard;

  const timelineProgress = getTimelineProgress(booking.status);

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-7">
          <Link
            href="/dashboard/customer/bookings"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to My Bookings
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <ShieldCheck size={22} className="text-green-600" />
                <span className="text-sm font-medium text-green-700">
                  Booking Information
                </span>
              </div>

              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Booking Details
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                View and manage your service booking.
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${statusStyles[booking.status]}`}
            >
              {statusLabels[booking.status]}
            </span>
          </div>
        </div>

        {/* Confirmation Card */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <CheckCircle2 size={22} />
                  <span className="text-sm font-medium text-blue-100">
                    Booking Reference
                  </span>
                </div>

                <h2 className="text-xl font-bold sm:text-2xl">
                  Your Booking Summary
                </h2>

                <p className="mt-2 text-sm text-blue-100">
                  Keep your booking ID for future reference.
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/15">
                <ClipboardList size={30} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 sm:p-8">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                <Hash size={15} />
                Booking ID
              </p>

              <div className="flex items-center gap-2">
                <p className="break-all text-sm font-semibold text-gray-800">
                  {booking.id}
                </p>

                <button
                  type="button"
                  onClick={handleCopyBookingId}
                  aria-label="Copy booking ID"
                  className="shrink-0 rounded-md p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                Booking Created
              </p>

              <p className="text-sm font-semibold text-gray-800">
                {formatDate(booking.createdAt)}
              </p>
            </div>
          </div>
        </section>

        {/* Status Cards */}
        <section className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Booking Status
                </p>

                <h3 className="mt-3 text-xl font-bold text-gray-900">
                  {statusLabels[booking.status]}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Current status of your booking.
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ClipboardList size={24} />
              </div>
            </div>

            <span
              className={`mt-5 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[booking.status]}`}
            >
              {statusLabels[booking.status]}
            </span>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Payment Status
                </p>

                <h3 className="mt-3 text-xl font-bold text-gray-900">
                  {paymentStatus?.label}
                </h3>

                <p className="mt-2 text-sm leading-5 text-gray-500">
                  {paymentStatus?.description}
                </p>
              </div>

              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <PaymentIcon size={24} />
              </div>
            </div>

            <span
              className={`mt-5 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${paymentStatus?.className}`}
            >
              {paymentStatus?.label}
            </span>
          </div>
        </section>

        {/* Booking Status Timeline */}
        <section className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h2 className="text-lg font-semibold text-gray-900">
              Booking Progress
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Track your service booking progress.
            </p>
          </div>

          {booking.status === "CANCELLED" || booking.status === "DECLINED" ? (
            <div
              className={`rounded-xl p-5 ${
                booking.status === "CANCELLED" ? "bg-gray-50" : "bg-red-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`rounded-full p-3 ${
                    booking.status === "CANCELLED"
                      ? "bg-gray-200 text-gray-600"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  <XCircle size={25} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    {booking.status === "CANCELLED"
                      ? "Booking Cancelled"
                      : "Booking Declined"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {booking.status === "CANCELLED"
                      ? "This booking has been cancelled."
                      : "The technician declined this booking request."}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative space-y-7">
              {bookingTimeline.map((step, index) => {
                const completed = index <= timelineProgress;
                const current = index === timelineProgress;

                return (
                  <div key={step.status} className="relative flex gap-4">
                    {index !== bookingTimeline.length - 1 && (
                      <div
                        className={`absolute left-[17px] top-10 h-[calc(100%+12px)] w-0.5 ${
                          index < timelineProgress
                            ? "bg-green-500"
                            : "bg-gray-200"
                        }`}
                      />
                    )}

                    <div
                      className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? "bg-green-100 text-green-600"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 size={21} />
                      ) : (
                        <div className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                      )}
                    </div>

                    <div className="flex-1 pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-sm font-semibold ${
                            completed ? "text-gray-900" : "text-gray-400"
                          }`}
                        >
                          {step.title}
                        </h3>

                        {current && (
                          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                            CURRENT
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-gray-500">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Service and Technician */}
        <section className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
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
                {formatAmount(booking.service.price)}
              </p>
            </div>
          </div>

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
              <span className="break-all">{booking.technician.user.email}</span>
            </div>

            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-xs text-gray-400">Technician ID</p>

              <p className="mt-1 break-all text-sm font-medium text-gray-700">
                {booking.technician.id}
              </p>
            </div>
          </div>
        </section>

        {/* Booking Schedule */}
        <section className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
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
        </section>

        {/* Payment Summary */}
        <section className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
              <CreditCard size={22} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Payment Summary
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Service</span>

              <span className="text-right font-medium text-gray-800">
                {booking.service.name}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Booking ID</span>

              <span className="max-w-[65%] break-all text-right font-medium text-gray-800">
                {booking.id}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Payment Status</span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStatus?.className}`}
              >
                {paymentStatus?.label}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-5">
              <span className="font-semibold text-gray-700">Total Amount</span>

              <span className="text-2xl font-bold text-blue-600">
                {formatAmount(booking.service.price)}
              </span>
            </div>
          </div>
        </section>

        {/* Customer Review */}
        {booking.status === "COMPLETED" && (
          <section className="mb-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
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
                  onChange={(event) => setComment(event.target.value)}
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
          </section>
        )}

        {/* Booking Actions */}
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <h3 className="font-semibold text-gray-900">
                Manage Your Booking
              </h3>

              <p className="mt-1 max-w-xl text-sm leading-6 text-gray-500">
                {booking.status === "ACCEPTED"
                  ? "Your booking has been accepted. Complete your payment to proceed."
                  : booking.status === "PAID"
                    ? "Your payment has been completed successfully."
                    : booking.status === "COMPLETED"
                      ? "Your service is completed. Thank you for choosing FixItNow!"
                      : canCancel
                        ? "You can cancel this booking if you no longer need the service."
                        : "No further actions are available for this booking."}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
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
                      Pay Now - {formatAmount(booking.service.price)}
                    </>
                  )}
                </button>
              )}

              {["PAID", "IN_PROGRESS", "COMPLETED"].includes(
                booking.status,
              ) && (
                <div className="flex items-center justify-center gap-2 rounded-lg bg-green-50 px-5 py-3 text-sm font-semibold text-green-700">
                  <CheckCircle2 size={18} />
                  Payment Completed
                </div>
              )}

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
        </section>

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
                  className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Keep Booking
                </button>

                <button
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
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
