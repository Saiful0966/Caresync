

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Building2,
  Calendar,
  Edit3,
  Eye,
  HeartPulse,
  Plus,
  Search,
  Smile,
  Sparkles,
  Stethoscope,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type DeptStatus = "Active" | "Inactive";

interface DepartmentItem {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  status?: DeptStatus | string;
  icon?: string;
  doctorsCount?: number;
  appointmentsCount?: number;
}

interface DepartmentsTotals {
  departments: number;
  doctors: number;
  appointments: number;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

// JWT Bearer token & cookie
async function verifyApi(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const url = path.startsWith("http")
    ? path
    : `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Client helper token  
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

const ICON_OPTIONS = [
  { value: "Cardiology", label: "Cardiology" },
  { value: "Neurology", label: "Neurology" },
  { value: "Pediatrics", label: "Pediatrics" },
  { value: "Dermatology", label: "Dermatology" },
  { value: "Orthopedics", label: "Orthopedics" },
  { value: "General Medicine", label: "General Medicine" },
] as const;

function DeptIcon({ name }: { name?: string }) {
  const key = String(name || "").trim().toLowerCase();

  if (key.includes("neuro") || key.includes("brain"))
    return <Brain className="h-5 w-5 text-rose-500" />;
  if (key.includes("pedia") || key.includes("baby") || key.includes("child"))
    return <Baby className="h-5 w-5 text-emerald-600" />;
  if (key.includes("derma") || key.includes("spark") || key.includes("skin"))
    return <Sparkles className="h-5 w-5 text-amber-500" />;
  if (key.includes("ortho") || key.includes("bone"))
    return <Bone className="h-5 w-5 text-sky-600" />;
  if (
    key.includes("general") ||
    key.includes("medicine") ||
    key.includes("steth") ||
    key.includes("activity")
  )
    return <Stethoscope className="h-5 w-5 text-violet-600" />;
  if (key.includes("dental") || key.includes("smile"))
    return <Smile className="h-5 w-5 text-cyan-600" />;
  if (key.includes("pulmo"))
    return <Activity className="h-5 w-5 text-blue-600" />;

  return <HeartPulse className="h-5 w-5 text-blue-600" />;
}

function normalizeStatus(status?: string): DeptStatus {
  return String(status || "").toLowerCase() === "inactive"
    ? "Inactive"
    : "Active";
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [totals, setTotals] = useState<DepartmentsTotals>({
    departments: 0,
    doctors: 0,
    appointments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<DeptStatus>("Active");
  const [icon, setIcon] = useState<string>("Cardiology");
  const [saving, setSaving] = useState(false);

  // View modal state
  const [viewDept, setViewDept] = useState<DepartmentItem | null>(null);

  // Initial departments fetch
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await verifyApi("/departments", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = (await res.json()) as {
          data?: DepartmentItem[];
          totals?: DepartmentsTotals;
        };
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];
        if (active) {
          setDepartments(list);
          setTotals(
            payload?.totals ?? {
              departments: list.length,
              doctors: list.reduce(
                (acc, d) => acc + Number(d.doctorsCount || 0),
                0
              ),
              appointments: list.reduce(
                (acc, d) => acc + Number(d.appointmentsCount || 0),
                0
              ),
            }
          );
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (active) setError("Failed to load departments from backend.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  // CRUD  departments  totals refresh 
  async function refreshDepartments() {
    const res = await verifyApi("/departments");
    if (!res.ok) return;
    const payload = (await res.json()) as {
      data?: DepartmentItem[];
      totals?: DepartmentsTotals;
    };
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
    setDepartments(list);
    if (payload?.totals) setTotals(payload.totals);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        String(d.name || "")
          .toLowerCase()
          .includes(q) ||
        String(d.description || "")
          .toLowerCase()
          .includes(q)
    );
  }, [departments, search]);

  function openAddModal() {
    setEditingDept(null);
    setName("");
    setDescription("");
    setStatus("Active");
    setIcon("Cardiology");
    setModalOpen(true);
  }

  function openEditModal(dept: DepartmentItem) {
    setEditingDept(dept);
    setName(dept.name || "");
    setDescription(dept.description || "");
    setStatus(normalizeStatus(dept.status));
    setIcon(dept.icon || "Cardiology");
    setModalOpen(true);
  }

  // new department (POST) & (PATCH)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Department name is required.");
      return;
    }

    setSaving(true);
    try {
      const id = String(editingDept?._id || editingDept?.id || "");
      const path = editingDept
        ? `/departments/${encodeURIComponent(id)}`
        : "/departments";
      const method = editingDept ? "PATCH" : "POST";

      const res = await verifyApi(path, {
        method,
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          status,
          icon,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        message?: string;
      } | null;
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);

      await refreshDepartments();
      toast.success(
        editingDept ? "Department updated." : "Department created."
      );
      setModalOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save department."
      );
    } finally {
      setSaving(false);
    }
  }

  // Department delete 
  async function handleDelete(dept: DepartmentItem) {
    const id = String(dept._id || dept.id || "");
    if (!id) return;
    try {
      const res = await verifyApi(`/departments/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await refreshDepartments();
      toast.success("Department deleted.");
    } catch {
      toast.error("Failed to delete department.");
    }
  }

  return (
    <div className="space-y-5">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 px-6 py-7 text-white shadow-sm">
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Departments
            </h1>
            <p className="mt-0.5 text-sm text-blue-100">
              Explore our medical departments and find the right specialist.
            </p>
          </div>
        </div>
      </section>

      {/* 4  Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Departments
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : totals.departments}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Doctors</p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : totals.doctors}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-50 text-sky-600">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Appointments
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : totals.appointments}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Active Departments
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading
                  ? "—"
                  : departments.filter(
                      (d) => normalizeStatus(d.status) === "Active"
                    ).length}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-50 text-violet-600">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </section>

      {/* Our Departments Grid */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Building2 className="h-4 w-4 text-blue-600" />
            Our Departments
          </h2>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search department..."
              className="w-60 rounded-xl border border-slate-200 py-1.5 pr-3 pl-8 text-xs outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Loading departments...
          </p>
        ) : error ? (
          <p className="py-8 text-center text-sm text-rose-500">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No departments found. Click &ldquo;+ Add Department&rdquo; to create
            one.
          </p>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {filtered.map((dept, i) => {
              const id = String(dept._id || dept.id || i);
              return (
                <div
                  key={id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 transition hover:border-blue-200 hover:bg-white"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-2xs">
                      <DeptIcon name={dept.icon || dept.name} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {dept.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {Number(dept.doctorsCount || 0)} Doctors
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/specialists?department=${encodeURIComponent(dept.name)}`}
                    className="mt-4 inline-flex w-fit items-center gap-1 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Department Management Table */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Stethoscope className="h-4 w-4 text-blue-600" />
            Department Management
          </h2>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Department
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Total Doctors</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No records yet.
                  </td>
                </tr>
              ) : (
                filtered.map((dept, i) => {
                  const id = String(dept._id || dept.id || i);
                  const st = normalizeStatus(dept.status);
                  return (
                    <tr key={id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-medium text-slate-600">
                        {i + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                            <DeptIcon name={dept.icon || dept.name} />
                          </div>
                          <span className="font-semibold text-slate-900">
                            {dept.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {dept.description || "—"}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {Number(dept.doctorsCount || 0)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            st === "Active"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {st}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewDept(dept)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blue-200 bg-blue-50/60 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(dept)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(dept)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 bg-rose-50/70 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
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
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingDept ? "Edit Department" : "Add Department"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Department Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Cardiology"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Heart related treatments and care."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DeptStatus)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Icon
                  </label>
                  <select
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl bg-blue-600 px-5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View Modal */}
      {viewDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Department Details
              </h3>
              <button
                type="button"
                onClick={() => setViewDept(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-semibold text-slate-900">Name:</span>{" "}
                {viewDept.name}
              </p>
              <p>
                <span className="font-semibold text-slate-900">
                  Description:
                </span>{" "}
                {viewDept.description || "—"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">
                  Total Doctors:
                </span>{" "}
                {Number(viewDept.doctorsCount || 0)}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Status:</span>{" "}
                {normalizeStatus(viewDept.status)}
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewDept(null)}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}