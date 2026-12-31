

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
  X,
  Mail,
  Phone,
  Calendar,
  Award,
  FileBadge2,
  UserPlus,
  CheckCircle2,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type RoleTab = "all" | "doctor" | "patient" | "admin";
type StatusFilter = "all" | "approved" | "pending" | "rejected";
type UserRole = "doctor" | "patient" | "admin";
type DoctorStatus = "approved" | "pending" | "rejected";

interface UserRecord {
  _id: string;
  name?: string;
  email: string;
  role?: string;
  phone?: string;
  image?: string;
  status?: string;
  verificationStatus?: string;
  department?: string;
  specialization?: string;
  bmdc?: string;
  createdAt?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

// JWT Bearer token & cookie 
async function verifyApi(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const baseUrl = API_URL.replace(/\/+$/, "");
  const url = path.startsWith("http")
    ? path
    : `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Client helper  token 
  const rawToken = await getTokenFromClient();
  const token = String(rawToken || "").replace(/^Bearer\s+/i, "").trim();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(url, {
    cache: "no-store",
    credentials: "include",
    ...init,
    headers,
  });
}

function normalizeRole(raw?: string): UserRole {
  const r = String(raw || "patient").toLowerCase();
  if (r === "doctor") return "doctor";
  if (r === "admin" || r === "administrator") return "admin";
  return "patient";
}

function normalizeDoctorStatus(user: UserRecord): DoctorStatus {
  const raw = String(
    user.verificationStatus || user.status || ""
  ).toLowerCase();
  if (raw === "rejected") return "rejected";
  if (raw === "pending") return "pending";
  if (raw === "approved" || raw === "verified" || raw === "active") {
    return "approved";
  }
  return "pending";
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

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "patient" as UserRole,
    department: "",
  });

  const [busyId, setBusyId] = useState<string | null>(null);

  const refreshUsers = useCallback(async () => {
    try {
      const res = await verifyApi("/user");
      if (!res.ok) throw new Error("Failed to load users");
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Could not refresh users from server.");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      setLoading(true);
      try {
        const res = await verifyApi("/user", { signal: controller.signal });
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
      const docStatus = r === "doctor" ? normalizeDoctorStatus(u) : "approved";

      if (roleTab !== "all" && r !== roleTab) return false;
      if (statusFilter !== "all" && docStatus !== statusFilter) return false;

      if (!q) return true;
      return (
        String(u.name || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.phone || "").toLowerCase().includes(q) ||
        r.includes(q)
      );
    });
  }, [users, roleTab, statusFilter, search]);

  // Doctor verification status PATCH kore 
  const handleDoctorStatusChange = async (
    user: UserRecord,
    nextStatus: DoctorStatus
  ) => {
    setBusyId(user._id);
    try {
      const encodedId = encodeURIComponent(user._id);
      const docStatusRes = await verifyApi(`/doctors/${encodedId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      const userStatus = nextStatus === "approved" ? "active" : nextStatus;
      await verifyApi(`/user/${encodedId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: userStatus,
          verificationStatus: nextStatus,
        }),
      });

      if (!docStatusRes.ok && docStatusRes.status !== 404) {
        throw new Error("Failed to update doctor status");
      }

      setUsers((prev) =>
        prev.map((u) =>
          u._id === user._id
            ? { ...u, status: userStatus, verificationStatus: nextStatus }
            : u
        )
      );

      if (detailsUser?._id === user._id) {
        setDetailsUser((prev) =>
          prev
            ? { ...prev, status: userStatus, verificationStatus: nextStatus }
            : null
        );
      }

      toast.success(`Doctor status updated to ${nextStatus}.`, {
        id: `status-${user._id}`,
      });
      await refreshUsers();
    } catch {
      toast.error("Failed to update doctor status.");
    } finally {
      setBusyId(null);
    }
  };

  // User role PATCH 
  const handleRoleChange = async (user: UserRecord, nextRole: UserRole) => {
    if (normalizeRole(user.role) === nextRole) return;
    setBusyId(user._id);
    try {
      const payload =
        nextRole === "doctor"
          ? { role: nextRole, verificationStatus: "pending", status: "pending" }
          : { role: nextRole, status: "active" };

      const res = await verifyApi(`/user/${encodeURIComponent(user._id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Role update failed");
      const updated = await res.json();
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, ...updated } : u))
      );
      if (detailsUser?._id === user._id) {
        setDetailsUser((prev) => (prev ? { ...prev, ...updated } : null));
      }
      toast.success(`Role updated to ${nextRole}.`, { id: `role-${user._id}` });
      await refreshUsers();
    } catch {
      toast.error("Failed to update role.");
    } finally {
      setBusyId(null);
    }
  };

  // new  user POST kore 
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.email.trim()) {
      toast.error("Email is required.");
      return;
    }
    setBusyId("create");
    try {
      const payload =
        createForm.role === "doctor"
          ? { ...createForm, status: "pending", verificationStatus: "pending" }
          : { ...createForm, status: "active" };

      const res = await verifyApi("/user", {
        method: "POST",
        body: JSON.stringify(payload),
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
      await refreshUsers();
    } catch {
      toast.error("Failed to save user.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            All Users
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage roles and doctor approval status across the platform.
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
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <UserPlus className="h-4 w-4" />
            Add New User
          </button>
        </div>
      </section>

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
                className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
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
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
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
                  const docStatus = normalizeDoctorStatus(user);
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
                          aria-label={`Change role for ${
                            user.name || user.email
                          }`}
                          value={role}
                          disabled={isBusy}
                          onChange={(e) =>
                            void handleRoleChange(
                              user,
                              e.target.value as UserRole
                            )
                          }
                          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold outline-none disabled:opacity-60 ${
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
                        {role === "doctor" ? (
                          <select
                            aria-label={`Doctor status for ${
                              user.name || user.email
                            }`}
                            value={docStatus}
                            disabled={isBusy}
                            onChange={(e) =>
                              void handleDoctorStatusChange(
                                user,
                                e.target.value as DoctorStatus
                              )
                            }
                            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold outline-none disabled:opacity-60 ${
                              docStatus === "rejected"
                                ? "border-rose-200 bg-rose-50 text-rose-700"
                                : docStatus === "pending"
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            <option value="approved">Approve</option>
                            <option value="pending">Pending</option>
                            <option value="rejected">Reject</option>
                          </select>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approved
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailsUser(user)}
                          title="View Details"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {detailsUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  User Details
                </h2>
                <p className="text-xs text-slate-500">Account overview</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{detailsUser.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{detailsUser.phone || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-slate-400" />
                <span className="capitalize">
                  {normalizeRole(detailsUser.role)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FileBadge2 className="h-4 w-4 text-slate-400" />
                <span>{detailsUser.bmdc || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>{formatDate(detailsUser.createdAt)}</span>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={(e) => void handleCreateUser(e)}
            className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                Add New User
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={createForm.name}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, name: e.target.value }))
              }
              placeholder="Full Name"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              value={createForm.email}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, email: e.target.value }))
              }
              placeholder="Email"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={createForm.role}
              onChange={(e) =>
                setCreateForm((p) => ({
                  ...p,
                  role: e.target.value as UserRole,
                }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="admin">Admin</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === "create"}
                className="cursor-pointer rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}