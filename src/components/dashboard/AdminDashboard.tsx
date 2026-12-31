

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Users,
  UserCheck,
  Stethoscope,
  Clock,
  CalendarCheck,
  Wallet,
  ArrowRight,
  Eye,
  Check,
  X,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type RangeKey = "last_30_days" | "this_month" | "all_time";
type Period = "weekly" | "monthly" | "yearly";
type TxStatus = "Paid" | "Pending";

interface ScheduleVerificationRow {
  id: string;
  doctorName: string;
  department: string;
  scheduleSummary: string;
  status: string;
  createdAtMs: number;
}

interface TransactionRow {
  id: string;
  patientName: string;
  amount: number;
  status: TxStatus;
  date: string;
  service: string;
  paymentMethod: string;
}

interface ChartPoint {
  label: string;
  value: number;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

// JWT Bearer token & cookie  authenticated API request wrapper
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

function formatBdt(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-US")}`;
}

function extractArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of [
      "data",
      "users",
      "doctors",
      "patients",
      "appointments",
      "transactions",
      "schedules",
      "records",
    ]) {
      if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
    }
  }
  return [];
}

function getRole(row: Record<string, unknown>): string {
  return String(row.role || row.userRole || "")
    .trim()
    .toLowerCase();
}

function getApprovalStatus(row: Record<string, unknown>): string {
  return String(
    row.status || row.approvalStatus || row.verificationStatus || ""
  )
    .trim()
    .toLowerCase();
}

function normalizeStatus(raw: unknown): TxStatus {
  const s = String(raw || "")
    .trim()
    .toLowerCase();
  if (
    s === "pending" ||
    s === "unpaid" ||
    s === "failed" ||
    s === "cancelled"
  ) {
    return "Pending";
  }
  return "Paid";
}

function isPaidRecord(row: Record<string, unknown>): boolean {
  const payStatus = String(
    row.paymentStatus ?? row.status ?? row.payment_status ?? ""
  )
    .trim()
    .toLowerCase();
  if (row.paid === true || row.isPaid === true) return true;
  return (
    payStatus === "paid" ||
    payStatus === "success" ||
    payStatus === "succeeded" ||
    payStatus === "completed"
  );
}

function parseDateValue(raw: unknown): Date | null {
  if (!raw) return null;
  const d = new Date(String(raw));
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatScheduleSummary(row: Record<string, unknown>): string {
  if (typeof row.schedule === "string" && row.schedule.trim()) {
    return row.schedule.trim();
  }
  const days = Array.isArray(row.days)
    ? row.days.join(", ")
    : String(row.day || row.days || "").trim();
  const time = String(
    row.timeSlot || row.slot || row.time || row.timing || ""
  ).trim();
  if (days && time) return `${days} (${time})`;
  return days || time || "Schedule submitted";
}

function isInRange(
  rawDate: string,
  range: RangeKey,
  referenceTimeMs: number
): boolean {
  if (range === "all_time") return true;
  const parsed = parseDateValue(rawDate);
  if (!parsed) return true;

  const now = new Date(referenceTimeMs);
  if (range === "this_month") {
    return (
      parsed.getMonth() === now.getMonth() &&
      parsed.getFullYear() === now.getFullYear()
    );
  }
  const cutoffMs = referenceTimeMs - 30 * 24 * 60 * 60 * 1000;
  return parsed.getTime() >= cutoffMs;
}

export default function AdminDashboardPage() {
  const [range, setRange] = useState<RangeKey>("last_30_days");
  const [period, setPeriod] = useState<Period>("monthly");
  const [loading, setLoading] = useState(true);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const [usersCount, setUsersCount] = useState(0);
  const [patientsCount, setPatientsCount] = useState(0);
  const [doctorsCount, setDoctorsCount] = useState(0);
  const [pendingDoctorsCount, setPendingDoctorsCount] = useState(0);
  const [scheduleRows, setScheduleRows] = useState<ScheduleVerificationRow[]>(
    []
  );
  const [appointments, setAppointments] = useState<Record<string, unknown>[]>(
    []
  );
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [filteredTx, setFilteredTx] = useState<TransactionRow[]>([]);

  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleVerificationRow | null>(null);
  const [selectedTx, setSelectedTx] = useState<TransactionRow | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadAdminData() {
      setLoading(true);
      try {
        const [
          usersRes,
          doctorsRes,
          patientsRes,
          apptRes,
          txRes,
          schedulesRes,
        ] = await Promise.all([
          verifyApi("/users", { signal: controller.signal }).catch(() => null),
          verifyApi("/doctors", { signal: controller.signal }).catch(() => null),
          verifyApi("/patients", { signal: controller.signal }).catch(
            () => null
          ),
          verifyApi("/appointments", { signal: controller.signal }).catch(
            () => null
          ),
          verifyApi("/transactions", { signal: controller.signal }).catch(
            () => null
          ),
          verifyApi("/doctor-schedules", { signal: controller.signal }).catch(
            () => null
          ),
        ]);

        if (!active || controller.signal.aborted) return;

        const userRows =
          usersRes && usersRes.ok ? extractArray(await usersRes.json()) : [];
        const docRows =
          doctorsRes && doctorsRes.ok
            ? extractArray(await doctorsRes.json())
            : [];
        const patRows =
          patientsRes && patientsRes.ok
            ? extractArray(await patientsRes.json())
            : [];
        const apptRows =
          apptRes && apptRes.ok ? extractArray(await apptRes.json()) : [];
        const txRows =
          txRes && txRes.ok ? extractArray(await txRes.json()) : [];
        const rawSchedules =
          schedulesRes && schedulesRes.ok
            ? extractArray(await schedulesRes.json())
            : [];

        const usersByRoleDoctors = userRows.filter(
          (u) => getRole(u) === "doctor"
        );
        const usersByRolePatients = userRows.filter(
          (u) => getRole(u) === "patient"
        );
        const usersByRoleAdmins = userRows.filter(
          (u) => getRole(u) === "admin"
        );

        const totalDoctors =
          usersByRoleDoctors.length > 0
            ? usersByRoleDoctors.length
            : docRows.length;

        const totalPatients =
          usersByRolePatients.length > 0
            ? usersByRolePatients.length
            : patRows.length;

        const totalUsers =
          userRows.length > 0
            ? userRows.length
            : totalDoctors + totalPatients + usersByRoleAdmins.length;

        const doctorCandidates =
          usersByRoleDoctors.length > 0 ? usersByRoleDoctors : docRows;

        const pendingMatches = doctorCandidates.filter((d) => {
          const st = getApprovalStatus(d);
          return st === "pending" || st === "unverified" || st === "approve";
        });

        // Doctor Schedule Verification: always latest 5 added schedules
        const scheduleSource =
          rawSchedules.length > 0
            ? rawSchedules
            : docRows.filter(
                (d) =>
                  d.schedule ||
                  d.schedules ||
                  d.availability ||
                  d.timeSlot ||
                  d.days
              );

        const mappedSchedules: ScheduleVerificationRow[] = scheduleSource
          .map((row, i) => {
            const parsedDate = parseDateValue(
              row.createdAt || row.updatedAt || row.date
            );
            const rawStatus = String(
              row.verificationStatus || row.status || "Pending"
            ).trim();
            const normalizedLabel =
              rawStatus.toLowerCase() === "approved" ||
              rawStatus.toLowerCase() === "verified"
                ? "Verified"
                : rawStatus.toLowerCase() === "rejected"
                ? "Rejected"
                : "Pending";

            return {
              id: String(row._id || row.id || `sched-${i}`),
              doctorName: String(
                row.doctorName || row.name || row.fullName || "Dr. Specialist"
              ).trim(),
              department: String(
                row.department || row.specialty || row.specialization || "General"
              ).trim(),
              scheduleSummary: formatScheduleSummary(row),
              status: normalizedLabel,
              createdAtMs: parsedDate ? parsedDate.getTime() : i,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs)
          .slice(0, 5);

        setUsersCount(totalUsers);
        setPatientsCount(totalPatients);
        setDoctorsCount(totalDoctors);
        setPendingDoctorsCount(pendingMatches.length);
        setScheduleRows(mappedSchedules);
        setAppointments(apptRows);

        const sourceRows = txRows.length > 0 ? txRows : apptRows;
        const mappedTx: TransactionRow[] = sourceRows
          .filter((row) => txRows.length > 0 || isPaidRecord(row))
          .map((row, idx) => {
            const amount =
              Number(
                row.amount ??
                  row.totalAmount ??
                  row.fee ??
                  row.consultationFee ??
                  0
              ) || 0;
            const rawDate = String(
              row.date || row.createdAt || row.updatedAt || ""
            );
            const parsed = parseDateValue(rawDate);
            const dateLabel = parsed
              ? parsed.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : rawDate || "—";

            const status: TxStatus = isPaidRecord(row)
              ? "Paid"
              : normalizeStatus(row.paymentStatus || row.status);

            return {
              id: String(
                row.transactionId || row.txnId || row._id || `TXN-${idx + 1}`
              ),
              patientName: String(
                row.patientName || row.patient || "Patient"
              ).trim(),
              amount,
              status,
              date: dateLabel,
              service: String(
                row.service || row.visitType || row.mode || "Consultation"
              ).trim(),
              paymentMethod: String(row.paymentMethod || row.method || "Online"),
            };
          });

        const refMs = Date.now();
        setTransactions(mappedTx);
        setFilteredTx(mappedTx.filter((t) => isInRange(t.date, range, refMs)));
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadAdminData();
    return () => {
      active = false;
      controller.abort();
    };
  }, [range]);

  // Doctor schedule verification decision PATCH
  const handleScheduleDecision = async (
    scheduleId: string,
    decision: "verified" | "rejected"
  ) => {
    setActionBusyId(scheduleId);
    try {
      await verifyApi(`/doctor-schedules/${encodeURIComponent(scheduleId)}`, {
        method: "PATCH",
        body: JSON.stringify({ verificationStatus: decision, status: decision }),
      }).catch(() => null);

      const nextLabel = decision === "verified" ? "Verified" : "Rejected";
      setScheduleRows((prev) =>
        prev.map((row) =>
          row.id === scheduleId ? { ...row, status: nextLabel } : row
        )
      );
      if (selectedSchedule?.id === scheduleId) {
        setSelectedSchedule((prev) =>
          prev ? { ...prev, status: nextLabel } : null
        );
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const stats = useMemo(() => {
    const totalAppointments = appointments.length;

    let completed = 0;
    let pending = 0;
    let cancelled = 0;

    for (const appt of appointments) {
      const s = String(appt.status || "").toLowerCase();
      if (s.includes("cancel")) cancelled += 1;
      else if (s.includes("pend") || s.includes("schedul")) pending += 1;
      else completed += 1;
    }

    const totalRevenue = filteredTx
      .filter((t) => t.status === "Paid")
      .reduce((sum, t) => sum + t.amount, 0);

    const pct = (n: number) =>
      totalAppointments > 0 ? Math.round((n / totalAppointments) * 100) : 0;

    return {
      totalDoctors: doctorsCount,
      pendingDoctorsCount,
      totalAppointments,
      totalRevenue,
      completed,
      pending,
      cancelled,
      completedPct: pct(completed),
      pendingPct: pct(pending),
      cancelledPct: pct(cancelled),
    };
  }, [doctorsCount, pendingDoctorsCount, appointments, filteredTx]);

  const overviewPoints = useMemo<ChartPoint[]>(() => {
    const paid = filteredTx.filter((t) => t.status === "Paid");
    if (paid.length === 0) {
      if (period === "weekly") {
        return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((l) => ({
          label: l,
          value: 0,
        }));
      }
      if (period === "yearly") {
        return ["2023", "2024", "2025", "2026"].map((l) => ({
          label: l,
          value: 0,
        }));
      }
      return ["Week 1", "Week 2", "Week 3", "Week 4"].map((l) => ({
        label: l,
        value: 0,
      }));
    }

    const buckets = new Map<string, number>();
    for (const row of paid) {
      const d = parseDateValue(row.date);
      let key = "Week 1";
      if (period === "weekly" && d) {
        key = d.toLocaleDateString("en-US", { weekday: "short" });
      } else if (period === "yearly" && d) {
        key = String(d.getFullYear());
      } else if (d) {
        const weekNum = Math.min(4, Math.ceil(d.getDate() / 7));
        key = `Week ${weekNum}`;
      }
      buckets.set(key, (buckets.get(key) || 0) + row.amount);
    }

    return Array.from(buckets.entries()).map(([label, value]) => ({
      label,
      value,
    }));
  }, [filteredTx, period]);

  const svgW = 640;
  const svgH = 200;
  const padL = 52;
  const padR = 24;
  const padT = 28;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxVal = Math.max(...overviewPoints.map((p) => p.value), 1000);

  const coords = overviewPoints.map((pt, i) => {
    const x =
      overviewPoints.length === 1
        ? padL + plotW / 2
        : padL + (i / (overviewPoints.length - 1)) * plotW;
    const y = padT + plotH - (pt.value / maxVal) * plotH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map(
      (c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`
    )
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
          padT + plotH
        ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : "";

  const latestPoint = coords[coords.length - 1];

  const donutR = 54;
  const donutC = 2 * Math.PI * donutR;
  const donutSlices = useMemo(() => {
    const items = [
      { label: "Completed", count: stats.completed, color: "#2563EB" },
      { label: "Pending", count: stats.pending, color: "#34D399" },
      { label: "Cancelled", count: stats.cancelled, color: "#C084FC" },
    ];
    const total = items.reduce((s, x) => s + x.count, 0);
    let acc = 0;

    return items.map((item) => {
      const pct = total > 0 ? (item.count / total) * 100 : 0;
      const dashLen = (pct / 100) * donutC;
      const offset = -(acc / 100) * donutC;
      acc += pct;
      return { ...item, dashLen, offset };
    });
  }, [stats.completed, stats.pending, stats.cancelled, donutC]);

  const kpiCards = [
    {
      label: "Total Users",
      value: loading ? "—" : usersCount.toLocaleString("en-US"),
      icon: Users,
      cardBg: "from-blue-50/90 to-white border-blue-100",
      iconBg: "bg-blue-100 text-[#2563EB]",
      spark: "#2563EB",
    },
    {
      label: "Total Patients",
      value: loading ? "—" : patientsCount.toLocaleString("en-US"),
      icon: UserCheck,
      cardBg: "from-purple-50/80 to-white border-purple-100",
      iconBg: "bg-purple-100 text-purple-600",
      spark: "#A855F7",
    },
    {
      label: "Total Doctor",
      value: loading ? "—" : stats.totalDoctors.toLocaleString("en-US"),
      icon: Stethoscope,
      cardBg: "from-emerald-50/80 to-white border-emerald-100",
      iconBg: "bg-emerald-100 text-emerald-600",
      spark: "#10B981",
    },
    {
      label: "Pending Doctor",
      value: loading ? "—" : stats.pendingDoctorsCount.toLocaleString("en-US"),
      icon: Clock,
      cardBg: "from-amber-50/80 to-white border-amber-100",
      iconBg: "bg-amber-100 text-amber-600",
      spark: "#F59E0B",
    },
    {
      label: "Total Appointments",
      value: loading ? "—" : stats.totalAppointments.toLocaleString("en-US"),
      icon: CalendarCheck,
      cardBg: "from-sky-50/80 to-white border-sky-100",
      iconBg: "bg-sky-100 text-sky-600",
      spark: "#0EA5E9",
    },
    {
      label: "Total Revenue",
      value: loading ? "—" : formatBdt(stats.totalRevenue),
      icon: Wallet,
      cardBg: "from-teal-50/80 to-white border-teal-100",
      iconBg: "bg-teal-100 text-teal-600",
      spark: "#14B8A6",
    },
  ];

  return (
    <div className="w-full space-y-5 px-3 py-4 text-slate-900 sm:px-5 lg:px-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <LayoutGrid className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Welcome back, Admin! Here&apos;s an overview of your platform.
            </p>
          </div>
        </div>

        <select
          aria-label="Filter dashboard time range"
          value={range}
          onChange={(e) => setRange(e.target.value as RangeKey)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
        >
          <option value="last_30_days">Last 30 Days</option>
          <option value="this_month">This Month</option>
          <option value="all_time">All Time</option>
        </select>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border bg-gradient-to-br p-4 ${card.cardBg}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${card.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-600">
                      {card.label}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                      {card.value}
                    </p>
                  </div>
                </div>

                <svg viewBox="0 0 84 32" className="h-8 w-20 shrink-0">
                  <polyline
                    fill="none"
                    stroke={card.spark}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    points="2,28 20,21 38,24 58,12 82,4"
                  />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Overview + Appointment Status */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Revenue Overview
              </h2>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {loading ? "—" : formatBdt(stats.totalRevenue)}
              </p>
            </div>

            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              {(["weekly", "monthly", "yearly"] as Period[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPeriod(tab)}
                  className={`cursor-pointer rounded-full px-3.5 py-1 capitalize transition ${
                    period === tab
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-48 w-full min-w-[440px]"
              role="img"
              aria-label="Revenue Overview Chart"
            >
              <defs>
                <linearGradient id="adminRevFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map((r) => {
                const y = padT + plotH * (1 - r);
                const val = Math.round((maxVal * r) / 1000);
                return (
                  <g key={r}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - 12}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px]"
                    >
                      ৳{val}k
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#adminRevFill)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {coords.map((c) => (
                <g key={c.label}>
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r="3.5"
                    fill="#2563EB"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <text
                    x={c.x}
                    y={svgH - 6}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px]"
                  >
                    {c.label}
                  </text>
                </g>
              ))}

              {latestPoint && stats.totalRevenue > 0 && (
                <g
                  transform={`translate(${Math.min(
                    latestPoint.x - 38,
                    svgW - 92
                  )}, ${Math.max(latestPoint.y - 30, 4)})`}
                >
                  <rect width="76" height="22" rx="6" fill="#2563EB" />
                  <text
                    x="38"
                    y="15"
                    textAnchor="middle"
                    className="fill-white text-[10px] font-bold"
                  >
                    {formatBdt(stats.totalRevenue)}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            Appointment Status
          </h2>

          <div className="my-3 flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg viewBox="0 0 160 160" className="h-36 w-36">
                <circle
                  r={donutR}
                  cx="80"
                  cy="80"
                  fill="transparent"
                  stroke="#EFF6FF"
                  strokeWidth="18"
                />
                <g transform="translate(80, 80) rotate(-90)">
                  {donutSlices.map((s) => (
                    <circle
                      key={s.label}
                      r={donutR}
                      cx={0}
                      cy={0}
                      fill="transparent"
                      stroke={s.color}
                      strokeWidth="18"
                      strokeDasharray={`${s.dashLen} ${donutC}`}
                      strokeDashoffset={s.offset}
                    />
                  ))}
                </g>
              </svg>
              <div className="pointer-events-none absolute text-center">
                <p className="text-lg font-extrabold text-slate-900">
                  {loading
                    ? "—"
                    : stats.totalAppointments.toLocaleString("en-US")}
                </p>
                <p className="text-[11px] text-slate-500">Total</p>
              </div>
            </div>

            <ul className="w-full max-w-[200px] space-y-3 text-xs">
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                  Completed
                </span>
                <span className="font-bold text-slate-900">
                  {stats.completed}{" "}
                  <span className="ml-1 text-slate-400">
                    {stats.completedPct}%
                  </span>
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  Pending
                </span>
                <span className="font-bold text-slate-900">
                  {stats.pending}{" "}
                  <span className="ml-1 text-slate-400">
                    {stats.pendingPct}%
                  </span>
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
                  Cancelled
                </span>
                <span className="font-bold text-slate-900">
                  {stats.cancelled}{" "}
                  <span className="ml-1 text-slate-400">
                    {stats.cancelledPct}%
                  </span>
                </span>
              </li>
            </ul>
          </div>
        </section>
      </div>

      {/* Doctor Schedule Verification + Recent Transactions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Doctor Schedule Verification
            </h2>
            <Link
              href="/dashboard/doctor-schedule-verification"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-blue-700"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Doctor</th>
                  <th className="py-2.5 pr-3">Department</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scheduleRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-medium text-slate-900">
                      {row.doctorName}
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      {row.department}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          row.status === "Verified"
                            ? "bg-emerald-50 text-emerald-700"
                            : row.status === "Rejected"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedSchedule(row)}
                          className="cursor-pointer rounded-full bg-blue-50 p-1.5 text-[#2563EB] hover:bg-blue-100"
                          aria-label="View schedule"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === row.id}
                          onClick={() =>
                            void handleScheduleDecision(row.id, "verified")
                          }
                          className="cursor-pointer rounded-full bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          aria-label="Verify schedule"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === row.id}
                          onClick={() =>
                            void handleScheduleDecision(row.id, "rejected")
                          }
                          className="cursor-pointer rounded-full bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          aria-label="Reject schedule"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!loading && scheduleRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-xs text-slate-400"
                    >
                      No doctor schedules found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Recent Transactions
            </h2>
            <Link
              href="/dashboard/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-blue-700"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Patient</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.slice(0, 5).map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className="cursor-pointer hover:bg-slate-50/70"
                  >
                    <td className="py-3 pr-3 font-medium text-slate-900">
                      {tx.patientName}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">
                      {formatBdt(tx.amount)}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tx.status === "Paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-500">{tx.date}</td>
                  </tr>
                ))}

                {!loading && transactions.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-xs text-slate-400"
                    >
                      No transactions found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Doctor Schedule Details Modal */}
      {selectedSchedule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  Doctor Schedule Verification
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedSchedule.doctorName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSchedule(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Department</dt>
                <dd className="font-semibold">{selectedSchedule.department}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Schedule</dt>
                <dd className="text-right font-medium">
                  {selectedSchedule.scheduleSummary}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold">{selectedSchedule.status}</dd>
              </div>
            </dl>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  void handleScheduleDecision(selectedSchedule.id, "rejected")
                }
                className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleScheduleDecision(selectedSchedule.id, "verified")
                }
                className="cursor-pointer rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  {selectedTx.id}
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  Transaction Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Patient</dt>
                <dd className="font-semibold">{selectedTx.patientName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Service</dt>
                <dd>{selectedTx.service}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Method</dt>
                <dd>{selectedTx.paymentMethod}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Amount</dt>
                <dd className="font-bold">{formatBdt(selectedTx.amount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Date</dt>
                <dd>{selectedTx.date}</dd>
              </div>
            </dl>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="cursor-pointer rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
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