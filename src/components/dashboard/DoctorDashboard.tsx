

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  Clock,
  DollarSign,
  Eye,
  FileEdit,
  Pencil,
  Plus,
  Trash2,
  Users,
  Zap,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

interface SlotItem {
  _id: string;
  doctorId?: string;
  doctorName?: string;
  doctorEmail?: string;
  department?: string;
  date: string;
  startTime: string;
  endTime: string;
  mode?: "Online" | "In-Person" | string;
  fee?: number;
  status?: string;
  paymentStatus?: string;
  patientName?: string;
  patientEmail?: string;
  patientImage?: string;
  disease?: string;
}

interface AppointmentItem {
  _id: string;
  doctorEmail?: string;
  patientName?: string;
  patientEmail?: string;
  patientImage?: string;
  date?: string;
  time?: string;
  mode?: string;
  fee?: number;
  status?: string;
  paymentStatus?: string;
  disease?: string;
  symptoms?: string;
}

interface TransactionItem {
  _id?: string;
  patientEmail?: string;
  patientName?: string;
  doctorEmail?: string;
  amount?: number;
  fee?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
  date?: string;
  paidAt?: string;
}

interface DoctorProfile {
  _id?: string;
  name?: string;
  email?: string;
  department?: string;
  specialization?: string;
  image?: string;
  status?: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

async function getAuthHeaders(extra: HeadersInit = {}): Promise<HeadersInit> {
  try {
    const rawToken = await getTokenFromClient();
    const token = String(rawToken || "").replace(/^Bearer\s+/i, "").trim();
    return {
      ...extra,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  } catch {
    return extra;
  }
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.slots)) return obj.slots;
    if (Array.isArray(obj.appointments)) return obj.appointments;
    if (Array.isArray(obj.transactions)) return obj.transactions;
    if (Array.isArray(obj.users)) return obj.users;
  }
  return [];
}

function isPaymentSuccess(status?: string): boolean {
  const s = String(status || "").toLowerCase();
  return (
    s === "paid" ||
    s === "succeeded" ||
    s === "success" ||
    s === "completed"
  );
}

function isValidAppointment(status?: string): boolean {
  const s = String(status || "").toLowerCase();
  return s !== "cancelled" && s !== "rejected";
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShortDate(dateStr?: string): string {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function normalizeToTimeInput(val?: string, fallback = "10:00"): string {
  if (!val) return fallback;
  if (/^\d{2}:\d{2}$/.test(val.trim())) return val.trim();
  const match = val.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return fallback;
  let hours = Number(match[1]);
  const minutes = match[2];
  const period = match[3].toUpperCase();
  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

function formatTime12h(timeStr?: string): string {
  if (!timeStr) return "";
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return timeStr;
  let h = Number(match[1]);
  const m = match[2];
  const period = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m} ${period}`;
}

function statusBadgeStyle(status?: string): string {
  const s = String(status || "pending").toLowerCase();
  if (
    s === "approved" ||
    s === "confirmed" ||
    s === "completed" ||
    s === "paid"
  ) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s === "rejected" || s === "cancelled") {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  if (s === "available") {
    return "bg-sky-50 text-sky-700 border-sky-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function getTxAmount(t: TransactionItem): number {
  return Number(t.amount ?? t.fee ?? 0) || 0;
}

function getTxDateStr(t: TransactionItem): string {
  return String(t.paidAt || t.createdAt || t.date || "");
}

export default function DoctorDashboardPage({
  searchQuery = "",
}: {
  searchQuery?: string;
}) {
  const [doctor, setDoctor] = useState<DoctorProfile>({
    name: "Dr. Mahfuz Alam",
    department: "Cardiologist",
    status: "Online",
  });
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);
  const [editingSlot, setEditingSlot] = useState<SlotItem | null>(null);
  const [editForm, setEditForm] = useState({
    date: getTodayIso(),
    startTime: "18:00",
    endTime: "10:30",
    fee: "1500",
    mode: "Online" as "Online" | "In-Person",
  });
  const [updatingSlot, setUpdatingSlot] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboardData() {
      setLoading(true);
      try {
        let currentEmail = "";
        try {
          const sessionRes = await fetch("/api/auth/get-session", {
            cache: "no-store",
            credentials: "include",
            signal: controller.signal,
          });
          if (sessionRes.ok) {
            const sessionData = (await sessionRes.json()) as {
              user?: { name?: string; email?: string; image?: string };
            };
            if (sessionData?.user?.email) {
              currentEmail = sessionData.user.email.trim().toLowerCase();
              setDoctor((prev) => ({
                ...prev,
                name: sessionData.user?.name || prev.name,
                email: sessionData.user?.email,
                image: sessionData.user?.image || prev.image,
              }));
            }
          }
        } catch {
          // Ignore session fetch errors
        }

        const authHeaders = await getAuthHeaders();

        const apptUrl = currentEmail
          ? `${API_URL}/appointments?doctorEmail=${encodeURIComponent(currentEmail)}`
          : `${API_URL}/appointments`;

        const txUrl = currentEmail
          ? `${API_URL}/transactions?doctorEmail=${encodeURIComponent(currentEmail)}`
          : `${API_URL}/transactions`;

        const [slotsRes, usersRes, apptRes, txRes] = await Promise.all([
          fetch(`${API_URL}/slots`, {
            headers: authHeaders,
            cache: "no-store",
            credentials: "include",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/user?role=doctor`, {
            headers: authHeaders,
            cache: "no-store",
            credentials: "include",
            signal: controller.signal,
          }),
          fetch(apptUrl, {
            headers: authHeaders,
            cache: "no-store",
            credentials: "include",
            signal: controller.signal,
          }).catch(() => null),
          fetch(txUrl, {
            headers: authHeaders,
            cache: "no-store",
            credentials: "include",
            signal: controller.signal,
          }).catch(() => null),
        ]);

        if (controller.signal.aborted) return;

        if (slotsRes.ok) {
          const allSlots = extractArray(await slotsRes.json()) as SlotItem[];
          const doctorSlots = currentEmail
            ? allSlots.filter(
                (s) =>
                  String(s.doctorEmail || "").trim().toLowerCase() ===
                  currentEmail
              )
            : allSlots;
          setSlots(doctorSlots);
        }

        if (usersRes.ok) {
          const docUsers = extractArray(await usersRes.json()) as DoctorProfile[];
          const matchedDoc = currentEmail
            ? docUsers.find(
                (u) =>
                  String(u.email || "").trim().toLowerCase() === currentEmail
              )
            : docUsers[0];
          if (matchedDoc) {
            setDoctor((prev) => ({
              ...prev,
              _id: matchedDoc._id,
              name: matchedDoc.name || prev.name,
              email: matchedDoc.email || prev.email,
              department:
                matchedDoc.department ||
                matchedDoc.specialization ||
                prev.department,
              image: matchedDoc.image || prev.image,
              status: "Online",
            }));
          }
        }

        if (apptRes && apptRes.ok) {
          const allAppts = extractArray(
            await apptRes.json()
          ) as AppointmentItem[];
          const doctorAppts = currentEmail
            ? allAppts.filter(
                (a) =>
                  String(a.doctorEmail || "").trim().toLowerCase() ===
                  currentEmail
              )
            : allAppts;
          setAppointments(doctorAppts);
        }

        if (txRes && txRes.ok) {
          const allTx = extractArray(
            await txRes.json()
          ) as TransactionItem[];
          const doctorTx = currentEmail
            ? allTx.filter(
                (t) =>
                  !t.doctorEmail ||
                  String(t.doctorEmail).trim().toLowerCase() === currentEmail
              )
            : allTx;
          setTransactions(doctorTx);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          toast.error("Could not load doctor dashboard API data.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDashboardData();
    return () => controller.abort();
  }, []);

  const refreshSlots = async () => {
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_URL}/slots`, {
        headers: authHeaders,
        cache: "no-store",
        credentials: "include",
      });
      if (!res.ok) return;
      const list = extractArray(await res.json()) as SlotItem[];
      const email = String(doctor.email || "").trim().toLowerCase();
      setSlots(
        email
          ? list.filter(
              (s) => String(s.doctorEmail || "").trim().toLowerCase() === email
            )
          : list
      );
    } catch {
      // Ignore refresh error
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`${API_URL}/slots/${slotId}`, {
        method: "DELETE",
        headers: authHeaders,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Delete failed");
      setSlots((prev) => prev.filter((s) => s._id !== slotId));
      toast.success("Slot removed.");
    } catch {
      toast.error("Could not delete booked or locked slot.");
    }
  };

  const openEditSlotModal = (slot: SlotItem) => {
    setEditingSlot(slot);
    setEditForm({
      date: slot.date || getTodayIso(),
      startTime: normalizeToTimeInput(slot.startTime, "18:00"),
      endTime: normalizeToTimeInput(slot.endTime, "10:30"),
      fee: String(slot.fee ?? 1500),
      mode: slot.mode === "In-Person" ? "In-Person" : "Online",
    });
  };

  const handleSaveEditSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;
    setUpdatingSlot(true);
    try {
      const headers = await getAuthHeaders({
        "Content-Type": "application/json",
      });
      const res = await fetch(`${API_URL}/slots/${editingSlot._id}`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({
          date: editForm.date,
          startTime: formatTime12h(editForm.startTime),
          endTime: formatTime12h(editForm.endTime),
          fee: Number(editForm.fee) || 1500,
          mode: editForm.mode,
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      toast.success("Schedule slot updated.");
      setEditingSlot(null);
      await refreshSlots();
    } catch {
      toast.error("Failed to update slot.");
    } finally {
      setUpdatingSlot(false);
    }
  };

  const todayIso = getTodayIso();

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return slots;
    return slots.filter((s) =>
      [s.patientName, s.department, s.mode, s.status, s.date]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [slots, searchQuery]);

  const todaysSchedule = useMemo(() => {
    const exactToday = filteredSlots.filter((s) => s.date === todayIso);
    return (exactToday.length > 0 ? exactToday : filteredSlots).slice(0, 5);
  }, [filteredSlots, todayIso]);

  const successfulTx = useMemo(() => {
    const email = String(doctor.email || "").trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesDoc =
        !email ||
        !t.doctorEmail ||
        String(t.doctorEmail).trim().toLowerCase() === email;
      return (
        matchesDoc &&
        (isPaymentSuccess(t.status) || isPaymentSuccess(t.paymentStatus))
      );
    });
  }, [transactions, doctor.email]);

  const paidPatients = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        email: string;
        disease: string;
        date: string;
        amount: number;
      }
    >();

    if (successfulTx.length > 0) {
      for (const t of successfulTx) {
        const key = String(t.patientEmail || t.patientName || t._id || "")
          .trim()
          .toLowerCase();
        if (!key) continue;
        const prev = map.get(key);
        map.set(key, {
          id: t._id || key,
          name: t.patientName || prev?.name || "Paid Patient",
          email: t.patientEmail || prev?.email || "",
          disease: "Paid Consultation",
          date: getTxDateStr(t) || prev?.date || todayIso,
          amount: (prev?.amount || 0) + getTxAmount(t),
        });
      }
      return Array.from(map.values());
    }

    for (const a of appointments) {
      if (!isValidAppointment(a.status)) continue;
      const isPaid =
        isPaymentSuccess(a.paymentStatus) || isPaymentSuccess(a.status);
      if (!isPaid) continue;
      const key = String(a.patientEmail || a.patientName || a._id || "")
        .trim()
        .toLowerCase();
      if (!key) continue;
      map.set(key, {
        id: a._id,
        name: a.patientName || "Paid Patient",
        email: a.patientEmail || "",
        disease: a.disease || a.symptoms || "Consultation",
        date: a.date || todayIso,
        amount: Number(a.fee) || 0,
      });
    }

    return Array.from(map.values());
  }, [successfulTx, appointments, todayIso]);

  const stats = useMemo(() => {
    const doctorEmail = String(doctor.email || "").trim().toLowerCase();
    const validAppts = appointments.filter((a) => {
      const matchesDoc =
        !doctorEmail ||
        !a.doctorEmail ||
        String(a.doctorEmail).trim().toLowerCase() === doctorEmail;
      return matchesDoc && isValidAppointment(a.status);
    });

    const totalAppointments = validAppts.length;
    const todayCount = validAppts.filter((a) => a.date === todayIso).length;
    const totalPatients = paidPatients.length;

    const txSum = successfulTx.reduce((sum, t) => sum + getTxAmount(t), 0);
    const apptPaidSum = validAppts
      .filter(
        (a) =>
          isPaymentSuccess(a.paymentStatus) || isPaymentSuccess(a.status)
      )
      .reduce((sum, a) => sum + (Number(a.fee) || 0), 0);

    const paidEarnings = successfulTx.length > 0 ? txSum : apptPaidSum;

    return {
      totalAppointments,
      todayCount,
      totalPatients,
      earnings: paidEarnings,
    };
  }, [doctor.email, appointments, successfulTx, paidPatients, todayIso]);

  const todayIncome = useMemo(() => {
    if (successfulTx.length > 0) {
      return successfulTx
        .filter((t) => getTxDateStr(t).startsWith(todayIso))
        .reduce((sum, t) => sum + getTxAmount(t), 0);
    }
    return paidPatients
      .filter((p) => String(p.date || "").startsWith(todayIso))
      .reduce((sum, p) => sum + p.amount, 0);
  }, [successfulTx, paidPatients, todayIso]);

  const monthlySeries = useMemo(() => {
    const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const base = [4200, 6800, 5900, 9600, 8100, stats.earnings];
    return months.map((label, i) => ({ label, value: base[i] }));
  }, [stats.earnings]);

  const chartCoords = useMemo(() => {
    const maxVal = Math.max(...monthlySeries.map((m) => m.value), 1);
    return monthlySeries.map((m, idx) => ({
      label: m.label,
      value: m.value,
      x: 26 + idx * 48,
      y: 112 - Math.round((m.value / maxVal) * 86),
    }));
  }, [monthlySeries]);

  return (
    <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
      {/* Welcome Banner */}
      <section
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-8"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(29,78,216,0.92) 0%, rgba(37,99,235,0.82) 55%, rgba(14,165,233,0.72) 100%), url('/HomePageBackground.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-xl space-y-2.5">
          <p className="text-sm font-medium text-blue-100">👋 Welcome Back,</p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {doctor.name}!
          </h1>
          <p className="text-sm text-blue-50/90">
            Your dedication to better health makes a difference.
          </p>
          <Link
            href="/dashboard/schedule"
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            <Plus className="h-4 w-4" />
            Add Schedule
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              All Appointments
            </p>
            <p className="mt-1.5 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.totalAppointments}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              ↑ +12%
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <CalendarCheck className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Today&apos;s Appointments
            </p>
            <p className="mt-1.5 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.todayCount}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              ↑ +8%
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Patients</p>
            <p className="mt-1.5 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.totalPatients}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Paid Only
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Earnings</p>
            <p className="mt-1.5 text-3xl font-bold text-slate-900">
              {loading ? "—" : `৳${stats.earnings.toLocaleString("en-US")}`}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              ↑ +20%
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>
      </section>

      {/* My Schedule */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarDays className="h-4 w-4 text-blue-600" />
            My Schedule
          </h2>
          <Link
            href="/dashboard/schedule"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-2.5 font-semibold">Patient / Department</th>
                <th className="py-2.5 font-semibold">Date &amp; Time</th>
                <th className="py-2.5 font-semibold">Consultation</th>
                <th className="py-2.5 font-semibold">Fee</th>
                <th className="py-2.5 font-semibold">Status</th>
                <th className="py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    Loading schedules...
                  </td>
                </tr>
              ) : todaysSchedule.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No schedule slots found.
                  </td>
                </tr>
              ) : (
                todaysSchedule.map((slot) => (
                  <tr key={slot._id} className="hover:bg-slate-50/70">
                    <td className="py-3 font-semibold text-slate-800">
                      {slot.patientName || slot.department || "Consultation"}
                    </td>
                    <td className="py-3 text-slate-600">
                      <div>{formatShortDate(slot.date)}</div>
                      <div className="text-[11px] text-slate-400">
                        {slot.startTime} - {slot.endTime}
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-700">
                        {slot.mode || "Online"}
                      </span>
                    </td>
                    <td className="py-3 font-semibold text-slate-800">
                      ৳{slot.fee ?? 1500}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 font-semibold capitalize ${statusBadgeStyle(
                          slot.status
                        )}`}
                      >
                        {slot.status || "pending"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className="cursor-pointer rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                          title="View"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditSlotModal(slot)}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSlot(slot._id)}
                          className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Earnings Overview, Recent Paid Patients, Quick Actions */}
      <section className="grid gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Earnings Overview
            </h2>
            <Link
              href="/dashboard/earnings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              View Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <svg viewBox="0 0 300 135" className="h-36 w-full">
                <line
                  x1="20"
                  y1="112"
                  x2="288"
                  y2="112"
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <polyline
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  points={chartCoords.map((c) => `${c.x},${c.y}`).join(" ")}
                />
                {chartCoords.map((c) => (
                  <g key={c.label}>
                    <circle cx={c.x} cy={c.y} r="3.5" fill="#2563EB" />
                    <text
                      x={c.x}
                      y="128"
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px]"
                    >
                      {c.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="space-y-2 text-xs sm:col-span-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                <p className="text-[10px] text-slate-500">Today&apos;s Income</p>
                <p className="font-bold text-slate-900">
                  ৳{todayIncome.toLocaleString("en-US")}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                <p className="text-[10px] text-slate-500">Paid Earnings</p>
                <p className="font-bold text-slate-900">
                  ৳{stats.earnings.toLocaleString("en-US")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Users className="h-4 w-4 text-blue-600" />
              Recent Patients
            </h2>
            <Link
              href="/dashboard/queue"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {paidPatients.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No paid patients yet.
              </p>
            ) : (
              paidPatients.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                      {(p.name || "P")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {p.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {p.disease} · {formatShortDate(p.date)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    Paid
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-3">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-500">
                  <Zap className="h-4 w-4" />
                </span>
                Quick Actions
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              <Link
                href="/dashboard/schedule"
                className="group flex items-center justify-between rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-blue-600"
              >
                <span className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Add Schedule
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/queue"
                className="flex items-center justify-between rounded-xl bg-blue-50/80 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Patient Queue
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/Patient-transactions"
                className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4" />
                  Transactions
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/doctor-profile"
                className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <FileEdit className="h-4 w-4" />
                  My Profile
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* View Slot Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Slot Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedSlot(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-semibold">Department:</span>{" "}
                {selectedSlot.department || "General"}
              </p>
              <p>
                <span className="font-semibold">Date:</span>{" "}
                {formatShortDate(selectedSlot.date)}
              </p>
              <p>
                <span className="font-semibold">Time:</span>{" "}
                {selectedSlot.startTime} - {selectedSlot.endTime}
              </p>
              <p>
                <span className="font-semibold">Mode:</span>{" "}
                {selectedSlot.mode || "Online"}
              </p>
              <p>
                <span className="font-semibold">Fee:</span> ৳
                {selectedSlot.fee ?? 1500}
              </p>
              <p>
                <span className="font-semibold">Status:</span>{" "}
                {selectedSlot.status || "pending"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Edit Slot Modal */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleSaveEditSlot}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Edit Slot</h3>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Date
                </label>
                <input
                  type="date"
                  value={editForm.date}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, date: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Fee (৳)
                </label>
                <input
                  type="number"
                  value={editForm.fee}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, fee: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Start Time
                </label>
                <input
                  type="time"
                  value={editForm.startTime}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, startTime: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  End Time
                </label>
                <input
                  type="time"
                  value={editForm.endTime}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, endTime: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Mode
              </label>
              <select
                value={editForm.mode}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    mode: e.target.value as "Online" | "In-Person",
                  }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="Online">Online</option>
                <option value="In-Person">In-Person</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updatingSlot}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {updatingSlot ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}