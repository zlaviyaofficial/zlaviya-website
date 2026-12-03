import React from "react";
import { requireAdmin } from "@/lib/auth-guards";
import { getUsersList } from "@/lib/data/reviews";
import { getCustomStaffList } from "@/lib/staff-store";
import UsersClient from "./UsersClient";

export default async function AdminUsersPage() {
  await requireAdmin();
  const [users, customStaff] = await Promise.all([
    getUsersList(),
    getCustomStaffList(),
  ]);

  return <UsersClient initialUsers={users} initialStaffRoles={customStaff} />;
}

