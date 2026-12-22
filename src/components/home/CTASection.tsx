import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles, Wrench } from "lucide-react";

export default function CTASection() {
  return (
    <section className="px-5 py-20 md:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-900 px-6 py-16 text-center text-white shadow-2xl shadow-blue-200/50 sm:px-12 md:py-20">
        {/* Background Decorations */}
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="absolute right-10 top-10 hidden rotate-12 text-white/10 md:block">
          <Wrench size={100} strokeWidth={1} />
        </div>

        <div className="absolute bottom-8 left-10 hidden text-white/10 md:block">
          <Sparkles size={65} strokeWidth={1} />
        </div>

        {/* Content */}
        <div className="relative z-10 mx-auto max-w-3xl">
          {/* Badge */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-blue-100 shadow-lg backdrop-blur-md">
            <Sparkles size={16} className="text-cyan-300" />
            Your Home, Our Responsibility
          </div>

          {/* Heading */}
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            Ready to Fix Your Home?
            <span className="mt-2 block bg-gradient-to-r from-cyan-300 to-blue-200 bg-clip-text text-transparent">
              We Are Just One Click Away!
            </span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base md:leading-8">
            Let trusted professionals take care of your home. Find the right
            service, connect with experienced technicians, and book your service
            today.
          </p>

          {/* Button */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/services"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-sm font-bold text-blue-700 shadow-lg shadow-blue-950/20 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-50 hover:shadow-xl"
            >
              Book a Service Now
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* Trust Points */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-medium text-blue-100 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} className="text-cyan-300" />
              Trusted Professionals
            </span>

            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} className="text-cyan-300" />
              Easy Online Booking
            </span>

            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} className="text-cyan-300" />
              Secure Payments
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
