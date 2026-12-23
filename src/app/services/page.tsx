"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Star,
  Wrench,
  Loader2,
  RefreshCw,
  X,
  UserRound,
  ArrowUpDown,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import {
  getAllServices,
  type Service,
  type ServiceFilters,
} from "@/services/service.service";

interface Category {
  id: string;
  name: string;
  description?: string;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [rating, setRating] = useState("");

  // Sorting state
  const [sortBy, setSortBy] = useState("default");

  // Fetch Categories
  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const response = await axiosInstance.get("/categories");

        if (active) {
          setCategories(response.data.data || []);
        }
      } catch (error) {
        console.error("Failed to load categories:", error);
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  // Fetch Services
  useEffect(() => {
    let active = true;

    const fetchServices = async () => {
      try {
        setLoading(true);
        setError("");

        const filters: ServiceFilters = {
          searchTerm: searchTerm.trim() || undefined,
          categoryId: categoryId || undefined,
          location: location.trim() || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          rating: rating ? Number(rating) : undefined,
        };

        const data = await getAllServices(filters);

        if (active) {
          setServices(data);
        }
      } catch (error) {
        console.error("Failed to load services:", error);

        if (active) {
          setError("Unable to load services. Please try again.");
          setServices([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchServices, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, categoryId, location, minPrice, maxPrice, rating]);

  // Reset Filters
  const resetFilters = () => {
    setSearchTerm("");
    setCategoryId("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setRating("");
    setSortBy("default");
  };

  // Check Active Filters
  const hasFilters = Boolean(
    searchTerm || categoryId || location || minPrice || maxPrice || rating,
  );

  // Sort Services
  const sortedServices = [...services].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;

      case "price-high":
        return b.price - a.price;

      case "rating":
       return (b.averageRating ?? 0) - (a.averageRating ?? 0);

      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-900 px-4 py-16 text-white md:py-24">
        {/* Background Effects */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-blue-100 shadow-lg backdrop-blur-md">
            <Wrench size={16} className="text-cyan-300" />
            Professional Home Services
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Find the Right Service
            <span className="mt-2 block bg-gradient-to-r from-cyan-300 to-blue-200 bg-clip-text text-transparent">
              for Your Home
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-blue-100 md:text-base">
            Discover trusted professionals and book reliable home services with
            FixItNow.
          </p>

          {/* Search Bar */}
          <div className="mx-auto mt-9 flex max-w-2xl items-center rounded-2xl border border-white/30 bg-white p-2 shadow-2xl shadow-blue-950/30 transition-all duration-300 focus-within:ring-4 focus-within:ring-cyan-300/20">
            <Search className="ml-3 shrink-0 text-blue-600" size={22} />

            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 md:text-base"
            />

            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="mr-2 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Filters Sidebar */}
          <aside className="h-fit rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-1">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <SlidersHorizontal size={19} />
                Filters
              </h2>

              {hasFilters && (
                <button
                  onClick={resetFilters}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Category */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category
              </label>

              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
              >
                <option value="">All Categories</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Location
              </label>

              <div className="flex items-center rounded-lg border border-gray-200 px-3 focus-within:border-blue-500">
                <MapPin size={17} className="shrink-0 text-gray-400" />

                <input
                  type="text"
                  placeholder="Enter location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-2 py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Price Range (৳)
              </label>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />

                <input
                  type="number"
                  min="0"
                  placeholder="Max price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Minimum Rating
              </label>

              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
              >
                <option value="">All Ratings</option>
                <option value="1">1+ Stars</option>
                <option value="2">2+ Stars</option>
                <option value="3">3+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>
          </aside>

          {/* Services Section */}
          <div className="lg:col-span-3">
            {/* Heading and Sorting */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Available Services
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Find the best professionals for your needs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Sorting */}
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3">
                  <ArrowUpDown size={16} className="text-gray-500" />

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="cursor-pointer bg-transparent py-2.5 text-sm text-gray-700 outline-none"
                    aria-label="Sort services"
                  >
                    <option value="default">Default</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>

                {/* Reset */}
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 transition hover:bg-gray-100"
                >
                  <RefreshCw size={15} />
                  Reset Filters
                </button>
              </div>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white">
                <Loader2 size={35} className="animate-spin text-blue-600" />

                <p className="mt-3 text-sm text-gray-500">
                  Finding available services...
                </p>
              </div>
            ) : error ? (
              /* Error State */
              <div className="rounded-xl border border-red-200 bg-white px-5 py-16 text-center">
                <p className="font-medium text-red-600">{error}</p>

                <button
                  onClick={resetFilters}
                  className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Reset Filters
                </button>
              </div>
            ) : sortedServices.length === 0 ? (
              /* Empty State */
              <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                  <Search size={30} className="text-blue-600" />
                </div>

                <h3 className="mt-4 text-lg font-bold text-gray-900">
                  No Services Found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Try changing your search or filter options.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                {/* Results Count */}
                <p className="mb-4 text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-semibold text-gray-900">
                    {sortedServices.length}
                  </span>{" "}
                  services
                </p>

                {/* Service Cards */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {sortedServices.map((service) => (
                    <div
                      key={service.id}
                      className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="p-5">
                        {/* Category and Price */}
                        <div className="flex items-start justify-between gap-3">
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                            {service.category?.name || "General"}
                          </span>

                          <p className="text-xl font-bold text-blue-600">
                            ৳{service.price.toLocaleString("en-BD")}
                          </p>
                        </div>

                        {/* Service Name */}
                        <h3 className="mt-4 text-xl font-bold text-gray-900">
                          {service.name}
                        </h3>

                        {/* Description */}
                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-gray-500">
                          {service.description || "Professional home service."}
                        </p>

                        {/* Rating */}
                        <div className="mt-4 flex items-center gap-1.5">
                          <Star
                            size={17}
                            className="fill-yellow-400 text-yellow-400"
                          />

                          <span className="text-sm font-semibold text-gray-800">
                            {Number(service.averageRating || 0).toFixed(1)}
                          </span>

                          <span className="text-xs text-gray-400">
                            Average Rating
                          </span>
                        </div>

                        {/* Technician */}
                        <div className="mt-5 flex items-center gap-3 border-t border-gray-100 pt-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50">
                            <UserRound size={22} className="text-blue-600" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs text-gray-400">
                              Service Provider
                            </p>

                            <p className="truncate text-sm font-semibold text-gray-800">
                              {service.technicianProfile?.user?.name ||
                                "Technician"}
                            </p>

                            <p className="truncate text-xs text-gray-500">
                              {service.technicianProfile?.location ||
                                "Location not provided"}
                            </p>
                          </div>
                        </div>

                        {/* View Details */}
                        <Link
                          href={`/services/${service.id}`}
                          className="mt-5 block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
