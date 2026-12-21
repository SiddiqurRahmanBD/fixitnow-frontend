import Link from "next/link";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  ArrowRight,
  Wrench,
} from "lucide-react";

const stats = [
  {
    title: "Total Bookings",
    value: "0",
    description: "All your bookings",
    icon: CalendarDays,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Pending Bookings",
    value: "0",
    description: "Waiting for approval",
    icon: Clock,
    color: "bg-amber-100 text-amber-600",
  },
  {
    title: "Completed Bookings",
    value: "0",
    description: "Successfully completed",
    icon: CheckCircle2,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Cancelled Bookings",
    value: "0",
    description: "Cancelled services",
    icon: XCircle,
    color: "bg-red-100 text-red-600",
  },
];

export default function CustomerDashboard() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white sm:p-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-100">
            Customer Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Welcome to FixItNow!
          </h1>

          <p className="mt-3 text-sm leading-6 text-blue-100 sm:text-base">
            Manage your bookings, explore services, and find trusted
            professionals for your home.
          </p>

          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            Explore Services
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">Overview</h2>
          <p className="mt-1 text-sm text-gray-500">
            Here is a summary of your service activities.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </p>

                    <h3 className="mt-3 text-3xl font-bold text-gray-900">
                      {stat.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={24} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-500">{stat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Bookings */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>

            <p className="mt-1 text-sm text-gray-500">
              Keep track of your latest service requests.
            </p>
          </div>

          <Link
            href="/dashboard/customer/bookings"
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
          <div className="rounded-full bg-blue-50 p-5 text-blue-600">
            <CalendarDays size={32} />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-gray-900">
            No Bookings Yet
          </h3>

          <p className="mt-2 max-w-sm text-sm text-gray-500">
            You have not booked any services yet. Explore our services and find
            the right professional for your needs.
          </p>

          <Link
            href="/services"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Book a Service
          </Link>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-5 text-xl font-bold text-gray-900">Quick Actions</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Link
            href="/services"
            className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Search size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">Find a Service</h3>
              <p className="mt-1 text-sm text-gray-500">
                Explore available home services.
              </p>
            </div>

            <ArrowRight
              size={20}
              className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
            />
          </Link>

          <Link
            href="/dashboard/customer/bookings"
            className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <Wrench size={24} />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">Manage Bookings</h3>
              <p className="mt-1 text-sm text-gray-500">
                View and manage your bookings.
              </p>
            </div>

            <ArrowRight
              size={20}
              className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
