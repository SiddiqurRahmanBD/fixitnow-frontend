export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

          <p className="mt-2 text-gray-600">
            Welcome to FixItNow Admin Panel. Manage your platform from here.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Users</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">0</h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Technicians</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">0</h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Bookings</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">0</h2>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Services</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">0</h2>
          </div>
        </div>

        {/* Management Sections */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              User Management
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Manage customers, technicians, and user accounts.
            </p>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Booking Management
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Monitor and manage all service bookings.
            </p>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Service Management
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Manage available home services.
            </p>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Category Management
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Create, update, and manage service categories.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
