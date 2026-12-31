
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  Wallet,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  HeartPulse,
  ArrowRight,
  Eye,
  X,
} from "lucide-react";

type RangeKey = "last_30_days" | "this_month" | "all_time";
type Period = "weekly" | "monthly" | "yearly";
type TxStatus = "Paid" | "Pending";

interface TransactionRow {
  id: string;
  patientName: string;
  patientAvatar?: string;
  date: string;
  service: string;
  amount: number;
  status: TxStatus;
  paymentMethod: string;
  notes: string;
}

interface ChartPoint {
  label: string;
  value: number;
}

interface BreakdownSlice {
  label: string;
  pct: number;
  amount: number;
  color: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

//  JWT  Authorization: Bearer <token> 
async function getAuthHeaders(): Promise<HeadersInit> {
  const token = await getTokenFromClient();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const DOCTOR_PROMO_IMAGE =
  "https://static.vecteezy.com/system/resources/previews/046/680/177/non_2x/an-pakistani-male-doctor-on-isolated-transparent-background-png.png";

function formatBdt(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-US")}`;
}

function extractArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "transactions", "appointments", "records"]) {
      if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
    }
  }
  return [];
}

function normalizeStatus(raw: unknown): TxStatus {
  const s = String(raw || "").toLowerCase();
  return s === "pending" || s === "unpaid" ? "Pending" : "Paid";
}

function normalizeService(raw: unknown): string {
  const s = String(raw || "").trim();
  if (!s) return "Consultation";
  const lower = s.toLowerCase();
  if (lower.includes("follow")) return "Follow-up";
  if (lower.includes("presc")) return "Prescription Review";
  if (lower.includes("online") || lower.includes("video")) return "Consultation";
  return s;
}

function parseDateValue(raw: unknown): Date | null {
  if (!raw) return null;
  const d = new Date(String(raw));
  return Number.isNaN(d.getTime()) ? null : d;
}

function isInRange(
  dateStr: string,
  range: RangeKey,
  referenceTimeMs: number
): boolean {
  if (range === "all_time") return true;
  const parsed = parseDateValue(dateStr);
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

export default function DoctorEarningsPage() {
  const [range, setRange] = useState<RangeKey>("last_30_days");
  const [period, setPeriod] = useState<Period>("monthly");
  const [loading, setLoading] = useState(true);

  const [appointments, setAppointments] = useState<Record<string, unknown>[]>(
    []
  );
  const [allTransactions, setAllTransactions] = useState<TransactionRow[]>([]);
  const [filteredTx, setFilteredTx] = useState<TransactionRow[]>([]);
  const [selectedTx, setSelectedTx] = useState<TransactionRow | null>(null);
  const [promoImgError, setPromoImgError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchEarnings() {
      setLoading(true);
      let email = "";

      try {
        const sessionRes = await fetch("/api/auth/get-session", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (sessionRes.ok) {
          const sessionJson = (await sessionRes.json()) as {
            user?: { email?: string };
          };
          if (sessionJson?.user?.email) {
            email = sessionJson.user.email.trim().toLowerCase();
          }
        }
      } catch {
        // Ignore session fetch errors
      }

      if (!email) {
        if (active) {
          setAppointments([]);
          setAllTransactions([]);
          setFilteredTx([]);
          setLoading(false);
        }
        return;
      }

      try {
        //  Protected Express API  Bearer token 
        const authHeaders = await getAuthHeaders();

        const [txRes, apptRes] = await Promise.all([
          // /transactions- Bearer token
          fetch(
            `${API_URL}/transactions?doctorEmail=${encodeURIComponent(email)}`,
            {
              headers: authHeaders,
              credentials: "include",
              cache: "no-store",
              signal: controller.signal,
            }
          ).catch(() => null),
          // /appointments- Bearer token
          fetch(
            `${API_URL}/appointments?doctorEmail=${encodeURIComponent(email)}`,
            {
              headers: authHeaders,
              credentials: "include",
              cache: "no-store",
              signal: controller.signal,
            }
          ).catch(() => null),
        ]);

        if (!active || controller.signal.aborted) return;

        const txRows =
          txRes && txRes.ok ? extractArray(await txRes.json()) : [];
        const apptRows =
          apptRes && apptRes.ok ? extractArray(await apptRes.json()) : [];

        setAppointments(apptRows);

        const sourceRows = txRows.length > 0 ? txRows : apptRows;
        const mapped: TransactionRow[] = sourceRows.map((row, idx) => {
          const amount =
            Number(row.amount ?? row.fee ?? row.consultationFee ?? 0) || 0;
          const rawDate = row.date || row.createdAt || row.updatedAt || "";
          const parsed = parseDateValue(rawDate);
          const dateLabel = parsed
            ? parsed.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : String(rawDate || "—");

          return {
            id: String(
              row.transactionId || row.txnId || row._id || `TXN-${idx + 1}`
            ),
            patientName: String(
              row.patientName || row.patient || "Patient"
            ).trim(),
            patientAvatar:
              typeof row.patientImage === "string"
                ? row.patientImage
                : typeof row.patientAvatar === "string"
                  ? row.patientAvatar
                  : undefined,
            date: dateLabel,
            service: normalizeService(
              row.service || row.visitType || row.mode || row.type
            ),
            amount,
            status: normalizeStatus(row.paymentStatus || row.status),
            paymentMethod: String(row.paymentMethod || row.method || "Online"),
            notes: String(row.notes || row.disease || "Consultation record"),
          };
        });

        const refMs = Date.now();
        setAllTransactions(mapped);
        setFilteredTx(mapped.filter((tx) => isInRange(tx.date, range, refMs)));
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchEarnings();
    return () => {
      active = false;
      controller.abort();
    };
  }, [range]);

  const metrics = useMemo(() => {
    const paidRows = filteredTx.filter((t) => t.status === "Paid");
    const pendingRows = filteredTx.filter((t) => t.status === "Pending");

    const totalEarnings = paidRows.reduce((s, r) => s + r.amount, 0);
    const totalAppointments =
      appointments.length > 0 ? appointments.length : filteredTx.length;
    const paidAppointments = paidRows.length;
    const pendingAppointments = pendingRows.length;

    const latestTx = allTransactions[0];
    const refDate = latestTx ? parseDateValue(latestTx.date) : null;
    const thisMonthEarnings = refDate
      ? allTransactions
          .filter((t) => {
            if (t.status !== "Paid") return false;
            const d = parseDateValue(t.date);
            return (
              d &&
              d.getMonth() === refDate.getMonth() &&
              d.getFullYear() === refDate.getFullYear()
            );
          })
          .reduce((s, r) => s + r.amount, 0)
      : 0;

    return {
      totalEarnings,
      totalAppointments,
      paidAppointments,
      pendingAppointments,
      thisMonthEarnings,
    };
  }, [filteredTx, appointments, allTransactions]);

  const overviewPoints: ChartPoint[] = useMemo(() => {
    const paid = filteredTx.filter((t) => t.status === "Paid");
    if (paid.length === 0) {
      if (period === "weekly") {
        return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((l) => ({
          label: l,
          value: 0,
        }));
      }
      if (period === "yearly") {
        return ["2022", "2023", "2024", "2025", "2026"].map((l) => ({
          label: l,
          value: 0,
        }));
      }
      return ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((l) => ({
        label: l,
        value: 0,
      }));
    }

    const buckets = new Map<string, number>();
    for (const row of paid) {
      const d = parseDateValue(row.date);
      if (!d) continue;
      let key = "";
      if (period === "weekly") {
        key = d.toLocaleDateString("en-US", { weekday: "short" });
      } else if (period === "yearly") {
        key = String(d.getFullYear());
      } else {
        key = d.toLocaleDateString("en-US", { month: "short" });
      }
      buckets.set(key, (buckets.get(key) || 0) + row.amount);
    }

    return Array.from(buckets.entries()).map(([label, value]) => ({
      label,
      value,
    }));
  }, [filteredTx, period]);

  const breakdown = useMemo<BreakdownSlice[]>(() => {
    const paid = filteredTx.filter((t) => t.status === "Paid");
    const total = paid.reduce((s, r) => s + r.amount, 0);

    let consultSum = 0;
    let followupSum = 0;
    let otherSum = 0;

    for (const row of paid) {
      const s = row.service.toLowerCase();
      if (s.includes("follow")) followupSum += row.amount;
      else if (s.includes("consult") || s.includes("video"))
        consultSum += row.amount;
      else otherSum += row.amount;
    }

    const pct = (v: number) => (total > 0 ? Math.round((v / total) * 100) : 0);

    return [
      {
        label: "Consultations",
        amount: consultSum,
        pct: pct(consultSum),
        color: "#2563EB",
      },
      {
        label: "Follow-ups",
        amount: followupSum,
        pct: pct(followupSum),
        color: "#10B981",
      },
      {
        label: "Other Services",
        amount: otherSum,
        pct: pct(otherSum),
        color: "#A855F7",
      },
    ];
  }, [filteredTx]);

  const handleExportCsv = () => {
    const headers = [
      "Transaction ID",
      "Patient",
      "Date",
      "Service",
      "Amount (BDT)",
      "Status",
    ];
    const rows = filteredTx.map((t) => [
      t.id,
      t.patientName,
      t.date,
      t.service,
      String(t.amount),
      t.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "doctor-earnings.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Line Chart geometry
  const svgW = 640;
  const svgH = 210;
  const padL = 48;
  const padR = 24;
  const padT = 28;
  const padB = 30;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxChartVal = Math.max(...overviewPoints.map((p) => p.value), 1000);

  const chartCoords = overviewPoints.map((pt, i) => {
    const x =
      overviewPoints.length === 1
        ? padL + plotW / 2
        : padL + (i / (overviewPoints.length - 1)) * plotW;
    const y = padT + plotH - (pt.value / maxChartVal) * plotH;
    return { ...pt, x, y };
  });

  const linePath = chartCoords
    .map(
      (c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`
    )
    .join(" ");

  const areaPath =
    chartCoords.length > 0
      ? `${linePath} L ${chartCoords[chartCoords.length - 1].x.toFixed(1)} ${(
          padT + plotH
        ).toFixed(1)} L ${chartCoords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : "";

  const latestPoint = chartCoords[chartCoords.length - 1];

  // Donut geometry
  const donutR = 54;
  const donutC = 2 * Math.PI * donutR;
  const donutSegments = useMemo(() => {
    const totalPct = breakdown.reduce((s, b) => s + b.pct, 0);
    let acc = 0;
    return breakdown.map((b) => {
      const norm = totalPct > 0 ? (b.pct / totalPct) * 100 : 0;
      const dashLen = (norm / 100) * donutC;
      const offset = -(acc / 100) * donutC;
      acc += norm;
      return { ...b, dashLen, offset };
    });
  }, [breakdown, donutC]);

  const kpiCards = [
    {
      label: "Total Earnings",
      value: loading ? "—" : formatBdt(metrics.totalEarnings),
      icon: Wallet,
      cardBg: "from-blue-50/90 to-white border-blue-100",
      iconBg: "bg-[#2563EB] text-white",
      spark: "#2563EB",
    },
    {
      label: "Total Appointments",
      value: loading ? "—" : String(metrics.totalAppointments),
      icon: CalendarCheck,
      cardBg: "from-emerald-50/80 to-white border-emerald-100",
      iconBg: "bg-emerald-500 text-white",
      spark: "#10B981",
    },
    {
      label: "Paid Appointments",
      value: loading ? "—" : String(metrics.paidAppointments),
      icon: CheckCircle2,
      cardBg: "from-teal-50/80 to-white border-teal-100",
      iconBg: "bg-teal-500 text-white",
      spark: "#14B8A6",
    },
    {
      label: "Pending Appointments",
      value: loading ? "—" : String(metrics.pendingAppointments),
      icon: Clock,
      cardBg: "from-amber-50/80 to-white border-amber-100",
      iconBg: "bg-amber-400 text-white",
      spark: "#F59E0B",
    },
    {
      label: "This Month Earnings",
      value: loading ? "—" : formatBdt(metrics.thisMonthEarnings),
      icon: Coins,
      cardBg: "from-purple-50/80 to-white border-purple-100",
      iconBg: "bg-purple-500 text-white",
      spark: "#A855F7",
    },
  ];

  return (
    <div className="w-full space-y-5 px-3 py-4 text-slate-900 sm:px-5 lg:px-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Doctor Earnings
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Track your earnings, view detailed reports, and manage your income.
            </p>
          </div>
        </div>

        <select
          aria-label="Filter earnings range"
          value={range}
          onChange={(e) => setRange(e.target.value as RangeKey)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
        >
          <option value="last_30_days">Last 30 Days</option>
          <option value="this_month">This Month</option>
          <option value="all_time">All Time</option>
        </select>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border bg-gradient-to-br p-4 ${card.cardBg}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-medium text-slate-600">
                      {card.label}
                    </p>
                    <p className="mt-0.5 text-xl font-bold text-slate-900">
                      {card.value}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <svg viewBox="0 0 64 20" className="h-4 w-14">
                  <polyline
                    fill="none"
                    stroke={card.spark}
                    strokeWidth="2"
                    strokeLinecap="round"
                    points="2,16 16,12 28,14 42,6 62,3"
                  />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overview + Breakdown */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              Earnings Overview
            </h2>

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

          <div className="mt-4 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-52 w-full min-w-[460px]"
              role="img"
              aria-label="Earnings Overview Chart"
            >
              <defs>
                <linearGradient id="docEarningsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((r) => {
                const y = padT + plotH * (1 - r);
                const val = Math.round((maxChartVal * r) / 1000);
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

              {areaPath && <path d={areaPath} fill="url(#docEarningsFill)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {chartCoords.map((c) => (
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
                    y={svgH - 8}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px]"
                  >
                    {c.label}
                  </text>
                </g>
              ))}

              {latestPoint && metrics.totalEarnings > 0 && (
                <g
                  transform={`translate(${Math.min(
                    latestPoint.x - 36,
                    svgW - 88
                  )}, ${Math.max(latestPoint.y - 32, 4)})`}
                >
                  <rect width="72" height="22" rx="6" fill="#2563EB" />
                  <text
                    x="36"
                    y="15"
                    textAnchor="middle"
                    className="fill-white text-[10px] font-bold"
                  >
                    {formatBdt(metrics.thisMonthEarnings || latestPoint.value)}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            Earnings Breakdown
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
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.label}
                      r={donutR}
                      cx={0}
                      cy={0}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={`${seg.dashLen} ${donutC}`}
                      strokeDashoffset={seg.offset}
                    />
                  ))}
                </g>
              </svg>
              <div className="pointer-events-none absolute text-center">
                <p className="text-sm font-extrabold text-slate-900">
                  {loading ? "—" : formatBdt(metrics.totalEarnings)}
                </p>
                <p className="text-[11px] text-slate-500">Total</p>
              </div>
            </div>

            <ul className="w-full max-w-[220px] space-y-2.5 text-xs">
              {breakdown.map((b) => (
                <li
                  key={b.label}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: b.color }}
                    />
                    {b.label}
                  </span>
                  <span className="text-right font-semibold text-slate-900">
                    {b.pct}%{" "}
                    <span className="ml-1 text-slate-500">
                      {formatBdt(b.amount)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Recent Transactions + Promo Card */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Recent Transactions
            </h2>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export Report
              </button>

              <Link
                href="/dashboard/Patient-transactions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-blue-700"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Patient</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Service</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTx.slice(0, 5).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-medium text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
                          {tx.patientName.charAt(0).toUpperCase()}
                        </div>
                        <span className="truncate">{tx.patientName}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">{tx.date}</td>
                    <td className="py-3 pr-3 text-slate-600">{tx.service}</td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">
                      {formatBdt(tx.amount)}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tx.status === "Paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/60 px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-100"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && filteredTx.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-xs text-slate-400"
                    >
                      No earnings or transactions found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Doctor Promo Card */}
        <aside className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 p-6 lg:col-span-4">
          <div className="relative z-10 max-w-[65%]">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-[#2563EB] shadow-2xs">
              <HeartPulse className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold leading-snug text-slate-900">
              Your hard work makes a difference!
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Keep serving more patients with CareSync.
            </p>
          </div>

          {!promoImgError && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={DOCTOR_PROMO_IMAGE}
              alt="CareSync Doctor"
              onError={() => setPromoImgError(true)}
              className="pointer-events-none absolute right-0 bottom-0 h-44 w-auto object-contain"
            />
          )}
        </aside>
      </div>

      {/* Details Modal */}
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
                <dt className="text-slate-500">Date</dt>
                <dd>{selectedTx.date}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Service</dt>
                <dd>{selectedTx.service}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Payment Method</dt>
                <dd>{selectedTx.paymentMethod}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Amount</dt>
                <dd className="font-bold">{formatBdt(selectedTx.amount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold text-emerald-700">
                  {selectedTx.status}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                {selectedTx.notes}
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