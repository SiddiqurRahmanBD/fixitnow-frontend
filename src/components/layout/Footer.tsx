import Link from "next/link";
import { Wrench, MapPin, Mail, Phone } from "lucide-react";

import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
import { categories } from "@/components/home/data";

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300" id="contact">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Wrench size={22} />
              </div>
              <span className="text-2xl font-extrabold text-white">
                FixIt<span className="text-blue-500">Now</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
              Your trusted partner for professional home services. Making
              everyday home maintenance easier.
            </p>
            <div className="mt-5 flex gap-3">
              {[FaFacebookF, FaInstagram, FaTwitter].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  aria-label="Social media"
                  className="rounded-lg bg-gray-800 p-2.5 transition hover:bg-blue-600 hover:text-white"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-white">Quick Links</h3>
            <div className="mt-5 space-y-3 text-sm text-gray-400">
              <Link href="/" className="block transition hover:text-white">
                Home
              </Link>
              <Link
                href="/services"
                className="block transition hover:text-white"
              >
                Services
              </Link>
              <a href="#about" className="block transition hover:text-white">
                About Us
              </a>
              <a
                href="#how-it-works"
                className="block transition hover:text-white"
              >
                How It Works
              </a>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-white">Our Services</h3>
            <div className="mt-5 space-y-3 text-sm text-gray-400">
              {categories.slice(0, 4).map((category) => (
                <Link
                  key={category.name}
                  href="/services"
                  className="block transition hover:text-white"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-white">Contact Us</h3>
            <div className="mt-5 space-y-4 text-sm text-gray-400">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="shrink-0 text-blue-500" />
                <span>Bangladesh</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-blue-500" />
                <span>support@fixitnow.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-blue-500" />
                <span>Customer Support</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-800 pt-7 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} FixItNow. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
