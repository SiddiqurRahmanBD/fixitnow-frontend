"use client";

import { useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Pencil,
  Save,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "@/app/(auth)/context/auth-context";
import { updateMyProfile } from "@/services/auth.service";

export default function CustomerProfilePage() {
  const { user, loading, setUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={35} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <AlertCircle className="mx-auto text-red-500" size={35} />

        <h2 className="mt-3 text-lg font-semibold text-gray-900">
          User not found
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Please login again to view your profile.
        </p>
      </div>
    );
  }

  const handleEdit = () => {
    setName(user.name);
    setMessage("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(user.name);
    setIsEditing(false);
    setError("");
  };

  const handleUpdate = async () => {
    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    if (name.trim() === user.name) {
      setIsEditing(false);
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await updateMyProfile({
        name: name.trim(),
      });

      const updatedUser =
        response?.data?.user ??
        response?.data?.data ??
        response?.data ??
        response?.user;

      setUser({
        ...user,
        ...(updatedUser && typeof updatedUser === "object" ? updatedUser : {}),
        name: name.trim(),
      });

      setMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      console.error("Profile update failed:", err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your personal information and account details.
        </p>
      </div>

      {/* Profile Header */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600" />

        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-blue-700 shadow-md">
                <UserRound size={42} />
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>

                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>

            {!isEditing && (
              <button
                onClick={handleEdit}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
              {user.role}
            </span>

            <span
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                user.status === "ACTIVE"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {user.status}
            </span>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Personal Information */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Personal Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your basic account information.
            </p>
          </div>

          <UserRound className="text-blue-600" size={24} />
        </div>

        <div className="space-y-5 p-5">
          {/* Full Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>

            {isEditing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            ) : (
              <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                <UserRound size={19} className="text-gray-400" />

                <span className="text-sm font-medium text-gray-800">
                  {user.name}
                </span>
              </div>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
              <Mail size={19} className="text-gray-400" />

              <span className="text-sm font-medium text-gray-800">
                {user.email}
              </span>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Account Role
            </label>

            <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
              <ShieldCheck size={19} className="text-gray-400" />

              <span className="text-sm font-medium text-gray-800">
                {user.role}
              </span>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Account Status
            </label>

            <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
              <CheckCircle2
                size={19}
                className={
                  user.status === "ACTIVE" ? "text-green-600" : "text-red-600"
                }
              />

              <span className="text-sm font-medium text-gray-800">
                {user.status}
              </span>
            </div>
          </div>
        </div>

        {/* Edit Actions */}
        {isEditing && (
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 p-5 sm:flex-row">
            <button
              onClick={handleCancel}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
            >
              <X size={16} />
              Cancel
            </button>

            <button
              onClick={handleUpdate}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {/* Account Information */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <CalendarDays size={22} />
          </div>

          <div>
            <h3 className="font-bold text-gray-900">Account Information</h3>

            <p className="mt-1 text-sm text-gray-500">
              Your FixItNow account details.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-lg bg-gray-50 p-4">
          <p className="text-xs font-medium text-gray-500">User ID</p>

          <p className="mt-1 break-all text-sm font-medium text-gray-800">
            {user.id}
          </p>
        </div>
      </div>
    </div>
  );
}
