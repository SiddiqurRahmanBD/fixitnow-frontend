import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";

export default function FeaturedServices() {
  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold tracking-wider text-blue-600 uppercase">
              Popular Choices
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Find Your Perfect Service
            </h2>
            <p className="mt-3 text-sm text-gray-500">
              Professional solutions for your everyday home needs.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-700"
          >
            Browse Services <ArrowRight size={17} />
          </Link>
        </div>
        <div className="mt-10 rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Wrench size={30} />
          </div>
          <h3 className="mt-5 text-xl font-bold text-gray-900">
            Discover Available Services
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-500">
            Explore our service catalog to find professionals and book the
            service you need.
          </p>
          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Find Services <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
