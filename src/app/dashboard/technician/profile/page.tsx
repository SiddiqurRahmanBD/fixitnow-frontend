"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  getMyTechnicianProfile,
  updateMyTechnicianProfile,
} from "@/services/technician.service";
import { UserRound, Mail, BriefcaseBusiness, Save } from "lucide-react";
import { toast } from "sonner";

interface ProfileForm {
  bio: string;
  skills: string;
  experience: string;
  pricing: string;
}

export default function TechnicianProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [form, setForm] = useState<ProfileForm>({
    bio: "",
    skills: "",
    experience: "",
    pricing: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getMyTechnicianProfile();

        setName(data.user?.name || "");
        setEmail(data.user?.email || "");

        setForm({
          bio: data.bio || "",
          skills: data.skills?.join(", ") || "",
          experience: String(data.experience ?? ""),
          pricing: String(data.pricing ?? ""),
        });
      } catch (error: unknown) {
        const message =
          (
            error as {
              response?: { data?: { message?: string } };
            }
          ).response?.data?.message || "Failed to load technician profile.";

        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.skills.trim()) {
      toast.error("Please enter at least one skill.");
      return;
    }

    if (
      form.experience.trim() &&
      (!Number.isFinite(Number(form.experience)) || Number(form.experience) < 0)
    ) {
      toast.error("Please enter a valid experience.");
      return;
    }

    if (
      !form.pricing.trim() ||
      !Number.isFinite(Number(form.pricing)) ||
      Number(form.pricing) < 0
    ) {
      toast.error("Please enter a valid service pricing.");
      return;
    }

    const payload = {
      bio: form.bio.trim(),
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      experience: form.experience.trim() || "0",
      pricing: Number(form.pricing),
    };

    try {
      setSaving(true);

      await updateMyTechnicianProfile(payload);

      toast.success("Technician profile updated successfully!");
    } catch (error: unknown) {
      const message =
        (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response?.data?.message || "Failed to update profile.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-gray-500">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Technician Profile</h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your professional information and service details.
        </p>
      </div>

      {/* Account Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <UserRound size={24} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">Account Information</h2>

            <p className="text-sm text-gray-500">
              Your registered account details
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>

            <div className="flex items-center gap-3 rounded-lg border bg-gray-50 px-4 py-3">
              <UserRound size={18} className="text-gray-400" />
              <span className="text-sm text-gray-700">{name || "N/A"}</span>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-lg border bg-gray-50 px-4 py-3">
              <Mail size={18} className="text-gray-400" />
              <span className="text-sm text-gray-700">{email || "N/A"}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Professional Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-600">
            <BriefcaseBusiness size={24} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Professional Information
            </h2>

            <p className="text-sm text-gray-500">
              Update your skills and professional experience.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Professional Bio
            </label>

            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={4}
              placeholder="Write something about your professional experience..."
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Skills
            </label>

            <input
              type="text"
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="Plumbing, Electrical, AC Repair"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-xs text-gray-500">
              Separate multiple skills using commas.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Experience (Years)
              </label>

              <input
                type="number"
                min="0"
                step="any"
                name="experience"
                value={form.experience}
                onChange={handleChange}
                placeholder="e.g. 5"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Service Pricing (৳)
              </label>

              <input
                type="number"
                min="0"
                name="pricing"
                value={form.pricing}
                onChange={handleChange}
                placeholder="e.g. 500"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex justify-end border-t pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
