import Link from "next/link";
import { ArrowRight, Star, Wrench } from "lucide-react";

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  category?: {
    name: string;
  };
  averageRating?: number;
}

async function getFeaturedServices(): Promise<Service[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) return [];

    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/services`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) return [];

    const result = await response.json();

    return result.success && Array.isArray(result.data) ? result.data : [];
  } catch (error) {
    console.error("Failed to fetch featured services:", error);
    return [];
  }
}

export default async function FeaturedServices() {
  const services = await getFeaturedServices();
  const featuredServices = services.slice(0, 6);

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

        {featuredServices.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                    <Wrench size={27} />
                  </div>

                  {service.averageRating !== undefined && (
                    <div className="flex items-center gap-1 rounded-full bg-yellow-50 px-3 py-1.5 text-sm font-semibold text-yellow-600">
                      <Star size={15} className="fill-yellow-400" />
                      {service.averageRating.toFixed(1)}
                    </div>
                  )}
                </div>

                <p className="mt-5 text-xs font-bold tracking-wide text-blue-600 uppercase">
                  {service.category?.name || "Home Service"}
                </p>

                <h3 className="mt-2 text-xl font-bold text-gray-900">
                  {service.name}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                  {service.description || "Professional home service."}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                  <div>
                    <p className="text-xs text-gray-400">Starting from</p>
                    <p className="mt-1 text-xl font-extrabold text-gray-900">
                      ৳{service.price.toLocaleString("en-BD")}
                    </p>
                  </div>

                  <Link
                    href="/services"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                  >
                    Explore <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
            <Wrench size={30} className="mx-auto text-blue-600" />
            <h3 className="mt-5 text-xl font-bold text-gray-900">
              No Services Available
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Please check back later for available services.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
