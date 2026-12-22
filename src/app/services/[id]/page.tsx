"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Star,
  UserRound,
  BriefcaseBusiness,
  Clock,
  Wrench,
  Loader2,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import {
  getSingleService,
  type Service,
  type ServiceAvailability,
} from "@/services/service.service";

import { createCustomerBooking } from "@/services/customer.service";

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const serviceId = params.id as string;

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [bookingDate, setBookingDate] = useState("");
  const [selectedAvailability, setSelectedAvailability] =
    useState<ServiceAvailability | null>(null);

  const [bookingLoading, setBookingLoading] = useState(false);

  // Get today's date in local timezone
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Fetch Service Details
  useEffect(() => {
    let isMounted = true;

    const fetchServiceDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSingleService(serviceId);

        if (isMounted) {
          setService(data);
        }
      } catch (err) {
        console.error("Failed to load service details:", err);

        if (isMounted) {
          setError("Failed to load service details. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (serviceId) {
      fetchServiceDetails();
    }

    return () => {
      isMounted = false;
    };
  }, [serviceId]);

  // Get available slots
  const availableSlots =
    service?.technicianProfile?.availabilities?.filter(
      (item) => item.isAvailable,
    ) || [];

  // Find available slots for selected date
  const selectedDateSlots = bookingDate
    ? availableSlots.filter((item) => {
        const date = new Date(`${bookingDate}T12:00:00`);

        const dayName = date.toLocaleDateString("en-US", {
          weekday: "long",
        });

        return item.slot.toLowerCase() === dayName.toLowerCase();
      })
    : [];

  // Format time
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-BD", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Handle Date Change
  const handleDateChange = (value: string) => {
    setBookingDate(value);
    setSelectedAvailability(null);
  };

  // Handle Booking
  const handleBooking = async () => {
    if (!service) return;

    if (!bookingDate) {
      toast.error("Please select a booking date.");
      return;
    }

    if (!selectedAvailability) {
      toast.error("Please select an available time slot.");
      return;
    }

    try {
      setBookingLoading(true);

      await createCustomerBooking({
        technicianProfileId: service.technicianProfileId,
        serviceId: service.id,
        bookingDate,
        timeSlot: selectedAvailability.slot,
      });

      toast.success("Booking request submitted successfully!");

      router.push("/dashboard/customer/bookings");
    } catch (error: unknown) {
      console.error("Booking failed:", error);

      const message =
        (
          error as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }
        ).response?.data?.message || "Failed to create booking.";

      toast.error(message);
    } finally {
      setBookingLoading(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  // Error State
  if (error || !service) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="mb-4 h-12 w-12 text-red-500" />

        <h2 className="text-xl font-bold text-gray-900">Service Not Found</h2>

        <p className="mt-2 text-sm text-gray-500">
          {error || "This service may have been removed."}
        </p>

        <Link
          href="/services"
          className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  const technician = service.technicianProfile;
  const technicianUser = technician?.user;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Side */}
          <div className="space-y-6 lg:col-span-2">
            {/* Service Information */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
                  {service.category?.name || "General Service"}
                </span>

                <div className="flex items-center gap-1 text-sm font-medium text-yellow-600">
                  <Star size={17} className="fill-yellow-400" />
                  {service.averageRating?.toFixed(1) || "0.0"}
                  <span className="text-gray-400">(Rating)</span>
                </div>
              </div>

              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {service.name}
              </h1>

              <p className="mt-4 leading-7 text-gray-600">
                {service.description}
              </p>

              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="mb-4 text-lg font-bold text-gray-900">
                  Service Information
                </h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                      <BriefcaseBusiness size={20} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Category</p>
                      <p className="font-semibold text-gray-800">
                        {service.category?.name || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-green-50 p-3 text-green-600">
                      <MapPin size={20} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="font-semibold text-gray-800">
                        {technician?.location || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
                      <Clock size={20} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Experience</p>
                      <p className="font-semibold text-gray-800">
                        {technician?.experience || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
                      <Wrench size={20} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Technician</p>
                      <p className="font-semibold text-gray-800">
                        {technicianUser?.name || "Not available"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Technician Information */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-full bg-blue-50 p-3 text-blue-600">
                  <UserRound size={25} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Technician Information
                  </h2>

                  <p className="text-sm text-gray-500">
                    Service provider details
                  </p>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                {technicianUser?.name || "Technician"}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {technicianUser?.email || "Email not available"}
              </p>

              {technician?.bio && (
                <p className="mt-4 leading-7 text-gray-600">{technician.bio}</p>
              )}

              <div className="mt-5">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {technician?.skills?.length ? (
                    technician.skills.map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-500">
                      No skills added yet.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Booking Card */}
          <div>
            <div className="sticky top-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">Service Price</p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                ৳{service.price.toLocaleString("en-BD")}
              </h2>

              <div className="my-6 border-t border-gray-100" />

              {/* Booking Form */}
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-gray-900">
                  Book This Service
                </h3>

                {/* Date Selection */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <CalendarDays size={17} />
                    Select Booking Date
                  </label>

                  <input
                    type="date"
                    min={todayString}
                    value={bookingDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Available Slots */}
                {bookingDate && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Available Time Slots
                    </label>

                    {selectedDateSlots.length > 0 ? (
                      <div className="space-y-2">
                        {selectedDateSlots.map((slot) => {
                          const isSelected =
                            selectedAvailability?.id === slot.id;

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setSelectedAvailability(slot)}
                              className={`flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm transition ${
                                isSelected
                                  ? "border-blue-600 bg-blue-50 text-blue-700"
                                  : "border-gray-200 hover:border-blue-400"
                              }`}
                            >
                              <div>
                                <p className="font-semibold">{slot.slot}</p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {formatTime(slot.startTime)} -{" "}
                                  {formatTime(slot.endTime)}
                                </p>
                              </div>

                              {isSelected && <CheckCircle2 size={19} />}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
                        No available slots for this day. Please select another
                        date.
                      </div>
                    )}
                  </div>
                )}

                {/* No Availability */}
                {availableSlots.length === 0 && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    This technician has not added any available slots yet.
                  </div>
                )}

                {/* Booking Summary */}
                {bookingDate && selectedAvailability && (
                  <div className="rounded-xl bg-blue-50 p-4">
                    <h4 className="mb-3 font-semibold text-blue-900">
                      Booking Summary
                    </h4>

                    <div className="space-y-2 text-sm text-blue-800">
                      <div className="flex justify-between gap-2">
                        <span>Service</span>
                        <span className="text-right font-semibold">
                          {service.name}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span>Date</span>
                        <span className="font-semibold">
                          {new Date(
                            `${bookingDate}T12:00:00`,
                          ).toLocaleDateString("en-BD", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span>Time</span>
                        <span className="font-semibold">
                          {formatTime(selectedAvailability.startTime)} -{" "}
                          {formatTime(selectedAvailability.endTime)}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span>Technician</span>
                        <span className="font-semibold">
                          {technicianUser?.name}
                        </span>
                      </div>

                      <div className="flex justify-between border-t border-blue-200 pt-3">
                        <span className="font-semibold">Total Price</span>
                        <span className="text-lg font-bold">
                          ৳{service.price.toLocaleString("en-BD")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Confirm Booking */}
                <button
                  onClick={handleBooking}
                  disabled={
                    bookingLoading ||
                    !bookingDate ||
                    !selectedAvailability ||
                    availableSlots.length === 0
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  {bookingLoading ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CalendarDays size={19} />
                      Confirm Booking
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-gray-500">
                  Your booking will be submitted as a pending request.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
