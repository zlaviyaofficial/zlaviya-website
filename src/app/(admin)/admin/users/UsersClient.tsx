"use client";

import React, { useState } from "react";
import {
  Shield,
  Check,
  AlertCircle,
  Loader2,
  Plus,
  Edit2,
  Trash2,
  X,
  Lock,
  Mail,
  UserCheck,
} from "lucide-react";
import {
  createCustomStaffRole,
  updateCustomStaffRole,
  deleteCustomStaffRole,
  updateUserRole,
} from "@/actions/users";
import type { CustomStaffMember } from "@/lib/staff-store";

const PERMISSION_OPTIONS = [
  { key: "dashboard", label: "Dashboard Overview" },
  { key: "categories", label: "Categories" },
  { key: "products", label: "Products" },
  { key: "brands", label: "Brands" },
  { key: "orders", label: "Orders Management" },
  { key: "reviews", label: "Product Reviews" },
  { key: "banners", label: "Hero & Promo Banners" },
  { key: "messages", label: "Customer Inquiries" },
  { key: "content", label: "Site Content & FAQs" },
  { key: "settings", label: "Store & Deal Settings" },
  { key: "users", label: "Staff & Role Access" },
];

interface UsersClientProps {
  initialUsers: any[];
  initialStaffRoles: CustomStaffMember[];
}

export default function UsersClient({
  initialUsers,
  initialStaffRoles,
}: UsersClientProps) {
  const [staffRoles, setStaffRoles] = useState<CustomStaffMember[]>(initialStaffRoles || []);
  const [users, setUsers] = useState(initialUsers || []);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modal state for Add / Edit Role
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<CustomStaffMember | null>(null);
  const [fullName, setFullName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState<string[]>(["dashboard", "products", "orders"]);
  const [saving, setSaving] = useState(false);

  const openAddModal = () => {
    setEditingStaff(null);
    setFullName("");
    setRoleTitle("Store Manager");
    setEmail("");
    setPassword("");
    setPermissions(["dashboard", "categories", "products", "orders"]);
    setModalOpen(true);
  };

  const openEditModal = (staff: CustomStaffMember) => {
    setEditingStaff(staff);
    setFullName(staff.fullName);
    setRoleTitle(staff.roleTitle);
    setEmail(staff.email);
    setPassword("");
    setPermissions(staff.permissions || ["dashboard"]);
    setModalOpen(true);
  };

  const togglePermission = (key: string) => {
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      if (editingStaff) {
        const res = await updateCustomStaffRole(editingStaff.id, {
          fullName,
          email,
          password: password.trim() || undefined,
          roleTitle,
          permissions,
        });
        if (!res.ok) throw new Error(res.error);
        setStaffRoles((prev) =>
          prev.map((s) => (s.id === editingStaff.id ? res.data : s))
        );
        setMessage({ type: "success", text: `Role "${roleTitle}" updated successfully.` });
      } else {
        const res = await createCustomStaffRole({
          fullName,
          email,
          password,
          roleTitle,
          permissions,
        });
        if (!res.ok) throw new Error(res.error);
        setStaffRoles((prev) => [res.data, ...prev]);
        setMessage({ type: "success", text: `Role "${roleTitle}" created successfully.` });
      }
      setModalOpen(false);
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to save staff role" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = async (staff: CustomStaffMember) => {
    if (!confirm(`Are you sure you want to delete "${staff.fullName}" (${staff.roleTitle})?`)) {
      return;
    }
    setUpdatingId(staff.id);
    setMessage(null);
    try {
      const res = await deleteCustomStaffRole(staff.id);
      if (!res.ok) throw new Error(res.error);
      setStaffRoles((prev) => prev.filter((s) => s.id !== staff.id));
      setMessage({ type: "success", text: `Deleted "${staff.fullName}" successfully.` });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to delete staff role" });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingId(userId);
    setMessage(null);
    try {
      const res = await updateUserRole(userId, newRole);
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
        setMessage({ type: "success", text: "User role updated successfully." });
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: "error", text: res.error || "Failed to update role" });
      }
    } catch (e: any) {
      setMessage({ type: "error", text: e?.message || "Failed to update role" });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Staff & Role Access Management
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Create staff accounts, set their email & password, and control exactly which Admin pages they can access.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-md shadow-slate-950/10 active:scale-95 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Role / Staff</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
              : "bg-red-50 border border-red-200 text-red-600"
          }`}
        >
          {message.type === "success" ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Primary Admin Card */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm">Primary Store Admin</span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600/15 text-blue-300 border border-blue-600/30 text-[10px] font-bold uppercase">
                Full Access
              </span>
            </div>
            <div className="text-xs text-slate-300 mt-1">
              Email: <span className="font-mono text-white">admin@zlaviyastore.com</span>
            </div>
          </div>
        </div>
        <div className="text-[11px] text-slate-400">
          Owner account with unrestricted access to all store settings and staff roles.
        </div>
      </div>

      {/* Custom Roles & Staff Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-600" />
            <span>Custom Staff Roles ({staffRoles.length})</span>
          </h2>
        </div>

        {staffRoles.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="text-xs text-slate-500 font-medium">
              No custom staff roles created yet. Click &quot;Add Role / Staff&quot; to create a limited-access role for your team.
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-5">Staff Member</th>
                  <th className="py-3.5 px-5">Role Title</th>
                  <th className="py-3.5 px-5">Allowed Sections</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {staffRoles.map((staff) => (
                  <tr key={staff.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900">{staff.fullName}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{staff.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800">
                        {staff.roleTitle}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex flex-wrap gap-1 max-w-md">
                        {(staff.permissions || []).map((p) => {
                          const label = PERMISSION_OPTIONS.find((o) => o.key === p)?.label || p;
                          return (
                            <span
                              key={p}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(staff)}
                          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors"
                          title="Edit Role"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === staff.id}
                          onClick={() => handleDeleteStaff(staff)}
                          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
                          title="Delete Role"
                        >
                          {updatingId === staff.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registered Customers / Database Profiles (if any) */}
      {users.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900 text-sm">Registered Customer Accounts</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Contact Phone</th>
                  <th className="py-3 px-4">Current Role</th>
                  <th className="py-3 px-4 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{u.full_name || "Customer"}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{u.phone || "—"}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700">
                        {u.role === "SUPER_ADMIN" ? "ADMIN" : u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <select
                        value={u.role === "SUPER_ADMIN" ? "ADMIN" : u.role}
                        disabled={updatingId === u.id}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
                      >
                        <option value="CUSTOMER">Customer</option>
                        <option value="CONTENT_MANAGER">Content Manager</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Role Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {editingStaff ? "Edit Staff Role & Access" : "Create New Role / Staff"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ali Raza"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Role Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Order Manager"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Login Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="staff@zlaviyastore.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {editingStaff ? "New Password (leave blank to keep existing)" : "Login Password *"}
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required={!editingStaff}
                    minLength={6}
                    placeholder={editingStaff ? "••••••" : "Minimum 6 characters"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700">
                    Limit Access (Select Allowed Admin Pages) *
                  </label>
                  <div className="flex gap-2 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setPermissions(PERMISSION_OPTIONS.map((o) => o.key))}
                      className="text-blue-600 hover:underline"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setPermissions(["dashboard"])}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  {PERMISSION_OPTIONS.map((opt) => {
                    const checked = permissions.includes(opt.key);
                    return (
                      <label
                        key={opt.key}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                          checked
                            ? "bg-white border-blue-300 text-slate-900 shadow-sm"
                            : "border-transparent text-slate-500 hover:bg-white/60"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(opt.key)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white text-xs font-bold shadow-md flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingStaff ? "Save Changes" : "Create Role"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
