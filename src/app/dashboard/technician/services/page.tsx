"use client";

import { useEffect, useState } from "react";
import {
  getMyServices,
  type TechnicianService,
} from "@/services/technician.service";
import {
  BriefcaseBusiness,
  Tag,
  Banknote,
  RefreshCw,
  PackageSearch,
} from "lucide-react";
import { toast } from "sonner";

export default function TechnicianServicesPage() {
  const [services, setServices] = useState<TechnicianService[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchServices = async () => {
    try {
      setLoading(true);

      const data = await getMyServices();

      setServices(data);
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to load your services.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  const loadServices = async () => {
    try {
      const data = await getMyServices();
      setServices(data);
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to load your services.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  loadServices();
}, []);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Services</h1>

          <p className="mt-2 text-sm text-gray-500">
            View all services associated with your technician profile.
          </p>
        </div>

        <button
          onClick={fetchServices}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Services</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {services.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <BriefcaseBusiness size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Average Pricing</p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                ৳
                {services.length > 0
                  ? Math.round(
                      services.reduce(
                        (total, service) => total + service.price,
                        0,
                      ) / services.length,
                    )
                  : 0}
              </h2>
            </div>

            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <Banknote size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Services */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-5">
          <h2 className="text-lg font-bold text-gray-900">Service List</h2>

          <p className="mt-1 text-sm text-gray-500">
            All services registered under your profile.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[250px] items-center justify-center">
            <p className="text-gray-500">Loading services...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
            <div className="rounded-full bg-gray-100 p-5">
              <PackageSearch size={36} className="text-gray-400" />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-800">
              No Services Found
            </h3>

            <p className="mt-2 max-w-md text-sm text-gray-500">
              You don't have any services associated with your technician
              profile yet.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Service</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Description</th>
                    <th className="px-6 py-4 font-semibold">Price</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {services.map((service) => (
                    <tr
                      key={service.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                            <BriefcaseBusiness size={18} />
                          </div>

                          <span className="font-semibold text-gray-800">
                            {service.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                          <Tag size={13} />
                          {service.category?.name || "N/A"}
                        </span>
                      </td>

                      <td className="max-w-xs px-6 py-4 text-gray-600">
                        <p className="line-clamp-2">
                          {service.description || "No description"}
                        </p>
                      </td>

                      <td className="px-6 py-4 font-semibold text-green-700">
                        ৳{service.price.toLocaleString("en-BD")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid gap-4 p-4 md:hidden">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {service.name}
                      </h3>

                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        <Tag size={13} />
                        {service.category?.name || "N/A"}
                      </span>
                    </div>

                    <p className="font-bold text-green-700">
                      ৳{service.price.toLocaleString("en-BD")}
                    </p>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {service.description || "No description available."}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
