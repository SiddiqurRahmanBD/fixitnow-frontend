"use client";

import { useEffect, useState } from "react";
import { getCurrentUser, type User } from "@/services/auth.service";
import { UserCircle, Mail, ShieldCheck, CalendarDays } from "lucide-react";

export default function AdminSettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await getCurrentUser();

        if (active) {
          setUser(response.data);
        }
      } catch {
        if (active) {
          setError("Failed to load admin profile.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="p-6 text-gray-600">Loading profile...</div>;
  }

  if (error || !user) {
    return (
      <div className="p-6 text-red-600">
        {error || "Admin profile not found."}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="mt-2 text-gray-500">
            View your admin account information.
          </p>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-8 flex items-center gap-4 border-b pb-6">
            <div className="rounded-full bg-blue-100 p-4">
              <UserCircle size={40} className="text-blue-600" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {user.name}
              </h2>
              <p className="text-sm text-gray-500">{user.role}</p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <UserCircle className="text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="font-medium text-gray-900">{user.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Email Address</p>
                <p className="font-medium text-gray-900">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck className="text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Account Role</p>
                <p className="font-medium text-gray-900">{user.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CalendarDays className="text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Account Status</p>
                <p className="font-medium text-green-600">{user.status}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
