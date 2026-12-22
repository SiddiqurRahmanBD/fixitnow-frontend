import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Paintbrush,
  Sparkles,
  Shirt,
  Truck,
  Armchair,
  ShieldCheck,
  Snowflake,
  Hammer,
  Utensils,
  Palette,
  Droplets,
  Wrench,
  type LucideIcon,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  description: string;
}

const iconMap: Record<string, LucideIcon> = {
  painting: Paintbrush,
  cleaning: Sparkles,
  washing: Shirt,
  "home moving": Truck,
  "furniture assembly": Armchair,
  "security systems": ShieldCheck,
  "ac & cooling": Snowflake,
  carpentry: Hammer,
  "dish washing": Utensils,
  "ceiling color": Palette,
  plumbing: Droplets,
};

const colors = [
  "bg-blue-50 text-blue-600",
  "bg-green-50 text-green-600",
  "bg-purple-50 text-purple-600",
  "bg-orange-50 text-orange-600",
  "bg-pink-50 text-pink-600",
  "bg-cyan-50 text-cyan-600",
];

async function getCategories(): Promise<Category[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) return [];

    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/categories`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) return [];

    const result = await response.json();

    return result.success ? result.data : [];
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return [];
  }
}

export default async function Categories() {
  const categories = await getCategories();

  return (
    <section className="py-20" id="services">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold tracking-wider text-blue-600 uppercase">
              What We Offer
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Explore Our Services
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500">
              Find the right professional for every corner of your home.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-700"
          >
            View All Services <ArrowRight size={17} />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.length > 0 ? (
            categories.map((category, index) => {
              const Icon = iconMap[category.name.toLowerCase()] || Wrench;

              const color = colors[index % colors.length];

              return (
                <Link
                  href="/services"
                  key={category.id}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-50"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-4 ${color}`}>
                      <Icon size={27} />
                    </div>

                    <ArrowUpRight
                      size={20}
                      className="text-gray-300 transition group-hover:text-blue-600"
                    />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-gray-900">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {category.description}
                  </p>
                </Link>
              );
            })
          ) : (
            <p className="col-span-full py-10 text-center text-gray-500">
              No categories available right now.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
