"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Star,
  UserRound,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import axiosInstance from "@/lib/axios";
import {
  getSingleService,
  type Service,
  type ServiceAvailability,
} from "@/services/service.service";
import { createCustomerBooking } from "@/services/customer.service";
import { useAuth } from "@/app/(auth)/context/auth-context";

interface PendingBooking {
  serviceId: string;
  bookingDate: string;
  availabilityId: string;
}

const PENDING_BOOKING_KEY = "pendingBooking";

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const serviceId = params.id as string;

  const { user, loading: authLoading } = useAuth();

  const [service, setService] = useState<Service | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [bookingDate, setBookingDate] = useState("");
  const [selectedAvailability, setSelectedAvailability] =
    useState<ServiceAvailability | null>(null);

  // Get today's date in local timezone
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fetch service details
  const fetchService = useCallback(async () => {
    try {
      setPageLoading(true);

      const response = await getSingleService(serviceId);

      setService(response);
    } catch (error) {
      console.error("Failed to fetch service:", error);
      toast.error("Failed to load service details.");
    } finally {
      setPageLoading(false);
    }
  }, [serviceId]);

  useEffect(() => {
    if (serviceId) {
      fetchService();
    }
  }, [serviceId, fetchService]);

  // Restore previously selected date and time after login
  useEffect(() => {
    if (!service) return;

    const savedBooking = sessionStorage.getItem(PENDING_BOOKING_KEY);

    if (!savedBooking) return;

    try {
      const parsed: PendingBooking = JSON.parse(savedBooking);

      // Make sure the saved booking belongs to this service
      if (parsed.serviceId !== service.id) return;

      setBookingDate(parsed.bookingDate);

      const availability = service.technicianProfile?.availabilities?.find(
        (item) => item.id === parsed.availabilityId && item.isAvailable,
      );

      if (availability) {
        setSelectedAvailability(availability);
      } else {
        setSelectedAvailability(null);
        toast.warning(
          "Your previously selected time slot is no longer available.",
        );
      }
    } catch (error) {
      console.error("Failed to restore booking:", error);
      sessionStorage.removeItem(PENDING_BOOKING_KEY);
    }
  }, [service]);

  // Get available time slots
  const availableSlots =
    service?.technicianProfile?.availabilities?.filter(
      (availability) => availability.isAvailable,
    ) ?? [];

  // Handle booking
  const handleBooking = async () => {
    if (!service) return;

    if (authLoading) {
      toast.info("Checking your login status. Please wait...");
      return;
    }

    if (!bookingDate) {
      toast.error("Please select a booking date.");
      return;
    }

    if (!selectedAvailability) {
      toast.error("Please select an available time slot.");
      return;
    }

    // If user is not logged in, save booking information
    // and redirect to login page
    if (!user) {
      const pendingBooking: PendingBooking = {
        serviceId: service.id,
        bookingDate,
        availabilityId: selectedAvailability.id,
      };

      sessionStorage.setItem(
        PENDING_BOOKING_KEY,
        JSON.stringify(pendingBooking),
      );

      toast.info("Please login to continue your booking.");

      router.push(
        `/login?redirect=${encodeURIComponent(`/services/${service.id}`)}`,
      );

      return;
    }

    // Only CUSTOMER can book a service
    if (user.role !== "CUSTOMER") {
      toast.error("Only customers can book services.");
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

      // Clear pending booking after successful submission
      sessionStorage.removeItem(PENDING_BOOKING_KEY);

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
        )?.response?.data?.message || "Failed to create booking.";

      toast.error(message);
    } finally {
      setBookingLoading(false);
    }
  };

  // Loading state
  if (pageLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Service not found
  if (!service) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <Wrench className="mb-4 h-12 w-12 text-muted-foreground" />

        <h2 className="text-2xl font-bold">Service Not Found</h2>

        <p className="mt-2 text-muted-foreground">
          Sorry, this service could not be found.
        </p>

        <Link
          href="/services"
          className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-white transition hover:opacity-90"
        >
          Browse Services
        </Link>
      </div>
    );
  }

  const technician = service.technicianProfile;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          href="/services"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Services
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Section */}
          <div className="space-y-8 lg:col-span-2">
            {/* Service Information */}
            <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                {service.category?.name && (
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {service.category.name}
                  </span>
                )}

                <span className="inline-flex items-center gap-1 text-sm text-yellow-500">
                  <Star className="h-4 w-4 fill-current" />
                  {service.averageRating
                    ? service.averageRating.toFixed(1)
                    : "New"}
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {service.name}
              </h1>

              <p className="mt-5 leading-7 text-muted-foreground">
                {service.description}
              </p>

              <div className="mt-8 border-t pt-6">
                <p className="text-sm font-medium text-muted-foreground">
                  Service Price
                </p>

                <p className="mt-1 text-3xl font-bold text-primary">
                  ৳{service.price.toLocaleString("en-BD")}
                </p>
              </div>
            </div>

            {/* Technician Information */}
            <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
              <h2 className="mb-6 text-xl font-bold">Technician Information</h2>

              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <UserRound className="h-7 w-7 text-primary" />
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    {technician?.user?.name || "Professional Technician"}
                  </h3>

                  <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {technician?.location || "Location not specified"}
                  </p>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {technician?.experience || "Experience not specified"}{" "}
                    experience
                  </p>
                </div>
              </div>

              {/* Skills */}
              {technician?.skills && technician.skills.length > 0 && (
                <div className="mt-6 border-t pt-5">
                  <h3 className="mb-3 font-semibold">Skills</h3>

                  <div className="flex flex-wrap gap-2">
                    {technician.skills.map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-secondary px-3 py-1.5 text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Section: Booking */}
          <div>
            <div className="sticky top-24 rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-bold">Book This Service</h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Select your preferred date and available time slot.
              </p>

              {/* Booking Date */}
              <div className="mt-6">
                <label
                  htmlFor="bookingDate"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold"
                >
                  <CalendarDays className="h-4 w-4 text-primary" />
                  Select Date
                </label>

                <input
                  id="bookingDate"
                  type="date"
                  min={getTodayDate()}
                  value={bookingDate}
                  onChange={(event) => setBookingDate(event.target.value)}
                  className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {/* Available Time Slots */}
              <div className="mt-6">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <Clock className="h-4 w-4 text-primary" />
                  Available Time Slots
                </h3>

                {availableSlots.length === 0 ? (
                  <div className="rounded-lg bg-muted p-4 text-center text-sm text-muted-foreground">
                    No available time slots at the moment.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {availableSlots.map((availability) => {
                      const isSelected =
                        selectedAvailability?.id === availability.id;

                      return (
                        <button
                          key={availability.id}
                          type="button"
                          onClick={() => setSelectedAvailability(availability)}
                          className={`rounded-lg border px-3 py-3 text-sm font-medium transition ${
                            isSelected
                              ? "border-primary bg-primary text-white"
                              : "border-border bg-background hover:border-primary hover:bg-primary/5"
                          }`}
                        >
                          {availability.slot}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Booking Summary */}
              <div className="mt-6 rounded-xl bg-muted/60 p-4">
                <h3 className="mb-4 font-semibold">Booking Summary</h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Service</span>

                    <span className="text-right font-medium">
                      {service.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Date</span>

                    <span className="font-medium">
                      {bookingDate || "Not selected"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Time</span>

                    <span className="font-medium">
                      {selectedAvailability?.slot || "Not selected"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t pt-3">
                    <span className="font-semibold">Total</span>

                    <span className="text-lg font-bold text-primary">
                      ৳{service.price.toLocaleString("en-BD")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Booking Button */}
              <button
                type="button"
                onClick={handleBooking}
                disabled={
                  bookingLoading || authLoading || availableSlots.length === 0
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3.5 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bookingLoading || authLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {bookingLoading ? "Processing..." : "Checking Login..."}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    Book Now
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs text-muted-foreground">
                {user
                  ? "Your booking request will be submitted securely."
                  : "You need to login as a customer to book this service."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
