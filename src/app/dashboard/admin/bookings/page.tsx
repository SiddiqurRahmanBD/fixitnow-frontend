"use client";

import { useEffect, useState } from "react";
import { getAllBookings } from "@/services/admin.service";
import { CalendarDays, Search, RefreshCw, Eye, X } from "lucide-react";

interface Booking {
  id: string;
  status: string;
  createdAt: string;
  timeSlot?: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  technician: {
    user: {
      name: string;
      email: string;
    };
  } | null;
  service: {
    title?: string;
    name?: string;
  };
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllBookings();
      setBookings(data);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      setError("Failed to load bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    const searchValue = search.toLowerCase();

    return (
      booking.customer?.name?.toLowerCase().includes(searchValue) ||
      booking.customer?.email?.toLowerCase().includes(searchValue) ||
      booking.technician?.user?.name?.toLowerCase().includes(searchValue) ||
      booking.service?.title?.toLowerCase().includes(searchValue) ||
      booking.service?.name?.toLowerCase().includes(searchValue) ||
      booking.status?.toLowerCase().includes(searchValue)
    );
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-50 text-green-700";
      case "ACCEPTED":
      case "PAID":
        return "bg-blue-50 text-blue-700";
      case "IN_PROGRESS":
        return "bg-purple-50 text-purple-700";
      case "CANCELLED":
      case "DECLINED":
        return "bg-red-50 text-red-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Booking Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage all platform bookings.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <CalendarDays size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Bookings</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {loading ? "..." : bookings.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Completed Bookings</p>
          <h3 className="mt-2 text-2xl font-bold text-green-600">
            {loading
              ? "..."
              : bookings.filter((booking) => booking.status === "COMPLETED")
                  .length}
          </h3>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Search customer, technician, service, or status..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Booking Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">All Bookings</h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No bookings found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Technician</th>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        {booking.customer?.name || "N/A"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {booking.customer?.email || "N/A"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {booking.technician?.user?.name || "Not assigned"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {booking.technician?.user?.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {booking.service?.title || booking.service?.name || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                          booking.status,
                        )}`}
                      >
                        {booking.status.replace("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Booking Details
              </h2>

              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-gray-500">Booking ID</p>
                <p className="mt-1 break-all font-medium text-gray-900">
                  {selectedBooking.id}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Customer</p>
                <p className="mt-1 font-medium text-gray-900">
                  {selectedBooking.customer?.name}
                </p>
                <p className="text-gray-500">
                  {selectedBooking.customer?.email}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Technician</p>
                <p className="mt-1 font-medium text-gray-900">
                  {selectedBooking.technician?.user?.name || "Not assigned"}
                </p>
                <p className="text-gray-500">
                  {selectedBooking.technician?.user?.email || ""}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Service</p>
                <p className="mt-1 font-medium text-gray-900">
                  {selectedBooking.service?.title ||
                    selectedBooking.service?.name ||
                    "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Booking Status</p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                    selectedBooking.status,
                  )}`}
                >
                  {selectedBooking.status.replace("_", " ")}
                </span>
              </div>

              <div>
                <p className="text-gray-500">Created At</p>
                <p className="mt-1 font-medium text-gray-900">
                  {new Date(selectedBooking.createdAt).toLocaleString()}
                </p>
              </div>

              {selectedBooking.timeSlot && (
                <div>
                  <p className="text-gray-500">Time Slot</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {selectedBooking.timeSlot}
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="mt-6 w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
