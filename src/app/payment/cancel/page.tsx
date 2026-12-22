"use client";

import Link from "next/link";
import { XCircle, ArrowLeft, CalendarDays, CreditCard } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-lg sm:p-10">
        {/* Cancel Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <XCircle size={45} className="text-red-500" />
        </div>

        {/* Heading */}
        <h1 className="mt-6 text-2xl font-bold text-gray-900">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          Your payment process was cancelled. No payment has been completed.
        </p>

        {/* Information */}
        <div className="mt-7 rounded-xl bg-gray-50 p-5 text-left">
          <div className="flex items-start gap-3">
            <CreditCard size={22} className="mt-0.5 text-gray-500" />

            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Payment Not Completed
              </h2>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                You have not been charged for this cancelled checkout. You can
                try again whenever you are ready.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-3">
          <Link
            href="/dashboard/customer/bookings"
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <CalendarDays size={18} />
            My Bookings
          </Link>

          <Link
            href="/services"
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <ArrowLeft size={18} />
            Browse Services
          </Link>
        </div>
      </div>
    </main>
  );
}
