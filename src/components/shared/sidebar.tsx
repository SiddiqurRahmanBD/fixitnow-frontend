"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Wrench,
  UserRound,
  Settings,
  ClipboardList,
  FolderOpen,
  Star,
  X,
} from "lucide-react";
import { useAuth } from "@/app/(auth)/context/auth-context";

interface SidebarProps {
  onClose?: () => void;
}

const menuItems = {
  CUSTOMER: [
    {
      label: "Dashboard",
      href: "/dashboard/customer",
      icon: LayoutDashboard,
    },
    {
      label: "My Bookings",
      href: "/dashboard/customer/bookings",
      icon: CalendarDays,
    },
    {
      label: "Find Services",
      href: "/services",
      icon: Wrench,
    },
    {
      label: "My Reviews",
      href: "/dashboard/customer/reviews",
      icon: Star,
    },
    {
      label: "My Profile",
      href: "/dashboard/customer/profile",
      icon: UserRound,
    },
    {
      label: "Settings",
      href: "/dashboard/customer/settings",
      icon: Settings,
    },
  ],

  TECHNICIAN: [
    {
      label: "Dashboard",
      href: "/dashboard/technician",
      icon: LayoutDashboard,
    },
    {
      label: "Customer's Bookings",
      href: "/dashboard/technician/bookings",
      icon: CalendarDays,
    },
    {
      label: "My Services",
      href: "/dashboard/technician/services",
      icon: Wrench,
    },
    {
      label: "Customer's Reviews",
      href: "/dashboard/technician/reviews",
      icon: Star,
    },
    {
      label: "Availability",
      href: "/dashboard/technician/availability",
      icon: ClipboardList,
    },
    {
      label: "My Profile",
      href: "/dashboard/technician/profile",
      icon: UserRound,
    },
  ],

  ADMIN: [
    {
      label: "Dashboard",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Users",
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      label: "Bookings",
      href: "/dashboard/admin/bookings",
      icon: CalendarDays,
    },
    {
      label: "Services",
      href: "/dashboard/admin/services",
      icon: Wrench,
    },
    {
      label: "Reviews",
      href: "/dashboard/admin/reviews",
      icon: Star,
    },
    {
      label: "Categories",
      href: "/dashboard/admin/categories",
      icon: FolderOpen,
    },
    {
      label: "Settings",
      href: "/dashboard/admin/settings",
      icon: Settings,
    },
  ],
};

export default function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  const items = menuItems[user.role];

  return (
    <aside className="flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      {/* Sidebar Header */}
      <div className="flex h-16 items-center justify-between border-b px-5">
        <Link
          href="/"
          className="text-2xl font-bold text-blue-600"
          onClick={onClose}
        >
          FixItNow
        </Link>

        <button
          onClick={onClose}
          className="rounded-md p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* User Information */}
      <div className="border-b px-5 py-5">
        <p className="font-semibold text-gray-800">{user.name}</p>
        <p className="mt-1 text-sm capitalize text-gray-500">
          {user.role.toLowerCase()}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <Icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t p-4">
        <p className="text-center text-xs text-gray-400">© 2026 FixItNow</p>
      </div>
    </aside>
  );
}
