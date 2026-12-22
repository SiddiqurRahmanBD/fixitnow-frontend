"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Wrench,
  Menu,
  X,
  UserRound,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/app/(auth)/context/auth-context";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardLink =
    user?.role === "ADMIN"
      ? "/dashboard/admin"
      : user?.role === "TECHNICIAN"
        ? "/dashboard/technician"
        : "/dashboard/customer";

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Services", href: "/services" },
    { name: "Find Technician", href: "/technicians" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const activeLinkClass =
    "rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600";

  const normalLinkClass =
    "rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-blue-50 hover:text-blue-600";

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-600 p-2 text-white">
            <Wrench size={23} />
          </div>

          <span className="text-xl font-bold text-gray-900">FixItNow</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-4 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={
                isActive(link.href) ? activeLinkClass : normalLinkClass
              }
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-gray-100" />
          ) : user ? (
            <>
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <UserRound size={18} />
                <span>{user.name}</span>
              </div>

              <Link
                href={dashboardLink}
                className={
                  pathname.startsWith("/dashboard")
                    ? "flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
                    : "flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                }
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>

              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={
                  pathname === "/login" ? activeLinkClass : normalLinkClass
                }
              >
                Login
              </Link>

              <Link
                href="/register"
                className={
                  pathname === "/register"
                    ? "rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white ring-2 ring-blue-200"
                    : "rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                }
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={
                  isActive(link.href) ? activeLinkClass : normalLinkClass
                }
              >
                {link.name}
              </Link>
            ))}

            <div className="border-t border-gray-200 pt-4">
              {loading ? (
                <p className="text-sm text-gray-500">Loading...</p>
              ) : user ? (
                <div className="flex flex-col gap-3">
                  <p className="font-medium text-gray-800">
                    Welcome, {user.name}
                  </p>

                  <Link
                    href={dashboardLink}
                    onClick={() => setMobileMenuOpen(false)}
                    className={
                      pathname.startsWith("/dashboard")
                        ? "flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600"
                        : "flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600"
                    }
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className={
                      pathname === "/login" ? activeLinkClass : normalLinkClass
                    }
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className={
                      pathname === "/register"
                        ? "rounded-lg bg-blue-700 px-4 py-2 text-center text-sm font-medium text-white"
                        : "rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white"
                    }
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
