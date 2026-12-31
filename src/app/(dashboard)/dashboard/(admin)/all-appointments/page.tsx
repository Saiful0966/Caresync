

"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Search,
  Stethoscope,
  User,
  X,
  XCircle,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type TabKey = "all" | "upcoming" | "completed" | "cancelled";

export interface AdminAppointment {
  _id?: string;
  id?: string;
  appointmentCode?: string;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  phone?: string;
  patientImage?: string;
  disease?: string;
  symptoms?: string;
  medicalHistory?: string;
  doctorName?: string;
  doctorEmail?: string;
  doctorPhone?: string;
  doctorImage?: string;
  department?: string;
  specialization?: string;
  bmdc?: string;
  date?: string;
  time?: string;
  mode?: string;
  consultationType?: string;
  bookingType?: string;
  fee?: number;
  amount?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
}

interface DirectoryUser {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  image?: string;
  imageUrl?: string;
  department?: string;
  specialization?: string;
  bmdc?: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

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

function extractArray<T>(payload: unknown, keys: string[] = []): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const k of ["data", ...keys]) {
      if (Array.isArray(obj[k])) return obj[k] as T[];
    }
  }
  return [];
}

function normalizeApptStatus(
  status?: string
): "scheduled" | "in_progress" | "completed" | "cancelled" {
  const s = String(status || "")
    .trim()
    .toLowerCase();
  if (s === "completed" || s === "done") return "completed";
  if (
    s === "cancelled" ||
    s === "canceled" ||
    s === "no-show" ||
    s === "no_show"
  ) {
    return "cancelled";
  }
  if (s === "in progress" || s === "in_progress" || s === "ongoing") {
    return "in_progress";
  }
  return "scheduled";
}

function formatDateTime(apt: AdminAppointment): string {
  const raw = apt.date || apt.createdAt || "";
  const d = raw ? new Date(raw) : null;
  const dateLabel =
    d && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : raw || "—";
  return apt.time ? `${dateLabel} • ${apt.time}` : dateLabel;
}

function AppointmentStatusBadge({ status }: { status?: string }) {
  const kind = normalizeApptStatus(status);
  if (kind === "completed") {
    return (
      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        Completed
      </span>
    );
  }
  if (kind === "cancelled") {
    return (
      <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">
        Cancelled
      </span>
    );
  }
  if (kind === "in_progress") {
    return (
      <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
      Scheduled
    </span>
  );
}

async function fetchMergedAppointments(
  signal?: AbortSignal
): Promise<AdminAppointment[]> {
  const [apptRes, usersRes, doctorsRes] = await Promise.all([
    verifyApi("/appointments", { signal }),
    verifyApi("/users", { signal }).catch(() => null),
    verifyApi("/doctors", { signal }).catch(() => null),
  ]);

  if (!apptRes.ok) throw new Error(`HTTP ${apptRes.status}`);

  const rawAppts = extractArray<AdminAppointment>(await apptRes.json(), [
    "appointments",
  ]);
  const usersList =
    usersRes && usersRes.ok
      ? extractArray<DirectoryUser>(await usersRes.json(), ["users"])
      : [];
  const doctorsList =
    doctorsRes && doctorsRes.ok
      ? extractArray<DirectoryUser>(await doctorsRes.json(), ["doctors"])
      : [];

  const byEmail = new Map<string, DirectoryUser>();
  const byName = new Map<string, DirectoryUser>();

  for (const entry of [...usersList, ...doctorsList]) {
    const email = String(entry.email || "").trim().toLowerCase();
    const name = String(entry.name || "").trim().toLowerCase();
    if (email) byEmail.set(email, { ...(byEmail.get(email) ?? {}), ...entry });
    if (name) byName.set(name, { ...(byName.get(name) ?? {}), ...entry });
  }

  return rawAppts.map((apt) => {
    const pEmail = String(apt.patientEmail || "").trim().toLowerCase();
    const pName = String(apt.patientName || "").trim().toLowerCase();
    const patientRef =
      (pEmail ? byEmail.get(pEmail) : undefined) ??
      (pName ? byName.get(pName) : undefined);

    const dEmail = String(apt.doctorEmail || "").trim().toLowerCase();
    const dName = String(apt.doctorName || "").trim().toLowerCase();
    const doctorRef =
      (dEmail ? byEmail.get(dEmail) : undefined) ??
      (dName ? byName.get(dName) : undefined);

    const department =
      apt.department ??
      doctorRef?.department ??
      doctorRef?.specialization ??
      apt.specialization ??
      "";

    const specialization =
      apt.specialization ??
      doctorRef?.specialization ??
      doctorRef?.department ??
      apt.department ??
      "";

    return {
      ...apt,
      patientImage:
        apt.patientImage ?? patientRef?.image ?? patientRef?.imageUrl ?? "",
      patientPhone: apt.patientPhone ?? apt.phone ?? patientRef?.phone ?? "",
      doctorImage:
        apt.doctorImage ?? doctorRef?.image ?? doctorRef?.imageUrl ?? "",
      doctorPhone: apt.doctorPhone ?? doctorRef?.phone ?? "",
      department,
      specialization,
      bmdc: apt.bmdc ?? doctorRef?.bmdc ?? "",
    };
  });
}

export default function AdminAllAppointmentsSection() {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [cutoffMs, setCutoffMs] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusDropdown, setStatusDropdown] = useState<string>("all");
  const [modeDropdown, setModeDropdown] = useState<string>("all");

  const [detailApt, setDetailApt] = useState<AdminAppointment | null>(null);
  const [rescheduleApt, setRescheduleApt] = useState<AdminAppointment | null>(
    null
  );
  const [nextDate, setNextDate] = useState("");
  const [nextTime, setNextTime] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const merged = await fetchMergedAppointments(controller.signal);
        if (active) setAppointments(merged);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (active) setError("Failed to load appointments.");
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

  const handleDateFilterChange = (val: string) => {
    setDateFilter(val);
    if (val === "all") {
      setCutoffMs(null);
      return;
    }
    const days = Number(val);
    setCutoffMs(Date.now() - days * 24 * 60 * 60 * 1000);
  };

  const dateScoped = useMemo(() => {
    if (dateFilter === "all" || cutoffMs === null) return appointments;
    return appointments.filter((apt) => {
      const raw = apt.date || apt.createdAt;
      if (!raw) return true;
      const t = new Date(raw).getTime();
      if (Number.isNaN(t)) return true;
      return t >= cutoffMs;
    });
  }, [appointments, dateFilter, cutoffMs]);

  const kpis = useMemo(() => {
    let upcoming = 0;
    let completed = 0;
    let cancelled = 0;
    for (const apt of dateScoped) {
      const k = normalizeApptStatus(apt.status);
      if (k === "completed") completed += 1;
      else if (k === "cancelled") cancelled += 1;
      else upcoming += 1;
    }
    return {
      total: dateScoped.length,
      upcoming,
      completed,
      cancelled,
    };
  }, [dateScoped]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dateScoped.filter((apt) => {
      const k = normalizeApptStatus(apt.status);

      if (activeTab === "upcoming" && (k === "completed" || k === "cancelled"))
        return false;
      if (activeTab === "completed" && k !== "completed") return false;
      if (activeTab === "cancelled" && k !== "cancelled") return false;

      if (statusDropdown !== "all" && k !== statusDropdown) return false;

      const modeLower = String(
        apt.mode || apt.consultationType || ""
      ).toLowerCase();
      if (modeDropdown === "online" && !modeLower.includes("online"))
        return false;
      if (
        modeDropdown === "clinic" &&
        !modeLower.includes("clinic") &&
        !modeLower.includes("in-person")
      ) {
        return false;
      }

      if (!q) return true;
      const patient = `${apt.patientName || ""} ${apt.patientEmail || ""} ${apt.disease || ""}`.toLowerCase();
      const doctor = `${apt.doctorName || ""} ${apt.department || ""}`.toLowerCase();
      return patient.includes(q) || doctor.includes(q);
    });
  }, [dateScoped, activeTab, statusDropdown, modeDropdown, search]);

  async function patchAppointment(
    apt: AdminAppointment,
    payload: Record<string, unknown>,
    successMessage: string
  ) {
    const id = String(apt._id || apt.id || "");
    if (!id) return;
    setSavingId(id);
    try {
      const res = await verifyApi(`/appointments/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      toast.success(successMessage);
      const merged = await fetchMergedAppointments();
      setAppointments(merged);
    } catch {
      toast.error("Failed to update appointment.");
    } finally {
      setSavingId(null);
    }
  }

  function handleExportCsv() {
    const headers = [
      "SL",
      "Patient Name",
      "Patient Email",
      "Phone",
      "Disease",
      "Doctor",
      "Department",
      "Date",
      "Time",
      "Consultation",
      "Booking Type",
      "Fee",
      "Status",
    ];
    const lines = [
      headers.join(","),
      ...rows.map((apt, i) => {
        const fee = Number(apt.fee ?? apt.amount ?? 0);
        return [
          i + 1,
          apt.patientName || "",
          apt.patientEmail || "",
          apt.patientPhone || apt.phone || "",
          apt.disease || "",
          apt.doctorName || "",
          apt.department || apt.specialization || "",
          apt.date || "",
          apt.time || "",
          apt.consultationType || apt.mode || "",
          apt.bookingType || "",
          fee,
          normalizeApptStatus(apt.status),
        ]
          .map((v) => `"${String(v).replaceAll('"', '""')}"`)
          .join(",");
      }),
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "all-appointments.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported.");
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            All Appointments
          </h1>
          <p className="text-sm text-slate-500">
            Monitor, filter, and manage all doctor-patient appointments across
            the platform
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={dateFilter}
              onChange={(e) => handleDateFilterChange(e.target.value)}
              className="cursor-pointer bg-transparent outline-none"
            >
              <option value="all">All Dates</option>
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctor, patient, disease..."
              className="w-60 rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-800 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusDropdown}
            onChange={(e) => setStatusDropdown(e.target.value)}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="all">Status: All</option>
            <option value="scheduled">Scheduled</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Appointments
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : kpis.total.toLocaleString("en-US")}
              </p>
            </div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
            Platform wide
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Upcoming / Scheduled
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : kpis.upcoming.toLocaleString("en-US")}
              </p>
            </div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Active appointments
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Completed Visits
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : kpis.completed.toLocaleString("en-US")}
              </p>
            </div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Successfully completed
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Cancelled / No-Show
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : kpis.cancelled.toLocaleString("en-US")}
              </p>
            </div>
          </div>
          <span className="mt-3 inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
            {kpis.total > 0
              ? `${((kpis.cancelled / kpis.total) * 100).toFixed(1)}% cancellation rate`
              : "0.0% cancellation rate"}
          </span>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", `All Appointments (${kpis.total})`],
                ["upcoming", `Upcoming (${kpis.upcoming})`],
                ["completed", `Completed (${kpis.completed})`],
                ["cancelled", `Cancelled (${kpis.cancelled})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === key
                    ? "bg-blue-600 text-white"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusDropdown}
              onChange={(e) => setStatusDropdown(e.target.value)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={modeDropdown}
              onChange={(e) => setModeDropdown(e.target.value)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none"
            >
              <option value="all">Type: All</option>
              <option value="online">Online Video</option>
              <option value="clinic">In-Clinic</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Patient Info</th>
                <th className="px-4 py-3">Doctor Info</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    Loading appointments...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-rose-500">
                    {error}
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                rows.map((apt, idx) => {
                  const id = String(apt._id || apt.id || idx);
                  const amount = Number(apt.fee ?? apt.amount ?? 0);
                  const isBusy = savingId === id;

                  return (
                    <tr key={id} className="transition hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-semibold text-slate-700">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {apt.patientImage ? (
                            <img
                              src={apt.patientImage}
                              alt={apt.patientName || "Patient"}
                              className="h-8 w-8 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                              {(apt.patientName || "P")[0]?.toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-slate-900">
                              {apt.patientName || "Patient"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {apt.patientEmail || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {apt.doctorImage ? (
                            <img
                              src={apt.doctorImage}
                              alt={apt.doctorName || "Doctor"}
                              className="h-8 w-8 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                              {(apt.doctorName || "D")[0]?.toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-slate-900">
                              {apt.doctorName || "Doctor"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {apt.specialization || apt.department || "General"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {apt.department || apt.specialization || "General"}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {formatDateTime(apt)}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {apt.consultationType || apt.mode || "Online Video"}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        ৳{amount.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-3.5">
                        <AppointmentStatusBadge status={apt.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailApt(apt)}
                            className="cursor-pointer rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setRescheduleApt(apt);
                              setNextDate(apt.date || "");
                              setNextTime(apt.time || "");
                            }}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            disabled={
                              isBusy ||
                              normalizeApptStatus(apt.status) === "cancelled"
                            }
                            onClick={() =>
                              void patchAppointment(
                                apt,
                                { status: "cancelled" },
                                "Appointment cancelled."
                              )
                            }
                            className="cursor-pointer rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                          >
                            Cancel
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

        <p className="mt-4 text-xs font-medium text-slate-500">
          Showing all {rows.length} appointments
        </p>
      </section>

      {detailApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Appointment Details
              </h3>
              <button
                type="button"
                onClick={() => setDetailApt(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <User className="h-4 w-4 text-blue-600" />
                  Patient Details
                </h4>
                <div className="grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
                  <p>
                    <span className="font-semibold text-slate-900">Name:</span>{" "}
                    {detailApt.patientName || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      Disease:
                    </span>{" "}
                    {detailApt.disease || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      Date &amp; Time:
                    </span>{" "}
                    {formatDateTime(detailApt)}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      Consultation:
                    </span>{" "}
                    {detailApt.consultationType || detailApt.mode || "—"}
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      Status:
                    </span>{" "}
                    <AppointmentStatusBadge status={detailApt.status} />
                  </p>
                  <p className="break-all">
                    <span className="font-semibold text-slate-900">Email:</span>{" "}
                    {detailApt.patientEmail || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Phone:</span>{" "}
                    {detailApt.patientPhone || detailApt.phone || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      Booking Type:
                    </span>{" "}
                    {detailApt.bookingType || "Online"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Fee:</span> ৳
                    {Number(detailApt.fee ?? detailApt.amount ?? 0).toLocaleString(
                      "en-US"
                    )}
                  </p>
                  <p className="sm:col-span-2">
                    <span className="font-semibold text-slate-900">
                      Symptoms:
                    </span>{" "}
                    {detailApt.symptoms || "—"}
                  </p>
                  <p className="sm:col-span-2">
                    <span className="font-semibold text-slate-900">
                      Medical History:
                    </span>{" "}
                    {detailApt.medicalHistory || "—"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:col-span-2">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Stethoscope className="h-4 w-4 text-blue-600" />
                  Doctor Details
                </h4>
                <div className="grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
                  <p>
                    <span className="font-semibold text-slate-900">Name:</span>{" "}
                    {detailApt.doctorName || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      Department:
                    </span>{" "}
                    {detailApt.department || detailApt.specialization || "—"}
                  </p>
                  <p className="break-all">
                    <span className="font-semibold text-slate-900">Email:</span>{" "}
                    {detailApt.doctorEmail || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Phone:</span>{" "}
                    {detailApt.doctorPhone || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      Specialization:
                    </span>{" "}
                    {detailApt.specialization || detailApt.department || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">BMDC:</span>{" "}
                    {detailApt.bmdc || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailApt(null)}
                className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {rescheduleApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await patchAppointment(
                rescheduleApt,
                { date: nextDate, time: nextTime, status: "scheduled" },
                "Appointment rescheduled."
              );
              setRescheduleApt(null);
            }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Reschedule Appointment
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleApt(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Date
                </label>
                <input
                  type="text"
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                  placeholder="2026-12-28"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Time Slot
                </label>
                <input
                  type="text"
                  value={nextTime}
                  onChange={(e) => setNextTime(e.target.value)}
                  placeholder="04:30 PM"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleApt(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  savingId === String(rescheduleApt._id || rescheduleApt.id || "")
                }
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Save Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}