
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import toast from "react-hot-toast";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  HeartPulse,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

interface ApiUser {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  image?: string;
  status?: string;
  createdAt?: string;
}

interface ApiAppointment {
  _id?: string;
  patientName?: string;
  patientEmail?: string;
  contactPhone?: string;
  patientPhone?: string;
  phone?: string;
  date?: string;
  time?: string;
  startTime?: string;
  mode?: string;
  bookingType?: string;
  fee?: number | string;
  status?: string;
  disease?: string;
  department?: string;
  symptoms?: string;
  medicalHistory?: string;
  notes?: string;
  doctorName?: string;
  doctorEmail?: string;
  doctorSpecialization?: string;
  doctorSpecialty?: string;
  clinicName?: string;
  location?: string;
  createdAt?: string;
}

type AppointmentStatus =
  | "Pending"
  | "Approved"
  | "In Consultation"
  | "Completed"
  | "Rejected";

interface PatientRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  image?: string;
  appointmentsCount: number;
  latestAppointmentId?: string;
  status: AppointmentStatus;
  createdAt?: string;
}

const STATUS_OPTIONS: AppointmentStatus[] = [
  "Pending",
  "Approved",
  "In Consultation",
  "Completed",
  "Rejected",
];

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const PAGE_SIZE = 6;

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

const emptySubscribe = () => () => {};

function useTodayIso(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, "0");
      const d = String(now.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },
    () => ""
  );
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.users)) return obj.users;
    if (Array.isArray(obj.appointments)) return obj.appointments;
  }
  return [];
}

function normalizeStatus(status?: string): AppointmentStatus {
  const s = String(status || "Pending")
    .trim()
    .toLowerCase();
  if (s === "approved" || s === "confirmed" || s === "scheduled") {
    return "Approved";
  }
  if (s === "in consultation" || s === "in_consultation") {
    return "In Consultation";
  }
  if (s === "completed" || s === "paid" || s === "succeeded") {
    return "Completed";
  }
  if (s === "rejected" || s === "cancelled" || s === "failed") {
    return "Rejected";
  }
  return "Pending";
}

function toBackendStatus(status: AppointmentStatus): string {
  return status.toLowerCase();
}

function statusSelectClass(status: AppointmentStatus): string {
  if (status === "Completed" || status === "Approved") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (status === "In Consultation") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  if (status === "Rejected") {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function formatDateTime(appt: ApiAppointment): string {
  const rawDate = appt.date ? new Date(appt.date) : null;
  const dateLabel =
    rawDate && !Number.isNaN(rawDate.getTime())
      ? rawDate.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : appt.date || "N/A";
  const timeLabel = appt.time || appt.startTime || "N/A";
  return `${dateLabel} • ${timeLabel}`;
}

function formatFee(fee?: number | string): string {
  if (fee === undefined || fee === null || fee === "") return "N/A";
  const num = Number(fee);
  if (!Number.isNaN(num)) return `৳${num.toLocaleString("en-US")}`;
  return String(fee);
}

function compareAppointmentsDesc(a: ApiAppointment, b: ApiAppointment): number {
  const dateCmp = String(b.date || "").localeCompare(String(a.date || ""));
  if (dateCmp !== 0) return dateCmp;
  const createdCmp = String(b.createdAt || "").localeCompare(
    String(a.createdAt || "")
  );
  if (createdCmp !== 0) return createdCmp;
  return String(b._id || "").localeCompare(String(a._id || ""));
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data === "object" && "message" in data) {
      return String(data.message || fallback);
    }
  } catch {
    // ignore non-JSON body
  }
  return `${fallback} (${res.status})`;
}

async function loadPatientsAndAppointments(signal?: AbortSignal) {
  const [usersRes, apptRes] = await Promise.all([
    verifyApi("/user?role=patient", { signal }),
    verifyApi("/appointments", { signal }),
  ]);

  if (!usersRes.ok) {
    const msg = await readErrorMessage(usersRes, "Failed to load patients");
    throw new Error(msg);
  }

  const rawUsers = extractArray(await usersRes.json()) as ApiUser[];
  const rawAppts = apptRes.ok
    ? (extractArray(await apptRes.json()) as ApiAppointment[])
    : [];

  const sortedAppts = [...rawAppts].sort(compareAppointmentsDesc);

  const apptCountByEmail = new Map<string, number>();
  const latestApptByEmail = new Map<string, ApiAppointment>();

  for (const appt of sortedAppts) {
    const key = String(appt.patientEmail || "").toLowerCase().trim();
    if (!key) continue;
    apptCountByEmail.set(key, (apptCountByEmail.get(key) || 0) + 1);
    if (!latestApptByEmail.has(key)) {
      latestApptByEmail.set(key, appt);
    }
  }

  const mapped: PatientRow[] = rawUsers
    .filter((u) => !u.role || String(u.role).toLowerCase() === "patient")
    .map((u, i) => {
      const email = String(u.email || "").trim();
      const emailKey = email.toLowerCase();
      const id = String(u._id || u.id || email || i);
      const latestAppt = latestApptByEmail.get(emailKey);

      return {
        id,
        name: String(u.name || "Patient").trim(),
        email,
        phone: String(
          latestAppt?.contactPhone ||
            latestAppt?.patientPhone ||
            latestAppt?.phone ||
            u.phone ||
            "N/A"
        ).trim(),
        image: u.image,
        appointmentsCount: apptCountByEmail.get(emailKey) || 0,
        latestAppointmentId: latestAppt?._id,
        status: normalizeStatus(latestAppt?.status || u.status),
        createdAt: u.createdAt,
      };
    });

  return { mapped, rawAppts: sortedAppts };
}

export default function ManagePatientsPage() {
  const todayIso = useTodayIso();
  const currentMonthPrefix = todayIso ? todayIso.slice(0, 7) : "";

  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [appointments, setAppointments] = useState<ApiAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "appointments" | "newest">(
    "newest"
  );
  const [page, setPage] = useState(1);

  const [viewingPatient, setViewingPatient] = useState<PatientRow | null>(null);
  const [patientAppointments, setPatientAppointments] = useState<
    ApiAppointment[]
  >([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const { mapped, rawAppts } = await loadPatientsAndAppointments();
      setAppointments(rawAppts);
      setPatients(mapped);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load patients from API."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    loadPatientsAndAppointments(controller.signal)
      .then(({ mapped, rawAppts }) => {
        if (!active || controller.signal.aborted) return;
        setAppointments(rawAppts);
        setPatients(mapped);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to load patients from API."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleOpenViewModal = async (patient: PatientRow) => {
    setViewingPatient(patient);
    setLoadingDetails(true);

    const emailKey = patient.email.toLowerCase().trim();
    const fallbackMatches = appointments.filter(
      (a) => String(a.patientEmail || "").toLowerCase().trim() === emailKey
    );
    setPatientAppointments(fallbackMatches);

    try {
      const res = await verifyApi(
        `/appointments?patientEmail=${encodeURIComponent(patient.email)}`
      );
      if (res.ok) {
        const list = (extractArray(await res.json()) as ApiAppointment[]).sort(
          compareAppointmentsDesc
        );
        const exact = list.filter(
          (a) =>
            !a.patientEmail ||
            String(a.patientEmail).toLowerCase().trim() === emailKey
        );
        setPatientAppointments(exact.length > 0 ? exact : list);
      }
    } catch {
      // Keep fallback matches from state
    } finally {
      setLoadingDetails(false);
    }
  };

  const stats = useMemo(() => {
    const totalPatients = patients.length;
    const todayAppointments = todayIso
      ? appointments.filter((a) => String(a.date || "").startsWith(todayIso))
          .length
      : 0;
    const newPatientsThisMonth = currentMonthPrefix
      ? patients.filter((p) =>
          String(p.createdAt || "").startsWith(currentMonthPrefix)
        ).length
      : 0;

    return { totalPatients, todayAppointments, newPatientsThisMonth };
  }, [patients, appointments, todayIso, currentMonthPrefix]);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = patients.filter((p) => {
      const matchesStatus =
        statusFilter === "all" || p.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return [p.name, p.email, p.phone].some((v) =>
        String(v).toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "appointments") {
        return b.appointmentsCount - a.appointmentsCount;
      }
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    });
  }, [patients, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPatients = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPatients.slice(start, start + PAGE_SIZE);
  }, [filteredPatients, safePage]);

  const handleStatusChange = async (
    patient: PatientRow,
    nextStatus: AppointmentStatus
  ) => {
    setUpdatingId(patient.id);
    try {
      const emailKey = patient.email.toLowerCase().trim();
      const targetApptId =
        patient.latestAppointmentId ||
        appointments.find(
          (a) => String(a.patientEmail || "").toLowerCase().trim() === emailKey
        )?._id;

      if (!targetApptId) {
        throw new Error("No appointment found for this patient");
      }

      const res = await verifyApi(
        `/appointments/${encodeURIComponent(targetApptId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: toBackendStatus(nextStatus) }),
        }
      );

      if (!res.ok) {
        const msg = await readErrorMessage(res, "Status update failed");
        throw new Error(msg);
      }

      setAppointments((prev) =>
        prev.map((a) =>
          a._id === targetApptId ? { ...a, status: nextStatus } : a
        )
      );
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patient.id ? { ...p, status: nextStatus } : p
        )
      );
      setViewingPatient((prev) =>
        prev && prev.id === patient.id ? { ...prev, status: nextStatus } : prev
      );
      setPatientAppointments((prev) =>
        prev.map((a) =>
          a._id === targetApptId ? { ...a, status: nextStatus } : a
        )
      );
      toast.success(`Status updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update appointment status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeletePatient = async (patient: PatientRow) => {
    setDeletingId(patient.id);
    try {
      const res = await verifyApi(`/user/${encodeURIComponent(patient.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const msg = await readErrorMessage(res, "Delete failed");
        throw new Error(msg);
      }
      const emailKey = patient.email.toLowerCase().trim();
      setPatients((prev) => prev.filter((p) => p.id !== patient.id));
      setAppointments((prev) =>
        prev.filter(
          (a) => String(a.patientEmail || "").toLowerCase().trim() !== emailKey
        )
      );
      if (viewingPatient?.id === patient.id) {
        setViewingPatient(null);
        setPatientAppointments([]);
      }
      toast.success("Patient deleted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete patient."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
      {/* Header Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Users className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Manage Patients
            </h1>
            <p className="text-sm text-blue-50/90">
              View, search, and manage all registered patients.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/25 disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <div className="rounded-2xl bg-white px-5 py-3 text-slate-900 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Total Patients</p>
            <p className="text-2xl font-extrabold">
              {loading ? "—" : stats.totalPatients.toLocaleString("en-US")}
            </p>
          </div>
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Patients</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.totalPatients}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Today&apos;s Appointments
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.todayAppointments}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
            <Calendar className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              New Patients (This Month)
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.newPatientsThisMonth}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <HeartPulse className="h-6 w-6" />
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search patient by name, email or phone..."
              className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
          >
            <option value="all">Status: All</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "name" | "appointments" | "newest")
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
          >
            <option value="newest">Sort: Newest</option>
            <option value="name">Sort: Name</option>
            <option value="appointments">Sort: Appointments</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filter
          </button>
        </div>
      </section>

      {/* Patient List Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Patient List
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="py-3 font-semibold">Patient</th>
                <th className="py-3 font-semibold">Email</th>
                <th className="py-3 font-semibold">Phone</th>
                <th className="py-3 font-semibold">Appointments</th>
                <th className="py-3 font-semibold">Status</th>
                <th className="py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading patients...
                  </td>
                </tr>
              ) : paginatedPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No patients found.
                  </td>
                </tr>
              ) : (
                paginatedPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 font-semibold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        {patient.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={patient.image}
                            alt={patient.name}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                            {patient.name[0]?.toUpperCase() || "P"}
                          </div>
                        )}
                        <span>{patient.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 text-slate-600">{patient.email}</td>
                    <td className="py-3.5 text-slate-600">{patient.phone}</td>
                    <td className="py-3.5 text-slate-700">
                      {patient.appointmentsCount}
                    </td>
                    <td className="py-3.5">
                      <select
                        aria-label={`Change status for ${patient.name}`}
                        value={patient.status}
                        disabled={
                          updatingId === patient.id ||
                          !patient.latestAppointmentId
                        }
                        onChange={(e) =>
                          void handleStatusChange(
                            patient,
                            e.target.value as AppointmentStatus
                          )
                        }
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold outline-none transition disabled:cursor-not-allowed disabled:opacity-60 ${statusSelectClass(
                          patient.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option
                            key={opt}
                            value={opt}
                            className="bg-white text-slate-800"
                          >
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleOpenViewModal(patient)}
                          className="cursor-pointer rounded-lg bg-blue-50 p-1.5 text-blue-600 hover:bg-blue-100"
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === patient.id}
                          onClick={() => void handleDeletePatient(patient)}
                          className="cursor-pointer rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span>
            Showing{" "}
            {filteredPatients.length === 0
              ? 0
              : (safePage - 1) * PAGE_SIZE + 1}{" "}
            to {Math.min(safePage * PAGE_SIZE, filteredPatients.length)} of{" "}
            {filteredPatients.length} patients
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* View Modal */}
      {viewingPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="max-h-[88vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Patient Details
              </h3>
              <button
                type="button"
                onClick={() => {
                  setViewingPatient(null);
                  setPatientAppointments([]);
                }}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(() => {
              const latestAppt = patientAppointments[0];
              const phone =
                latestAppt?.contactPhone ||
                latestAppt?.patientPhone ||
                latestAppt?.phone ||
                viewingPatient.phone ||
                "N/A";

              return (
                <>
                  <div className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm text-slate-700 sm:grid-cols-2">
                    <p>
                      <strong>Name:</strong> {viewingPatient.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {viewingPatient.email || "N/A"}
                    </p>
                    <p>
                      <strong>Phone:</strong> {phone}
                    </p>
                    <p>
                      <strong>Status:</strong>{" "}
                      {latestAppt?.status || viewingPatient.status}
                    </p>
                    <p>
                      <strong>Disease:</strong>{" "}
                      {latestAppt?.disease ||
                        latestAppt?.department ||
                        "N/A"}
                    </p>
                    <p>
                      <strong>Date &amp; Time:</strong>{" "}
                      {latestAppt ? formatDateTime(latestAppt) : "N/A"}
                    </p>
                    <p>
                      <strong>Consultation:</strong>{" "}
                      {latestAppt?.mode || "N/A"}
                    </p>
                    <p>
                      <strong>Booking Type:</strong>{" "}
                      {latestAppt?.bookingType || "N/A"}
                    </p>
                    <p>
                      <strong>Fee:</strong> {formatFee(latestAppt?.fee)}
                    </p>
                    <p className="sm:col-span-2">
                      <strong>Symptoms:</strong> {latestAppt?.symptoms || "N/A"}
                    </p>
                    <p className="sm:col-span-2">
                      <strong>Medical History:</strong>{" "}
                      {latestAppt?.medicalHistory || "N/A"}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                      Appointment Doctor Details (
                      {loadingDetails
                        ? "Loading..."
                        : patientAppointments.length}
                      )
                    </h4>

                    {loadingDetails ? (
                      <p className="text-xs text-slate-400">
                        Fetching appointment &amp; doctor details...
                      </p>
                    ) : patientAppointments.length === 0 ? (
                      <p className="rounded-xl border border-slate-100 p-3 text-xs text-slate-400">
                        No appointment records found for this patient.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {patientAppointments.map((appt, idx) => (
                          <div
                            key={appt._id || idx}
                            className="space-y-1 rounded-xl border border-slate-200 p-3.5 text-xs text-slate-700"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-bold text-slate-900">
                                Doctor: {appt.doctorName || "N/A"}
                              </span>
                              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
                                {appt.status || "Pending"}
                              </span>
                            </div>
                            <p>
                              <strong>Doctor Email:</strong>{" "}
                              {appt.doctorEmail || "N/A"}
                            </p>
                            <p>
                              <strong>Department / Specialty:</strong>{" "}
                              {appt.doctorSpecialization ||
                                appt.doctorSpecialty ||
                                appt.department ||
                                "N/A"}
                            </p>
                            <p>
                              <strong>Clinic / Location:</strong>{" "}
                              {appt.clinicName || appt.location || "N/A"}
                            </p>
                            <p>
                              <strong>Date &amp; Time:</strong>{" "}
                              {formatDateTime(appt)} •{" "}
                              <strong>Mode:</strong> {appt.mode || "N/A"} •{" "}
                              <strong>Type:</strong>{" "}
                              {appt.bookingType || "N/A"} •{" "}
                              <strong>Fee:</strong> {formatFee(appt.fee)}
                            </p>
                            <p>
                              <strong>Disease:</strong> {appt.disease || "N/A"}
                            </p>
                            <p>
                              <strong>Symptoms:</strong> {appt.symptoms || "N/A"}
                            </p>
                            <p>
                              <strong>Medical History:</strong>{" "}
                              {appt.medicalHistory || "N/A"}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              );
            })()}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  setViewingPatient(null);
                  setPatientAppointments([]);
                }}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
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
