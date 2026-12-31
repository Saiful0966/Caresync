

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Search,
  Video,
  X,
  XCircle,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

//Better Auth  JWT Authorization: Bearer <token> 
async function getAuthHeaders(includeJson = false): Promise<HeadersInit> {
  const token = await getTokenFromClient();
  const headers: Record<string, string> = {};

  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

interface ApiAppointment {
  _id?: string;
  id?: string;
  patientName?: string;
  patientEmail?: string;
  contactPhone?: string;
  patientPhone?: string;
  phone?: string;
  doctorName?: string;
  doctorEmail?: string;
  doctorImage?: string;
  doctorSpecialization?: string;
  doctorSpecialty?: string;
  clinicName?: string;
  location?: string;
  department?: string;
  date?: string;
  time?: string;
  startTime?: string;
  mode?: string;
  bookingType?: string;
  fee?: number | string;
  status?: string;
  disease?: string;
  symptoms?: string;
  medicalHistory?: string;
}

interface SessionPatient {
  name?: string;
  email?: string;
  phone?: string;
}

const STATUS_FILTERS = [
  "All Status",
  "Pending",
  "Approved",
  "In Consultation",
  "Completed",
  "Rejected",
  "Cancelled",
] as const;

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.appointments)) return obj.appointments;
  }
  return [];
}

function normalizeStatus(status?: string): string {
  const s = String(status || "Pending").trim().toLowerCase();
  if (s === "approved") return "Approved";
  if (
    s === "in consultation" ||
    s === "in_consultation" ||
    s === "in consultuytion"
  ) {
    return "In Consultation";
  }
  if (s === "completed") return "Completed";
  if (s === "rejected") return "Rejected";
  if (s === "cancelled" || s === "canceled") return "Cancelled";
  return "Pending";
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case "Approved":
    case "Completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "In Consultation":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "Rejected":
    case "Cancelled":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

function formatDateTime(apt: ApiAppointment): { date: string; time: string } {
  const parsed = apt.date ? new Date(apt.date) : null;
  const date =
    parsed && !Number.isNaN(parsed.getTime())
      ? parsed.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : apt.date || "N/A";
  const time = apt.time || apt.startTime || "N/A";
  return { date, time };
}

function formatFee(fee?: number | string): string {
  if (fee === undefined || fee === null || fee === "") return "৳0";
  const num = Number(fee);
  if (!Number.isNaN(num)) return `৳${num.toLocaleString("en-US")}`;
  return String(fee);
}

async function fetchAppointmentsData(signal: AbortSignal): Promise<{
  appointments: ApiAppointment[];
  sessionPatient: SessionPatient | null;
}> {
  let sessionPatient: SessionPatient | null = null;
  let email = "";

  try {
    const sessionRes = await fetch("/api/auth/get-session", {
      cache: "no-store",
      signal,
    });
    if (sessionRes.ok) {
      const data = (await sessionRes.json()) as { user?: SessionPatient };
      if (data?.user) {
        sessionPatient = data.user;
        email = String(data.user.email || "").trim();
      }
    }
  } catch {
    // ignore session errors
  }

  const url = email
    ? `${API_URL}/appointments?patientEmail=${encodeURIComponent(email)}`
    : `${API_URL}/appointments`;

  // GET /appointments- Bearer token pathanohoiche  (Express-verifyApi)
  const headers = await getAuthHeaders();
  const res = await fetch(url, {
    headers,
    credentials: "include",
    cache: "no-store",
    signal,
  });
  if (!res.ok) throw new Error("Failed to fetch appointments");

  const raw = extractArray(await res.json()) as ApiAppointment[];
  const emailKey = email.toLowerCase();
  const filtered = emailKey
    ? raw.filter(
        (a) =>
          !a.patientEmail || a.patientEmail.toLowerCase().trim() === emailKey
      )
    : raw;

  return { appointments: filtered, sessionPatient };
}

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<ApiAppointment[]>([]);
  const [sessionPatient, setSessionPatient] = useState<SessionPatient | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All Status");

  const [viewingApt, setViewingApt] = useState<ApiAppointment | null>(null);
  const [editingApt, setEditingApt] = useState<ApiAppointment | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editSymptoms, setEditSymptoms] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchAppointmentsData(controller.signal)
      .then(({ appointments: list, sessionPatient: patient }) => {
        if (!active || controller.signal.aborted) return;
        setAppointments(list);
        setSessionPatient(patient);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (active) toast.error("Failed to load appointments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const stats = useMemo(() => {
    const total = appointments.length;
    const upcoming = appointments.filter((a) => {
      const s = normalizeStatus(a.status);
      return (
        s === "Pending" || s === "Approved" || s === "In Consultation"
      );
    }).length;
    const completed = appointments.filter(
      (a) => normalizeStatus(a.status) === "Completed"
    ).length;
    const cancelled = appointments.filter((a) => {
      const s = normalizeStatus(a.status);
      return s === "Cancelled" || s === "Rejected";
    }).length;

    return { total, upcoming, completed, cancelled };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((apt) => {
      const normalized = normalizeStatus(apt.status);
      const matchesStatus =
        statusFilter === "All Status" || normalized === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return [
        apt.doctorName,
        apt.department,
        apt.doctorSpecialization,
        apt.mode,
        apt.disease,
        normalized,
      ].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [appointments, search, statusFilter]);

  const openEditModal = (apt: ApiAppointment) => {
    setEditingApt(apt);
    setEditDate(apt.date ? String(apt.date).slice(0, 10) : "");
    setEditTime(apt.time || apt.startTime || "");
    setEditSymptoms(apt.symptoms || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApt) return;
    const id = editingApt._id || editingApt.id;
    if (!id) return;

    setSaving(true);
    try {
      //  PATCH /appointments/:id-এ Content-Type + Bearer token 
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/appointments/${id}`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({
          date: editDate,
          time: editTime,
          symptoms: editSymptoms,
        }),
      });
      if (!res.ok) throw new Error("Update failed");

      setAppointments((prev) =>
        prev.map((a) =>
          (a._id || a.id) === id
            ? { ...a, date: editDate, time: editTime, symptoms: editSymptoms }
            : a
        )
      );
      toast.success("Appointment updated.");
      setEditingApt(null);
    } catch {
      toast.error("Failed to update appointment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10">
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-blue-50/90">
            View and manage all your appointments.
          </p>
        </div>
      </section>

      {/* Stat Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Appointments"
          value={loading ? "—" : String(stats.total)}
          icon={<Calendar className="h-5 w-5 text-blue-600" />}
          iconBg="bg-blue-50"
          arrowColor="text-blue-500"
        />
        <StatCard
          label="Upcoming"
          value={loading ? "—" : String(stats.upcoming)}
          icon={<Clock className="h-5 w-5 text-indigo-600" />}
          iconBg="bg-indigo-50"
          arrowColor="text-indigo-500"
        />
        <StatCard
          label="Completed"
          value={loading ? "—" : String(stats.completed)}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          iconBg="bg-emerald-50"
          arrowColor="text-emerald-500"
        />
        <StatCard
          label="Cancelled"
          value={loading ? "—" : String(stats.cancelled)}
          icon={<XCircle className="h-5 w-5 text-rose-600" />}
          iconBg="bg-rose-50"
          arrowColor="text-rose-500"
        />
      </section>

      {/* Single-Page Appointment List */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              Appointment List
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search appointments..."
                className="w-56 rounded-full border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
            >
              {STATUS_FILTERS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-600">
                <th className="rounded-l-xl px-4 py-3 font-semibold">Doctor</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                <th className="px-4 py-3 font-semibold">Mode</th>
                <th className="px-4 py-3 font-semibold">Fee</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="rounded-r-xl px-4 py-3 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading appointments...
                  </td>
                </tr>
              ) : filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((apt, idx) => {
                  const status = normalizeStatus(apt.status);
                  const { date, time } = formatDateTime(apt);
                  const docName = apt.doctorName || "Doctor";
                  const dept =
                    apt.department ||
                    apt.doctorSpecialization ||
                    apt.doctorSpecialty ||
                    "General";
                  const mode = apt.mode || "In Clinic";
                  const isOnline =
                    mode.toLowerCase().includes("online") ||
                    mode.toLowerCase().includes("video");

                  return (
                    <tr
                      key={apt._id || apt.id || idx}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        <div className="flex items-center gap-3">
                          {apt.doctorImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={apt.doctorImage}
                              alt={docName}
                              className="h-9 w-9 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                              {docName.replace("Dr. ", "")[0] || "D"}
                            </div>
                          )}
                          <span>{docName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{dept}</td>
                      <td className="px-4 py-3.5 text-slate-700">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-blue-500" />
                          <div>
                            <p className="leading-tight font-medium">{date}</p>
                            <p className="text-xs text-slate-500">{time}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
                          {isOnline ? (
                            <Video className="h-3.5 w-3.5" />
                          ) : (
                            <Building2 className="h-3.5 w-3.5" />
                          )}
                          {mode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800">
                        {formatFee(apt.fee)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusBadgeClass(
                            status
                          )}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingApt(apt)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(apt)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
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

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-blue-900">
          <span>
            Showing all {filteredAppointments.length} of {appointments.length}{" "}
            appointments
          </span>
          <Link href="/specialists" className="text-blue-600 hover:underline">
            + Book New Appointment
          </Link>
        </div>
      </section>

      {/* View Modal: Patient + Doctor + Appointment + Status */}
      {viewingApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="max-h-[88vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-bold text-slate-900">
                  Appointment Details
                </h3>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(
                    normalizeStatus(viewingApt.status)
                  )}`}
                >
                  {normalizeStatus(viewingApt.status)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setViewingApt(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm text-slate-700">
              <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Patient Details
              </h4>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <p>
                  <strong>Name:</strong>{" "}
                  {viewingApt.patientName || sessionPatient?.name || "N/A"}
                </p>
                <p>
                  <strong>Email:</strong>{" "}
                  {viewingApt.patientEmail || sessionPatient?.email || "N/A"}
                </p>
                <p>
                  <strong>Phone:</strong>{" "}
                  {viewingApt.contactPhone ||
                    viewingApt.patientPhone ||
                    viewingApt.phone ||
                    sessionPatient?.phone ||
                    "N/A"}
                </p>
                <p>
                  <strong>Booking Type:</strong>{" "}
                  {viewingApt.bookingType || "N/A"}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-sm text-slate-700">
              <h4 className="text-xs font-bold tracking-wide text-blue-700 uppercase">
                Doctor Details
              </h4>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <p>
                  <strong>Doctor:</strong> {viewingApt.doctorName || "N/A"}
                </p>
                <p>
                  <strong>Doctor Email:</strong>{" "}
                  {viewingApt.doctorEmail || "N/A"}
                </p>
                <p>
                  <strong>Department:</strong>{" "}
                  {viewingApt.department ||
                    viewingApt.doctorSpecialization ||
                    viewingApt.doctorSpecialty ||
                    "N/A"}
                </p>
                <p>
                  <strong>Clinic / Location:</strong>{" "}
                  {viewingApt.clinicName || viewingApt.location || "N/A"}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-100 bg-white p-4 text-sm text-slate-700">
              <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Appointment &amp; Medical Details
              </h4>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <p>
                  <strong>Status:</strong> {normalizeStatus(viewingApt.status)}
                </p>
                <p>
                  <strong>Date &amp; Time:</strong>{" "}
                  {formatDateTime(viewingApt).date} •{" "}
                  {formatDateTime(viewingApt).time}
                </p>
                <p>
                  <strong>Mode:</strong> {viewingApt.mode || "N/A"}
                </p>
                <p>
                  <strong>Fee:</strong> {formatFee(viewingApt.fee)}
                </p>
                <p className="sm:col-span-2">
                  <strong>Disease:</strong> {viewingApt.disease || "N/A"}
                </p>
                <p className="sm:col-span-2">
                  <strong>Symptoms:</strong> {viewingApt.symptoms || "N/A"}
                </p>
                <p className="sm:col-span-2">
                  <strong>Medical History:</strong>{" "}
                  {viewingApt.medicalHistory || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setViewingApt(null)}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Edit Appointment
              </h3>
              <button
                type="button"
                onClick={() => setEditingApt(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Date
                </label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Time
                </label>
                <input
                  type="text"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  placeholder="e.g. 10:00 AM"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Symptoms
                </label>
                <textarea
                  rows={3}
                  value={editSymptoms}
                  onChange={(e) => setEditSymptoms(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingApt(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  iconBg,
  arrowColor,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
  arrowColor: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBg}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="text-2xl font-extrabold text-slate-900">{value}</p>
        </div>
      </div>
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-sm font-bold ${arrowColor}`}
      >
        →
      </span>
    </div>
  );
}