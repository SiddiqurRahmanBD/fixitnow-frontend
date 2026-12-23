"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  MapPin,
  Star,
  BriefcaseBusiness,
  Wrench,
  Loader2,
  UserRound,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

import {
  getSingleTechnician,
  type PublicTechnician,
} from "@/services/technician.service";

const formatPrice = (price: number) => {
  return `৳${Number(price || 0).toLocaleString("en-US")}`;
};

export default function TechnicianProfilePage() {
  const params = useParams<{ id: string }>();
  const technicianId = params.id;

  const [technician, setTechnician] = useState<PublicTechnician | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!technicianId) return;

    const timer = setTimeout(() => {
      const fetchProfile = async () => {
        try {
          setLoading(true);
          setError("");

          const data = await getSingleTechnician(technicianId);
          setTechnician(data);
        } catch (err) {
          console.error("Failed to load technician profile:", err);
          setError("Unable to load technician profile. Please try again.");
        } finally {
          setLoading(false);
        }
      };

      fetchProfile();
    }, 0);

    return () => clearTimeout(timer);
  }, [technicianId]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-blue-600" size={42} />
          <p className="mt-4 text-sm text-slate-500">
            Loading technician profile...
          </p>
        </div>
      </main>
    );
  }

  if (error || !technician) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500" size={45} />

          <h2 className="mt-4 text-xl font-bold text-slate-800">
            Profile Not Available
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "This technician profile could not be found."}
          </p>

          <Link
            href="/technicians"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Technicians
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-900 px-4 py-14 text-white md:py-20">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/technicians"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-blue-100 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Technicians
          </Link>

          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-white/20 bg-white/10 text-4xl font-bold text-white">
              {technician.user?.name?.charAt(0).toUpperCase() || "T"}
            </div>

            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                <CheckCircle2 size={14} />
                Professional Technician
              </div>

              <h1 className="text-3xl font-extrabold md:text-4xl">
                {technician.user?.name || "Technician"}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-blue-100">
                <span className="flex items-center gap-1.5">
                  <MapPin size={16} />
                  {technician.location || "Location not specified"}
                </span>

                <span className="flex items-center gap-1.5">
                  <Star size={16} className="fill-amber-400 text-amber-400" />
                  {Number(technician.averageRating || 0).toFixed(1)} Rating
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Profile Content */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Content */}
          <div className="space-y-8 lg:col-span-2">
            {/* Overview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-800">
                About Technician
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {technician.user?.name || "This technician"} is a professional
                service provider with {technician.experience || "unspecified"}{" "}
                of experience. Explore the skills and services below to find the
                right professional for your needs.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-blue-600">
                    <BriefcaseBusiness size={20} />
                    <span className="text-sm font-medium">Experience</span>
                  </div>

                  <p className="mt-2 text-lg font-bold text-slate-800">
                    {technician.experience || "Not specified"}
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 p-4">
                  <div className="flex items-center gap-2 text-amber-600">
                    <Star size={20} />
                    <span className="text-sm font-medium">Average Rating</span>
                  </div>

                  <p className="mt-2 text-lg font-bold text-slate-800">
                    {Number(technician.averageRating || 0).toFixed(1)} / 5.0
                  </p>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800">
                <Wrench className="text-blue-600" size={21} />
                Professional Skills
              </h2>

              {technician.skills?.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  {technician.skills.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-400">
                  No skills have been added yet.
                </p>
              )}
            </div>

            {/* Services */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800">
                <BriefcaseBusiness className="text-blue-600" size={21} />
                Available Services
              </h2>

              {technician.services?.length > 0 ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {technician.services.map((service) => (
                    <div
                      key={service.id}
                      className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-300 hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-slate-800">
                            {service.name}
                          </h3>

                          {service.category?.name && (
                            <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
                              {service.category.name}
                            </span>
                          )}
                        </div>

                        <Wrench className="shrink-0 text-blue-500" size={21} />
                      </div>

                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                        {service.description || "Professional home service."}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-xs text-slate-500">
                          Service Price
                        </span>

                        <span className="font-bold text-blue-600">
                          {formatPrice(service.price)}
                        </span>
                      </div>

                      <Link
                        href={`/services/${service.id}`}
                        className="mt-4 flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        View Service
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-400">
                  No services are currently available.
                </p>
              )}
            </div>

            {/* Availability */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800">
                <Clock className="text-blue-600" size={21} />
                Available Time Slots
              </h2>

              {technician.availabilities?.filter(
                (availability) => availability.isAvailable,
              ).length ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {technician.availabilities
                    .filter((availability) => availability.isAvailable)
                    .map((availability) => (
                      <div
                        key={availability.id}
                        className="flex items-center justify-between rounded-lg border border-green-100 bg-green-50 p-4"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {availability.slot}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {availability.startTime} - {availability.endTime}
                          </p>
                        </div>

                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                          Available
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-400">
                  No available time slots at the moment.
                </p>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6">
            {/* Pricing Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800">
                Technician Overview
              </h2>

              <div className="mt-5">
                <p className="text-sm text-slate-500">Starting Price</p>

                <p className="mt-1 text-3xl font-extrabold text-blue-600">
                  {formatPrice(technician.pricing)}
                </p>
              </div>

              <div className="my-5 border-t border-slate-100" />

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Experience</span>
                  <span className="font-semibold text-slate-800">
                    {technician.experience || "N/A"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Skills</span>
                  <span className="font-semibold text-slate-800">
                    {technician.skills?.length || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Services</span>
                  <span className="font-semibold text-slate-800">
                    {technician.services?.length || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Rating</span>
                  <span className="flex items-center gap-1 font-semibold text-slate-800">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    {Number(technician.averageRating || 0).toFixed(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Card */}
            <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 p-6 text-white shadow-sm">
              <UserRound size={30} />

              <h3 className="mt-4 text-xl font-bold">Need a Home Service?</h3>

              <p className="mt-2 text-sm leading-6 text-blue-100">
                Explore this technician&apos;s available services and choose the
                one that matches your needs.
              </p>

              <Link
                href="/services"
                className="mt-5 flex w-full items-center justify-center rounded-lg bg-white px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
              >
                Explore Services
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
