import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { features } from "./data";

export default function WhyChooseUs() {
  return (
    <section className="bg-blue-50/60 py-20" id="about">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-sm font-bold tracking-wider text-blue-600 uppercase">
              Why FixItNow
            </p>
            <h2 className="mt-3 text-3xl leading-tight font-extrabold text-gray-900 sm:text-4xl">
              Making Home Services Simple, Reliable & Convenient.
            </h2>
            <p className="mt-5 text-sm leading-8 text-gray-600">
              We connect customers with skilled service professionals to make
              home maintenance easier. Our goal is to provide a convenient
              booking experience with dependable service.
            </p>
            <Link
              href="/services"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Explore Our Services <ArrowRight size={17} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white bg-white p-6 shadow-sm"
                >
                  <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon size={25} />
                  </div>
                  <h3 className="mt-5 font-bold text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}