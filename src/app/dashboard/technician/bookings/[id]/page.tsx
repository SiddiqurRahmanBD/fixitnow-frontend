"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  getMyBookings,
  type TechnicianBooking,
  type BookingStatus,
} from "@/services/technician.service";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Mail,
  BriefcaseBusiness,
  Wallet,
  Hash,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  CreditCard,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

const statusStyles: Record<BookingStatus, string> = {
  REQUESTED: "bg-yellow-100 text-yellow-700 border-yellow-200",
  ACCEPTED: "bg-blue-100 text-blue-700 border-blue-200",
  DECLINED: "bg-red-100 text-red-700 border-red-200",
  PAID: "bg-purple-100 text-purple-700 border-purple-200",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700 border-indigo-200",
  COMPLETED: "bg-green-100 text-green-700 border-green-200",
  CANCELLED: "bg-gray-100 text-gray-700 border-gray-200",
};

const formatStatus = (status: BookingStatus) => {
  return status.replaceAll("_", " ");
};

const formatDate = (date?: string) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getErrorMessage = (error: unknown, fallback: string): string => {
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

  return fallback;
};

export default function TechnicianBookingDetailsPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params.id;

  const [booking, setBooking] = useState<TechnicianBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBooking = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const bookings = await getMyBookings();

      const foundBooking = bookings.find((item) => item.id === bookingId);

      if (!foundBooking) {
        setBooking(null);
        setError("Booking not found or you do not have access to it.");
        return;
      }

      setBooking(foundBooking);
    } catch (err: unknown) {
      const message = getErrorMessage(err, "Failed to load booking details.");

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    void fetchBooking();
  }, [fetchBooking]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-blue-600" />
        <span className="ml-3 text-gray-500">Loading booking details...</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
        <AlertCircle size={45} className="mx-auto text-red-400" />

        <h2 className="mt-4 text-xl font-bold text-gray-900">
          Booking Not Found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {error || "The requested booking could not be found."}
        </p>

        <Link
          href="/dashboard/technician/bookings"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <ArrowLeft size={16} />
          Back to Bookings
        </Link>
      </div>
    );
  }

  const isCompleted = booking.status === "COMPLETED";
  const isDeclined = booking.status === "DECLINED";
  const isCancelled = booking.status === "CANCELLED";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/technician/bookings"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Bookings
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Booking Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View customer information and booking details.
          </p>
        </div>

        <button
          onClick={() => void fetchBooking()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Booking Overview */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-gray-500">Booking ID</p>

            <div className="mt-2 flex items-center gap-2">
              <Hash size={18} className="text-blue-600" />

              <p className="break-all text-sm font-semibold text-gray-900">
                {booking.id}
              </p>
            </div>

            <p className="mt-3 text-xs text-gray-500">
              Created on {formatDate(booking.createdAt)}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm text-gray-500">Booking Status</p>

            <span
              className={`inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold ${statusStyles[booking.status]}`}
            >
              {formatStatus(booking.status)}
            </span>
          </div>
        </div>
      </div>

      {/* Status Message */}
      {isCompleted && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 className="shrink-0 text-green-600" size={23} />

          <div>
            <h3 className="font-semibold text-green-800">Job Completed</h3>
            <p className="mt-1 text-sm text-green-700">
              You have successfully completed this booking.
            </p>
          </div>
        </div>
      )}

      {(isDeclined || isCancelled) && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <XCircle className="shrink-0 text-red-600" size={23} />

          <div>
            <h3 className="font-semibold text-red-800">
              Booking {formatStatus(booking.status)}
            </h3>
            <p className="mt-1 text-sm text-red-700">
              This booking is no longer active.
            </p>
          </div>
        </div>
      )}

      {/* Customer Information */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-2.5 text-blue-600">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Customer Information
            </h2>
            <p className="text-sm text-gray-500">
              Details of the customer who booked this service.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-gray-500">Customer Name</p>

            <p className="mt-2 flex items-center gap-2 font-semibold text-gray-900">
              <UserRound size={16} className="text-gray-400" />
              {booking.customer.name}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-500">Email Address</p>

            <a
              href={`mailto:${booking.customer.email}`}
              className="mt-2 flex items-center gap-2 break-all font-medium text-blue-600 hover:underline"
            >
              <Mail size={16} className="shrink-0" />
              {booking.customer.email}
            </a>
          </div>
        </div>
      </div>

      {/* Service Information */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-purple-100 p-2.5 text-purple-600">
            <BriefcaseBusiness size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Service Information
            </h2>
            <p className="text-sm text-gray-500">
              Details of the booked service.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-gray-500">Service Name</p>

            <h3 className="mt-1 text-lg font-bold text-gray-900">
              {booking.service.name}
            </h3>
          </div>

          {booking.service.description && (
            <div>
              <p className="text-xs font-medium text-gray-500">Description</p>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {booking.service.description}
              </p>
            </div>
          )}

          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs font-medium text-gray-500">Service Price</p>

            <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-blue-600">
              <Wallet size={21} />৳
              {booking.service.price.toLocaleString("en-BD")}
            </p>
          </div>
        </div>
      </div>

      {/* Booking Schedule */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-green-100 p-2.5 text-green-600">
            <CalendarDays size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Booking Schedule
            </h2>
            <p className="text-sm text-gray-500">
              Customer selected date and time.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-xs font-medium text-gray-500">Booking Date</p>

            <p className="mt-2 flex items-center gap-2 font-semibold text-gray-900">
              <CalendarDays size={18} className="text-blue-600" />
              {formatDate(booking.bookingDate)}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-xs font-medium text-gray-500">Time Slot</p>

            <p className="mt-2 flex items-center gap-2 font-semibold text-gray-900">
              <Clock size={18} className="text-blue-600" />
              {booking.timeSlot || "Not available"}
            </p>
          </div>
        </div>
      </div>

      {/* Booking Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-yellow-100 p-2.5 text-yellow-600">
            <CreditCard size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">Booking Summary</h2>
            <p className="text-sm text-gray-500">Overview of this booking.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-gray-500">Booking ID</span>

            <span className="max-w-[60%] break-all text-right text-sm font-medium text-gray-900">
              {booking.id}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-gray-500">Booking Created</span>

            <span className="text-right text-sm font-medium text-gray-900">
              {formatDate(booking.createdAt)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-gray-500">Current Status</span>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
            >
              {formatStatus(booking.status)}
            </span>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-semibold text-gray-900">
                Total Service Price
              </span>

              <span className="text-xl font-bold text-blue-600">
                ৳{booking.service.price.toLocaleString("en-BD")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <Link
          href="/dashboard/technician/bookings"
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <ArrowLeft size={17} />
          Back to All Bookings
        </Link>

        <button
          onClick={() => void fetchBooking()}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <RefreshCw size={17} />
          Refresh Details
        </button>
      </div>
    </div>
  );
}
