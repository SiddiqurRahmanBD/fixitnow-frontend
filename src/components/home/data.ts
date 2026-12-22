import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  Zap,
  Droplets,
  Paintbrush,
  Wind,
  Hammer,
  Home,
  Search,
  CalendarCheck,
  ThumbsUp,
  Headset,
} from "lucide-react";

// Home Service Categories
export const categories = [
  {
    name: "Electrical",
    description: "Electrical repair & installation",
    icon: Zap,
    color: "bg-yellow-100 text-yellow-600",
  },
  {
    name: "Plumbing",
    description: "Pipes, taps & water systems",
    icon: Droplets,
    color: "bg-blue-100 text-blue-600",
  },
  {
    name: "Cleaning",
    description: "Home & office cleaning",
    icon: Home,
    color: "bg-green-100 text-green-600",
  },
  {
    name: "Painting",
    description: "Professional painting services",
    icon: Paintbrush,
    color: "bg-purple-100 text-purple-600",
  },
  {
    name: "AC Repair",
    description: "AC servicing & maintenance",
    icon: Wind,
    color: "bg-cyan-100 text-cyan-600",
  },
  {
    name: "Carpentry",
    description: "Furniture repair & installation",
    icon: Hammer,
    color: "bg-orange-100 text-orange-600",
  },
];

// Why Choose Us Features
export const features = [
  {
    title: "Verified Professionals",
    description:
      "Get help from skilled and verified technicians you can trust.",
    icon: ShieldCheck,
  },
  {
    title: "Affordable Pricing",
    description: "Enjoy transparent pricing without unexpected hidden charges.",
    icon: CheckCircle2,
  },
  {
    title: "Quick Booking",
    description: "Book your preferred home service in just a few simple steps.",
    icon: Clock,
  },
  {
    title: "Customer Support",
    description:
      "Our support team is ready to help whenever you need assistance.",
    icon: Headset,
  },
];

// How It Works Steps
export const steps = [
  {
    number: "01",
    title: "Find a Service",
    description:
      "Browse our services and choose the one that matches your needs.",
    icon: Search,
  },
  {
    number: "02",
    title: "Book a Technician",
    description: "Select your preferred date and time and submit your booking.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Enjoy Your Service",
    description:
      "Get professional service at your doorstep and enjoy peace of mind.",
    icon: ThumbsUp,
  },
];
