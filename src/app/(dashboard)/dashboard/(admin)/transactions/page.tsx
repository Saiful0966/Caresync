

"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  FileText,
  Pencil,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type StatusFilter = "all" | "success" | "pending" | "failed";

interface TransactionRecord {
  _id?: string;
  id?: string | number;
  userName?: string;
  patientName?: string;
  userEmail?: string;
  patientEmail?: string;
  email?: string;
  userImage?: string;
  patientImage?: string;
  service?: string;
  department?: string;
  doctorName?: string;
  amount?: number;
  fee?: number;
  paymentMethod?: string;
  method?: string;
  status?: string;
  paymentStatus?: string;
  transactionId?: string;
  paymentIntentId?: string;
  stripeSessionId?: string;
  sessionId?: string;
  date?: string;
  time?: string;
  createdAt?: string;
}

interface DirectoryUser {
  name?: string;
  email?: string;
  image?: string;
  imageUrl?: string;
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

  // Client helper   token 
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

function normalizeStatus(
  status?: string
): "paid" | "completed" | "pending" | "failed" {
  const s = String(status || "")
    .trim()
    .toLowerCase();
  if (s === "completed") return "completed";
  if (s === "paid" || s === "succeeded" || s === "success") return "paid";
  if (s === "failed" || s === "declined" || s === "cancelled") return "failed";
  return "pending";
}

function formatDateLines(tx: TransactionRecord): {
  date: string;
  time: string;
} {
  const raw = tx.createdAt || tx.date || "";
  if (!raw) return { date: "N/A", time: "" };
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) {
    return { date: raw, time: tx.time || "" };
  }
  return {
    date: d.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    time:
      tx.time ||
      d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
  };
}

function getTxId(tx: TransactionRecord): string {
  return String(
    tx.transactionId ||
      tx.paymentIntentId ||
      tx.stripeSessionId ||
      tx.sessionId ||
      tx._id ||
      tx.id ||
      "N/A"
  );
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

  if (lower.includes("bkash")) {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
        <span className="flex h-5 w-5 items-center justify-center rounded bg-pink-600 text-[10px] font-bold text-white">
          b
        </span>
        bKash
      </span>
    );
  }

  if (lower.includes("cash") || lower.includes("cod")) {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
        <span className="flex h-5 w-5 items-center justify-center rounded bg-emerald-600 text-[9px] font-bold text-white">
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

// Transactions, users & appointments theke admin transaction records load kore 
async function fetchAdminTransactions(
  signal?: AbortSignal
): Promise<TransactionRecord[]> {
  const [txRes, usersRes, apptRes] = await Promise.all([
    verifyApi("/transactions?includeAppointments=true", { signal }).catch(
      () => null
    ),
    verifyApi("/users", { signal }).catch(() => null),
    verifyApi("/appointments", { signal }).catch(() => null),
  ]);

  const usersList =
    usersRes && usersRes.ok
      ? extractArray<DirectoryUser>(await usersRes.json(), ["users"])
      : [];

  const usersByEmail = new Map<string, DirectoryUser>();
  for (const u of usersList) {
    const email = String(u.email || "").trim().toLowerCase();
    if (email) usersByEmail.set(email, u);
  }

  let list: TransactionRecord[] = [];
  if (txRes && txRes.ok) {
    list = extractArray<TransactionRecord>(await txRes.json(), [
      "transactions",
      "payments",
    ]);
  }

  // Fallback: /transactions khali appointments theke dekhai
  if (list.length === 0 && apptRes && apptRes.ok) {
    const appts = extractArray<TransactionRecord>(await apptRes.json(), [
      "appointments",
    ]);
    list = appts.map((a) => ({
      _id: a._id,
      userName: a.patientName || "Patient",
      userEmail: a.patientEmail || a.email || "",
      userImage: a.patientImage || "",
      service: a.service || a.department || "Doctor Appointment",
      amount: Number(a.fee ?? a.amount ?? 0),
      paymentMethod: a.paymentMethod || a.method || "Stripe",
      status: a.paymentStatus || a.status || "Pending",
      transactionId:
        a.transactionId || a.paymentIntentId || a.stripeSessionId || a._id,
      date: a.date,
      time: a.time,
      createdAt: a.createdAt,
    }));
  }

  return list.map((tx) => {
    const email = String(tx.userEmail || tx.patientEmail || tx.email || "")
      .trim()
      .toLowerCase();
    const userRef = email ? usersByEmail.get(email) : undefined;
    return {
      ...tx,
      userName: tx.userName || tx.patientName || userRef?.name || "Patient",
      userEmail: email,
      userImage:
        tx.userImage ||
        tx.patientImage ||
        userRef?.image ||
        userRef?.imageUrl ||
        "",
    };
  });
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [daysFilter, setDaysFilter] = useState<number>(30);
  const [cutoffMs, setCutoffMs] = useState<number | null>(null);

  const [viewTx, setViewTx] = useState<TransactionRecord | null>(null);
  const [editTx, setEditTx] = useState<TransactionRecord | null>(null);
  const [editStatus, setEditStatus] = useState<string>("paid");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAdminTransactions(controller.signal);
        if (active) setTransactions(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (active) setError("Failed to load transactions.");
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

  const handleDaysChange = (nextDays: number) => {
    setDaysFilter(nextDays);
    if (!nextDays) {
      setCutoffMs(null);
      return;
    }
    setCutoffMs(Date.now() - nextDays * 24 * 60 * 60 * 1000);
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
    return dateFiltered.filter((tx) => {
      const kind = normalizeStatus(tx.paymentStatus || tx.status);
      if (statusFilter === "all") return true;
      if (statusFilter === "success")
        return kind === "paid" || kind === "completed";
      return kind === statusFilter;
    });
  }, [dateFiltered, statusFilter]);

  // Transaction status PATCH kore 
  async function handleSaveStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!editTx) return;
    const id = String(editTx._id || editTx.id || "");
    if (!id) return;

    setSaving(true);
    try {
      const res = await verifyApi(`/transactions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: editStatus,
          paymentStatus: editStatus,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setTransactions((prev) =>
        prev.map((item) =>
          String(item._id || item.id) === id
            ? { ...item, status: editStatus, paymentStatus: editStatus }
            : item
        )
      );
      toast.success("Transaction status updated.");
      setEditTx(null);
    } catch {
      toast.error("Failed to update transaction.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 px-6 py-7 text-white shadow-sm">
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <CreditCard className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Transactions
            </h1>
            <p className="mt-0.5 text-sm text-blue-100">
              View and manage all transactions.
            </p>
          </div>
        </div>
        <div className="pointer-events-none absolute top-1/2 right-8 hidden -translate-y-1/2 items-center gap-3 opacity-90 sm:flex">
          <div className="flex h-20 w-24 flex-col items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-sm">
            <FileText className="h-7 w-7 text-white" />
            <span className="mt-1 text-[10px] font-bold tracking-wider">
              RECEIPT
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400 text-white shadow">
            <CheckCircle2 className="h-7 w-7" />
          </div>
        </div>
      </section>

      {/* 4  Cards */}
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
                Total Transactions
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

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["all", "All Transactions"],
              ["success", "Payment Success"],
              ["pending", "Pending"],
              ["failed", "Failed"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                statusFilter === key
                  ? "bg-blue-600 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700">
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
      </section>

      {/* Transactions List Table (Single Page, No Pagination) */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <FileText className="h-4 w-4 text-blue-600" />
          Transactions List
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    Loading transactions...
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
                    No transactions found.
                  </td>
                </tr>
              ) : (
                rows.map((tx, idx) => {
                  const userName = tx.userName || tx.patientName || "Patient";
                  const service =
                    tx.service || tx.department || "Doctor Appointment";
                  const amount = Number(tx.amount ?? tx.fee ?? 0);
                  const method = tx.paymentMethod || tx.method || "Stripe";
                  const status = tx.paymentStatus || tx.status || "Pending";
                  const dt = formatDateLines(tx);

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
                          {tx.userImage ? (
                            <img
                              src={tx.userImage}
                              alt={userName}
                              className="h-8 w-8 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                              {userName[0]?.toUpperCase() || "U"}
                            </div>
                          )}
                          <span className="font-semibold text-slate-900">
                            {userName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{service}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        ৳{amount.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-3.5">
                        <MethodCell method={method} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                        {getTxId(tx)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <p className="font-medium text-slate-800">{dt.date}</p>
                        {dt.time && (
                          <p className="text-[11px] text-slate-400">
                            {dt.time}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewTx(tx)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditTx(tx);
                              setEditStatus(
                                normalizeStatus(tx.paymentStatus || tx.status)
                              );
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Pencil className="h-3 w-3" />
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

        <p className="mt-4 text-xs font-medium text-slate-500">
          Showing {rows.length} of {rows.length} transactions
        </p>
      </section>

      {/* View Modal */}
      {viewTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Transaction Details
              </h3>
              <button
                type="button"
                onClick={() => setViewTx(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-semibold text-slate-900">User:</span>{" "}
                {viewTx.userName || viewTx.patientName || "—"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Email:</span>{" "}
                {viewTx.userEmail || viewTx.patientEmail || "—"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Service:</span>{" "}
                {viewTx.service || viewTx.department || "Doctor Appointment"}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Amount:</span> ৳
                {Number(viewTx.amount ?? viewTx.fee ?? 0).toLocaleString(
                  "en-US"
                )}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Method:</span>{" "}
                {viewTx.paymentMethod || viewTx.method || "Stripe"}
              </p>
              <p className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">Status:</span>{" "}
                <StatusBadge status={viewTx.paymentStatus || viewTx.status} />
              </p>
              <p className="break-all">
                <span className="font-semibold text-slate-900">
                  Transaction ID:
                </span>{" "}
                {getTxId(viewTx)}
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewTx(null)}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Status Modal */}
      {editTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={handleSaveStatus}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Edit Transaction Status
              </h3>
              <button
                type="button"
                onClick={() => setEditTx(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Payment Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="paid">Paid</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTx(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}