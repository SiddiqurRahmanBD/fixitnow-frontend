"use client";

import { useAuth } from "@/app/(auth)/context/auth-context";



export default function LogoutButton() {
  const { logout } = useAuth();

  return <button onClick={logout}>Logout</button>;
}
