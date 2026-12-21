"use client";

import { useCallback, useEffect, useState } from "react";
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
} from "lucide-react";
import { toast } from "sonner";

export default function TechnicianBookingsPage() {
  const [bookings, setBookings] = useState<TechnicianBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getMyBookings();
      setBookings(data);
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to load bookings.";

      toast.error(message);
    } finally {
      setLoading(false);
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
        `Booking ${status.replace("_", " ").toLowerCase()} successfully!`,
      );

      await fetchBookings();
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to update booking status.";

      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusStyle = (status: BookingStatus) => {
    const styles: Record<BookingStatus, string> = {
      REQUESTED: "bg-yellow-100 text-yellow-700",
      ACCEPTED: "bg-blue-100 text-blue-700",
      DECLINED: "bg-red-100 text-red-700",
      PAID: "bg-purple-100 text-purple-700",
      IN_PROGRESS: "bg-indigo-100 text-indigo-700",
      COMPLETED: "bg-green-100 text-green-700",
      CANCELLED: "bg-gray-100 text-gray-700",
    };

    return styles[status];
  };

  const getStatusActions = (booking: TechnicianBooking) => {
    const isUpdating = updatingId === booking.id;

    if (booking.status === "REQUESTED") {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            disabled={isUpdating}
            onClick={() => handleStatusUpdate(booking.id, "ACCEPTED")}
            className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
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
            className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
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
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isUpdating ? "Updating..." : "Start Job"}
        </button>
      );
    }

    if (booking.status === "IN_PROGRESS") {
      return (
        <button
          disabled={isUpdating}
          onClick={() => handleStatusUpdate(booking.id, "COMPLETED")}
          className="rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
        >
          {isUpdating ? "Updating..." : "Complete Job"}
        </button>
      );
    }

    return <span className="text-sm text-gray-400">No actions available</span>;
  };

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
            Manage your customer booking requests and jobs.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Total Bookings",
            value: totalBookings,
            icon: CalendarDays,
            color: "text-blue-600 bg-blue-100",
          },
          {
            title: "Pending Requests",
            value: pendingBookings,
            icon: Clock,
            color: "text-yellow-600 bg-yellow-100",
          },
          {
            title: "Active Bookings",
            value: activeBookings,
            icon: BriefcaseBusiness,
            color: "text-indigo-600 bg-indigo-100",
          },
          {
            title: "Completed Jobs",
            value: completedBookings,
            icon: CheckCircle2,
            color: "text-green-600 bg-green-100",
          },
        ].map((item) => {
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

      {/* Booking List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">All Bookings</h2>
        </div>

        {bookings.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays className="mx-auto text-gray-300" size={45} />
            <h3 className="mt-4 text-lg font-semibold text-gray-700">
              No bookings found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              You have not received any booking requests yet.
            </p>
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
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {booking.customer.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {booking.customer.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {booking.service.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          ৳{booking.service.price.toLocaleString("en-BD")}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {new Date(booking.createdAt).toLocaleDateString(
                          "en-BD",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}
                        >
                          {booking.status.replace("_", " ")}
                        </span>
                      </td>

                      <td className="px-5 py-4">{getStatusActions(booking)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-4 p-4 md:hidden">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="space-y-4 rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {booking.service.name}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-blue-600">
                        ৳{booking.service.price.toLocaleString("en-BD")}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}
                    >
                      {booking.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <p className="flex items-center gap-2">
                      <UserRound size={16} />
                      {booking.customer.name}
                    </p>

                    <p className="flex items-center gap-2 break-all">
                      <Mail size={16} />
                      {booking.customer.email}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {new Date(booking.createdAt).toLocaleDateString("en-BD")}
                    </p>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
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
