"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getMyCustomerBookings,
  type CustomerBooking,
  type CustomerBookingStatus,
} from "@/services/customer.service";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  BriefcaseBusiness,
  RefreshCw,
  Loader2,
  UserRound,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function CustomerDashboardPage() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getMyCustomerBookings();
      setBookings(data);
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to load dashboard data.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const getStatusStyle = (status: CustomerBookingStatus) => {
    const styles: Record<CustomerBookingStatus, string> = {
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

  const recentBookings = bookings.slice(0, 5);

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
      <div className="flex min-h-[400px] items-center justify-center gap-3">
        <Loader2 size={28} className="animate-spin text-blue-600" />
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Customer Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Manage your home service bookings here.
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link
          href="/services"
          className="flex items-center justify-between rounded-xl bg-blue-600 p-5 text-white transition hover:bg-blue-700"
        >
          <div>
            <h3 className="text-lg font-semibold">Find a Service</h3>
            <p className="mt-1 text-sm text-blue-100">
              Explore available home services.
            </p>
          </div>

          <ArrowRight size={24} />
        </Link>

        <Link
          href="/dashboard/customer/bookings"
          className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 transition hover:bg-gray-50"
        >
          <div>
            <h3 className="text-lg font-semibold text-gray-900">My Bookings</h3>
            <p className="mt-1 text-sm text-gray-500">
              View and manage your bookings.
            </p>
          </div>

          <ArrowRight size={24} className="text-blue-600" />
        </Link>
      </div>

      {/* Recent Bookings */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">Recent Bookings</h2>
            <p className="mt-1 text-sm text-gray-500">
              Your latest service requests.
            </p>
          </div>

          <Link
            href="/dashboard/customer/bookings"
            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <CalendarDays size={42} className="mx-auto text-gray-300" />

            <h3 className="mt-3 font-semibold text-gray-700">
              No bookings yet
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Explore our services and book your first service.
            </p>

            <Link
              href="/services"
              className="mt-4 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Explore Services
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Service</th>
                    <th className="px-5 py-4 font-semibold">Technician</th>
                    <th className="px-5 py-4 font-semibold">Booking Date</th>
                    <th className="px-5 py-4 font-semibold">Price</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {recentBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {booking.service.name}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <UserRound size={16} />
                          {booking.technician.user.name}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {new Date(booking.bookingDate).toLocaleDateString(
                          "en-BD",
                        )}
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-800">
                        ৳{booking.service.price.toLocaleString("en-BD")}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}
                        >
                          {booking.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="space-y-3 rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900">
                      {booking.service.name}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}
                    >
                      {booking.status.replace("_", " ")}
                    </span>
                  </div>

                  <p className="flex items-center gap-2 text-sm text-gray-600">
                    <UserRound size={15} />
                    {booking.technician.user.name}
                  </p>

                  <p className="flex items-center gap-2 text-sm text-gray-600">
                    <CalendarDays size={15} />
                    {new Date(booking.bookingDate).toLocaleDateString("en-BD")}
                  </p>

                  <p className="font-semibold text-blue-600">
                    ৳{booking.service.price.toLocaleString("en-BD")}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
