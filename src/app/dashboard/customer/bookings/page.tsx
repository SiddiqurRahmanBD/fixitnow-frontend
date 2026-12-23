"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  getMyCustomerBookings,
  cancelCustomerBooking,
  type CustomerBooking,
  type CustomerBookingStatus,
} from "@/services/booking.service";

import {
  CalendarDays,
  Clock,
  User,
  Wrench,
  Search,
  RefreshCw,
  XCircle,
  Loader2,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  Eye,
  RotateCcw,
} from "lucide-react";

import { toast } from "sonner";
import axios from "axios";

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
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-BD").format(price);
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }

  return fallback;
};

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] =
    useState<CustomerBooking | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchBookings = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setLoadError(null);

      const data = await getMyCustomerBookings();

      setBookings(data);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Failed to load bookings!");

      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    try {
      setCancellingId(selectedBooking.id);

      await cancelCustomerBooking(selectedBooking.id);

      toast.success("Booking cancelled successfully!");

      setSelectedBooking(null);

      await fetchBookings(false);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to cancel booking!"));
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      booking.service.name.toLowerCase().includes(search) ||
      booking.technician.user.name.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "ALL" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "REQUESTED",
  ).length;

  const activeBookings = bookings.filter((booking) =>
    ["ACCEPTED", "PAID", "IN_PROGRESS"].includes(booking.status),
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "COMPLETED",
  ).length;

  const canCancel = (status: CustomerBookingStatus) => {
    return ["REQUESTED", "ACCEPTED", "PAID"].includes(status);
  };

  const summaryCards = [
    {
      title: "Total Bookings",
      value: totalBookings,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Requests",
      value: pendingBookings,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Active Bookings",
      value: activeBookings,
      icon: AlertCircle,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Completed",
      value: completedBookings,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              My Bookings
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage and track all your service bookings.
            </p>
          </div>

          <button
            onClick={() => void fetchBookings(false)}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{item.title}</p>

                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                      {item.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Booking List */}
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                All Bookings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                View and manage your service requests.
              </p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Search service or technician..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="ALL">All Status</option>
                <option value="REQUESTED">Pending</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="PAID">Paid</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="DECLINED">Declined</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="animate-spin text-blue-600" size={35} />

              <p className="mt-3 text-sm text-gray-500">
                Loading your bookings...
              </p>
            </div>
          ) : loadError ? (
            /* Error State */
            <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
              <AlertCircle size={40} className="text-red-500" />

              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                Unable to load bookings
              </h3>

              <p className="mt-2 text-sm text-gray-500">{loadError}</p>

              <button
                onClick={() => void fetchBookings()}
                className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                <RotateCcw size={16} />
                Try Again
              </button>
            </div>
          ) : filteredBookings.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
              <div className="rounded-full bg-gray-100 p-5">
                <ClipboardList size={35} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                No bookings found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                {bookings.length === 0
                  ? "You haven't booked any services yet."
                  : "No bookings match your search or selected filter."}
              </p>

              {bookings.length > 0 && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("ALL");
                  }}
                  className="mt-4 text-sm font-medium text-blue-600 hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Service</th>
                      <th className="px-6 py-4">Technician</th>
                      <th className="px-6 py-4">Date & Time</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">
                            {booking.service.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {booking.id.slice(0, 8)}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <p className="flex items-center gap-2 text-sm text-gray-700">
                            <User size={15} className="text-gray-400" />
                            {booking.technician.user.name}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <p className="flex items-center gap-2 text-sm text-gray-700">
                            <CalendarDays size={15} className="text-gray-400" />
                            {formatDate(booking.bookingDate)}
                          </p>

                          <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                            <Clock size={14} />
                            {booking.timeSlot}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                          ৳{formatPrice(booking.service.price)}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
                          >
                            {statusLabels[booking.status]}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/dashboard/customer/bookings/${booking.id}`}
                              className="flex items-center gap-1.5 text-sm font-medium text-blue-600 transition hover:text-blue-800"
                            >
                              <Eye size={16} />
                              Details
                            </Link>

                            {canCancel(booking.status) && (
                              <button
                                onClick={() => setSelectedBooking(booking)}
                                className="flex items-center gap-1.5 text-sm font-medium text-red-600 transition hover:text-red-800"
                              >
                                <XCircle size={16} />
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-4 p-4 md:hidden">
                {filteredBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {booking.service.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-400">
                          #{booking.id.slice(0, 8)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
                      >
                        {statusLabels[booking.status]}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3 text-sm text-gray-600">
                      <p className="flex items-center gap-2">
                        <Wrench size={16} className="text-gray-400" />
                        {booking.technician.user.name}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-gray-400" />
                        {formatDate(booking.bookingDate)}
                      </p>

                      <p className="flex items-center gap-2">
                        <Clock size={16} className="text-gray-400" />
                        {booking.timeSlot}
                      </p>

                      <p className="font-semibold text-gray-900">
                        ৳{formatPrice(booking.service.price)}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-col gap-2">
                      <Link
                        href={`/dashboard/customer/bookings/${booking.id}`}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                      >
                        <Eye size={16} />
                        View Booking Details
                      </Link>

                      {canCancel(booking.status) && (
                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <XCircle size={16} />
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {!loading && !loadError && filteredBookings.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
              Showing {filteredBookings.length} of {totalBookings} bookings
            </div>
          )}
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget && !cancellingId) {
              setSelectedBooking(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <AlertCircle size={28} className="text-red-600" />
            </div>

            <h2 className="mt-4 text-center text-xl font-bold text-gray-900">
              Cancel Booking?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              Are you sure you want to cancel your booking for{" "}
              <span className="font-semibold text-gray-800">
                {selectedBooking.service.name}
              </span>
              ? This action will change your booking status to Cancelled.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedBooking(null)}
                disabled={cancellingId !== null}
                className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                onClick={() => void handleCancelBooking()}
                disabled={cancellingId !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {cancellingId === selectedBooking.id ? (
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
    </main>
  );
}
