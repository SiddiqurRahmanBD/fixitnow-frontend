
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  ArrowRight,
} from "lucide-react";

import {
  getCustomerBookingDetails,
  type CustomerBooking,
} from "@/services/customer.service";

type PaymentState = "VERIFYING" | "SUCCESS" | "PENDING";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id");

  const [paymentState, setPaymentState] = useState<PaymentState>("VERIFYING");
  const [booking, setBooking] = useState<CustomerBooking | null>(null);

  useEffect(() => {
    if (!bookingId) return;

    let isMounted = true;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;

    const verifyPayment = async () => {
      try {
        const bookingData = await getCustomerBookingDetails(bookingId);

        if (!isMounted) return;

        setBooking(bookingData);

        if (bookingData.status === "PAID") {
          setPaymentState("SUCCESS");
          return;
        }

        attempts++;

        if (attempts >= 15) {
          setPaymentState("PENDING");
          return;
        }

        timer = setTimeout(verifyPayment, 2000);
      } catch {
        if (isMounted) {
          setPaymentState("PENDING");
        }
      }
    };

    verifyPayment();

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [bookingId]);

  if (!bookingId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">
          <AlertCircle size={48} className="mx-auto text-red-500" />

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Invalid Booking Information
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Booking information is missing. Please check your bookings.
          </p>

          <Link
            href="/dashboard/customer/bookings"
            className="mt-7 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            My Bookings
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-lg sm:p-10">
        {paymentState === "VERIFYING" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
              <Loader2 size={42} className="animate-spin text-blue-600" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-900">
              Verifying Your Payment
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Please wait while we verify your payment. Do not close this page.
            </p>
          </>
        )}

        {paymentState === "SUCCESS" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 size={45} className="text-green-600" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-900">
              Payment Successful!
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Your payment has been successfully verified. Your booking is now
              confirmed.
            </p>

            {booking && (
              <div className="mt-7 rounded-xl bg-gray-50 p-5 text-left">
                <h2 className="mb-4 font-semibold text-gray-900">
                  Payment Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Service</span>
                    <span className="text-right font-medium text-gray-900">
                      {booking.service.name}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Booking Date</span>
                    <span className="font-medium text-gray-900">
                      {new Date(booking.bookingDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">Booking ID</span>
                    <span className="font-medium text-gray-900">
                      #{booking.id.slice(0, 8)}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-gray-200 pt-3">
                    <span className="font-semibold text-gray-700">
                      Total Paid
                    </span>
                    <span className="text-lg font-bold text-green-600">
                      ${booking.service.price}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3">
              <Link
                href={`/dashboard/customer/bookings/${bookingId}`}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                View Booking Details
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/dashboard/customer/bookings"
                className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                My Bookings
              </Link>
            </div>
          </>
        )}

        {paymentState === "PENDING" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-yellow-100">
              <Clock size={42} className="text-yellow-600" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-900">
              Payment Processing
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Your payment has not yet been confirmed by our server. Please
              check your booking status shortly.
            </p>

            <Link
              href={`/dashboard/customer/bookings/${bookingId}`}
              className="mt-7 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Check Booking Status
              <ArrowRight size={17} />
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
          <Loader2 size={42} className="animate-spin text-blue-600" />
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}