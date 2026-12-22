import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-[450px] w-[450px] rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-[450px] w-[450px] rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 md:grid-cols-2 lg:gap-20 lg:px-8 lg:py-28">
        {/* Left Content */}
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur-md">
            <CheckCircle2 size={17} className="text-blue-600" />
            Your Trusted Home Service Partner
          </div>

          <h1 className="max-w-xl text-4xl leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Your Home Deserves the
            <span className="mt-2 block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Best Care.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-slate-600 sm:text-lg">
            From quick repairs to complete home maintenance, find trusted
            professionals and get quality services right at your doorstep.
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/services"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-200/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-300/50"
            >
              Explore Services
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-7 py-4 text-sm font-bold text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:text-blue-600 hover:shadow-md"
            >
              Become a Member
            </Link>
          </div>

          {/* Highlights */}
          <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-5 border-t border-slate-200/80 pt-8">
            <div>
              <p className="text-2xl font-extrabold text-slate-900">Easy</p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Online Booking
              </p>
            </div>

            <div className="h-10 w-px bg-slate-200" />

            <div>
              <p className="text-2xl font-extrabold text-slate-900">Trusted</p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Professionals
              </p>
            </div>

            <div className="h-10 w-px bg-slate-200" />

            <div>
              <p className="text-2xl font-extrabold text-slate-900">Secure</p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Online Payments
              </p>
            </div>
          </div>
        </div>

        {/* Right Visual Card */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="relative flex min-h-[400px] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-6 shadow-2xl shadow-blue-200/70 sm:min-h-[490px] sm:p-10">
            {/* Decorative Circles */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-indigo-950/20 to-transparent" />

            <div className="relative w-full max-w-sm">
              <div className="rounded-3xl border border-white/20 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-xl sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="rounded-2xl border border-white/20 bg-white/15 p-3.5">
                    <Wrench size={28} />
                  </div>

                  <span className="flex items-center gap-2 rounded-full border border-green-300/20 bg-green-400/15 px-3 py-1.5 text-xs font-semibold text-green-100">
                    <span className="h-2 w-2 rounded-full bg-green-400" />
                    Available
                  </span>
                </div>

                <h2 className="mt-7 text-2xl font-bold leading-tight sm:text-3xl">
                  Professional Home Services
                </h2>

                <p className="mt-3 text-sm leading-6 text-blue-100">
                  Reliable technicians. Quality work. Complete peace of mind.
                </p>

                <div className="mt-7 space-y-3">
                  {[
                    "Electrical & Plumbing",
                    "Home Cleaning",
                    "AC Repair & Maintenance",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 p-3.5 transition-all duration-300 hover:border-white/20 hover:bg-white/15"
                    >
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-green-300"
                      />
                      <span className="text-sm font-medium">{item}</span>
                    </div>
                  ))}
                </div>

                <Link
                  href="/services"
                  className="group mt-7 flex items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-bold text-blue-700 shadow-lg transition-all duration-300 hover:bg-blue-50"
                >
                  Book a Service
                  <ArrowUpRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </Link>
              </div>

              {/* Floating Trust Card */}
              <div className="absolute -bottom-7 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
                <div className="rounded-xl bg-green-50 p-2.5 text-green-600">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Trusted Service
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Professional Care
                  </p>
                </div>
              </div>

              {/* Floating Quality Card */}
              <div className="absolute -right-5 -top-6 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block">
                <div className="flex items-center gap-2">
                  <Star size={17} className="fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-bold text-slate-900">
                    Quality First
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Every Service Matters
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
