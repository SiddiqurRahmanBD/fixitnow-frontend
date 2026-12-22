"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Star,
  BriefcaseBusiness,
  Loader2,
  Users,
  Wrench,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";

import {
  getAllTechnicians,
  type PublicTechnician,
  type TechnicianFilters,
} from "@/services/technician.service";

export default function FindTechniciansPage() {
  const [technicians, setTechnicians] = useState<PublicTechnician[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [rating, setRating] = useState("");

  const fetchTechnicians = async (filters?: TechnicianFilters) => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllTechnicians(filters);
      setTechnicians(data);
    } catch (err) {
      console.error("Failed to load technicians:", err);
      setError("Failed to load technicians. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTechnicians();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Get unique categories from technician services
  const categories = useMemo(() => {
    const categoryMap = new Map<string, string>();

    technicians.forEach((technician) => {
      technician.services?.forEach((service) => {
        if (service.category) {
          categoryMap.set(service.category.id, service.category.name);
        }
      });
    });

    return Array.from(categoryMap.entries()).map(([id, name]) => ({
      id,
      name,
    }));
  }, [technicians]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const filters: TechnicianFilters = {};

    if (searchTerm.trim()) {
      filters.searchTerm = searchTerm.trim();
    }

    if (location.trim()) {
      filters.location = location.trim();
    }

    if (minPrice) {
      filters.minPrice = Number(minPrice);
    }

    if (maxPrice) {
      filters.maxPrice = Number(maxPrice);
    }

    if (rating) {
      filters.rating = Number(rating);
    }

    fetchTechnicians(filters);
  };

  const handleReset = () => {
    setSearchTerm("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setRating("");
    fetchTechnicians();
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-900 px-4 py-20 text-white md:py-24">
        {/* Background Effects */}
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-blue-100 backdrop-blur-md">
            <Users size={16} />
            Trusted Professionals
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
            Find the Right
            <span className="mt-2 block bg-gradient-to-r from-cyan-300 to-blue-200 bg-clip-text text-transparent">
              Technician for You
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-blue-100 md:text-lg">
            Connect with experienced and trusted technicians for all your home
            service needs.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10">
        {/* Search and Filter */}
        <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6 flex items-center gap-2">
            <SlidersHorizontal className="text-blue-600" size={22} />
            <h2 className="text-xl font-bold text-slate-800">
              Find Your Technician
            </h2>
          </div>

          <form onSubmit={handleSearch}>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Search */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Search Technician
                </label>

                <div className="relative">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />

                  <input
                    type="text"
                    placeholder="Search by name or skill..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Location
                </label>

                <div className="relative">
                  <MapPin
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />

                  <input
                    type="text"
                    placeholder="Enter location..."
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Minimum Price */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Minimum Price
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="Minimum price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Maximum Price */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Maximum Price
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="Maximum price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Rating */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Minimum Rating
                </label>

                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">All Ratings</option>
                  <option value="1">1+ Stars</option>
                  <option value="2">2+ Stars</option>
                  <option value="3">3+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="5">5 Stars</option>
                </select>
              </div>

              {/* Category Information */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Available Categories
                </label>

                <div className="flex min-h-[46px] items-center rounded-lg border border-slate-300 px-3 text-sm text-slate-600">
                  {categories.length} categories available
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Search size={18} />
                Search Technicians
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-slate-300 px-7 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Reset Filters
              </button>
            </div>
          </form>
        </div>

        {/* Technician List Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Available Technicians
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Find experienced professionals for your needs.
            </p>
          </div>

          {!loading && (
            <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              {technicians.length} Technicians Found
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <Loader2
                className="mx-auto animate-spin text-blue-600"
                size={38}
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading technicians...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-medium text-red-600">{error}</p>

            <button
              onClick={() => fetchTechnicians()}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && technicians.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
            <Users className="mx-auto text-slate-300" size={50} />

            <h3 className="mt-4 text-xl font-bold text-slate-800">
              No Technicians Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search filters.
            </p>

            <button
              onClick={handleReset}
              className="mt-5 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Technician Cards */}
        {!loading && !error && technicians.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {technicians.map((technician) => (
              <div
                key={technician.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />

                <div className="p-6">
                  {/* Profile */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
                      {technician.user?.name?.charAt(0).toUpperCase() || "T"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-slate-800">
                        {technician.user?.name || "Technician"}
                      </h3>

                      <div className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                        <MapPin size={14} />
                        <span className="truncate">
                          {technician.location || "Location not specified"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rating and Experience */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-amber-50 p-3">
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star size={16} fill="currentColor" />
                        <span className="font-bold">
                          {Number(technician.averageRating || 0).toFixed(1)}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        Average Rating
                      </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-3">
                      <div className="flex items-center gap-1 text-blue-600">
                        <BriefcaseBusiness size={16} />
                        <span className="font-bold">
                          {technician.experience || "N/A"}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">Experience</p>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mt-5">
                    <h4 className="mb-2 text-sm font-semibold text-slate-700">
                      Skills
                    </h4>

                    <div className="flex flex-wrap gap-2">
                      {technician.skills?.length > 0 ? (
                        technician.skills.slice(0, 4).map((skill, index) => (
                          <span
                            key={`${skill}-${index}`}
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">
                          No skills added
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Services */}
                  <div className="mt-5">
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <Wrench size={15} />
                      Services
                    </h4>

                    <div className="space-y-2">
                      {technician.services?.length > 0 ? (
                        technician.services.slice(0, 2).map((service) => (
                          <div
                            key={service.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <span className="truncate text-slate-600">
                              {service.name}
                            </span>

                            <span className="shrink-0 font-semibold text-slate-800">
                              ${service.price}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400">
                          No services available
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Starting Price
                      </span>

                      <span className="text-xl font-bold text-blue-600">
                        ${technician.pricing}
                      </span>
                    </div>
                  </div>

                  {/* Details Button */}
                  <Link
                    href={`/technicians/${technician.id}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Profile
                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
