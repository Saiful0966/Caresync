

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
type TxStatus = "Paid" | "Pending";

interface TransactionRow {
  id: string;
  patientName: string;
  patientAvatar?: string;
  date: string;
  rawDate: string;
  service: string;
  amount: number;
  status: TxStatus;
  paymentMethod: string;
  notes: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

// Build Authorization header when a client JWT token is available.
async function getAuthHeaders(): Promise<HeadersInit> {
  const rawToken = await getTokenFromClient();
  const token = String(rawToken || "").replace(/^Bearer\s+/i, "").trim();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const DOCTOR_PROMO_IMAGE =
  "https://static.vecteezy.com/system/resources/previews/046/680/177/non_2x/an-pakistani-male-doctor-on-isolated-transparent-background-png.png";

function formatBdt(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-US")}`;
}

// Safely extract record arrays from varying API response shapes.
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
  const [loading, setLoading] = useState(true);

  const [appointments, setAppointments] = useState<Record<string, unknown>[]>(
    []
  );
  const [allTransactions, setAllTransactions] = useState<TransactionRow[]>([]);
  const [filteredTx, setFilteredTx] = useState<TransactionRow[]>([]);
  const [selectedTx, setSelectedTx] = useState<TransactionRow | null>(null);
  const [promoImgError, setPromoImgError] = useState(false);

  // Search, status filter, and full-list toggle for displaying all transactions on one page.
  const [txSearch, setTxSearch] = useState("");
  const [txStatusFilter, setTxStatusFilter] = useState<"All" | TxStatus>("All");
  const [showAllTx, setShowAllTx] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchEarnings() {
      setLoading(true);
      let email = "";

      // Resolve logged-in doctor email from the auth session.
      try {
        const sessionRes = await fetch("/api/auth/get-session", {
          cache: "no-store",
          credentials: "include",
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
        const authHeaders = await getAuthHeaders();

        // Fetch transactions and appointments in parallel.
        const [txRes, apptRes] = await Promise.all([
          fetch(
            `${API_URL}/transactions?doctorEmail=${encodeURIComponent(email)}`,
            {
              headers: authHeaders,
              credentials: "include",
              cache: "no-store",
              signal: controller.signal,
            }
          ).catch(() => null),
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

        // Prefer dedicated transaction records; fall back to appointments if empty.
        const sourceRows = txRows.length > 0 ? txRows : apptRows;
        const mapped: TransactionRow[] = sourceRows.map((row, idx) => {
          const amount =
            Number(row.amount ?? row.fee ?? row.consultationFee ?? 0) || 0;
          const rawDateStr = String(
            row.date || row.createdAt || row.updatedAt || ""
          );
          const parsed = parseDateValue(rawDateStr);
          const dateLabel = parsed
            ? parsed.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : rawDateStr || "—";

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
            rawDate: rawDateStr,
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
        setFilteredTx(
          mapped.filter((tx) => isInRange(tx.rawDate || tx.date, range, refMs))
        );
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

  // Apply search query and status filter on top of the selected date range.
  const searchedTx = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return filteredTx.filter((tx) => {
      if (txStatusFilter !== "All" && tx.status !== txStatusFilter) return false;
      if (!q) return true;
      return (
        tx.patientName.toLowerCase().includes(q) ||
        tx.service.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q)
      );
    });
  }, [filteredTx, txSearch, txStatusFilter]);

  const visibleTransactions = showAllTx ? searchedTx : searchedTx.slice(0, 5);

  // Compute summary KPI metrics.
  const metrics = useMemo(() => {
    const paidRows = filteredTx.filter((t) => t.status === "Paid");
    const pendingRows = filteredTx.filter((t) => t.status === "Pending");

    const totalEarnings = paidRows.reduce((s, r) => s + r.amount, 0);
    const totalAppointments =
      appointments.length > 0 ? appointments.length : filteredTx.length;
    const paidAppointments = paidRows.length;
    const pendingAppointments = pendingRows.length;

    const latestTx = allTransactions[0];
    const refDate = latestTx
      ? parseDateValue(latestTx.rawDate || latestTx.date)
      : null;
    const thisMonthEarnings = refDate
      ? allTransactions
          .filter((t) => {
            if (t.status !== "Paid") return false;
            const d = parseDateValue(t.rawDate || t.date);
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

  // Export currently filtered transactions as a CSV file.
  const handleExportCsv = () => {
    const headers = [
      "Transaction ID",
      "Patient",
      "Date",
      "Service",
      "Amount (BDT)",
      "Status",
    ];
    const rows = searchedTx.map((t) => [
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
    a.download = "patient-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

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
      {/* Page Header & Date Range Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Patient Transactions
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              View all patient transactions, filter payments, and export reports.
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

      {/* KPI Summary Cards */}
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

      {/* All Patient Transactions Table & Promo Card */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                All Patient Transactions
              </h2>
              <p className="text-xs text-slate-500">
                Showing {visibleTransactions.length} of {searchedTx.length}{" "}
                transactions
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Search patient, service, ID..."
                className="h-8 w-44 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-[#2563EB] focus:outline-none"
              />

              <select
                aria-label="Filter transactions by status"
                value={txStatusFilter}
                onChange={(e) =>
                  setTxStatusFilter(e.target.value as "All" | TxStatus)
                }
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:border-[#2563EB] focus:outline-none"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export Report
              </button>

              {searchedTx.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllTx((prev) => !prev)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
                >
                  <span>
                    {showAllTx
                      ? "Show Recent (5)"
                      : `View All (${searchedTx.length})`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}

              <Link
                href="/dashboard/earnings"
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <span>Earnings</span>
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
                {visibleTransactions.map((tx) => (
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

                {!loading && visibleTransactions.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-xs text-slate-400"
                    >
                      No patient transactions found yet.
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