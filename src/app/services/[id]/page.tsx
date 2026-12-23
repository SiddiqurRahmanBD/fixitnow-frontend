"use client";

import { useEffect, useMemo, useState } from "react";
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
  ShieldCheck,
  ArrowRight,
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

  // Today's date
  const todayString = useMemo(() => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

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
        console.error("Failed to load service:", err);

        if (isMounted) {
          setError("Unable to load service details. Please try again.");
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

  const technician = service?.technicianProfile;
  const technicianName = technician?.user?.name || "Technician";

  // Available slots
  const availableSlots = useMemo(() => {
    return (
      technician?.availabilities?.filter(
        (availability) => availability.isAvailable,
      ) || []
    );
  }, [technician]);

  // Convert timestamp to local YYYY-MM-DD
  const getLocalDate = (value: string) => {
    const date = new Date(value);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Check availability for selected date
  const selectedDateSlots = useMemo(() => {
    if (!bookingDate) return [];

    return availableSlots.filter((slot) => {
      const startDate = getLocalDate(slot.startTime);
      const endDate = getLocalDate(slot.endTime);

      return bookingDate >= startDate && bookingDate <= endDate;
    });
  }, [bookingDate, availableSlots]);

  // Format date
  const formatDate = (value: string) => {
    return new Date(value).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Format time
  const formatTime = (value: string) => {
    return new Date(value).toLocaleTimeString("en-BD", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Date change
  const handleDateChange = (value: string) => {
    setBookingDate(value);
    setSelectedAvailability(null);
  };

  // Booking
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

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-gray-500">
            Loading service details...
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (error || !service) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="rounded-full bg-red-50 p-5">
          <AlertCircle className="h-10 w-10 text-red-500" />
        </div>

        <h2 className="mt-5 text-2xl font-bold text-gray-900">
          Service Not Found
        </h2>

        <p className="mt-2 max-w-md text-sm text-gray-500">
          {error || "This service may have been removed."}
        </p>

        <Link
          href="/services"
          className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Browse Services
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Back Button */}
        <Link
          href="/services"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Services
        </Link>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          {/* LEFT CONTENT */}
          <div className="space-y-7 lg:col-span-2">
            {/* Service Overview */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-10 text-white sm:px-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-semibold backdrop-blur">
                    {service.category?.name || "General Service"}
                  </span>

                  <div className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                    <Star
                      size={17}
                      className="fill-yellow-400 text-yellow-400"
                    />

                    {service.averageRating
                      ? service.averageRating.toFixed(1)
                      : "New"}
                  </div>
                </div>

                <h1 className="text-3xl font-extrabold sm:text-4xl">
                  {service.name}
                </h1>

                <p className="mt-4 max-w-2xl leading-7 text-blue-100">
                  {service.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 sm:p-8">
                {/* Category */}
                <InfoItem
                  icon={<BriefcaseBusiness size={21} />}
                  label="Category"
                  value={service.category?.name || "General"}
                  color="blue"
                />

                {/* Location */}
                <InfoItem
                  icon={<MapPin size={21} />}
                  label="Location"
                  value={technician?.location || "Not specified"}
                  color="green"
                />

                {/* Experience */}
                <InfoItem
                  icon={<Clock size={21} />}
                  label="Experience"
                  value={
                    technician?.experience
                      ? `${technician.experience} years`
                      : "Not specified"
                  }
                  color="purple"
                />

                {/* Technician */}
                <InfoItem
                  icon={<UserRound size={21} />}
                  label="Service Provider"
                  value={technicianName}
                  color="orange"
                />
              </div>
            </section>

            {/* Technician Profile */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <UserRound size={32} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Professional Technician
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    {technicianName}
                  </h2>

                  <div className="mt-1 flex items-center gap-1 text-xs font-medium text-green-600">
                    <ShieldCheck size={14} />
                    Verified profile information
                  </div>
                </div>
              </div>

              {/* Skills */}
              <div className="mt-8">
                <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                  <Wrench size={18} className="text-blue-600" />
                  Professional Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {technician?.skills?.length ? (
                    technician.skills.map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No skills added yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Experience */}
              <div className="mt-7 rounded-xl bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <BriefcaseBusiness className="text-blue-600" size={22} />

                  <div>
                    <p className="text-xs text-gray-500">Work Experience</p>

                    <p className="font-bold text-gray-900">
                      {technician?.experience
                        ? `${technician.experience} years of experience`
                        : "Experience not specified"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Availability Information */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <CalendarDays size={23} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Technician Availability
                  </h2>

                  <p className="text-sm text-gray-500">
                    Available working schedules
                  </p>
                </div>
              </div>

              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {availableSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900">
                          {slot.slot}
                        </span>

                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                          Available
                        </span>
                      </div>

                      <div className="mt-3 space-y-2 text-sm text-gray-500">
                        <p>
                          <span className="font-medium text-gray-700">
                            From:
                          </span>{" "}
                          {formatDate(slot.startTime)}
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">To:</span>{" "}
                          {formatDate(slot.endTime)}
                        </p>

                        <p>
                          <span className="font-medium text-gray-700">
                            Time:
                          </span>{" "}
                          {formatTime(slot.startTime)} -{" "}
                          {formatTime(slot.endTime)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-orange-50 p-5 text-sm text-orange-700">
                  This technician has not added any available schedules yet.
                </div>
              )}
            </section>
          </div>

          {/* RIGHT SIDE - BOOKING */}
          <aside className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
              {/* Price */}
              <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white">
                <p className="text-sm font-medium text-blue-100">
                  Service Price
                </p>

                <h2 className="mt-2 text-4xl font-extrabold">
                  ৳{service.price.toLocaleString("en-BD")}
                </h2>

                <p className="mt-2 text-xs text-blue-100">
                  Professional service pricing
                </p>
              </div>

              <div className="space-y-6 p-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Book This Service
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Select your preferred date and schedule.
                  </p>
                </div>

                {/* Date */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <CalendarDays size={17} className="text-blue-600" />
                    Booking Date
                  </label>

                  <input
                    type="date"
                    min={todayString}
                    value={bookingDate}
                    onChange={(event) => handleDateChange(event.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                {/* Slots */}
                {bookingDate && (
                  <div>
                    <label className="mb-3 block text-sm font-semibold text-gray-700">
                      Available Time Slots
                    </label>

                    {selectedDateSlots.length > 0 ? (
                      <div className="space-y-3">
                        {selectedDateSlots.map((slot) => {
                          const isSelected =
                            selectedAvailability?.id === slot.id;

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setSelectedAvailability(slot)}
                              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                                isSelected
                                  ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                                  : "border-gray-200 hover:border-blue-400"
                              }`}
                            >
                              <div>
                                <p className="font-bold text-gray-900">
                                  {slot.slot}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {formatTime(slot.startTime)} -{" "}
                                  {formatTime(slot.endTime)}
                                </p>
                              </div>

                              {isSelected && (
                                <CheckCircle2
                                  size={21}
                                  className="text-blue-600"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl bg-orange-50 p-4 text-sm text-orange-700">
                        No available schedules for this date. Please select
                        another date.
                      </div>
                    )}
                  </div>
                )}

                {/* No Availability */}
                {availableSlots.length === 0 && (
                  <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    This technician currently has no available schedules.
                  </div>
                )}

                {/* Booking Summary */}
                {bookingDate && selectedAvailability && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                    <h4 className="mb-4 font-bold text-blue-900">
                      Booking Summary
                    </h4>

                    <div className="space-y-3 text-sm text-blue-800">
                      <div className="flex justify-between gap-3">
                        <span>Service</span>

                        <span className="text-right font-semibold">
                          {service.name}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span>Date</span>

                        <span className="font-semibold">
                          {new Date(
                            `${bookingDate}T12:00:00`,
                          ).toLocaleDateString("en-BD")}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span>Schedule</span>

                        <span className="font-semibold">
                          {selectedAvailability.slot}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span>Technician</span>

                        <span className="text-right font-semibold">
                          {technicianName}
                        </span>
                      </div>

                      <div className="flex justify-between border-t border-blue-200 pt-3">
                        <span className="font-bold">Total Price</span>

                        <span className="text-lg font-extrabold">
                          ৳{service.price.toLocaleString("en-BD")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Booking Button */}
                <button
                  type="button"
                  onClick={handleBooking}
                  disabled={
                    bookingLoading ||
                    !bookingDate ||
                    !selectedAvailability ||
                    availableSlots.length === 0
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  {bookingLoading ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Confirm Booking
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-center text-xs text-gray-500">
                  <ShieldCheck size={15} className="text-green-600" />
                  Secure booking request
                </div>

                <p className="text-center text-xs leading-5 text-gray-400">
                  Your booking request will be submitted for technician
                  approval.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

// Reusable Information Item
function InfoItem({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: "blue" | "green" | "purple" | "orange";
}) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="flex items-center gap-4">
      <div className={`rounded-xl p-3 ${colorClasses[color]}`}>{icon}</div>

      <div>
        <p className="text-xs text-gray-500">{label}</p>

        <p className="mt-1 font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
