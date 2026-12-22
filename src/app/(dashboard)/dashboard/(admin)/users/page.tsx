"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Users,
  Stethoscope,
  HeartPulse,
  Shield,
  Search,
  Eye,
  Pencil,
  X,
  Mail,
  Phone,
  Calendar,
  Award,
  FileBadge2,
  UserPlus,
} from "lucide-react";

type RoleTab = "all" | "doctor" | "patient" | "admin";
type StatusFilter = "all" | "active" | "inactive" | "suspended";
type UserRole = "doctor" | "patient" | "admin";

interface UserRecord {
  _id: string;
  name?: string;
  email: string;
  role?: string;
  phone?: string;
  image?: string;
  status?: string;
  department?: string;
  specialization?: string;
  bmdc?: string;
  createdAt?: string;
  lastActive?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function normalizeRole(raw?: string): UserRole {
  const r = String(raw || "patient").toLowerCase();
  if (r === "doctor") return "doctor";
  if (r === "admin" || r === "administrator") return "admin";
  return "patient";
}

function normalizeStatus(raw?: string): "active" | "inactive" | "suspended" {
  const s = String(raw || "active").toLowerCase();
  if (s === "suspended") return "suspended";
  if (s === "inactive") return "inactive";
  return "active";
}

function formatDate(raw?: string): string {
  if (!raw) return "N/A";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function AllUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [roleTab, setRoleTab] = useState<RoleTab>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const [detailsUser, setDetailsUser] = useState<UserRecord | null>(null);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    role: "patient" as UserRole,
    department: "",
    bmdc: "",
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "patient" as UserRole,
    department: "",
  });

  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(
    async (showLoader = false, signal?: AbortSignal) => {
      if (showLoader) setLoading(true);
      try {
        const res = await fetch(`${API_URL}/user`, {
          cache: "no-store",
          signal,
        });
        if (!res.ok) throw new Error("Failed to load users");
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        toast.error("Could not load users from server.");
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      try {
        const res = await fetch(`${API_URL}/user`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load users");
        const data = await res.json();
        if (!controller.signal.aborted) {
          setUsers(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          toast.error("Could not load users from server.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void init();
    return () => controller.abort();
  }, []);

  const counts = useMemo(() => {
    let doctors = 0;
    let patients = 0;
    let admins = 0;
    for (const u of users) {
      const r = normalizeRole(u.role);
      if (r === "doctor") doctors += 1;
      else if (r === "admin") admins += 1;
      else patients += 1;
    }
    return { total: users.length, doctors, patients, admins };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const r = normalizeRole(u.role);
      const st = normalizeStatus(u.status);

      if (roleTab !== "all" && r !== roleTab) return false;
      if (statusFilter !== "all" && st !== statusFilter) return false;

      if (!q) return true;
      return (
        String(u.name || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.phone || "").toLowerCase().includes(q) ||
        r.includes(q)
      );
    });
  }, [users, roleTab, statusFilter, search]);

  const openEditModal = (user: UserRecord) => {
    setEditingUser(user);
    setEditForm({
      name: user.name || "",
      phone: user.phone || "",
      role: normalizeRole(user.role),
      department: user.department || user.specialization || "",
      bmdc: user.bmdc || "",
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setBusyId(editingUser._id);
    try {
      const res = await fetch(`${API_URL}/user/${editingUser._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) throw new Error("Failed to update user");
      const updated = await res.json();
      setUsers((prev) =>
        prev.map((u) => (u._id === editingUser._id ? { ...u, ...updated } : u))
      );
      if (detailsUser?._id === editingUser._id) {
        setDetailsUser((prev) => (prev ? { ...prev, ...updated } : null));
      }
      setEditingUser(null);
      toast.success("User updated.");
      await loadUsers(false);
    } catch {
      toast.error("Failed to update user.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (user: UserRecord, nextRole: UserRole) => {
    if (normalizeRole(user.role) === nextRole) return;
    setBusyId(user._id);
    try {
      const res = await fetch(`${API_URL}/user/${user._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (!res.ok) throw new Error("Role update failed");
      const updated = await res.json();
      setUsers((prev) =>
        prev.map((u) =>
          u._id === user._id ? { ...u, role: updated?.role || nextRole } : u
        )
      );
      if (detailsUser?._id === user._id) {
        setDetailsUser((prev) =>
          prev ? { ...prev, role: updated?.role || nextRole } : null
        );
      }
      toast.success(`Role updated to ${nextRole}.`);
      await loadUsers(false);
    } catch {
      toast.error("Failed to update role.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.email.trim()) {
      toast.error("Email is required.");
      return;
    }
    setBusyId("create");
    try {
      const res = await fetch(`${API_URL}/user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      if (!res.ok) throw new Error("Failed to create user");
      setCreateOpen(false);
      setCreateForm({
        name: "",
        email: "",
        phone: "",
        role: "patient",
        department: "",
      });
      toast.success("User saved.");
      await loadUsers(false);
    } catch {
      toast.error("Failed to save user.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            All Users
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage, search, and monitor all platform users (doctors, patients,
            and administrators).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="w-64 rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            Add New User
          </button>
        </div>
      </section>

      {/* Overview Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Users className="h-4 w-4 text-[#2563EB]" />
            <span>Total Users</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {counts.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Stethoscope className="h-4 w-4 text-blue-600" />
            <span>Doctors</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-blue-700">
            {counts.doctors}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <HeartPulse className="h-4 w-4 text-emerald-600" />
            <span>Patients</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {counts.patients}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Shield className="h-4 w-4 text-amber-600" />
            <span>Admins</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-amber-700">
            {counts.admins}
          </p>
        </div>
      </section>

      {/* Tabs, Status Filter & Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: `All Users (${counts.total})` },
                { key: "doctor", label: `Doctors (${counts.doctors})` },
                { key: "patient", label: `Patients (${counts.patients})` },
                { key: "admin", label: `Admins (${counts.admins})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleTab(tab.key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  roleTab === tab.key
                    ? "bg-[#2563EB] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#2563EB]"
          >
            <option value="all">Status: All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/70">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">User Info</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const role = normalizeRole(user.role);
                  const status = normalizeStatus(user.status);
                  const isBusy = busyId === user._id;

                  return (
                    <tr key={user._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name || user.email}
                              className="h-9 w-9 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
                              {(user.name || user.email || "U")[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900">
                              {user.name || "User"}
                            </div>
                            <div className="text-xs text-slate-500">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change role for ${user.name || user.email}`}
                          value={role}
                          disabled={isBusy}
                          onChange={(e) =>
                            void handleRoleChange(
                              user,
                              e.target.value as UserRole
                            )
                          }
                          className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none disabled:opacity-60 cursor-pointer ${
                            role === "doctor"
                              ? "border-blue-200 bg-blue-50 text-blue-700"
                              : role === "admin"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          <option value="patient">Patient</option>
                          <option value="doctor">Doctor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            status === "suspended"
                              ? "bg-rose-50 text-rose-700"
                              : status === "inactive"
                              ? "bg-slate-100 text-slate-600"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            title="Edit User"
                            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDetailsUser(user)}
                            title="View Details"
                            className="rounded-lg p-1.5 text-[#2563EB] hover:bg-blue-50 cursor-pointer"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>Showing all {filteredUsers.length} users on one page</span>
          <span>End of list</span>
        </div>
      </section>

      {/* User Details Dialog */}
      {detailsUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  User Details
                </h2>
                <p className="text-xs text-slate-500">
                  Comprehensive profile overview and account activity
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4">
              {detailsUser.image ? (
                <img
                  src={detailsUser.image}
                  alt={detailsUser.name || detailsUser.email}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-xl font-bold text-[#2563EB]">
                  {(
                    detailsUser.name ||
                    detailsUser.email ||
                    "U"
                  )[0].toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {detailsUser.name || "User"}
                </h3>
                <div className="mt-1 flex items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                    {normalizeRole(detailsUser.role)}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-700">
                    {normalizeStatus(detailsUser.status)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Full Name</p>
                  <p className="font-semibold text-slate-900">
                    {detailsUser.name || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Email Address</p>
                  <p className="font-semibold text-slate-900">
                    {detailsUser.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Phone Number</p>
                  <p className="font-semibold text-slate-900">
                    {detailsUser.phone || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Award className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Role / Model</p>
                  <p className="font-semibold capitalize text-slate-900">
                    {normalizeRole(detailsUser.role)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Stethoscope className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Specialty</p>
                  <p className="font-semibold text-slate-900">
                    {detailsUser.department ||
                      detailsUser.specialization ||
                      "General"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <FileBadge2 className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">BMDC License</p>
                  <p className="font-semibold text-slate-900">
                    {detailsUser.bmdc || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Joined Date</p>
                  <p className="font-semibold text-slate-900">
                    {formatDate(detailsUser.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={(e) => void handleSaveEdit(e)}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Edit User</h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Role
                </label>
                <select
                  value={editForm.role}
                  onChange={(e) =>
                    setEditForm((p) => ({
                      ...p,
                      role: e.target.value as UserRole,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#2563EB]"
                >
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === editingUser._id}
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create User Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={(e) => void handleCreateUser(e)}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                Add New User
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={createForm.phone}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Role
                </label>
                <select
                  value={createForm.role}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      role: e.target.value as UserRole,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#2563EB]"
                >
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === "create"}
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                Create User
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}