"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  getMyBookings,
  updateMyBookingStatus,
  type TechnicianBooking,
  type BookingStatus,
} from "@/services/technician.service";

import {
  CalendarDays,
  RefreshCw,
  UserRound,
  Mail,
  BriefcaseBusiness,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Search,
  Filter,
  Wrench,
  Wallet,
  Eye,
} from "lucide-react";

import { toast } from "sonner";

type StatusFilter = "ALL" | BookingStatus;

const statusFilters: StatusFilter[] = [
  "ALL",
  "REQUESTED",
  "ACCEPTED",
  "PAID",
  "IN_PROGRESS",
  "COMPLETED",
  "DECLINED",
  "CANCELLED",
];

const statusStyles: Record<BookingStatus, string> = {
  REQUESTED: "bg-yellow-100 text-yellow-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  DECLINED: "bg-red-100 text-red-700",
  PAID: "bg-purple-100 text-purple-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-700",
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

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status: BookingStatus) => {
  return status.replace("_", " ");
};

export default function TechnicianBookingsPage() {
  const [bookings, setBookings] = useState<TechnicianBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const fetchBookings = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      const data = await getMyBookings();
      setBookings(data);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to load bookings."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const handleStatusUpdate = async (
    bookingId: string,
    status: BookingStatus,
  ) => {
    try {
      setUpdatingId(bookingId);

      await updateMyBookingStatus(bookingId, status);

      toast.success(
        `Booking ${formatStatus(status).toLowerCase()} successfully!`,
      );

      await fetchBookings(false);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to update booking status."));
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusActions = (booking: TechnicianBooking) => {
    const isUpdating = updatingId === booking.id;

    if (booking.status === "REQUESTED") {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            disabled={isUpdating}
            onClick={() => handleStatusUpdate(booking.id, "ACCEPTED")}
            className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <CheckCircle2 size={15} />
            )}
            Accept
          </button>

          <button
            disabled={isUpdating}
            onClick={() => handleStatusUpdate(booking.id, "DECLINED")}
            className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <XCircle size={15} />
            Decline
          </button>
        </div>
      );
    }

    if (booking.status === "PAID") {
      return (
        <button
          disabled={isUpdating}
          onClick={() => handleStatusUpdate(booking.id, "IN_PROGRESS")}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUpdating ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Wrench size={15} />
          )}
          Start Job
        </button>
      );
    }

    if (booking.status === "IN_PROGRESS") {
      return (
        <button
          disabled={isUpdating}
          onClick={() => handleStatusUpdate(booking.id, "COMPLETED")}
          className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUpdating ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <CheckCircle2 size={15} />
          )}
          Complete Job
        </button>
      );
    }

    return (
      <span className="text-xs font-medium text-gray-400">
        No actions available
      </span>
    );
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesStatus =
        statusFilter === "ALL" || booking.status === statusFilter;

      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search ||
        booking.customer.name.toLowerCase().includes(search) ||
        booking.customer.email.toLowerCase().includes(search) ||
        booking.service.name.toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, searchTerm, statusFilter]);

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "REQUESTED",
  ).length;

  const activeBookings = bookings.filter(
    (booking) =>
      booking.status === "ACCEPTED" ||
      booking.status === "PAID" ||
      booking.status === "IN_PROGRESS",
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "COMPLETED",
  ).length;

  const summaryCards = [
    {
      title: "Total Bookings",
      value: totalBookings,
      icon: CalendarDays,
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
      icon: BriefcaseBusiness,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Completed Jobs",
      value: completedBookings,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <span className="ml-3 text-gray-500">Loading bookings...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Booking Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer requests and track your jobs.
          </p>
        </div>

        <button
          onClick={() => fetchBookings(false)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-lg p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filter */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search customer or service..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500" />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-52"
            >
              {statusFilters.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL" ? "All Statuses" : formatStatus(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Showing {filteredBookings.length} of {totalBookings} bookings
        </p>
      </div>

      {/* Booking List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">All Bookings</h2>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {filteredBookings.length} Results
          </span>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays className="mx-auto text-gray-300" size={45} />

            <h3 className="mt-4 text-lg font-semibold text-gray-700">
              No bookings found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {bookings.length === 0
                ? "You have not received any booking requests yet."
                : "Try changing your search or status filter."}
            </p>

            {(searchTerm || statusFilter !== "ALL") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                }}
                className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Customer</th>
                    <th className="px-5 py-4 font-semibold">Service</th>
                    <th className="px-5 py-4 font-semibold">Booking Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {booking.customer.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {booking.customer.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {booking.service.name}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                          <Wallet size={13} />৳
                          {booking.service.price.toLocaleString("en-BD")}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <CalendarDays size={15} className="text-gray-400" />
                          {formatDate(booking.createdAt)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
                        >
                          {formatStatus(booking.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/dashboard/technician/bookings/${booking.id}`}
                            className="flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                          >
                            <Eye size={15} />
                            Details
                          </Link>

                          {getStatusActions(booking)}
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
                  className="space-y-4 rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {booking.service.name}
                      </h3>

                      <p className="mt-1 text-sm font-semibold text-blue-600">
                        ৳{booking.service.price.toLocaleString("en-BD")}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
                    >
                      {formatStatus(booking.status)}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <p className="flex items-center gap-2">
                      <UserRound size={16} className="shrink-0" />
                      {booking.customer.name}
                    </p>

                    <p className="flex items-center gap-2 break-all">
                      <Mail size={16} className="shrink-0" />
                      {booking.customer.email}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} className="shrink-0" />
                      {formatDate(booking.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
                    <Link
                      href={`/dashboard/technician/bookings/${booking.id}`}
                      className="flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                    >
                      <Eye size={15} />
                      View Details
                    </Link>

                    {getStatusActions(booking)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
