import { steps } from "./data";

export default function HowItWorks() {
  return (
    <section className="bg-slate-50/70 py-20" id="how-it-works">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-wider text-blue-600 uppercase">
            Simple Process
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            How FixItNow Works
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500">
            Getting professional home services has never been easier. Follow
            these three simple steps.
          </p>
        </div>

        {/* Steps Cards */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60"
              >
                {/* Top Accent */}
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Step Number */}
                <div className="absolute right-5 top-4 text-5xl font-extrabold tracking-tight text-slate-100 transition-colors duration-300 group-hover:text-blue-50">
                  {step.number}
                </div>

                {/* Icon */}
                <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 transition-all duration-300 group-hover:scale-110 group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-200">
                  <Icon size={28} strokeWidth={1.8} />
                </div>

                {/* Title */}
                <h3 className="relative mt-7 text-xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-blue-700">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {step.description}
                </p>

                {/* Bottom Decoration */}
                <div className="mx-auto mt-6 h-1 w-10 rounded-full bg-blue-100 transition-all duration-300 group-hover:w-16 group-hover:bg-blue-500" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
