"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getMyAvailability,
  updateMyAvailability,
  type TechnicianAvailability,
} from "@/services/technician.service";
import {
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  Save,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

interface AvailabilityForm {
  slot: string;
  startTime: string;
  endTime: string;
}

const emptySlot: AvailabilityForm = {
  slot: "",
  startTime: "",
  endTime: "",
};

export default function TechnicianAvailabilityPage() {
  const [availabilities, setAvailabilities] = useState<
    TechnicianAvailability[]
  >([]);
  const [newSlot, setNewSlot] = useState<AvailabilityForm>(emptySlot);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchAvailability = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getMyAvailability();
      setAvailabilities(data || []);
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to load availability.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAvailability();
  }, [fetchAvailability]);

  const handleAddSlot = () => {
    if (!newSlot.slot.trim() || !newSlot.startTime || !newSlot.endTime) {
      toast.error("Please fill in all availability fields.");
      return;
    }

    const start = new Date(newSlot.startTime);
    const end = new Date(newSlot.endTime);

    if (end <= start) {
      toast.error("End time must be after start time.");
      return;
    }

    const duplicate = availabilities.some(
      (item) => item.slot.toLowerCase() === newSlot.slot.trim().toLowerCase(),
    );

    if (duplicate) {
      toast.error("This availability slot already exists.");
      return;
    }

    setAvailabilities((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        slot: newSlot.slot.trim(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        isAvailable: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);

    setNewSlot(emptySlot);
    toast.success("Availability slot added. Remember to save changes.");
  };

  const handleRemoveSlot = (id: string) => {
    setAvailabilities((prev) => prev.filter((item) => item.id !== id));
    toast.success("Slot removed. Remember to save changes.");
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const payload = availabilities.map((item) => ({
        slot: item.slot,
        startTime: item.startTime,
        endTime: item.endTime,
      }));

      await updateMyAvailability(payload);

      toast.success("Availability updated successfully!");

      await fetchAvailability();
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to update availability.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3">
        <Loader2 size={28} className="animate-spin text-blue-600" />
        <p className="text-gray-500">Loading availability...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Availability Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your available working days and time slots.
          </p>
        </div>

        <button
          onClick={fetchAvailability}
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Add Availability */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Plus size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Add Availability Slot
            </h2>
            <p className="text-sm text-gray-500">
              Add a new working day and time range.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Day / Slot
            </label>

            <select
              value={newSlot.slot}
              onChange={(e) => setNewSlot({ ...newSlot, slot: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
            >
              <option value="">Select a day</option>
              {[
                "Saturday",
                "Sunday",
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
              ].map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Start Time
            </label>

            <input
              type="datetime-local"
              value={newSlot.startTime}
              onChange={(e) =>
                setNewSlot({ ...newSlot, startTime: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              End Time
            </label>

            <input
              type="datetime-local"
              value={newSlot.endTime}
              onChange={(e) =>
                setNewSlot({ ...newSlot, endTime: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <button
          onClick={handleAddSlot}
          className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={17} />
          Add Slot
        </button>
      </div>

      {/* Availability List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Your Availability Slots
            </h2>
            <p className="text-sm text-gray-500">
              Total slots: {availabilities.length}
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {availabilities.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <CalendarDays size={42} className="mx-auto text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-700">
              No availability slots
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Add your first availability slot above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {availabilities.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <CalendarDays size={23} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">{item.slot}</h3>

                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                      <Clock size={15} />

                      {new Date(item.startTime).toLocaleString("en-BD", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}

                      <span>to</span>

                      {new Date(item.endTime).toLocaleString("en-BD", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                        item.isAvailable
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleRemoveSlot(item.id)}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
