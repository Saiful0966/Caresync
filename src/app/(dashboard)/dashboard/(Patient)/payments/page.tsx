

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Wallet,
  X,
  XCircle,
} from "lucide-react";

type StatusFilter = "all" | "success" | "pending" | "failed";

interface TransactionRecord {
  _id?: string;
  id?: string | number;
  doctorName?: string;
  doctor?: string;
  department?: string;
  specialization?: string;
  doctorImage?: string;
  date?: string;
  dateTime?: string;
  time?: string;
  amount?: number;
  fee?: number;
  paymentMethod?: string;
  method?: string;
  status?: string;
  paymentStatus?: string;
  patientName?: string;
  patientEmail?: string;
  email?: string;
  userEmail?: string;
  transactionId?: string;
  createdAt?: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

//  JWT Authorization: Bearer <token> 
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

function extractArray(payload: unknown): TransactionRecord[] {
  if (Array.isArray(payload)) return payload as TransactionRecord[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as TransactionRecord[];
    if (Array.isArray(obj.transactions))
      return obj.transactions as TransactionRecord[];
    if (Array.isArray(obj.payments)) return obj.payments as TransactionRecord[];
  }
  return [];
}

function getRecordEmail(item: TransactionRecord): string {
  return String(item.patientEmail || item.email || item.userEmail || "")
    .trim()
    .toLowerCase();
}

function normalizeStatus(
  status?: string
): "paid" | "completed" | "pending" | "failed" {
  const s = String(status || "").toLowerCase();
  if (s === "completed") return "completed";
  if (s === "paid" || s === "succeeded" || s === "success") return "paid";
  if (s === "failed" || s === "declined" || s === "cancelled") return "failed";
  return "pending";
}

function formatDateTime(tx: TransactionRecord): string {
  if (tx.dateTime) return tx.dateTime;
  const raw = tx.date || tx.createdAt;
  if (!raw) return "N/A";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const datePart = d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart =
    tx.time ||
    d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  return `${datePart} • ${timePart}`;
}

function StatusBadge({ status }: { status?: string }) {
  const kind = normalizeStatus(status);
  if (kind === "paid") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Paid
      </span>
    );
  }
  if (kind === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Completed
      </span>
    );
  }
  if (kind === "failed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">
        <XCircle className="h-3.5 w-3.5" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
      <Clock className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}

function MethodCell({ method }: { method?: string }) {
  const m = String(method || "Stripe");
  const lower = m.toLowerCase();
  if (lower.includes("cash") || lower.includes("cod")) {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
        <span className="flex h-5 w-5 items-center justify-center rounded bg-emerald-600 text-[10px] font-bold text-white">
          COD
        </span>
        Cash on Delivery
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
      <span className="flex h-5 w-5 items-center justify-center rounded bg-blue-600 text-[11px] font-bold text-white">
        S
      </span>
      {m}
    </span>
  );
}

export default function PaymentHistorySection({
  searchQuery = "",
  patientEmail,
}: {
  searchQuery?: string;
  patientEmail?: string;
}) {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [daysFilter, setDaysFilter] = useState<number>(0);
  const [cutoffMs, setCutoffMs] = useState<number | null>(null);
  const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchTransactions() {
      setLoading(true);
      setError(null);
      try {
        let email = patientEmail?.trim().toLowerCase() || "";
        if (!email) {
          try {
            const sessionRes = await fetch("/api/auth/get-session", {
              cache: "no-store",
              signal: controller.signal,
            });
            if (sessionRes.ok) {
              const sessionData = (await sessionRes.json()) as {
                user?: { email?: string };
              };
              email = sessionData?.user?.email?.trim().toLowerCase() || "";
            }
          } catch {
            // Session optional
          }
        }

        const authHeaders = await getAuthHeaders();

        const url = email
          ? `${API_URL}/transactions?patientEmail=${encodeURIComponent(email)}&includeAppointments=true`
          : `${API_URL}/transactions?includeAppointments=true`;

        //  GET /transactions- Bearer token 
        const res = await fetch(url, {
          headers: authHeaders,
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const rawList = extractArray(await res.json());
        let list = email
          ? rawList.filter((item) => {
              const itemEmail = getRecordEmail(item);
              return !itemEmail || itemEmail === email;
            })
          : rawList;

        if (list.length === 0) {
          const apptUrl = email
            ? `${API_URL}/appointments?patientEmail=${encodeURIComponent(email)}`
            : `${API_URL}/appointments`;
          //  fallback GET /appointments- & Bearer token 
          const apptRes = await fetch(apptUrl, {
            headers: authHeaders,
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          });
          if (apptRes.ok) {
            const apptList = extractArray(await apptRes.json());
            const paidAppts = apptList.filter((a) => {
              const st = String(a.status || "").toLowerCase();
              const ps = String(a.paymentStatus || "").toLowerCase();
              return (
                ["completed", "paid", "succeeded"].includes(st) ||
                ["paid", "completed", "succeeded"].includes(ps)
              );
            });
            list = paidAppts.map((a) => ({
              _id: a._id,
              doctorName: a.doctorName || a.doctor || "Doctor",
              department: a.department || a.specialization || "General",
              date: a.date,
              time: a.time,
              amount: Number(a.fee ?? a.amount ?? 0),
              paymentMethod: a.paymentMethod || a.method || "Stripe",
              status: "completed",
              paymentStatus: "paid",
              patientEmail: getRecordEmail(a) || email,
            }));
          }
        }

        setTransactions(list);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Failed to load payment transactions from API.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchTransactions();
    return () => controller.abort();
  }, [patientEmail]);

  const handleDaysChange = (nextDays: number) => {
    setDaysFilter(nextDays);
    if (!nextDays) {
      setCutoffMs(null);
      return;
    }
    const now = new Date().getTime();
    setCutoffMs(now - nextDays * 24 * 60 * 60 * 1000);
  };

  const dateFiltered = useMemo(() => {
    if (!daysFilter || cutoffMs === null) return transactions;
    return transactions.filter((tx) => {
      const raw = tx.createdAt || tx.date;
      if (!raw) return true;
      const t = new Date(raw).getTime();
      if (Number.isNaN(t)) return true;
      return t >= cutoffMs;
    });
  }, [transactions, daysFilter, cutoffMs]);

  const counts = useMemo(() => {
    let success = 0;
    let pending = 0;
    let failed = 0;

    for (const tx of dateFiltered) {
      const kind = normalizeStatus(tx.paymentStatus || tx.status);
      if (kind === "paid" || kind === "completed") success += 1;
      else if (kind === "failed") failed += 1;
      else pending += 1;
    }

    return {
      total: dateFiltered.length,
      success,
      pending,
      failed,
    };
  }, [dateFiltered]);

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dateFiltered.filter((tx) => {
      const kind = normalizeStatus(tx.paymentStatus || tx.status);
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "success"
            ? kind === "paid" || kind === "completed"
            : kind === statusFilter;

      const doctorLabel = String(tx.doctorName || tx.doctor || "").toLowerCase();
      const deptLabel = String(
        tx.department || tx.specialization || ""
      ).toLowerCase();
      const txIdLabel = String(tx.transactionId || tx._id || "").toLowerCase();

      const matchesSearch =
        !q ||
        doctorLabel.includes(q) ||
        deptLabel.includes(q) ||
        txIdLabel.includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [dateFiltered, statusFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 px-6 py-7 text-white shadow-sm">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-blue-100">
            View your payment transactions and details.
          </p>
        </div>
        <div className="pointer-events-none absolute top-1/2 right-8 hidden -translate-y-1/2 items-center gap-3 opacity-90 sm:flex">
          <div className="h-20 w-32 rounded-2xl border border-white/25 bg-white/15 p-3 backdrop-blur-sm">
            <div className="h-2.5 w-8 rounded bg-amber-300" />
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <CheckCircle2 className="h-9 w-9 text-white" />
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-blue-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Payments
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : counts.total}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("success")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-emerald-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Successful</p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : counts.success}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("pending")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-amber-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Pending</p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : counts.pending}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-500">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("failed")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-rose-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <XCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Failed</p>
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "—" : counts.failed}
              </p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-rose-500">
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </section>

      {/* Transaction History Table (Single Page, No Pagination) */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <FileText className="h-4 w-4 text-blue-600" />
            Transaction History
          </h2>

          <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            <Calendar className="h-3.5 w-3.5" />
            <select
              value={daysFilter}
              onChange={(e) => handleDaysChange(Number(e.target.value))}
              className="cursor-pointer bg-transparent outline-none"
            >
              <option value={0}>All Time</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
              <option value={365}>Last 1 Year</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading transactions...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-rose-500">
                    {error}
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                rows.map((tx, idx) => {
                  const doctorName = tx.doctorName || tx.doctor || "Doctor";
                  const dept = tx.department || tx.specialization || "General";
                  const method = tx.paymentMethod || tx.method || "Stripe";
                  const status = tx.paymentStatus || tx.status || "Pending";
                  const amount = Number(tx.amount ?? tx.fee ?? 0);

                  return (
                    <tr
                      key={String(tx._id || tx.id || idx)}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3.5 font-medium text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {tx.doctorImage ? (
                            <img
                              src={tx.doctorImage}
                              alt={doctorName}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                              {doctorName[0]?.toUpperCase() || "D"}
                            </div>
                          )}
                          <span className="font-semibold text-slate-900">
                            {doctorName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{dept}</td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {formatDateTime(tx)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        ৳{amount.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-3.5">
                        <MethodCell method={method} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTx(tx)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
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

        <p className="mt-4 text-xs font-medium text-slate-500">
          Showing {rows.length} of {rows.length} transactions
        </p>
      </section>

      {/* View Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Transaction Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-semibold text-slate-900">Doctor:</span>{" "}
                {selectedTx.doctorName || selectedTx.doctor || "N/A"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">
                  Department:
                </span>{" "}
                {selectedTx.department || selectedTx.specialization || "N/A"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">
                  Date &amp; Time:
                </span>{" "}
                {formatDateTime(selectedTx)}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Amount:</span> ৳
                {Number(selectedTx.amount ?? selectedTx.fee ?? 0).toLocaleString(
                  "en-US"
                )}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Method:</span>{" "}
                {selectedTx.paymentMethod || selectedTx.method || "Stripe"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Status:</span>{" "}
                {selectedTx.paymentStatus || selectedTx.status || "Pending"}
              </p>
              <p className="break-all">
                <span className="font-semibold text-slate-900">
                  Transaction ID:
                </span>{" "}
                {selectedTx.transactionId || selectedTx._id || "N/A"}
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="cursor-pointer rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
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