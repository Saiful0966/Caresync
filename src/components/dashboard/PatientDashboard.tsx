

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  Bot,
  Calendar,
  ChevronRight,
  CreditCard,
  Heart,
  MessageSquare,
  Star,
  TrendingUp,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

//  JWT  Authorization: Bearer <token> 
async function getAuthHeaders(): Promise<HeadersInit> {
  const token = await getTokenFromClient();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

interface SessionUser {
  name?: string;
  email?: string;
  image?: string;
}

interface ApiAppointment {
  _id?: string;
  id?: string;
  patientEmail?: string;
  doctorId?: string;
  doctorName?: string;
  doctorSpecialization?: string;
  doctorSpecialty?: string;
  department?: string;
  doctorImage?: string;
  mode?: string;
  date?: string;
  time?: string;
  startTime?: string;
  status?: string;
  fee?: number | string;
}

interface ApiWishlistItem {
  _id?: string;
  id?: string;
  doctorId?: string;
  name?: string;
  doctorName?: string;
  rating?: number | string;
  image?: string;
  doctorImage?: string;
  userEmail?: string;
  email?: string;
}

interface ApiPayment {
  _id?: string;
  amount?: number | string;
  fee?: number | string;
  total?: number | string;
  patientEmail?: string;
  email?: string;
  status?: string;
  date?: string;
  createdAt?: string;
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.appointments)) return obj.appointments;
    if (Array.isArray(obj.wishlist)) return obj.wishlist;
    if (Array.isArray(obj.payments)) return obj.payments;
    if (Array.isArray(obj.transactions)) return obj.transactions;
  }
  return [];
}

function formatSchedule(date?: string, time?: string): string {
  if (!date) return time || "N/A";
  const parsed = new Date(date);
  const dateStr = Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return time ? `${dateStr}, ${time}` : dateStr;
}

function toNumber(val?: number | string): number {
  const num = Number(val);
  return Number.isNaN(num) ? 0 : num;
}

export default function PatientDashboardPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [appointments, setAppointments] = useState<ApiAppointment[]>([]);
  const [wishlist, setWishlist] = useState<ApiWishlistItem[]>([]);
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<"6m" | "1y">("6m");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      try {
        //  Get logged-in session user (better-auth)
        let sessionUser: SessionUser | null = null;
        try {
          const sessionRes = await fetch("/api/auth/get-session", {
            cache: "no-store",
            signal: controller.signal,
          });
          if (sessionRes.ok) {
            const sessionData = (await sessionRes.json()) as {
              user?: SessionUser;
            };
            sessionUser = sessionData?.user ?? null;
          }
        } catch {
          // ignore if session endpoint differs
        }

        if (active) setUser(sessionUser);

        const email = String(sessionUser?.email || "").trim();
        const emailQuery = email
          ? `?patientEmail=${encodeURIComponent(email)}`
          : "";
        const emailKey = email.toLowerCase();

        // Protected Express API  Bearer token 
        const authHeaders = await getAuthHeaders();

        //  Fetch Appointments, Wishlist, Payments in parallel
        const [apptRes, wishRes, payRes] = await Promise.allSettled([
          //  /appointments- Bearer token
          fetch(`${API_URL}/appointments${emailQuery}`, {
            headers: authHeaders,
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          //  /wishlist- Bearer token
          fetch(
            `${API_URL}/wishlist${email ? `?email=${encodeURIComponent(email)}` : ""}`,
            {
              headers: authHeaders,
              credentials: "include",
              cache: "no-store",
              signal: controller.signal,
            }
          ),
          fetch(
            `${API_URL}/payments${email ? `?email=${encodeURIComponent(email)}` : ""}`,
            { cache: "no-store", signal: controller.signal }
          ),
        ]);

        if (!active || controller.signal.aborted) return;

        // Appointments
        if (apptRes.status === "fulfilled" && apptRes.value.ok) {
          const raw = extractArray(
            await apptRes.value.json()
          ) as ApiAppointment[];
          const filtered = emailKey
            ? raw.filter(
                (a) =>
                  !a.patientEmail ||
                  a.patientEmail.toLowerCase().trim() === emailKey
              )
            : raw;
          setAppointments(filtered);
        }

        // Wishlist
        if (wishRes.status === "fulfilled" && wishRes.value.ok) {
          const raw = extractArray(
            await wishRes.value.json()
          ) as ApiWishlistItem[];
          const filtered = emailKey
            ? raw.filter(
                (w) =>
                  (!w.userEmail && !w.email) ||
                  String(w.userEmail || w.email || "")
                    .toLowerCase()
                    .trim() === emailKey
              )
            : raw;
          setWishlist(filtered);
        }

        // Payments (fallback to /transactions if /payments isn't found)
        if (payRes.status === "fulfilled" && payRes.value.ok) {
          const raw = extractArray(await payRes.value.json()) as ApiPayment[];
          const filtered = emailKey
            ? raw.filter(
                (p) =>
                  (!p.patientEmail && !p.email) ||
                  String(p.patientEmail || p.email || "")
                    .toLowerCase()
                    .trim() === emailKey
              )
            : raw;
          setPayments(filtered);
        } else {
          //  fallback /transactions- & Bearer token
          const txRes = await fetch(`${API_URL}/transactions`, {
            headers: authHeaders,
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null);
          if (txRes && txRes.ok) {
            const raw = extractArray(await txRes.json()) as ApiPayment[];
            const filtered = emailKey
              ? raw.filter(
                  (p) =>
                    (!p.patientEmail && !p.email) ||
                    String(p.patientEmail || p.email || "")
                      .toLowerCase()
                      .trim() === emailKey
                )
              : raw;
            setPayments(filtered);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter((a) => {
        const s = String(a.status || "").toLowerCase();
        return s !== "completed" && s !== "rejected" && s !== "cancelled";
      })
      .slice(0, 3);
  }, [appointments]);

  const completedVisits = useMemo(() => {
    return appointments.filter(
      (a) => String(a.status || "").toLowerCase() === "completed"
    ).length;
  }, [appointments]);

  const totalPaid = useMemo(() => {
    if (payments.length > 0) {
      return payments.reduce(
        (sum, p) => sum + toNumber(p.amount ?? p.total ?? p.fee),
        0
      );
    }
    return appointments.reduce((sum, a) => sum + toNumber(a.fee), 0);
  }, [payments, appointments]);

  const healthSeries = useMemo(() => {
    const months =
      range === "6m"
        ? ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        : ["Jan", "Mar", "May", "Jul", "Sep", "Nov"];

    const byMonth = new Map<string, number>();
    for (const apt of appointments) {
      if (!apt.date) continue;
      const d = new Date(apt.date);
      if (Number.isNaN(d.getTime())) continue;
      const label = d.toLocaleDateString("en-US", { month: "short" });
      byMonth.set(label, (byMonth.get(label) || 0) + toNumber(apt.fee || 1));
    }

    return months.map((label) => ({
      label,
      value: byMonth.get(label) || 0,
    }));
  }, [appointments, range]);

  const chartPoints = useMemo(() => {
    const width = 460;
    const height = 160;
    const padX = 24;
    const padY = 18;
    const maxVal = Math.max(10, ...healthSeries.map((d) => d.value));

    return healthSeries.map((d, idx) => {
      const x =
        padX + (idx / Math.max(1, healthSeries.length - 1)) * (width - padX * 2);
      const y = height - padY - (d.value / maxVal) * (height - padY * 2);
      return { ...d, x, y };
    });
  }, [healthSeries]);

  const linePath = chartPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} 142 L ${chartPoints[0].x} 142 Z`
      : "";

  const displayName = user?.name || "Patient";

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10 max-w-xl space-y-3">
          <p className="text-lg font-medium text-blue-50">Welcome Back,</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {displayName}!
          </h1>
          <p className="text-sm text-blue-50/95">
            Your health is our priority. Stay healthy and take care!
          </p>
          <div className="pt-2">
            <Link
              href="/specialists"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-xs transition hover:bg-blue-50"
            >
              Book Appointment
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Stat Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="My Appointments"
          value={loading ? "—" : String(appointments.length)}
          icon={<Calendar className="h-5 w-5 text-blue-600" />}
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Wishlist"
          value={loading ? "—" : String(wishlist.length)}
          icon={<Heart className="h-5 w-5 text-rose-500" />}
          iconBg="bg-rose-50"
        />
        <StatCard
          title="Total Visits"
          value={loading ? "—" : String(completedVisits)}
          icon={<Star className="h-5 w-5 text-violet-600" />}
          iconBg="bg-violet-50"
        />
        <StatCard
          title="Payment History"
          value={loading ? "—" : `৳${totalPaid.toLocaleString("en-US")}`}
          icon={<CreditCard className="h-5 w-5 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
      </section>

      {/* Upcoming Appointments + AI Assistant */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                Upcoming Appointments
              </h2>
            </div>
            <Link
              href="/dashboard/my-appointments"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All →
            </Link>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-400">
              Loading appointments...
            </p>
          ) : upcomingAppointments.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No upcoming appointments found.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.map((apt, idx) => {
                const docName = apt.doctorName || "Doctor";
                const specialty =
                  apt.doctorSpecialization ||
                  apt.doctorSpecialty ||
                  apt.department ||
                  apt.mode ||
                  "Consultation";
                return (
                  <div
                    key={apt._id || apt.id || idx}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      {apt.doctorImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={apt.doctorImage}
                          alt={docName}
                          className="h-11 w-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                          {docName.replace("Dr. ", "")[0] || "D"}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {docName}
                        </p>
                        <p className="text-xs text-slate-500">{specialty}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-medium text-slate-700">
                        {formatSchedule(apt.date, apt.time || apt.startTime)}
                      </span>
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                        {apt.status || "Upcoming"}
                      </span>
                      <Link
                        href="/dashboard/my-appointments"
                        className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                AI Health Assistant
              </h2>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                Beta
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Get instant health guidance and department recommendations.
            </p>

            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white">
                <Bot className="h-6 w-6" />
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                Hello! How can I help you today?
              </div>
            </div>
          </div>

          <Link
            href="/ai-assistant"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <MessageSquare className="h-4 w-4" />
            Start Chat
          </Link>
        </div>
      </section>

      {/* Health Summary + Wishlist */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                Health Summary
              </h2>
            </div>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as "6m" | "1y")}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              <option value="6m">Last 6 Months</option>
              <option value="1y">Last 12 Months</option>
            </select>
          </div>

          <svg viewBox="0 0 460 175" className="w-full overflow-visible">
            <defs>
              <linearGradient id="healthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {areaPath && <path d={areaPath} fill="url(#healthFill)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
            {chartPoints.map((p) => (
              <g key={p.label}>
                <circle cx={p.x} cy={p.y} r="4.5" fill="#2563eb" />
                <text
                  x={p.x}
                  y={166}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px]"
                >
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
              <h2 className="text-base font-bold text-slate-900">Wishlist</h2>
            </div>
            <Link
              href="/dashboard/wishlist"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All →
            </Link>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-400">
              Loading wishlist...
            </p>
          ) : wishlist.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No doctors in wishlist yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {wishlist.slice(0, 3).map((doc, idx) => {
                const name = doc.doctorName || doc.name || "Doctor";
                const img = doc.doctorImage || doc.image;
                const targetId = doc.doctorId || doc._id || doc.id || "";
                return (
                  <div
                    key={doc._id || doc.id || idx}
                    className="flex flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-center"
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt={name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                        {name.replace("Dr. ", "")[0] || "D"}
                      </div>
                    )}
                    <p className="mt-2.5 text-xs font-bold text-slate-900">
                      {name}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-amber-500">
                      ★{" "}
                      <span className="text-slate-700">
                        {doc.rating || "4.8"}
                      </span>
                    </p>
                    <Link
                      href={
                        targetId ? `/specialists/${targetId}` : "/specialists"
                      }
                      className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                    >
                      View
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconBg,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBg}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="text-2xl font-extrabold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}