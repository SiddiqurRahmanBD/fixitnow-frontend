"use client";

import { useEffect, useState } from "react";
import {
  createAdminService,
  getAllAdminServices,
  getAllCategories,
  getAllTechniciansForAdmin,
  updateAdminService,
  deleteAdminService,
} from "@/services/admin.service";

interface Category {
  id: string;
  name: string;
}

interface Technician {
  id: string;
  user?: {
    name: string;
    email: string;
  };
}

interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  category?: {
    id: string;
    name: string;
  };
  technicianProfile?: {
    id: string;
    user?: {
      name: string;
      email: string;
    };
  };
}

const initialFormData = {
  name: "",
  description: "",
  price: "",
  categoryId: "",
  technicianProfileId: "",
};

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  const [formData, setFormData] = useState(initialFormData);

  // Fetch all required data
  const fetchData = async () => {
    try {
      const [serviceData, categoryData, technicianData] = await Promise.all([
        getAllAdminServices(),
        getAllCategories(),
        getAllTechniciansForAdmin(),
      ]);

      setServices(serviceData || []);
      setCategories(categoryData || []);
      setTechnicians(technicianData || []);
      setError("");
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load service information.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const [serviceData, categoryData, technicianData] = await Promise.all([
          getAllAdminServices(),
          getAllCategories(),
          getAllTechniciansForAdmin(),
        ]);

        if (!active) return;

        setServices(serviceData || []);
        setCategories(categoryData || []);
        setTechnicians(technicianData || []);
      } catch (err: unknown) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load service information.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  // Handle form input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(initialFormData);
    setEditingServiceId(null);
    setError("");
  };

  // Create or Update Service
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        categoryId: formData.categoryId,
        technicianProfileId: formData.technicianProfileId,
      };

      if (editingServiceId) {
        await updateAdminService(editingServiceId, payload);

        alert("Service updated successfully!");
      } else {
        await createAdminService(payload);

        alert("Service created successfully!");
      }

      resetForm();

      await fetchData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save service.");
    } finally {
      setSubmitting(false);
    }
  };

  // Edit Service
  const handleEdit = (service: Service) => {
    setEditingServiceId(service.id);

    setFormData({
      name: service.name,
      description: service.description || "",
      price: String(service.price),
      categoryId: service.category?.id || "",
      technicianProfileId: service.technicianProfile?.id || "",
    });

    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Service
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await deleteAdminService(id);

      if (editingServiceId === id) {
        resetForm();
      }

      alert("Service deleted successfully!");

      await fetchData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete service.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Search Services
  const filteredServices = services.filter((service) => {
    const search = searchTerm.toLowerCase();

    return (
      service.name.toLowerCase().includes(search) ||
      service.category?.name?.toLowerCase().includes(search) ||
      service.technicianProfile?.user?.name?.toLowerCase().includes(search)
    );
  });

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Service Management
            </h1>

            <p className="mt-2 text-gray-600">Manage all FixItNow services.</p>
          </div>

          <div className="rounded-xl bg-white px-6 py-4 shadow-sm">
            <p className="text-sm text-gray-500">Total Services</p>

            <p className="text-2xl font-bold text-blue-600">
              {services.length}
            </p>
          </div>
        </div>

        {/* Create / Edit Service Form */}
        <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-800">
              {editingServiceId ? "Edit Service" : "Create New Service"}
            </h2>

            {editingServiceId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              {/* Service Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Service Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter service name"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Price
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category
                </label>

                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Technician */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Technician
                </label>

                <select
                  name="technicianProfileId"
                  value={formData.technicianProfileId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">Select Technician</option>

                  {technicians.map((technician) => (
                    <option key={technician.id} value={technician.id}>
                      {technician.user?.name || "Unknown Technician"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter service description"
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? editingServiceId
                  ? "Updating..."
                  : "Creating..."
                : editingServiceId
                  ? "Update Service"
                  : "Create Service"}
            </button>
          </form>

          {/* Error Message */}
          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </section>

        {/* Services List */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              All Services
            </h2>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search services..."
              className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500 sm:max-w-xs"
            />
          </div>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Loading services...
            </p>
          ) : filteredServices.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No services found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-gray-50 text-gray-600">
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Technician</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredServices.map((service) => (
                    <tr
                      key={service.id}
                      className="border-b last:border-0 hover:bg-gray-50"
                    >
                      {/* Service */}
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-800">
                          {service.name}
                        </p>

                        <p className="mt-1 max-w-xs truncate text-gray-500">
                          {service.description || "No description"}
                        </p>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-4 text-gray-600">
                        {service.category?.name || "N/A"}
                      </td>

                      {/* Technician */}
                      <td className="px-4 py-4 text-gray-600">
                        {service.technicianProfile?.user?.name || "N/A"}
                      </td>

                      {/* Price */}
                      <td className="px-4 py-4 font-semibold text-blue-600">
                        ৳{service.price}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(service)}
                            disabled={deletingId !== null}
                            className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-200 disabled:opacity-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(service.id)}
                            disabled={deletingId !== null}
                            className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200 disabled:opacity-50"
                          >
                            {deletingId === service.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
