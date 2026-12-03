import React from "react";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { requireStaff } from "@/lib/auth-guards";

export const metadata = {
  title: "Admin Dashboard | Zlaviya Store",
  description: "Electronics Store Management & Control Center",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user;
  try {
    user = await requireStaff();
  } catch {
    redirect("/login?redirect=/admin");
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
