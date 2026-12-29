
// // "use client";

// // import React, { useEffect, useMemo, useState } from "react";
// // import {
// //   CreditCard,
// //   Wallet,
// //   CheckCircle2,
// //   Clock,
// //   CalendarRange,
// //   Search,
// //   Download,
// //   Eye,
// //   ShieldCheck,
// //   Headphones,
// //   X,
// // } from "lucide-react";

// // type RangeKey = "last_30_days" | "this_month" | "all_time";
// // type TxStatus = "Paid" | "Pending";

// // interface PatientTxRow {
// //   id: string;
// //   patientName: string;
// //   service: string;
// //   dateTime: string;
// //   rawDate: string;
// //   amount: number;
// //   status: TxStatus;
// //   paymentMethod: string;
// //   notes: string;
// // }

// // const API_URL = (
// //   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// // ).replace(/\/+$/, "");

// // function formatBdt(amount: number) {
// //   return `৳${Number(amount || 0).toLocaleString("en-US")}`;
// // }

// // function extractArray(payload: unknown): Record<string, unknown>[] {
// //   if (Array.isArray(payload)) return payload as Record<string, unknown>[];
// //   if (payload && typeof payload === "object") {
// //     const obj = payload as Record<string, unknown>;
// //     for (const key of ["data", "transactions", "appointments", "records"]) {
// //       if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
// //     }
// //   }
// //   return [];
// // }

// // function normalizeStatus(raw: unknown): TxStatus {
// //   const s = String(raw || "").toLowerCase();
// //   return s === "pending" || s === "unpaid" ? "Pending" : "Paid";
// // }

// // function normalizeService(raw: unknown): string {
// //   const s = String(raw || "").trim();
// //   if (!s) return "Consultation";
// //   const lower = s.toLowerCase();
// //   if (lower.includes("follow")) return "Follow-up";
// //   if (lower.includes("presc")) return "Prescription Review";
// //   return s;
// // }

// // function parseDateValue(raw: unknown): Date | null {
// //   if (!raw) return null;
// //   const d = new Date(String(raw));
// //   return Number.isNaN(d.getTime()) ? null : d;
// // }

// // function isInRange(
// //   rawDate: string,
// //   range: RangeKey,
// //   referenceTimeMs: number
// // ): boolean {
// //   if (range === "all_time") return true;
// //   const parsed = parseDateValue(rawDate);
// //   if (!parsed) return true;

// //   const now = new Date(referenceTimeMs);
// //   if (range === "this_month") {
// //     return (
// //       parsed.getMonth() === now.getMonth() &&
// //       parsed.getFullYear() === now.getFullYear()
// //     );
// //   }
// //   const cutoffMs = referenceTimeMs - 30 * 24 * 60 * 60 * 1000;
// //   return parsed.getTime() >= cutoffMs;
// // }

// // export default function PatientTransactionsPage() {
// //   const [range, setRange] = useState<RangeKey>("last_30_days");
// //   const [search, setSearch] = useState("");
// //   const [statusFilter, setStatusFilter] = useState<"All" | TxStatus>("All");
// //   const [loading, setLoading] = useState(true);

// //   const [allTx, setAllTx] = useState<PatientTxRow[]>([]);
// //   const [rangeTx, setRangeTx] = useState<PatientTxRow[]>([]);
// //   const [selectedTx, setSelectedTx] = useState<PatientTxRow | null>(null);

// //   useEffect(() => {
// //     const controller = new AbortController();
// //     let active = true;

// //     async function fetchTransactions() {
// //       setLoading(true);
// //       let email = "";

// //       try {
// //         const sessionRes = await fetch("/api/auth/get-session", {
// //           cache: "no-store",
// //           signal: controller.signal,
// //         });
// //         if (sessionRes.ok) {
// //           const sessionJson = (await sessionRes.json()) as {
// //             user?: { email?: string };
// //           };
// //           if (sessionJson?.user?.email) {
// //             email = sessionJson.user.email.trim().toLowerCase();
// //           }
// //         }
// //       } catch {
// //         // Ignore session errors
// //       }

// //       if (!email) {
// //         if (active) {
// //           setAllTx([]);
// //           setRangeTx([]);
// //           setLoading(false);
// //         }
// //         return;
// //       }

// //       try {
// //         const [txRes, apptRes] = await Promise.all([
// //           fetch(
// //             `${API_URL}/transactions?doctorEmail=${encodeURIComponent(email)}`,
// //             { cache: "no-store", signal: controller.signal }
// //           ).catch(() => null),
// //           fetch(
// //             `${API_URL}/appointments?doctorEmail=${encodeURIComponent(email)}`,
// //             { cache: "no-store", signal: controller.signal }
// //           ).catch(() => null),
// //         ]);

// //         if (!active || controller.signal.aborted) return;

// //         const txRows =
// //           txRes && txRes.ok ? extractArray(await txRes.json()) : [];
// //         const apptRows =
// //           apptRes && apptRes.ok ? extractArray(await apptRes.json()) : [];

// //         const sourceRows = txRows.length > 0 ? txRows : apptRows;
// //         const mapped: PatientTxRow[] = sourceRows.map((row, idx) => {
// //           const amount =
// //             Number(row.amount ?? row.fee ?? row.consultationFee ?? 0) || 0;
// //           const rawDate = String(
// //             row.date || row.createdAt || row.updatedAt || ""
// //           );
// //           const parsed = parseDateValue(rawDate);
// //           const dateTime = parsed
// //             ? `${parsed.toLocaleDateString("en-US", {
// //                 month: "short",
// //                 day: "numeric",
// //                 year: "numeric",
// //               })} • ${parsed.toLocaleTimeString("en-US", {
// //                 hour: "2-digit",
// //                 minute: "2-digit",
// //               })}`
// //             : rawDate || "—";

// //           return {
// //             id: String(
// //               row.transactionId || row.txnId || row._id || `TXN-${idx + 1}`
// //             ),
// //             patientName: String(
// //               row.patientName || row.patient || "Patient"
// //             ).trim(),
// //             service: normalizeService(
// //               row.service || row.visitType || row.mode || row.type
// //             ),
// //             rawDate,
// //             dateTime,
// //             amount,
// //             status: normalizeStatus(row.paymentStatus || row.status),
// //             paymentMethod: String(row.paymentMethod || row.method || "Online"),
// //             notes: String(row.notes || row.disease || "Consultation record"),
// //           };
// //         });

// //         const refMs = Date.now();
// //         setAllTx(mapped);
// //         setRangeTx(
// //           mapped.filter((tx) => isInRange(tx.rawDate, range, refMs))
// //         );
// //       } finally {
// //         if (active && !controller.signal.aborted) {
// //           setLoading(false);
// //         }
// //       }
// //     }

// //     void fetchTransactions();
// //     return () => {
// //       active = false;
// //       controller.abort();
// //     };
// //   }, [range]);

// //   const metrics = useMemo(() => {
// //     const paidRows = rangeTx.filter((t) => t.status === "Paid");
// //     const pendingRows = rangeTx.filter((t) => t.status === "Pending");

// //     const totalTransactions = rangeTx.length;
// //     const totalRevenue = paidRows.reduce((s, r) => s + r.amount, 0);
// //     const successfulPayments = paidRows.length;
// //     const pendingPayments = pendingRows.length;

// //     const latest = allTx[0];
// //     const refDate = latest ? parseDateValue(latest.rawDate) : null;
// //     const thisMonthRevenue = refDate
// //       ? allTx
// //           .filter((t) => {
// //             if (t.status !== "Paid") return false;
// //             const d = parseDateValue(t.rawDate);
// //             return (
// //               d &&
// //               d.getMonth() === refDate.getMonth() &&
// //               d.getFullYear() === refDate.getFullYear()
// //             );
// //           })
// //           .reduce((s, r) => s + r.amount, 0)
// //       : 0;

// //     return {
// //       totalTransactions,
// //       totalRevenue,
// //       successfulPayments,
// //       pendingPayments,
// //       thisMonthRevenue,
// //     };
// //   }, [rangeTx, allTx]);

// //   const visibleTx = useMemo(() => {
// //     const q = search.trim().toLowerCase();
// //     return rangeTx.filter((tx) => {
// //       const matchesStatus =
// //         statusFilter === "All" || tx.status === statusFilter;
// //       const matchesName =
// //         !q ||
// //         tx.patientName.toLowerCase().includes(q) ||
// //         tx.service.toLowerCase().includes(q) ||
// //         tx.id.toLowerCase().includes(q);
// //       return matchesStatus && matchesName;
// //     });
// //   }, [rangeTx, search, statusFilter]);

// //   const handleExportCsv = () => {
// //     const headers = [
// //       "#",
// //       "Transaction ID",
// //       "Patient",
// //       "Service",
// //       "Date & Time",
// //       "Amount (BDT)",
// //       "Status",
// //     ];
// //     const rows = visibleTx.map((t, idx) => [
// //       String(idx + 1),
// //       t.id,
// //       t.patientName,
// //       t.service,
// //       t.dateTime,
// //       String(t.amount),
// //       t.status,
// //     ]);
// //     const csv = [headers, ...rows]
// //       .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
// //       .join("\n");

// //     const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
// //     const url = URL.createObjectURL(blob);
// //     const a = document.createElement("a");
// //     a.href = url;
// //     a.download = "patient-transactions.csv";
// //     a.click();
// //     URL.revokeObjectURL(url);
// //   };

// //   const kpiCards = [
// //     {
// //       label: "Total Transactions",
// //       value: loading ? "—" : String(metrics.totalTransactions),
// //       icon: Wallet,
// //       cardBg: "from-blue-50/90 to-white border-blue-100",
// //       iconBg: "bg-[#2563EB] text-white",
// //       spark: "#2563EB",
// //     },
// //     {
// //       label: "Total Revenue",
// //       value: loading ? "—" : formatBdt(metrics.totalRevenue),
// //       icon: CreditCard,
// //       cardBg: "from-purple-50/80 to-white border-purple-100",
// //       iconBg: "bg-purple-500 text-white",
// //       spark: "#A855F7",
// //     },
// //     {
// //       label: "Successful Payments",
// //       value: loading ? "—" : String(metrics.successfulPayments),
// //       icon: CheckCircle2,
// //       cardBg: "from-emerald-50/80 to-white border-emerald-100",
// //       iconBg: "bg-emerald-500 text-white",
// //       spark: "#10B981",
// //     },
// //     {
// //       label: "Pending Payments",
// //       value: loading ? "—" : String(metrics.pendingPayments),
// //       icon: Clock,
// //       cardBg: "from-amber-50/80 to-white border-amber-100",
// //       iconBg: "bg-amber-400 text-white",
// //       spark: "#F59E0B",
// //     },
// //     {
// //       label: "This Month Revenue",
// //       value: loading ? "—" : formatBdt(metrics.thisMonthRevenue),
// //       icon: CalendarRange,
// //       cardBg: "from-sky-50/80 to-white border-sky-100",
// //       iconBg: "bg-sky-500 text-white",
// //       spark: "#0EA5E9",
// //     },
// //   ];

// //   return (
// //     <div className="w-full space-y-5 px-3 py-4 text-slate-900 sm:px-5 lg:px-6">
// //       {/* Header */}
// //       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
// //         <div className="flex items-center gap-3">
// //           <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
// //             <CreditCard className="h-5 w-5" />
// //           </div>
// //           <div>
// //             <h1 className="text-2xl font-bold tracking-tight text-slate-900">
// //               Patient Transactions
// //             </h1>
// //             <p className="text-xs text-slate-500 sm:text-sm">
// //               View all patient payments and transactions.
// //             </p>
// //           </div>
// //         </div>

// //         <select
// //           aria-label="Filter transactions date range"
// //           value={range}
// //           onChange={(e) => setRange(e.target.value as RangeKey)}
// //           className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
// //         >
// //           <option value="last_30_days">Last 30 Days</option>
// //           <option value="this_month">This Month</option>
// //           <option value="all_time">All Time</option>
// //         </select>
// //       </div>

// //       {/* 5 KPI Cards */}
// //       <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
// //         {kpiCards.map((card) => {
// //           const Icon = card.icon;
// //           return (
// //             <div
// //               key={card.label}
// //               className={`rounded-2xl border bg-gradient-to-br p-4 ${card.cardBg}`}
// //             >
// //               <div className="flex items-center gap-2.5">
// //                 <div
// //                   className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
// //                 >
// //                   <Icon className="h-4 w-4" />
// //                 </div>
// //                 <div className="min-w-0">
// //                   <p className="truncate text-[11px] font-medium text-slate-600">
// //                     {card.label}
// //                   </p>
// //                   <p className="mt-0.5 text-xl font-bold text-slate-900">
// //                     {card.value}
// //                   </p>
// //                 </div>
// //               </div>

// //               <div className="mt-3 flex justify-end">
// //                 <svg viewBox="0 0 64 20" className="h-4 w-14">
// //                   <polyline
// //                     fill="none"
// //                     stroke={card.spark}
// //                     strokeWidth="2"
// //                     strokeLinecap="round"
// //                     points="2,16 16,12 28,14 42,6 62,3"
// //                   />
// //                 </svg>
// //               </div>
// //             </div>
// //           );
// //         })}
// //       </div>

// //       {/* Table + Security Side Card */}
// //       <div className="grid gap-5 lg:grid-cols-12">
// //         <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-9">
// //           <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
// //             <h2 className="text-base font-bold text-slate-900">
// //               Transaction History
// //             </h2>

// //             <div className="flex flex-wrap items-center gap-2.5">
// //               <div className="relative">
// //                 <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
// //                 <input
// //                   type="text"
// //                   value={search}
// //                   onChange={(e) => setSearch(e.target.value)}
// //                   placeholder="Search by patient name..."
// //                   className="h-9 w-56 rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 focus:border-[#2563EB] focus:outline-none sm:text-sm"
// //                 />
// //               </div>

// //               <select
// //                 aria-label="Filter by status"
// //                 value={statusFilter}
// //                 onChange={(e) =>
// //                   setStatusFilter(e.target.value as "All" | TxStatus)
// //                 }
// //                 className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none sm:text-sm"
// //               >
// //                 <option value="All">All Status</option>
// //                 <option value="Paid">Paid</option>
// //                 <option value="Pending">Pending</option>
// //               </select>

// //               <button
// //                 type="button"
// //                 onClick={handleExportCsv}
// //                 className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-blue-700 sm:text-sm"
// //               >
// //                 <Download className="h-3.5 w-3.5" />
// //                 Export
// //               </button>
// //             </div>
// //           </div>

// //           <div className="mt-4 overflow-x-auto">
// //             <table className="w-full min-w-[660px] border-collapse text-left text-xs sm:text-sm">
// //               <thead>
// //                 <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
// //                   <th className="py-3 pr-3">#</th>
// //                   <th className="py-3 pr-3">Patient</th>
// //                   <th className="py-3 pr-3">Service</th>
// //                   <th className="py-3 pr-3">Date &amp; Time</th>
// //                   <th className="py-3 pr-3">Amount</th>
// //                   <th className="py-3 pr-3">Status</th>
// //                   <th className="py-3 text-right">Action</th>
// //                 </tr>
// //               </thead>
// //               <tbody className="divide-y divide-slate-100">
// //                 {visibleTx.map((tx, index) => (
// //                   <tr key={tx.id} className="hover:bg-slate-50/70">
// //                     <td className="py-3.5 pr-3 text-slate-500">{index + 1}</td>
// //                     <td className="py-3.5 pr-3 font-medium text-slate-900">
// //                       <div className="flex items-center gap-2.5">
// //                         <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
// //                           {tx.patientName.charAt(0).toUpperCase()}
// //                         </div>
// //                         <span className="truncate">{tx.patientName}</span>
// //                       </div>
// //                     </td>
// //                     <td className="py-3.5 pr-3 text-slate-600">{tx.service}</td>
// //                     <td className="py-3.5 pr-3 text-slate-600">{tx.dateTime}</td>
// //                     <td className="py-3.5 pr-3 font-semibold text-slate-900">
// //                       {formatBdt(tx.amount)}
// //                     </td>
// //                     <td className="py-3.5 pr-3">
// //                       <span
// //                         className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
// //                           tx.status === "Paid"
// //                             ? "bg-emerald-50 text-emerald-700"
// //                             : "bg-amber-50 text-amber-700"
// //                         }`}
// //                       >
// //                         {tx.status}
// //                       </span>
// //                     </td>
// //                     <td className="py-3.5 text-right">
// //                       <button
// //                         type="button"
// //                         onClick={() => setSelectedTx(tx)}
// //                         className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-1 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
// //                       >
// //                         <Eye className="h-3.5 w-3.5" />
// //                         View
// //                       </button>
// //                     </td>
// //                   </tr>
// //                 ))}

// //                 {!loading && visibleTx.length === 0 && (
// //                   <tr>
// //                     <td
// //                       colSpan={7}
// //                       className="py-10 text-center text-xs text-slate-400 sm:text-sm"
// //                     >
// //                       No patient transactions found yet.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>

// //           <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
// //             <span>
// //               {loading
// //                 ? "Loading transactions..."
// //                 : `Showing ${visibleTx.length} of ${rangeTx.length} transactions`}
// //             </span>
// //           </div>
// //         </section>

// //         {/* Right Info Card */}
// //         <aside className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-gradient-to-br from-sky-100/80 via-blue-50 to-indigo-100/80 p-6 lg:col-span-3">
// //           <div>
// //             <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-2xs">
// //               <ShieldCheck className="h-5 w-5" />
// //             </div>
// //             <h3 className="mt-4 text-lg font-bold leading-snug text-slate-900">
// //               Secure &amp; Transparent Transactions
// //             </h3>
// //             <p className="mt-2 text-xs leading-relaxed text-slate-600">
// //               All payments are processed securely and updated in real-time.
// //             </p>
// //           </div>

// //           <div className="my-6 flex justify-center">
// //             <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white/80 text-[#2563EB] shadow-xs">
// //               <ShieldCheck className="h-14 w-14" />
// //             </div>
// //           </div>

// //           <div className="rounded-xl bg-white/85 p-3.5 text-center">
// //             <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB]">
// //               <Headphones className="h-4 w-4" />
// //               Need Help?
// //             </p>
// //             <p className="mt-0.5 text-[11px] text-slate-600">Contact Support</p>
// //           </div>
// //         </aside>
// //       </div>

// //       {/* Details Modal */}
// //       {selectedTx && (
// //         <div
// //           className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
// //           role="dialog"
// //           aria-modal="true"
// //         >
// //           <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
// //             <div className="flex items-start justify-between border-b border-slate-100 pb-3">
// //               <div>
// //                 <p className="text-xs font-semibold text-[#2563EB]">
// //                   {selectedTx.id}
// //                 </p>
// //                 <h2 className="text-lg font-bold text-slate-900">
// //                   Transaction Details
// //                 </h2>
// //               </div>
// //               <button
// //                 type="button"
// //                 onClick={() => setSelectedTx(null)}
// //                 className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
// //               >
// //                 <X className="h-5 w-5" />
// //               </button>
// //             </div>

// //             <dl className="mt-4 space-y-2.5 text-sm">
// //               <div className="flex justify-between">
// //                 <dt className="text-slate-500">Patient</dt>
// //                 <dd className="font-semibold">{selectedTx.patientName}</dd>
// //               </div>
// //               <div className="flex justify-between">
// //                 <dt className="text-slate-500">Service</dt>
// //                 <dd>{selectedTx.service}</dd>
// //               </div>
// //               <div className="flex justify-between">
// //                 <dt className="text-slate-500">Date &amp; Time</dt>
// //                 <dd>{selectedTx.dateTime}</dd>
// //               </div>
// //               <div className="flex justify-between">
// //                 <dt className="text-slate-500">Payment Method</dt>
// //                 <dd>{selectedTx.paymentMethod}</dd>
// //               </div>
// //               <div className="flex justify-between">
// //                 <dt className="text-slate-500">Amount</dt>
// //                 <dd className="font-bold">{formatBdt(selectedTx.amount)}</dd>
// //               </div>
// //               <div className="flex justify-between">
// //                 <dt className="text-slate-500">Status</dt>
// //                 <dd className="font-semibold text-emerald-700">
// //                   {selectedTx.status}
// //                 </dd>
// //               </div>
// //               <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
// //                 {selectedTx.notes}
// //               </div>
// //             </dl>

// //             <div className="mt-5 flex justify-end">
// //               <button
// //                 type="button"
// //                 onClick={() => setSelectedTx(null)}
// //                 className="cursor-pointer rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
// //               >
// //                 Close
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }














































// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import {
//   CreditCard,
//   Wallet,
//   CheckCircle2,
//   Clock,
//   CalendarRange,
//   Search,
//   Download,
//   Eye,
//   ShieldCheck,
//   Headphones,
//   X,
//   Copy,
//   Check,
//   Receipt,
//   Calendar,
//   User,
//   Stethoscope,
//   Sparkles,
// } from "lucide-react";

// type RangeKey = "last_30_days" | "this_month" | "all_time";
// type TxStatus = "Paid" | "Pending";

// interface PatientTxRow {
//   id: string;
//   patientName: string;
//   service: string;
//   dateTime: string;
//   rawDate: string;
//   amount: number;
//   status: TxStatus;
//   paymentMethod: string;
//   notes: string;
// }

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// ).replace(/\/+$/, "");

// function formatBdt(amount: number) {
//   return `৳${Number(amount || 0).toLocaleString("en-US")}`;
// }

// function extractArray(payload: unknown): Record<string, unknown>[] {
//   if (Array.isArray(payload)) return payload as Record<string, unknown>[];
//   if (payload && typeof payload === "object") {
//     const obj = payload as Record<string, unknown>;
//     for (const key of ["data", "transactions", "appointments", "records"]) {
//       if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
//     }
//   }
//   return [];
// }

// function normalizeStatus(raw: unknown): TxStatus {
//   const s = String(raw || "").toLowerCase();
//   return s === "pending" || s === "unpaid" ? "Pending" : "Paid";
// }

// function normalizeService(raw: unknown): string {
//   const s = String(raw || "").trim();
//   if (!s) return "Consultation";
//   const lower = s.toLowerCase();
//   if (lower.includes("follow")) return "Follow-up";
//   if (lower.includes("presc")) return "Prescription Review";
//   return s;
// }

// function parseDateValue(raw: unknown): Date | null {
//   if (!raw) return null;
//   const d = new Date(String(raw));
//   return Number.isNaN(d.getTime()) ? null : d;
// }

// function isInRange(
//   rawDate: string,
//   range: RangeKey,
//   referenceTimeMs: number
// ): boolean {
//   if (range === "all_time") return true;
//   const parsed = parseDateValue(rawDate);
//   if (!parsed) return true;

//   const now = new Date(referenceTimeMs);
//   if (range === "this_month") {
//     return (
//       parsed.getMonth() === now.getMonth() &&
//       parsed.getFullYear() === now.getFullYear()
//     );
//   }
//   const cutoffMs = referenceTimeMs - 30 * 24 * 60 * 60 * 1000;
//   return parsed.getTime() >= cutoffMs;
// }

// export default function PatientTransactionsPage() {
//   const [range, setRange] = useState<RangeKey>("last_30_days");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState<"All" | TxStatus>("All");
//   const [loading, setLoading] = useState(true);

//   const [allTx, setAllTx] = useState<PatientTxRow[]>([]);
//   const [rangeTx, setRangeTx] = useState<PatientTxRow[]>([]);
//   const [selectedTx, setSelectedTx] = useState<PatientTxRow | null>(null);
//   const [copiedId, setCopiedId] = useState(false);

//   useEffect(() => {
//     setCopiedId(false);
//   }, [selectedTx]);

//   useEffect(() => {
//     const controller = new AbortController();
//     let active = true;

//     async function fetchTransactions() {
//       setLoading(true);
//       let email = "";

//       try {
//         const sessionRes = await fetch("/api/auth/get-session", {
//           cache: "no-store",
//           signal: controller.signal,
//         });
//         if (sessionRes.ok) {
//           const sessionJson = (await sessionRes.json()) as {
//             user?: { email?: string };
//           };
//           if (sessionJson?.user?.email) {
//             email = sessionJson.user.email.trim().toLowerCase();
//           }
//         }
//       } catch {
//         // Ignore session errors
//       }

//       if (!email) {
//         if (active) {
//           setAllTx([]);
//           setRangeTx([]);
//           setLoading(false);
//         }
//         return;
//       }

//       try {
//         const [txRes, apptRes] = await Promise.all([
//           fetch(
//             `${API_URL}/transactions?doctorEmail=${encodeURIComponent(email)}`,
//             { cache: "no-store", signal: controller.signal }
//           ).catch(() => null),
//           fetch(
//             `${API_URL}/appointments?doctorEmail=${encodeURIComponent(email)}`,
//             { cache: "no-store", signal: controller.signal }
//           ).catch(() => null),
//         ]);

//         if (!active || controller.signal.aborted) return;

//         const txRows =
//           txRes && txRes.ok ? extractArray(await txRes.json()) : [];
//         const apptRows =
//           apptRes && apptRes.ok ? extractArray(await apptRes.json()) : [];

//         const sourceRows = txRows.length > 0 ? txRows : apptRows;
//         const mapped: PatientTxRow[] = sourceRows.map((row, idx) => {
//           const amount =
//             Number(row.amount ?? row.fee ?? row.consultationFee ?? 0) || 0;
//           const rawDate = String(
//             row.date || row.createdAt || row.updatedAt || ""
//           );
//           const parsed = parseDateValue(rawDate);
//           const dateTime = parsed
//             ? `${parsed.toLocaleDateString("en-US", {
//                 month: "short",
//                 day: "numeric",
//                 year: "numeric",
//               })} • ${parsed.toLocaleTimeString("en-US", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//               })}`
//             : rawDate || "—";

//           return {
//             id: String(
//               row.transactionId || row.txnId || row._id || `TXN-${idx + 1}`
//             ),
//             patientName: String(
//               row.patientName || row.patient || "Patient"
//             ).trim(),
//             service: normalizeService(
//               row.service || row.visitType || row.mode || row.type
//             ),
//             rawDate,
//             dateTime,
//             amount,
//             status: normalizeStatus(row.paymentStatus || row.status),
//             paymentMethod: String(row.paymentMethod || row.method || "Online"),
//             notes: String(row.notes || row.disease || "Consultation record"),
//           };
//         });

//         const refMs = Date.now();
//         setAllTx(mapped);
//         setRangeTx(
//           mapped.filter((tx) => isInRange(tx.rawDate, range, refMs))
//         );
//       } finally {
//         if (active && !controller.signal.aborted) {
//           setLoading(false);
//         }
//       }
//     }

//     void fetchTransactions();
//     return () => {
//       active = false;
//       controller.abort();
//     };
//   }, [range]);

//   const metrics = useMemo(() => {
//     const paidRows = rangeTx.filter((t) => t.status === "Paid");
//     const pendingRows = rangeTx.filter((t) => t.status === "Pending");

//     const totalTransactions = rangeTx.length;
//     const totalRevenue = paidRows.reduce((s, r) => s + r.amount, 0);
//     const successfulPayments = paidRows.length;
//     const pendingPayments = pendingRows.length;

//     const latest = allTx[0];
//     const refDate = latest ? parseDateValue(latest.rawDate) : null;
//     const thisMonthRevenue = refDate
//       ? allTx
//           .filter((t) => {
//             if (t.status !== "Paid") return false;
//             const d = parseDateValue(t.rawDate);
//             return (
//               d &&
//               d.getMonth() === refDate.getMonth() &&
//               d.getFullYear() === refDate.getFullYear()
//             );
//           })
//           .reduce((s, r) => s + r.amount, 0)
//       : 0;

//     return {
//       totalTransactions,
//       totalRevenue,
//       successfulPayments,
//       pendingPayments,
//       thisMonthRevenue,
//     };
//   }, [rangeTx, allTx]);

//   const visibleTx = useMemo(() => {
//     const q = search.trim().toLowerCase();
//     return rangeTx.filter((tx) => {
//       const matchesStatus =
//         statusFilter === "All" || tx.status === statusFilter;
//       const matchesName =
//         !q ||
//         tx.patientName.toLowerCase().includes(q) ||
//         tx.service.toLowerCase().includes(q) ||
//         tx.id.toLowerCase().includes(q);
//       return matchesStatus && matchesName;
//     });
//   }, [rangeTx, search, statusFilter]);

//   const handleCopyId = async (id: string) => {
//     try {
//       await navigator.clipboard.writeText(id);
//       setCopiedId(true);
//       window.setTimeout(() => setCopiedId(false), 1800);
//     } catch {
//       // Clipboard fallback ignored
//     }
//   };

//   const handleExportCsv = () => {
//     const headers = [
//       "#",
//       "Transaction ID",
//       "Patient",
//       "Service",
//       "Date & Time",
//       "Amount (BDT)",
//       "Status",
//     ];
//     const rows = visibleTx.map((t, idx) => [
//       String(idx + 1),
//       t.id,
//       t.patientName,
//       t.service,
//       t.dateTime,
//       String(t.amount),
//       t.status,
//     ]);
//     const csv = [headers, ...rows]
//       .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
//       .join("\n");

//     const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "patient-transactions.csv";
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   const kpiCards = [
//     {
//       label: "Total Transactions",
//       value: loading ? "—" : String(metrics.totalTransactions),
//       icon: Wallet,
//       cardBg: "from-blue-50/90 to-white border-blue-100",
//       iconBg: "bg-[#2563EB] text-white",
//       spark: "#2563EB",
//     },
//     {
//       label: "Total Revenue",
//       value: loading ? "—" : formatBdt(metrics.totalRevenue),
//       icon: CreditCard,
//       cardBg: "from-purple-50/80 to-white border-purple-100",
//       iconBg: "bg-purple-500 text-white",
//       spark: "#A855F7",
//     },
//     {
//       label: "Successful Payments",
//       value: loading ? "—" : String(metrics.successfulPayments),
//       icon: CheckCircle2,
//       cardBg: "from-emerald-50/80 to-white border-emerald-100",
//       iconBg: "bg-emerald-500 text-white",
//       spark: "#10B981",
//     },
//     {
//       label: "Pending Payments",
//       value: loading ? "—" : String(metrics.pendingPayments),
//       icon: Clock,
//       cardBg: "from-amber-50/80 to-white border-amber-100",
//       iconBg: "bg-amber-400 text-white",
//       spark: "#F59E0B",
//     },
//     {
//       label: "This Month Revenue",
//       value: loading ? "—" : formatBdt(metrics.thisMonthRevenue),
//       icon: CalendarRange,
//       cardBg: "from-sky-50/80 to-white border-sky-100",
//       iconBg: "bg-sky-500 text-white",
//       spark: "#0EA5E9",
//     },
//   ];

//   return (
//     <div className="w-full space-y-5 px-3 py-4 text-slate-900 sm:px-5 lg:px-6">
//       {/* Header */}
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//         <div className="flex items-center gap-3">
//           <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
//             <CreditCard className="h-5 w-5" />
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold tracking-tight text-slate-900">
//               Patient Transactions
//             </h1>
//             <p className="text-xs text-slate-500 sm:text-sm">
//               View all patient payments and transactions.
//             </p>
//           </div>
//         </div>

//         <select
//           aria-label="Filter transactions date range"
//           value={range}
//           onChange={(e) => setRange(e.target.value as RangeKey)}
//           className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
//         >
//           <option value="last_30_days">Last 30 Days</option>
//           <option value="this_month">This Month</option>
//           <option value="all_time">All Time</option>
//         </select>
//       </div>

//       {/* 5 KPI Cards */}
//       <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
//         {kpiCards.map((card) => {
//           const Icon = card.icon;
//           return (
//             <div
//               key={card.label}
//               className={`rounded-2xl border bg-gradient-to-br p-4 ${card.cardBg}`}
//             >
//               <div className="flex items-center gap-2.5">
//                 <div
//                   className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
//                 >
//                   <Icon className="h-4 w-4" />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="truncate text-[11px] font-medium text-slate-600">
//                     {card.label}
//                   </p>
//                   <p className="mt-0.5 text-xl font-bold text-slate-900">
//                     {card.value}
//                   </p>
//                 </div>
//               </div>

//               <div className="mt-3 flex justify-end">
//                 <svg viewBox="0 0 64 20" className="h-4 w-14">
//                   <polyline
//                     fill="none"
//                     stroke={card.spark}
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                     points="2,16 16,12 28,14 42,6 62,3"
//                   />
//                 </svg>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* Table + Security Side Card */}
//       <div className="grid gap-5 lg:grid-cols-12">
//         <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-9">
//           <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//             <h2 className="text-base font-bold text-slate-900">
//               Transaction History
//             </h2>

//             <div className="flex flex-wrap items-center gap-2.5">
//               <div className="relative">
//                 <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                 <input
//                   type="text"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   placeholder="Search by patient name..."
//                   className="h-9 w-56 rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 focus:border-[#2563EB] focus:outline-none sm:text-sm"
//                 />
//               </div>

//               <select
//                 aria-label="Filter by status"
//                 value={statusFilter}
//                 onChange={(e) =>
//                   setStatusFilter(e.target.value as "All" | TxStatus)
//                 }
//                 className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none sm:text-sm"
//               >
//                 <option value="All">All Status</option>
//                 <option value="Paid">Paid</option>
//                 <option value="Pending">Pending</option>
//               </select>

//               <button
//                 type="button"
//                 onClick={handleExportCsv}
//                 className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-blue-700 sm:text-sm"
//               >
//                 <Download className="h-3.5 w-3.5" />
//                 Export
//               </button>
//             </div>
//           </div>

//           <div className="mt-4 overflow-x-auto">
//             <table className="w-full min-w-[660px] border-collapse text-left text-xs sm:text-sm">
//               <thead>
//                 <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
//                   <th className="py-3 pr-3">#</th>
//                   <th className="py-3 pr-3">Patient</th>
//                   <th className="py-3 pr-3">Service</th>
//                   <th className="py-3 pr-3">Date &amp; Time</th>
//                   <th className="py-3 pr-3">Amount</th>
//                   <th className="py-3 pr-3">Status</th>
//                   <th className="py-3 text-right">Action</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {visibleTx.map((tx, index) => (
//                   <tr key={tx.id} className="hover:bg-slate-50/70">
//                     <td className="py-3.5 pr-3 text-slate-500">{index + 1}</td>
//                     <td className="py-3.5 pr-3 font-medium text-slate-900">
//                       <div className="flex items-center gap-2.5">
//                         <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
//                           {tx.patientName.charAt(0).toUpperCase()}
//                         </div>
//                         <span className="truncate">{tx.patientName}</span>
//                       </div>
//                     </td>
//                     <td className="py-3.5 pr-3 text-slate-600">{tx.service}</td>
//                     <td className="py-3.5 pr-3 text-slate-600">{tx.dateTime}</td>
//                     <td className="py-3.5 pr-3 font-semibold text-slate-900">
//                       {formatBdt(tx.amount)}
//                     </td>
//                     <td className="py-3.5 pr-3">
//                       <span
//                         className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
//                           tx.status === "Paid"
//                             ? "bg-emerald-50 text-emerald-700"
//                             : "bg-amber-50 text-amber-700"
//                         }`}
//                       >
//                         {tx.status}
//                       </span>
//                     </td>
//                     <td className="py-3.5 text-right">
//                       <button
//                         type="button"
//                         onClick={() => setSelectedTx(tx)}
//                         className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-1 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
//                       >
//                         <Eye className="h-3.5 w-3.5" />
//                         View
//                       </button>
//                     </td>
//                   </tr>
//                 ))}

//                 {!loading && visibleTx.length === 0 && (
//                   <tr>
//                     <td
//                       colSpan={7}
//                       className="py-10 text-center text-xs text-slate-400 sm:text-sm"
//                     >
//                       No patient transactions found yet.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
//             <span>
//               {loading
//                 ? "Loading transactions..."
//                 : `Showing ${visibleTx.length} of ${rangeTx.length} transactions`}
//             </span>
//           </div>
//         </section>

//         {/* Right Info Card */}
//         <aside className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-gradient-to-br from-sky-100/80 via-blue-50 to-indigo-100/80 p-6 lg:col-span-3">
//           <div>
//             <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-2xs">
//               <ShieldCheck className="h-5 w-5" />
//             </div>
//             <h3 className="mt-4 text-lg font-bold leading-snug text-slate-900">
//               Secure &amp; Transparent Transactions
//             </h3>
//             <p className="mt-2 text-xs leading-relaxed text-slate-600">
//               All payments are processed securely and updated in real-time.
//             </p>
//           </div>

//           <div className="my-6 flex justify-center">
//             <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white/80 text-[#2563EB] shadow-xs">
//               <ShieldCheck className="h-14 w-14" />
//             </div>
//           </div>

//           <div className="rounded-xl bg-white/85 p-3.5 text-center">
//             <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB]">
//               <Headphones className="h-4 w-4" />
//               Need Help?
//             </p>
//             <p className="mt-0.5 text-[11px] text-slate-600">Contact Support</p>
//           </div>
//         </aside>
//       </div>

//       {/* Polished Transaction Details Modal */}
//       {selectedTx && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
//           role="dialog"
//           aria-modal="true"
//           onClick={() => setSelectedTx(null)}
//         >
//           <div
//             className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* Modal Header */}
//             <div className="bg-gradient-to-r from-[#2563EB] via-blue-600 to-sky-500 px-6 py-5 text-white">
//               <div className="flex items-start justify-between gap-3">
//                 <div className="flex items-center gap-3">
//                   <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
//                     <Receipt className="h-5 w-5 text-white" />
//                   </div>
//                   <div>
//                     <p className="text-[11px] font-semibold tracking-wider text-blue-100 uppercase">
//                       Payment Receipt
//                     </p>
//                     <h2 className="text-lg font-bold tracking-tight">
//                       Transaction Details
//                     </h2>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={() => setSelectedTx(null)}
//                   aria-label="Close modal"
//                   className="cursor-pointer rounded-xl p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
//                 >
//                   <X className="h-5 w-5" />
//                 </button>
//               </div>

//               {/* Amount Highlight */}
//               <div className="mt-4 flex items-end justify-between rounded-2xl bg-white/12 px-4 py-3 backdrop-blur-xs">
//                 <div>
//                   <p className="text-[11px] text-blue-100">Total Amount</p>
//                   <p className="text-2xl font-extrabold tracking-tight text-white">
//                     {formatBdt(selectedTx.amount)}
//                   </p>
//                 </div>
//                 <span
//                   className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
//                     selectedTx.status === "Paid"
//                       ? "bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-200/40"
//                       : "bg-amber-400/20 text-amber-100 ring-1 ring-amber-200/40"
//                   }`}
//                 >
//                   {selectedTx.status === "Paid" ? (
//                     <CheckCircle2 className="h-3.5 w-3.5" />
//                   ) : (
//                     <Clock className="h-3.5 w-3.5" />
//                   )}
//                   {selectedTx.status}
//                 </span>
//               </div>
//             </div>

//             {/* Modal Body */}
//             <div className="space-y-4 px-6 py-5">
//               {/* Transaction ID Copy Box */}
//               <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
//                 <div className="flex items-center justify-between gap-2">
//                   <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
//                     Transaction ID
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => void handleCopyId(selectedTx.id)}
//                     className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-200 hover:text-[#2563EB]"
//                   >
//                     {copiedId ? (
//                       <>
//                         <Check className="h-3 w-3 text-emerald-600" />
//                         Copied
//                       </>
//                     ) : (
//                       <>
//                         <Copy className="h-3 w-3" />
//                         Copy
//                       </>
//                     )}
//                   </button>
//                 </div>
//                 <p className="mt-1.5 font-mono text-xs break-all text-slate-900 select-all">
//                   {selectedTx.id}
//                 </p>
//               </div>

//               {/* Structured Info Rows */}
//               <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/70 bg-white px-4 text-sm">
//                 <div className="flex items-center justify-between gap-4 py-3">
//                   <dt className="flex items-center gap-2 text-slate-500">
//                     <User className="h-4 w-4 text-slate-400" />
//                     Patient
//                   </dt>
//                   <dd className="text-right font-semibold text-slate-900">
//                     {selectedTx.patientName}
//                   </dd>
//                 </div>

//                 <div className="flex items-center justify-between gap-4 py-3">
//                   <dt className="flex items-center gap-2 text-slate-500">
//                     <Stethoscope className="h-4 w-4 text-slate-400" />
//                     Service
//                   </dt>
//                   <dd className="text-right font-medium text-slate-800">
//                     {selectedTx.service}
//                   </dd>
//                 </div>

//                 <div className="flex items-center justify-between gap-4 py-3">
//                   <dt className="flex items-center gap-2 text-slate-500">
//                     <Calendar className="h-4 w-4 text-slate-400" />
//                     Date &amp; Time
//                   </dt>
//                   <dd className="text-right font-medium text-slate-800">
//                     {selectedTx.dateTime}
//                   </dd>
//                 </div>

//                 <div className="flex items-center justify-between gap-4 py-3">
//                   <dt className="flex items-center gap-2 text-slate-500">
//                     <CreditCard className="h-4 w-4 text-slate-400" />
//                     Payment Method
//                   </dt>
//                   <dd className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
//                     <Sparkles className="h-3 w-3" />
//                     {selectedTx.paymentMethod}
//                   </dd>
//                 </div>
//               </div>

//               {/* Notes */}
//               <div className="rounded-2xl border border-blue-100/80 bg-blue-50/50 px-4 py-3 text-xs leading-relaxed text-slate-600">
//                 <span className="font-semibold text-slate-800">Note: </span>
//                 {selectedTx.notes}
//               </div>

//               {/* Footer */}
//               <div className="flex items-center justify-between gap-3 pt-1">
//                 <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
//                   <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
//                   Verified record
//                 </span>
//                 <button
//                   type="button"
//                   onClick={() => setSelectedTx(null)}
//                   className="cursor-pointer rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }




































"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Wallet,
  CheckCircle2,
  Clock,
  CalendarRange,
  Search,
  Download,
  Eye,
  ShieldCheck,
  Headphones,
  X,
  Copy,
  Check,
  Receipt,
  Calendar,
  User,
  Stethoscope,
  Sparkles,
} from "lucide-react";

type RangeKey = "last_30_days" | "this_month" | "all_time";
type TxStatus = "Paid" | "Pending";

interface PatientTxRow {
  id: string;
  patientName: string;
  service: string;
  dateTime: string;
  rawDate: string;
  amount: number;
  status: TxStatus;
  paymentMethod: string;
  notes: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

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
  return s;
}

function parseDateValue(raw: unknown): Date | null {
  if (!raw) return null;
  const d = new Date(String(raw));
  return Number.isNaN(d.getTime()) ? null : d;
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

export default function PatientTransactionsPage() {
  const [range, setRange] = useState<RangeKey>("last_30_days");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | TxStatus>("All");
  const [loading, setLoading] = useState(true);

  const [allTx, setAllTx] = useState<PatientTxRow[]>([]);
  const [rangeTx, setRangeTx] = useState<PatientTxRow[]>([]);
  const [selectedTx, setSelectedTx] = useState<PatientTxRow | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchTransactions() {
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
        // Ignore session errors
      }

      if (!email) {
        if (active) {
          setAllTx([]);
          setRangeTx([]);
          setLoading(false);
        }
        return;
      }

      try {
        const [txRes, apptRes] = await Promise.all([
          fetch(
            `${API_URL}/transactions?doctorEmail=${encodeURIComponent(email)}`,
            { cache: "no-store", signal: controller.signal }
          ).catch(() => null),
          fetch(
            `${API_URL}/appointments?doctorEmail=${encodeURIComponent(email)}`,
            { cache: "no-store", signal: controller.signal }
          ).catch(() => null),
        ]);

        if (!active || controller.signal.aborted) return;

        const txRows =
          txRes && txRes.ok ? extractArray(await txRes.json()) : [];
        const apptRows =
          apptRes && apptRes.ok ? extractArray(await apptRes.json()) : [];

        const sourceRows = txRows.length > 0 ? txRows : apptRows;
        const mapped: PatientTxRow[] = sourceRows.map((row, idx) => {
          const amount =
            Number(row.amount ?? row.fee ?? row.consultationFee ?? 0) || 0;
          const rawDate = String(
            row.date || row.createdAt || row.updatedAt || ""
          );
          const parsed = parseDateValue(rawDate);
          const dateTime = parsed
            ? `${parsed.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })} • ${parsed.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}`
            : rawDate || "—";

          return {
            id: String(
              row.transactionId || row.txnId || row._id || `TXN-${idx + 1}`
            ),
            patientName: String(
              row.patientName || row.patient || "Patient"
            ).trim(),
            service: normalizeService(
              row.service || row.visitType || row.mode || row.type
            ),
            rawDate,
            dateTime,
            amount,
            status: normalizeStatus(row.paymentStatus || row.status),
            paymentMethod: String(row.paymentMethod || row.method || "Online"),
            notes: String(row.notes || row.disease || "Consultation record"),
          };
        });

        const refMs = Date.now();
        setAllTx(mapped);
        setRangeTx(
          mapped.filter((tx) => isInRange(tx.rawDate, range, refMs))
        );
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchTransactions();
    return () => {
      active = false;
      controller.abort();
    };
  }, [range]);

  const metrics = useMemo(() => {
    const paidRows = rangeTx.filter((t) => t.status === "Paid");
    const pendingRows = rangeTx.filter((t) => t.status === "Pending");

    const totalTransactions = rangeTx.length;
    const totalRevenue = paidRows.reduce((s, r) => s + r.amount, 0);
    const successfulPayments = paidRows.length;
    const pendingPayments = pendingRows.length;

    const latest = allTx[0];
    const refDate = latest ? parseDateValue(latest.rawDate) : null;
    const thisMonthRevenue = refDate
      ? allTx
          .filter((t) => {
            if (t.status !== "Paid") return false;
            const d = parseDateValue(t.rawDate);
            return (
              d &&
              d.getMonth() === refDate.getMonth() &&
              d.getFullYear() === refDate.getFullYear()
            );
          })
          .reduce((s, r) => s + r.amount, 0)
      : 0;

    return {
      totalTransactions,
      totalRevenue,
      successfulPayments,
      pendingPayments,
      thisMonthRevenue,
    };
  }, [rangeTx, allTx]);

  const visibleTx = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rangeTx.filter((tx) => {
      const matchesStatus =
        statusFilter === "All" || tx.status === statusFilter;
      const matchesName =
        !q ||
        tx.patientName.toLowerCase().includes(q) ||
        tx.service.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q);
      return matchesStatus && matchesName;
    });
  }, [rangeTx, search, statusFilter]);

  const openTransactionModal = (tx: PatientTxRow) => {
    setCopiedId(false);
    setSelectedTx(tx);
  };

  const closeTransactionModal = () => {
    setCopiedId(false);
    setSelectedTx(null);
  };

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "#",
      "Transaction ID",
      "Patient",
      "Service",
      "Date & Time",
      "Amount (BDT)",
      "Status",
    ];
    const rows = visibleTx.map((t, idx) => [
      String(idx + 1),
      t.id,
      t.patientName,
      t.service,
      t.dateTime,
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
      label: "Total Transactions",
      value: loading ? "—" : String(metrics.totalTransactions),
      icon: Wallet,
      cardBg: "from-blue-50/90 to-white border-blue-100",
      iconBg: "bg-[#2563EB] text-white",
      spark: "#2563EB",
    },
    {
      label: "Total Revenue",
      value: loading ? "—" : formatBdt(metrics.totalRevenue),
      icon: CreditCard,
      cardBg: "from-purple-50/80 to-white border-purple-100",
      iconBg: "bg-purple-500 text-white",
      spark: "#A855F7",
    },
    {
      label: "Successful Payments",
      value: loading ? "—" : String(metrics.successfulPayments),
      icon: CheckCircle2,
      cardBg: "from-emerald-50/80 to-white border-emerald-100",
      iconBg: "bg-emerald-500 text-white",
      spark: "#10B981",
    },
    {
      label: "Pending Payments",
      value: loading ? "—" : String(metrics.pendingPayments),
      icon: Clock,
      cardBg: "from-amber-50/80 to-white border-amber-100",
      iconBg: "bg-amber-400 text-white",
      spark: "#F59E0B",
    },
    {
      label: "This Month Revenue",
      value: loading ? "—" : formatBdt(metrics.thisMonthRevenue),
      icon: CalendarRange,
      cardBg: "from-sky-50/80 to-white border-sky-100",
      iconBg: "bg-sky-500 text-white",
      spark: "#0EA5E9",
    },
  ];

  return (
    <div className="w-full space-y-5 px-3 py-4 text-slate-900 sm:px-5 lg:px-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Patient Transactions
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              View all patient payments and transactions.
            </p>
          </div>
        </div>

        <select
          aria-label="Filter transactions date range"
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

      {/* Table + Security Side Card */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-9">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Transaction History
            </h2>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by patient name..."
                  className="h-9 w-56 rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 focus:border-[#2563EB] focus:outline-none sm:text-sm"
                />
              </div>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "All" | TxStatus)
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none sm:text-sm"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-blue-700 sm:text-sm"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 pr-3">#</th>
                  <th className="py-3 pr-3">Patient</th>
                  <th className="py-3 pr-3">Service</th>
                  <th className="py-3 pr-3">Date &amp; Time</th>
                  <th className="py-3 pr-3">Amount</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTx.map((tx, index) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-3 text-slate-500">{index + 1}</td>
                    <td className="py-3.5 pr-3 font-medium text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
                          {tx.patientName.charAt(0).toUpperCase()}
                        </div>
                        <span className="truncate">{tx.patientName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 text-slate-600">{tx.service}</td>
                    <td className="py-3.5 pr-3 text-slate-600">{tx.dateTime}</td>
                    <td className="py-3.5 pr-3 font-semibold text-slate-900">
                      {formatBdt(tx.amount)}
                    </td>
                    <td className="py-3.5 pr-3">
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
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openTransactionModal(tx)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-1 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && visibleTx.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-xs text-slate-400 sm:text-sm"
                    >
                      No patient transactions found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>
              {loading
                ? "Loading transactions..."
                : `Showing ${visibleTx.length} of ${rangeTx.length} transactions`}
            </span>
          </div>
        </section>

        {/* Right Info Card */}
        <aside className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-gradient-to-br from-sky-100/80 via-blue-50 to-indigo-100/80 p-6 lg:col-span-3">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-2xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold leading-snug text-slate-900">
              Secure &amp; Transparent Transactions
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              All payments are processed securely and updated in real-time.
            </p>
          </div>

          <div className="my-6 flex justify-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white/80 text-[#2563EB] shadow-xs">
              <ShieldCheck className="h-14 w-14" />
            </div>
          </div>

          <div className="rounded-xl bg-white/85 p-3.5 text-center">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB]">
              <Headphones className="h-4 w-4" />
              Need Help?
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600">Contact Support</p>
          </div>
        </aside>
      </div>

      {/* Polished Transaction Details Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={closeTransactionModal}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#2563EB] via-blue-600 to-sky-500 px-6 py-5 text-white">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
                    <Receipt className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-blue-100 uppercase">
                      Payment Receipt
                    </p>
                    <h2 className="text-lg font-bold tracking-tight">
                      Transaction Details
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeTransactionModal}
                  aria-label="Close modal"
                  className="cursor-pointer rounded-xl p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Amount Highlight */}
              <div className="mt-4 flex items-end justify-between rounded-2xl bg-white/12 px-4 py-3 backdrop-blur-xs">
                <div>
                  <p className="text-[11px] text-blue-100">Total Amount</p>
                  <p className="text-2xl font-extrabold tracking-tight text-white">
                    {formatBdt(selectedTx.amount)}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    selectedTx.status === "Paid"
                      ? "bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-200/40"
                      : "bg-amber-400/20 text-amber-100 ring-1 ring-amber-200/40"
                  }`}
                >
                  {selectedTx.status === "Paid" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  {selectedTx.status}
                </span>
              </div>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 px-6 py-5">
              {/* Transaction ID Copy Box */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    Transaction ID
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyId(selectedTx.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-200 hover:text-[#2563EB]"
                  >
                    {copiedId ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-1.5 font-mono text-xs break-all text-slate-900 select-all">
                  {selectedTx.id}
                </p>
              </div>

              {/* Structured Info Rows */}
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/70 bg-white px-4 text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <User className="h-4 w-4 text-slate-400" />
                    Patient
                  </dt>
                  <dd className="text-right font-semibold text-slate-900">
                    {selectedTx.patientName}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Stethoscope className="h-4 w-4 text-slate-400" />
                    Service
                  </dt>
                  <dd className="text-right font-medium text-slate-800">
                    {selectedTx.service}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Date &amp; Time
                  </dt>
                  <dd className="text-right font-medium text-slate-800">
                    {selectedTx.dateTime}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <CreditCard className="h-4 w-4 text-slate-400" />
                    Payment Method
                  </dt>
                  <dd className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    <Sparkles className="h-3 w-3" />
                    {selectedTx.paymentMethod}
                  </dd>
                </div>
              </div>

              {/* Notes */}
              <div className="rounded-2xl border border-blue-100/80 bg-blue-50/50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-800">Note: </span>
                {selectedTx.notes}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Verified record
                </span>
                <button
                  type="button"
                  onClick={closeTransactionModal}
                  className="cursor-pointer rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}