// // "use client";

// // import React, {
// //   useCallback,
// //   useEffect,
// //   useMemo,
// //   useState,
// //   useSyncExternalStore,
// // } from "react";
// // import toast from "react-hot-toast";
// // import {
// //   CalendarCheck,
// //   CheckCircle2,
// //   ChevronLeft,
// //   ChevronRight,
// //   Clock,
// //   Eye,
// //   Pencil,
// //   Play,
// //   RefreshCw,
// //   RotateCcw,
// //   Users,
// //   X,
// // } from "lucide-react";

// // interface QueuePatient {
// //   _id: string;
// //   patientName?: string;
// //   patientEmail?: string;
// //   patientImage?: string;
// //   disease?: string;
// //   department?: string;
// //   date?: string;
// //   time?: string;
// //   startTime?: string;
// //   mode?: "Online" | "In-Person" | string;
// //   status?:
// //     | "Pending"
// //     | "Approved"
// //     | "Rejected"
// //     | "In Consultation"
// //     | "Completed"
// //     | string;
// //   doctorEmail?: string;
// //   notes?: string;
// // }

// // type FilterTab = "All" | "Pending" | "In Consultation" | "Completed";

// // const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
// // const PAGE_SIZE = 6;

// // const emptySubscribe = () => () => {};

// // function useTodayIso(): string {
// //   return useSyncExternalStore(
// //     emptySubscribe,
// //     () => {
// //       const now = new Date();
// //       const y = now.getFullYear();
// //       const m = String(now.getMonth() + 1).padStart(2, "0");
// //       const d = String(now.getDate()).padStart(2, "0");
// //       return `${y}-${m}-${d}`;
// //     },
// //     () => ""
// //   );
// // }

// // function extractArray(payload: unknown): unknown[] {
// //   if (Array.isArray(payload)) return payload;
// //   if (payload && typeof payload === "object") {
// //     const obj = payload as Record<string, unknown>;
// //     if (Array.isArray(obj.data)) return obj.data;
// //     if (Array.isArray(obj.appointments)) return obj.appointments;
// //     if (Array.isArray(obj.queue)) return obj.queue;
// //     if (Array.isArray(obj.slots)) return obj.slots;
// //   }
// //   return [];
// // }

// // function formatDateTime(item: QueuePatient): string {
// //   const rawDate = item.date ? new Date(item.date) : null;
// //   const dateLabel =
// //     rawDate && !Number.isNaN(rawDate.getTime())
// //       ? rawDate.toLocaleDateString("en-US", {
// //           month: "short",
// //           day: "2-digit",
// //           year: "numeric",
// //         })
// //       : item.date || "N/A";
// //   const timeLabel = item.time || item.startTime || "09:00 AM";
// //   return `${dateLabel} • ${timeLabel}`;
// // }

// // function statusBadgeStyle(status?: string): string {
// //   const s = String(status || "Pending").toLowerCase();
// //   if (s === "approved" || s === "completed") {
// //     return "bg-emerald-50 text-emerald-700 border-emerald-200";
// //   }
// //   if (s === "rejected" || s === "cancelled") {
// //     return "bg-rose-50 text-rose-700 border-rose-200";
// //   }
// //   if (s === "in consultation" || s === "in_consultation") {
// //     return "bg-blue-50 text-blue-700 border-blue-200";
// //   }
// //   return "bg-amber-50 text-amber-700 border-amber-200";
// // }

// // export default function PatientQueuePage({
// //   searchQuery = "",
// // }: {
// //   searchQuery?: string;
// // }) {
// //   const todayIso = useTodayIso();

// //   const [patients, setPatients] = useState<QueuePatient[]>([]);
// //   const [doctorEmail, setDoctorEmail] = useState("");
// //   const [loading, setLoading] = useState(true);
// //   const [refreshing, setRefreshing] = useState(false);
// //   const [activeTab, setActiveTab] = useState<FilterTab>("All");
// //   const [page, setPage] = useState(1);
// //   const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);

// //   const [viewingPatient, setViewingPatient] = useState<QueuePatient | null>(null);
// //   const [editingPatient, setEditingPatient] = useState<QueuePatient | null>(null);
// //   const [editForm, setEditForm] = useState({
// //     disease: "",
// //     date: "",
// //     time: "09:00 AM",
// //     status: "Pending",
// //   });
// //   const [savingEdit, setSavingEdit] = useState(false);

// //   if (prevSearchQuery !== searchQuery) {
// //     setPrevSearchQuery(searchQuery);
// //     setPage(1);
// //   }

// //   const fetchQueueData = useCallback(
// //     async (signal?: AbortSignal) => {
// //       let email = doctorEmail;
// //       if (!email) {
// //         try {
// //           const sessionRes = await fetch("/api/auth/get-session", {
// //             cache: "no-store",
// //             signal,
// //           });
// //           if (sessionRes.ok) {
// //             const sessionData = (await sessionRes.json()) as {
// //               user?: { email?: string };
// //             };
// //             if (sessionData?.user?.email) {
// //               email = sessionData.user.email.toLowerCase();
// //               setDoctorEmail(email);
// //             }
// //           }
// //         } catch {
// //           // Ignore session errors in local/preview mode
// //         }
// //       }

// //       const query = email ? `?doctorEmail=${encodeURIComponent(email)}` : "";
// //       let list: QueuePatient[] = [];
// //       let fetchedOk = false;

// //       try {
// //         const res = await fetch(`${API_URL}/appointments${query}`, {
// //           cache: "no-store",
// //           signal,
// //         });
// //         if (res.ok) {
// //           fetchedOk = true;
// //           list = extractArray(await res.json()) as QueuePatient[];
// //         }
// //       } catch (err) {
// //         if (err instanceof DOMException && err.name === "AbortError") throw err;
// //       }

// //       if (list.length === 0) {
// //         try {
// //           const slotsRes = await fetch(`${API_URL}/slots${query}`, {
// //             cache: "no-store",
// //             signal,
// //           });
// //           if (slotsRes.ok) {
// //             fetchedOk = true;
// //             const rawSlots = extractArray(await slotsRes.json()) as Array<
// //               QueuePatient & { patientName?: string }
// //             >;
// //             list = rawSlots
// //               .filter((s) => Boolean(s.patientName || s.patientEmail))
// //               .map((s) => ({
// //                 ...s,
// //                 disease: s.disease || s.department || "Consultation",
// //                 time: s.time || s.startTime || "09:00 AM",
// //               }));
// //           }
// //         } catch (err) {
// //           if (err instanceof DOMException && err.name === "AbortError") throw err;
// //         }
// //       }

// //       if (!fetchedOk && list.length === 0) {
// //         throw new Error("Failed to load queue");
// //       }

// //       if (email) {
// //         const mine = list.filter(
// //           (item) =>
// //             !item.doctorEmail ||
// //             String(item.doctorEmail).toLowerCase() === email
// //         );
// //         if (mine.length > 0) list = mine;
// //       }

// //       return list;
// //     },
// //     [doctorEmail]
// //   );

// //   useEffect(() => {
// //     const controller = new AbortController();
// //     let active = true;

// //     async function run() {
// //       setLoading(true);
// //       try {
// //         const list = await fetchQueueData(controller.signal);
// //         if (active && !controller.signal.aborted) {
// //           setPatients(list);
// //         }
// //       } catch (err) {
// //         if (err instanceof DOMException && err.name === "AbortError") return;
// //         if (active && !controller.signal.aborted) {
// //           toast.error("Could not load patient queue from API.");
// //         }
// //       } finally {
// //         if (active && !controller.signal.aborted) {
// //           setLoading(false);
// //         }
// //       }
// //     }

// //     void run();
// //     return () => {
// //       active = false;
// //       controller.abort();
// //     };
// //   }, [fetchQueueData]);

// //   const handleRefresh = async () => {
// //     setRefreshing(true);
// //     try {
// //       const list = await fetchQueueData();
// //       setPatients(list);
// //     } catch {
// //       toast.error("Could not refresh patient queue.");
// //     } finally {
// //       setRefreshing(false);
// //     }
// //   };

// //   const handleTabChange = (tab: FilterTab) => {
// //     setActiveTab(tab);
// //     setPage(1);
// //   };

// //   const handleStatusChange = async (
// //     patient: QueuePatient,
// //     nextStatus: string,
// //     successMsg: string
// //   ) => {
// //     try {
// //       const res = await fetch(`${API_URL}/appointments/${patient._id}`, {
// //         method: "PATCH",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ status: nextStatus }),
// //       });
// //       if (!res.ok) throw new Error("Status update failed");
// //       setPatients((prev) =>
// //         prev.map((p) =>
// //           p._id === patient._id ? { ...p, status: nextStatus } : p
// //         )
// //       );
// //       toast.success(successMsg);
// //     } catch {
// //       toast.error("Failed to update patient status.");
// //     }
// //   };

// //   const openEditModal = (patient: QueuePatient) => {
// //     setEditingPatient(patient);
// //     setEditForm({
// //       disease: patient.disease || "General Checkup",
// //       date: patient.date || todayIso,
// //       time: patient.time || patient.startTime || "09:00 AM",
// //       status: patient.status || "Pending",
// //     });
// //   };

// //   const handleSaveEdit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!editingPatient) return;
// //     setSavingEdit(true);
// //     try {
// //       const res = await fetch(`${API_URL}/appointments/${editingPatient._id}`, {
// //         method: "PATCH",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify(editForm),
// //       });
// //       if (!res.ok) throw new Error("Update failed");
// //       setPatients((prev) =>
// //         prev.map((p) =>
// //           p._id === editingPatient._id ? { ...p, ...editForm } : p
// //         )
// //       );
// //       toast.success("Appointment updated.");
// //       setEditingPatient(null);
// //     } catch {
// //       toast.error("Failed to update appointment.");
// //     } finally {
// //       setSavingEdit(false);
// //     }
// //   };

// //   const stats = useMemo(() => {
// //     const total = patients.length;
// //     const today = todayIso
// //       ? patients.filter((p) => String(p.date || "").startsWith(todayIso)).length
// //       : 0;
// //     const inQueue = patients.filter((p) => {
// //       const s = String(p.status || "Pending").toLowerCase();
// //       return s === "pending" || s === "approved" || s === "in consultation";
// //     }).length;
// //     return { total, today, inQueue };
// //   }, [patients, todayIso]);

// //   const filteredPatients = useMemo(() => {
// //     const q = searchQuery.trim().toLowerCase();
// //     return patients.filter((p) => {
// //       const statusLower = String(p.status || "Pending").toLowerCase();
// //       const tabMatch =
// //         activeTab === "All" ||
// //         (activeTab === "Pending" && statusLower === "pending") ||
// //         (activeTab === "In Consultation" && statusLower === "in consultation") ||
// //         (activeTab === "Completed" && statusLower === "completed");

// //       if (!tabMatch) return false;
// //       if (!q) return true;
// //       return [p.patientName, p.disease, p.mode, p.status]
// //         .filter(Boolean)
// //         .some((v) => String(v).toLowerCase().includes(q));
// //     });
// //   }, [patients, activeTab, searchQuery]);

// //   const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
// //   const safePage = Math.min(page, totalPages);
// //   const paginatedPatients = useMemo(() => {
// //     const start = (safePage - 1) * PAGE_SIZE;
// //     return filteredPatients.slice(start, start + PAGE_SIZE);
// //   }, [filteredPatients, safePage]);

// //   return (
// //     <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
// //       {/* Header Banner */}
// //       <section
// //         className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-7"
// //         style={{
// //           backgroundImage:
// //             "linear-gradient(90deg, rgba(29,78,216,0.92) 0%, rgba(37,99,235,0.82) 55%, rgba(14,165,233,0.72) 100%), url('/HomePageBackground.png')",
// //           backgroundSize: "cover",
// //           backgroundPosition: "center",
// //         }}
// //       >
// //         <div className="flex items-center gap-4">
// //           <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
// //             <Users className="h-7 w-7 text-white" />
// //           </div>
// //           <div>
// //             <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
// //               Patient Queue
// //             </h1>
// //             <p className="text-sm text-blue-50/90">
// //               Manage your patient queue and appointments
// //             </p>
// //           </div>
// //         </div>
// //       </section>

// //       {/* 3 Stat Cards */}
// //       <section className="grid gap-4 sm:grid-cols-3">
// //         <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
// //           <div>
// //             <p className="text-xs font-medium text-slate-500">Total Patients</p>
// //             <p className="mt-1.5 text-3xl font-bold text-slate-900">
// //               {loading ? "—" : stats.total}
// //             </p>
// //             <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
// //               ↑ +15%
// //             </span>
// //           </div>
// //           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
// //             <CalendarCheck className="h-6 w-6" />
// //           </div>
// //         </div>

// //         <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
// //           <div>
// //             <p className="text-xs font-medium text-slate-500">
// //               Today&apos;s Patients
// //             </p>
// //             <p className="mt-1.5 text-3xl font-bold text-slate-900">
// //               {loading ? "—" : stats.today}
// //             </p>
// //             <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
// //               ↑ +8%
// //             </span>
// //           </div>
// //           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
// //             <Clock className="h-6 w-6" />
// //           </div>
// //         </div>

// //         <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
// //           <div>
// //             <p className="text-xs font-medium text-slate-500">In Queue</p>
// //             <p className="mt-1.5 text-3xl font-bold text-slate-900">
// //               {loading ? "—" : stats.inQueue}
// //             </p>
// //             <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
// //               <CheckCircle2 className="h-3 w-3" /> Active
// //             </span>
// //           </div>
// //           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
// //             <Users className="h-6 w-6" />
// //           </div>
// //         </div>
// //       </section>

// //       {/* Queue Table Card */}
// //       <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
// //         <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
// //           <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
// //             <Users className="h-4 w-4 text-blue-600" />
// //             Patient Queue
// //           </h2>

// //           <div className="flex flex-wrap items-center gap-2">
// //             {(
// //               ["All", "Pending", "In Consultation", "Completed"] as FilterTab[]
// //             ).map((tab) => {
// //               const isActive = activeTab === tab;
// //               return (
// //                 <button
// //                   key={tab}
// //                   type="button"
// //                   onClick={() => handleTabChange(tab)}
// //                   className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
// //                     isActive
// //                       ? "bg-blue-600 text-white shadow-xs"
// //                       : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
// //                   }`}
// //                 >
// //                   {tab}
// //                 </button>
// //               );
// //             })}

// //             <button
// //               type="button"
// //               onClick={() => void handleRefresh()}
// //               disabled={refreshing}
// //               className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
// //             >
// //               <RefreshCw
// //                 className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
// //               />
// //               Refresh
// //             </button>
// //           </div>
// //         </div>

// //         <div className="overflow-x-auto">
// //           <table className="w-full min-w-[780px] text-left text-xs">
// //             <thead>
// //               <tr className="border-b border-slate-100 text-slate-500">
// //                 <th className="py-3 font-semibold">#</th>
// //                 <th className="py-3 font-semibold">Patient Name</th>
// //                 <th className="py-3 font-semibold">Disease</th>
// //                 <th className="py-3 font-semibold">
// //                   Appointment Date &amp; Time
// //                 </th>
// //                 <th className="py-3 font-semibold">Consultation Type</th>
// //                 <th className="py-3 font-semibold">Status</th>
// //                 <th className="py-3 text-right font-semibold">Action</th>
// //               </tr>
// //             </thead>
// //             <tbody className="divide-y divide-slate-100">
// //               {loading ? (
// //                 <tr>
// //                   <td colSpan={7} className="py-8 text-center text-slate-400">
// //                     Loading patient queue...
// //                   </td>
// //                 </tr>
// //               ) : paginatedPatients.length === 0 ? (
// //                 <tr>
// //                   <td colSpan={7} className="py-8 text-center text-slate-400">
// //                     No patients found in this filter.
// //                   </td>
// //                 </tr>
// //               ) : (
// //                 paginatedPatients.map((patient, idx) => {
// //                   const statusLower = String(
// //                     patient.status || "Pending"
// //                   ).toLowerCase();
// //                   const rowNumber = (safePage - 1) * PAGE_SIZE + idx + 1;

// //                   return (
// //                     <tr key={patient._id} className="hover:bg-slate-50/70">
// //                       <td className="py-3.5 font-medium text-slate-500">
// //                         {rowNumber}
// //                       </td>
// //                       <td className="py-3.5">
// //                         <div className="flex items-center gap-2.5">
// //                           {patient.patientImage ? (
// //                             <img
// //                               src={patient.patientImage}
// //                               alt={patient.patientName || "Patient"}
// //                               className="h-8 w-8 rounded-full object-cover"
// //                             />
// //                           ) : (
// //                             <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
// //                               {(patient.patientName || "P")[0].toUpperCase()}
// //                             </div>
// //                           )}
// //                           <span className="font-semibold text-slate-900">
// //                             {patient.patientName || "Patient"}
// //                           </span>
// //                         </div>
// //                       </td>
// //                       <td className="py-3.5 text-slate-600">
// //                         {patient.disease || patient.department || "General"}
// //                       </td>
// //                       <td className="py-3.5 text-slate-600">
// //                         {formatDateTime(patient)}
// //                       </td>
// //                       <td className="py-3.5">
// //                         <span
// //                           className={`rounded-full px-2.5 py-0.5 font-semibold ${
// //                             String(patient.mode || "Online").toLowerCase() ===
// //                             "in-person"
// //                               ? "bg-purple-50 text-purple-700"
// //                               : "bg-blue-50 text-blue-700"
// //                           }`}
// //                         >
// //                           {patient.mode || "Online"}
// //                         </span>
// //                       </td>
// //                       <td className="py-3.5">
// //                         <span
// //                           className={`inline-flex rounded-full border px-2.5 py-0.5 font-semibold capitalize ${statusBadgeStyle(
// //                             patient.status
// //                           )}`}
// //                         >
// //                           {patient.status || "Pending"}
// //                         </span>
// //                       </td>
// //                       <td className="py-3.5 text-right">
// //                         <div className="inline-flex items-center justify-end gap-1.5">
// //                           <button
// //                             type="button"
// //                             onClick={() => setViewingPatient(patient)}
// //                             className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-blue-700 hover:bg-blue-100"
// //                           >
// //                             <Eye className="h-3.5 w-3.5" />
// //                             View
// //                           </button>

// //                           {statusLower === "rejected" ||
// //                           statusLower === "cancelled" ? (
// //                             <button
// //                               type="button"
// //                               onClick={() =>
// //                                 void handleStatusChange(
// //                                   patient,
// //                                   "Pending",
// //                                   "Appointment moved to reschedule."
// //                                 )
// //                               }
// //                               className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
// //                             >
// //                               <RotateCcw className="h-3.5 w-3.5" />
// //                               Reschedule
// //                             </button>
// //                           ) : statusLower === "pending" ||
// //                             statusLower === "approved" ? (
// //                             <button
// //                               type="button"
// //                               onClick={() =>
// //                                 void handleStatusChange(
// //                                   patient,
// //                                   "In Consultation",
// //                                   "Consultation started."
// //                                 )
// //                               }
// //                               className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-100"
// //                             >
// //                               <Play className="h-3.5 w-3.5" />
// //                               Start
// //                             </button>
// //                           ) : (
// //                             <button
// //                               type="button"
// //                               onClick={() => openEditModal(patient)}
// //                               className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-200"
// //                             >
// //                               <Pencil className="h-3.5 w-3.5" />
// //                               Edit
// //                             </button>
// //                           )}
// //                         </div>
// //                       </td>
// //                     </tr>
// //                   );
// //                 })
// //               )}
// //             </tbody>
// //           </table>
// //         </div>

// //         {/* Prev / Next Pagination Only */}
// //         <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
// //           <span>
// //             Showing{" "}
// //             {filteredPatients.length === 0
// //               ? 0
// //               : (safePage - 1) * PAGE_SIZE + 1}{" "}
// //             to {Math.min(safePage * PAGE_SIZE, filteredPatients.length)} of{" "}
// //             {filteredPatients.length} patients
// //           </span>

// //           <div className="flex items-center gap-1.5">
// //             <button
// //               type="button"
// //               disabled={safePage <= 1}
// //               onClick={() => setPage((p) => Math.max(1, p - 1))}
// //               className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
// //               aria-label="Previous page"
// //             >
// //               <ChevronLeft className="h-4 w-4" />
// //             </button>
// //             <button
// //               type="button"
// //               disabled={safePage >= totalPages}
// //               onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
// //               className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
// //               aria-label="Next page"
// //             >
// //               <ChevronRight className="h-4 w-4" />
// //             </button>
// //           </div>
// //         </div>
// //       </section>

// //       {/* View Modal */}
// //       {viewingPatient && (
// //         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
// //           <div className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
// //             <div className="flex items-center justify-between border-b border-slate-100 pb-3">
// //               <h3 className="text-base font-bold text-slate-900">
// //                 Patient Details
// //               </h3>
// //               <button
// //                 type="button"
// //                 onClick={() => setViewingPatient(null)}
// //                 className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
// //               >
// //                 <X className="h-4 w-4" />
// //               </button>
// //             </div>
// //             <div className="space-y-1.5 text-sm text-slate-700">
// //               <p>
// //                 <strong>Name:</strong> {viewingPatient.patientName || "Patient"}
// //               </p>
// //               <p>
// //                 <strong>Disease:</strong> {viewingPatient.disease || "General"}
// //               </p>
// //               <p>
// //                 <strong>Date &amp; Time:</strong> {formatDateTime(viewingPatient)}
// //               </p>
// //               <p>
// //                 <strong>Consultation:</strong> {viewingPatient.mode || "Online"}
// //               </p>
// //               <p>
// //                 <strong>Status:</strong> {viewingPatient.status || "Pending"}
// //               </p>
// //             </div>
// //             <div className="flex justify-end gap-2 pt-2">
// //               {String(viewingPatient.status || "").toLowerCase() !==
// //                 "completed" && (
// //                 <button
// //                   type="button"
// //                   onClick={() => {
// //                     void handleStatusChange(
// //                       viewingPatient,
// //                       "Completed",
// //                       "Marked as completed."
// //                     );
// //                     setViewingPatient(null);
// //                   }}
// //                   className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
// //                 >
// //                   Mark Completed
// //                 </button>
// //               )}
// //               <button
// //                 type="button"
// //                 onClick={() => setViewingPatient(null)}
// //                 className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
// //               >
// //                 Close
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {/* Edit Modal */}
// //       {editingPatient && (
// //         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
// //           <form
// //             onSubmit={(e) => void handleSaveEdit(e)}
// //             className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
// //           >
// //             <div className="flex items-center justify-between border-b border-slate-100 pb-3">
// //               <h3 className="text-base font-bold text-slate-900">
// //                 Edit Appointment
// //               </h3>
// //               <button
// //                 type="button"
// //                 onClick={() => setEditingPatient(null)}
// //                 className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
// //               >
// //                 <X className="h-4 w-4" />
// //               </button>
// //             </div>

// //             <div>
// //               <label className="mb-1 block text-xs font-semibold text-slate-600">
// //                 Disease
// //               </label>
// //               <input
// //                 type="text"
// //                 required
// //                 value={editForm.disease}
// //                 onChange={(e) =>
// //                   setEditForm((p) => ({ ...p, disease: e.target.value }))
// //                 }
// //                 className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
// //               />
// //             </div>

// //             <div className="grid grid-cols-2 gap-3">
// //               <div>
// //                 <label className="mb-1 block text-xs font-semibold text-slate-600">
// //                   Date
// //                 </label>
// //                 <input
// //                   type="date"
// //                   required
// //                   value={editForm.date}
// //                   onChange={(e) =>
// //                     setEditForm((p) => ({ ...p, date: e.target.value }))
// //                   }
// //                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
// //                 />
// //               </div>
// //               <div>
// //                 <label className="mb-1 block text-xs font-semibold text-slate-600">
// //                   Time
// //                 </label>
// //                 <input
// //                   type="text"
// //                   required
// //                   value={editForm.time}
// //                   onChange={(e) =>
// //                     setEditForm((p) => ({ ...p, time: e.target.value }))
// //                   }
// //                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
// //                 />
// //               </div>
// //             </div>

// //             <div>
// //               <label className="mb-1 block text-xs font-semibold text-slate-600">
// //                 Status
// //               </label>
// //               <select
// //                 value={editForm.status}
// //                 onChange={(e) =>
// //                   setEditForm((p) => ({ ...p, status: e.target.value }))
// //                 }
// //                 className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
// //               >
// //                 <option value="Pending">Pending</option>
// //                 <option value="Approved">Approved</option>
// //                 <option value="In Consultation">In Consultation</option>
// //                 <option value="Completed">Completed</option>
// //                 <option value="Rejected">Rejected</option>
// //               </select>
// //             </div>

// //             <div className="flex justify-end gap-2 pt-2">
// //               <button
// //                 type="button"
// //                 onClick={() => setEditingPatient(null)}
// //                 className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 type="submit"
// //                 disabled={savingEdit}
// //                 className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
// //               >
// //                 {savingEdit ? "Saving..." : "Update"}
// //               </button>
// //             </div>
// //           </form>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }






















// "use client";

// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useState,
//   useSyncExternalStore,
// } from "react";
// import toast from "react-hot-toast";
// import {
//   CalendarCheck,
//   CheckCircle2,
//   ChevronLeft,
//   ChevronRight,
//   Clock,
//   Eye,
//   Pencil,
//   RefreshCw,
//   RotateCcw,
//   Users,
//   X,
// } from "lucide-react";

// interface QueuePatient {
//   _id: string;
//   patientName?: string;
//   patientEmail?: string;
//   patientPhone?: string;
//   contactPhone?: string;
//   phone?: string;
//   patientImage?: string;
//   disease?: string;
//   department?: string;
//   symptoms?: string;
//   medicalHistory?: string;
//   bookingType?: string;
//   fee?: number;
//   date?: string;
//   time?: string;
//   startTime?: string;
//   mode?: "Online" | "In-Person" | string;
//   status?:
//     | "Pending"
//     | "Approved"
//     | "Rejected"
//     | "In Consultation"
//     | "Completed"
//     | string;
//   doctorEmail?: string;
//   notes?: string;
// }

// type FilterTab = "All" | "Pending" | "In Consultation" | "Completed";

// const STATUS_OPTIONS = [
//   "Pending",
//   "Approved",
//   "In Consultation",
//   "Completed",
//   "Rejected",
// ] as const;

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// ).replace(/\/+$/, "");
// const PAGE_SIZE = 6;

// const emptySubscribe = () => () => {};

// function useTodayIso(): string {
//   return useSyncExternalStore(
//     emptySubscribe,
//     () => {
//       const now = new Date();
//       const y = now.getFullYear();
//       const m = String(now.getMonth() + 1).padStart(2, "0");
//       const d = String(now.getDate()).padStart(2, "0");
//       return `${y}-${m}-${d}`;
//     },
//     () => ""
//   );
// }

// function extractArray(payload: unknown): unknown[] {
//   if (Array.isArray(payload)) return payload;
//   if (payload && typeof payload === "object") {
//     const obj = payload as Record<string, unknown>;
//     if (Array.isArray(obj.data)) return obj.data;
//     if (Array.isArray(obj.appointments)) return obj.appointments;
//     if (Array.isArray(obj.queue)) return obj.queue;
//     if (Array.isArray(obj.slots)) return obj.slots;
//   }
//   return [];
// }

// function extractRecord(payload: unknown): QueuePatient | null {
//   if (!payload || typeof payload !== "object") return null;
//   const obj = payload as Record<string, unknown>;
//   if (obj.data && typeof obj.data === "object") {
//     return obj.data as QueuePatient;
//   }
//   if (obj.appointment && typeof obj.appointment === "object") {
//     return obj.appointment as QueuePatient;
//   }
//   return payload as QueuePatient;
// }

// function formatDateTime(item: QueuePatient): string {
//   const rawDate = item.date ? new Date(item.date) : null;
//   const dateLabel =
//     rawDate && !Number.isNaN(rawDate.getTime())
//       ? rawDate.toLocaleDateString("en-US", {
//           month: "short",
//           day: "2-digit",
//           year: "numeric",
//         })
//       : item.date || "N/A";
//   const timeLabel = item.time || item.startTime || "09:00 AM";
//   return `${dateLabel} • ${timeLabel}`;
// }

// function statusSelectStyle(status?: string): string {
//   const s = String(status || "Pending").toLowerCase();
//   if (s === "approved" || s === "completed") {
//     return "bg-emerald-50 text-emerald-700 border-emerald-200";
//   }
//   if (s === "rejected" || s === "cancelled") {
//     return "bg-rose-50 text-rose-700 border-rose-200";
//   }
//   if (s === "in consultation" || s === "in_consultation") {
//     return "bg-blue-50 text-blue-700 border-blue-200";
//   }
//   return "bg-amber-50 text-amber-700 border-amber-200";
// }

// function normalizeStatusOption(status?: string): string {
//   const raw = String(status || "Pending").trim().toLowerCase();
//   const matched = STATUS_OPTIONS.find((opt) => opt.toLowerCase() === raw);
//   return matched || "Pending";
// }

// export default function PatientQueuePage({
//   searchQuery = "",
// }: {
//   searchQuery?: string;
// }) {
//   const todayIso = useTodayIso();

//   const [patients, setPatients] = useState<QueuePatient[]>([]);
//   const [doctorEmail, setDoctorEmail] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
//   const [activeTab, setActiveTab] = useState<FilterTab>("All");
//   const [page, setPage] = useState(1);
//   const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);

//   const [viewingPatient, setViewingPatient] = useState<QueuePatient | null>(
//     null
//   );
//   const [loadingDetails, setLoadingDetails] = useState(false);

//   const [editingPatient, setEditingPatient] = useState<QueuePatient | null>(
//     null
//   );
//   const [editForm, setEditForm] = useState({
//     disease: "",
//     date: "",
//     time: "09:00 AM",
//     status: "Pending",
//   });
//   const [savingEdit, setSavingEdit] = useState(false);

//   if (prevSearchQuery !== searchQuery) {
//     setPrevSearchQuery(searchQuery);
//     setPage(1);
//   }

//   const fetchQueueData = useCallback(
//     async (signal?: AbortSignal) => {
//       let email = doctorEmail;
//       if (!email) {
//         try {
//           const sessionRes = await fetch("/api/auth/get-session", {
//             cache: "no-store",
//             signal,
//           });
//           if (sessionRes.ok) {
//             const sessionData = (await sessionRes.json()) as {
//               user?: { email?: string };
//             };
//             if (sessionData?.user?.email) {
//               email = sessionData.user.email.toLowerCase();
//               setDoctorEmail(email);
//             }
//           }
//         } catch {
//           // Ignore session errors in local/preview mode
//         }
//       }

//       const query = email ? `?doctorEmail=${encodeURIComponent(email)}` : "";
//       let list: QueuePatient[] = [];
//       let fetchedOk = false;

//       try {
//         const res = await fetch(`${API_URL}/appointments${query}`, {
//           cache: "no-store",
//           signal,
//         });
//         if (res.ok) {
//           fetchedOk = true;
//           list = extractArray(await res.json()) as QueuePatient[];
//         }
//       } catch (err) {
//         if (err instanceof DOMException && err.name === "AbortError") throw err;
//       }

//       if (list.length === 0) {
//         try {
//           const slotsRes = await fetch(`${API_URL}/slots${query}`, {
//             cache: "no-store",
//             signal,
//           });
//           if (slotsRes.ok) {
//             fetchedOk = true;
//             const rawSlots = extractArray(await slotsRes.json()) as Array<
//               QueuePatient & { patientName?: string }
//             >;
//             list = rawSlots
//               .filter((s) => Boolean(s.patientName || s.patientEmail))
//               .map((s) => ({
//                 ...s,
//                 disease: s.disease || s.department || "Consultation",
//                 time: s.time || s.startTime || "09:00 AM",
//               }));
//           }
//         } catch (err) {
//           if (err instanceof DOMException && err.name === "AbortError") throw err;
//         }
//       }

//       if (!fetchedOk && list.length === 0) {
//         throw new Error("Failed to load queue");
//       }

//       if (email) {
//         const mine = list.filter(
//           (item) =>
//             !item.doctorEmail ||
//             String(item.doctorEmail).toLowerCase() === email
//         );
//         if (mine.length > 0) list = mine;
//       }

//       return list;
//     },
//     [doctorEmail]
//   );

//   useEffect(() => {
//     const controller = new AbortController();
//     let active = true;

//     async function run() {
//       setLoading(true);
//       try {
//         const list = await fetchQueueData(controller.signal);
//         if (active && !controller.signal.aborted) {
//           setPatients(list);
//         }
//       } catch (err) {
//         if (err instanceof DOMException && err.name === "AbortError") return;
//         if (active && !controller.signal.aborted) {
//           toast.error("Could not load patient queue from API.");
//         }
//       } finally {
//         if (active && !controller.signal.aborted) {
//           setLoading(false);
//         }
//       }
//     }

//     void run();
//     return () => {
//       active = false;
//       controller.abort();
//     };
//   }, [fetchQueueData]);

//   const handleRefresh = async () => {
//     setRefreshing(true);
//     try {
//       const list = await fetchQueueData();
//       setPatients(list);
//     } catch {
//       toast.error("Could not refresh patient queue.");
//     } finally {
//       setRefreshing(false);
//     }
//   };

//   const handleTabChange = (tab: FilterTab) => {
//     setActiveTab(tab);
//     setPage(1);
//   };

//   const handleStatusChange = async (
//     patient: QueuePatient,
//     nextStatus: string,
//     successMsg = `Status updated to ${nextStatus}.`
//   ) => {
//     setUpdatingStatusId(patient._id);
//     try {
//       const res = await fetch(`${API_URL}/appointments/${patient._id}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ status: nextStatus }),
//       });
//       if (!res.ok) throw new Error("Status update failed");
//       setPatients((prev) =>
//         prev.map((p) =>
//           p._id === patient._id ? { ...p, status: nextStatus } : p
//         )
//       );
//       setViewingPatient((prev) =>
//         prev && prev._id === patient._id ? { ...prev, status: nextStatus } : prev
//       );
//       toast.success(successMsg);
//     } catch {
//       toast.error("Failed to update patient status.");
//     } finally {
//       setUpdatingStatusId(null);
//     }
//   };

//   const handleOpenViewModal = async (patient: QueuePatient) => {
//     setViewingPatient(patient);
//     setLoadingDetails(true);
//     try {
//       const res = await fetch(
//         `${API_URL}/appointments/${encodeURIComponent(patient._id)}`,
//         { cache: "no-store" }
//       );
//       if (res.ok) {
//         const fresh = extractRecord(await res.json());
//         if (fresh) {
//           setViewingPatient({ ...patient, ...fresh });
//         }
//       }
//     } catch {
//       // Keep existing row data if single-record endpoint isn't available
//     } finally {
//       setLoadingDetails(false);
//     }
//   };

//   const openEditModal = (patient: QueuePatient) => {
//     setEditingPatient(patient);
//     setEditForm({
//       disease: patient.disease || "General Checkup",
//       date: patient.date || todayIso,
//       time: patient.time || patient.startTime || "09:00 AM",
//       status: normalizeStatusOption(patient.status),
//     });
//   };

//   const handleSaveEdit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!editingPatient) return;
//     setSavingEdit(true);
//     try {
//       const res = await fetch(`${API_URL}/appointments/${editingPatient._id}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(editForm),
//       });
//       if (!res.ok) throw new Error("Update failed");
//       setPatients((prev) =>
//         prev.map((p) =>
//           p._id === editingPatient._id ? { ...p, ...editForm } : p
//         )
//       );
//       toast.success("Appointment updated.");
//       setEditingPatient(null);
//     } catch {
//       toast.error("Failed to update appointment.");
//     } finally {
//       setSavingEdit(false);
//     }
//   };

//   const stats = useMemo(() => {
//     const total = patients.length;
//     const today = todayIso
//       ? patients.filter((p) => String(p.date || "").startsWith(todayIso)).length
//       : 0;
//     const inQueue = patients.filter((p) => {
//       const s = String(p.status || "Pending").toLowerCase();
//       return s === "pending" || s === "approved" || s === "in consultation";
//     }).length;
//     return { total, today, inQueue };
//   }, [patients, todayIso]);

//   const filteredPatients = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     return patients.filter((p) => {
//       const statusLower = String(p.status || "Pending").toLowerCase();
//       const tabMatch =
//         activeTab === "All" ||
//         (activeTab === "Pending" && statusLower === "pending") ||
//         (activeTab === "In Consultation" && statusLower === "in consultation") ||
//         (activeTab === "Completed" && statusLower === "completed");

//       if (!tabMatch) return false;
//       if (!q) return true;
//       return [
//         p.patientName,
//         p.patientEmail,
//         p.disease,
//         p.mode,
//         p.status,
//       ]
//         .filter(Boolean)
//         .some((v) => String(v).toLowerCase().includes(q));
//     });
//   }, [patients, activeTab, searchQuery]);

//   const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
//   const safePage = Math.min(page, totalPages);
//   const paginatedPatients = useMemo(() => {
//     const start = (safePage - 1) * PAGE_SIZE;
//     return filteredPatients.slice(start, start + PAGE_SIZE);
//   }, [filteredPatients, safePage]);

//   const viewPhone =
//     viewingPatient?.contactPhone ||
//     viewingPatient?.patientPhone ||
//     viewingPatient?.phone ||
//     "N/A";

//   return (
//     <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
//       {/* Header Banner */}
//       <section
//         className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-7"
//         style={{
//           backgroundImage:
//             "linear-gradient(90deg, rgba(29,78,216,0.92) 0%, rgba(37,99,235,0.82) 55%, rgba(14,165,233,0.72) 100%), url('/HomePageBackground.png')",
//           backgroundSize: "cover",
//           backgroundPosition: "center",
//         }}
//       >
//         <div className="flex items-center gap-4">
//           <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
//             <Users className="h-7 w-7 text-white" />
//           </div>
//           <div>
//             <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
//               Patient Queue
//             </h1>
//             <p className="text-sm text-blue-50/90">
//               Manage your patient queue and appointments
//             </p>
//           </div>
//         </div>
//       </section>

//       {/* 3 Stat Cards */}
//       <section className="grid gap-4 sm:grid-cols-3">
//         <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
//           <div>
//             <p className="text-xs font-medium text-slate-500">Total Patients</p>
//             <p className="mt-1.5 text-3xl font-bold text-slate-900">
//               {loading ? "—" : stats.total}
//             </p>
//             <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
//               ↑ +15%
//             </span>
//           </div>
//           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
//             <CalendarCheck className="h-6 w-6" />
//           </div>
//         </div>

//         <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
//           <div>
//             <p className="text-xs font-medium text-slate-500">
//               Today&apos;s Patients
//             </p>
//             <p className="mt-1.5 text-3xl font-bold text-slate-900">
//               {loading ? "—" : stats.today}
//             </p>
//             <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
//               ↑ +8%
//             </span>
//           </div>
//           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
//             <Clock className="h-6 w-6" />
//           </div>
//         </div>

//         <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
//           <div>
//             <p className="text-xs font-medium text-slate-500">In Queue</p>
//             <p className="mt-1.5 text-3xl font-bold text-slate-900">
//               {loading ? "—" : stats.inQueue}
//             </p>
//             <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
//               <CheckCircle2 className="h-3 w-3" /> Active
//             </span>
//           </div>
//           <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
//             <Users className="h-6 w-6" />
//           </div>
//         </div>
//       </section>

//       {/* Queue Table Card */}
//       <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
//         <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//           <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
//             <Users className="h-4 w-4 text-blue-600" />
//             Patient Queue
//           </h2>

//           <div className="flex flex-wrap items-center gap-2">
//             {(
//               ["All", "Pending", "In Consultation", "Completed"] as FilterTab[]
//             ).map((tab) => {
//               const isActive = activeTab === tab;
//               return (
//                 <button
//                   key={tab}
//                   type="button"
//                   onClick={() => handleTabChange(tab)}
//                   className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
//                     isActive
//                       ? "bg-blue-600 text-white shadow-xs"
//                       : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
//                   }`}
//                 >
//                   {tab}
//                 </button>
//               );
//             })}

//             <button
//               type="button"
//               onClick={() => void handleRefresh()}
//               disabled={refreshing}
//               className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
//             >
//               <RefreshCw
//                 className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
//               />
//               Refresh
//             </button>
//           </div>
//         </div>

//         <div className="overflow-x-auto">
//           <table className="w-full min-w-[780px] text-left text-xs">
//             <thead>
//               <tr className="border-b border-slate-100 text-slate-500">
//                 <th className="py-3 font-semibold">#</th>
//                 <th className="py-3 font-semibold">Patient Name</th>
//                 <th className="py-3 font-semibold">Disease</th>
//                 <th className="py-3 font-semibold">
//                   Appointment Date &amp; Time
//                 </th>
//                 <th className="py-3 font-semibold">Consultation Type</th>
//                 <th className="py-3 font-semibold">Status</th>
//                 <th className="py-3 text-right font-semibold">Action</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-100">
//               {loading ? (
//                 <tr>
//                   <td colSpan={7} className="py-8 text-center text-slate-400">
//                     Loading patient queue...
//                   </td>
//                 </tr>
//               ) : paginatedPatients.length === 0 ? (
//                 <tr>
//                   <td colSpan={7} className="py-8 text-center text-slate-400">
//                     No patients found in this filter.
//                   </td>
//                 </tr>
//               ) : (
//                 paginatedPatients.map((patient, idx) => {
//                   const statusLower = String(
//                     patient.status || "Pending"
//                   ).toLowerCase();
//                   const rowNumber = (safePage - 1) * PAGE_SIZE + idx + 1;
//                   const currentOption = normalizeStatusOption(patient.status);

//                   return (
//                     <tr key={patient._id} className="hover:bg-slate-50/70">
//                       <td className="py-3.5 font-medium text-slate-500">
//                         {rowNumber}
//                       </td>
//                       <td className="py-3.5">
//                         <div className="flex items-center gap-2.5">
//                           {patient.patientImage ? (
//                             // eslint-disable-next-line @next/next/no-img-element
//                             <img
//                               src={patient.patientImage}
//                               alt={patient.patientName || "Patient"}
//                               className="h-8 w-8 rounded-full object-cover"
//                             />
//                           ) : (
//                             <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
//                               {(patient.patientName || "P")[0].toUpperCase()}
//                             </div>
//                           )}
//                           <span className="font-semibold text-slate-900">
//                             {patient.patientName || "Patient"}
//                           </span>
//                         </div>
//                       </td>
//                       <td className="py-3.5 text-slate-600">
//                         {patient.disease || patient.department || "General"}
//                       </td>
//                       <td className="py-3.5 text-slate-600">
//                         {formatDateTime(patient)}
//                       </td>
//                       <td className="py-3.5">
//                         <span
//                           className={`rounded-full px-2.5 py-0.5 font-semibold ${
//                             String(patient.mode || "Online").toLowerCase() ===
//                             "in-person"
//                               ? "bg-purple-50 text-purple-700"
//                               : "bg-blue-50 text-blue-700"
//                           }`}
//                         >
//                           {patient.mode || "Online"}
//                         </span>
//                       </td>
//                       <td className="py-3.5">
//                         <select
//                           aria-label={`Change status for ${patient.patientName || "patient"}`}
//                           value={currentOption}
//                           disabled={updatingStatusId === patient._id}
//                           onChange={(e) =>
//                             void handleStatusChange(
//                               patient,
//                               e.target.value,
//                               `Status updated to ${e.target.value}.`
//                             )
//                           }
//                           className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold outline-none transition disabled:cursor-not-allowed disabled:opacity-60 ${statusSelectStyle(
//                             currentOption
//                           )}`}
//                         >
//                           {STATUS_OPTIONS.map((opt) => (
//                             <option
//                               key={opt}
//                               value={opt}
//                               className="bg-white text-slate-800"
//                             >
//                               {opt}
//                             </option>
//                           ))}
//                         </select>
//                       </td>
//                       <td className="py-3.5 text-right">
//                         <div className="inline-flex items-center justify-end gap-1.5">
//                           <button
//                             type="button"
//                             onClick={() => void handleOpenViewModal(patient)}
//                             className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-blue-700 hover:bg-blue-100"
//                           >
//                             <Eye className="h-3.5 w-3.5" />
//                             View
//                           </button>

//                           {statusLower === "rejected" ||
//                           statusLower === "cancelled" ? (
//                             <button
//                               type="button"
//                               onClick={() =>
//                                 void handleStatusChange(
//                                   patient,
//                                   "Pending",
//                                   "Appointment moved to reschedule."
//                                 )
//                               }
//                               className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
//                             >
//                               <RotateCcw className="h-3.5 w-3.5" />
//                               Reschedule
//                             </button>
//                           ) : (
//                             <button
//                               type="button"
//                               onClick={() => openEditModal(patient)}
//                               className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-200"
//                             >
//                               <Pencil className="h-3.5 w-3.5" />
//                               Edit
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* Prev / Next Pagination Only */}
//         <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
//           <span>
//             Showing{" "}
//             {filteredPatients.length === 0
//               ? 0
//               : (safePage - 1) * PAGE_SIZE + 1}{" "}
//             to {Math.min(safePage * PAGE_SIZE, filteredPatients.length)} of{" "}
//             {filteredPatients.length} patients
//           </span>

//           <div className="flex items-center gap-1.5">
//             <button
//               type="button"
//               disabled={safePage <= 1}
//               onClick={() => setPage((p) => Math.max(1, p - 1))}
//               className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
//               aria-label="Previous page"
//             >
//               <ChevronLeft className="h-4 w-4" />
//             </button>
//             <button
//               type="button"
//               disabled={safePage >= totalPages}
//               onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
//               className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
//               aria-label="Next page"
//             >
//               <ChevronRight className="h-4 w-4" />
//             </button>
//           </div>
//         </div>
//       </section>

//       {/* View Modal */}
//       {viewingPatient && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
//           <div className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
//             <div className="flex items-center justify-between border-b border-slate-100 pb-3">
//               <h3 className="text-base font-bold text-slate-900">
//                 Patient Details
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setViewingPatient(null)}
//                 className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
//               >
//                 <X className="h-4 w-4" />
//               </button>
//             </div>

//             {loadingDetails ? (
//               <p className="py-4 text-xs text-slate-400">
//                 Fetching latest patient details...
//               </p>
//             ) : (
//               <div className="space-y-2 text-sm text-slate-700">
//                 <p>
//                   <strong>Name:</strong>{" "}
//                   {viewingPatient.patientName || "Patient"}
//                 </p>
//                 <p>
//                   <strong>Disease:</strong>{" "}
//                   {viewingPatient.disease || viewingPatient.department || "General"}
//                 </p>
//                 <p>
//                   <strong>Date &amp; Time:</strong>{" "}
//                   {formatDateTime(viewingPatient)}
//                 </p>
//                 <p>
//                   <strong>Consultation:</strong>{" "}
//                   {viewingPatient.mode || "Online"}
//                 </p>
//                 <p>
//                   <strong>Status:</strong>{" "}
//                   {viewingPatient.status || "Pending"}
//                 </p>
//                 <p>
//                   <strong>Email:</strong>{" "}
//                   {viewingPatient.patientEmail || "N/A"}
//                 </p>
//                 <p>
//                   <strong>Phone:</strong> {viewPhone}
//                 </p>
//                 <p>
//                   <strong>Booking Type:</strong>{" "}
//                   {viewingPatient.bookingType || "slot"}
//                 </p>
//                 <p>
//                   <strong>Fee:</strong>{" "}
//                   {typeof viewingPatient.fee === "number"
//                     ? `৳${viewingPatient.fee.toLocaleString("en-US")}`
//                     : "N/A"}
//                 </p>
//                 <p>
//                   <strong>Symptoms:</strong>{" "}
//                   {viewingPatient.symptoms || "N/A"}
//                 </p>
//                 <p>
//                   <strong>Medical History:</strong>{" "}
//                   {viewingPatient.medicalHistory || "N/A"}
//                 </p>
//                 {viewingPatient.notes && (
//                   <p>
//                     <strong>Notes:</strong> {viewingPatient.notes}
//                   </p>
//                 )}
//               </div>
//             )}

//             <div className="flex justify-end gap-2 pt-2">
//               {String(viewingPatient.status || "").toLowerCase() !==
//                 "completed" && (
//                 <button
//                   type="button"
//                   onClick={() => {
//                     void handleStatusChange(
//                       viewingPatient,
//                       "Completed",
//                       "Marked as completed."
//                     );
//                     setViewingPatient(null);
//                   }}
//                   className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
//                 >
//                   Mark Completed
//                 </button>
//               )}
//               <button
//                 type="button"
//                 onClick={() => setViewingPatient(null)}
//                 className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Edit Modal */}
//       {editingPatient && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
//           <form
//             onSubmit={(e) => void handleSaveEdit(e)}
//             className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
//           >
//             <div className="flex items-center justify-between border-b border-slate-100 pb-3">
//               <h3 className="text-base font-bold text-slate-900">
//                 Edit Appointment
//               </h3>
//               <button
//                 type="button"
//                 onClick={() => setEditingPatient(null)}
//                 className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
//               >
//                 <X className="h-4 w-4" />
//               </button>
//             </div>

//             <div>
//               <label className="mb-1 block text-xs font-semibold text-slate-600">
//                 Disease
//               </label>
//               <input
//                 type="text"
//                 required
//                 value={editForm.disease}
//                 onChange={(e) =>
//                   setEditForm((p) => ({ ...p, disease: e.target.value }))
//                 }
//                 className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
//               />
//             </div>

//             <div className="grid grid-cols-2 gap-3">
//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-600">
//                   Date
//                 </label>
//                 <input
//                   type="date"
//                   required
//                   value={editForm.date}
//                   onChange={(e) =>
//                     setEditForm((p) => ({ ...p, date: e.target.value }))
//                   }
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
//                 />
//               </div>
//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-600">
//                   Time
//                 </label>
//                 <input
//                   type="text"
//                   required
//                   value={editForm.time}
//                   onChange={(e) =>
//                     setEditForm((p) => ({ ...p, time: e.target.value }))
//                   }
//                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="mb-1 block text-xs font-semibold text-slate-600">
//                 Status
//               </label>
//               <select
//                 value={editForm.status}
//                 onChange={(e) =>
//                   setEditForm((p) => ({ ...p, status: e.target.value }))
//                 }
//                 className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
//               >
//                 {STATUS_OPTIONS.map((opt) => (
//                   <option key={opt} value={opt}>
//                     {opt}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="flex justify-end gap-2 pt-2">
//               <button
//                 type="button"
//                 onClick={() => setEditingPatient(null)}
//                 className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={savingEdit}
//                 className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
//               >
//                 {savingEdit ? "Saving..." : "Update"}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }







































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
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Pencil,
  RefreshCw,
  RotateCcw,
  Users,
  X,
} from "lucide-react";

interface QueuePatient {
  _id: string;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  contactPhone?: string;
  phone?: string;
  patientImage?: string;
  disease?: string;
  department?: string;
  symptoms?: string;
  medicalHistory?: string;
  bookingType?: string;
  fee?: number;
  date?: string;
  time?: string;
  startTime?: string;
  mode?: "Online" | "In-Person" | string;
  status?:
    | "Pending"
    | "Approved"
    | "Rejected"
    | "In Consultation"
    | "Completed"
    | string;
  paymentStatus?: string;
  payment_status?: string;
  paymentMethod?: string;
  transactionId?: string;
  transaction_id?: string;
  stripeSessionId?: string;
  doctorEmail?: string;
  notes?: string;
}

type FilterTab = "All" | "Pending" | "In Consultation" | "Completed";

const STATUS_OPTIONS = [
  "Pending",
  "Approved",
  "In Consultation",
  "Completed",
  "Rejected",
] as const;

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
const PAGE_SIZE = 6;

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
    if (Array.isArray(obj.appointments)) return obj.appointments;
    if (Array.isArray(obj.queue)) return obj.queue;
    if (Array.isArray(obj.slots)) return obj.slots;
  }
  return [];
}

function extractRecord(payload: unknown): QueuePatient | null {
  if (!payload || typeof payload !== "object") return null;
  const obj = payload as Record<string, unknown>;
  if (obj.data && typeof obj.data === "object") {
    return obj.data as QueuePatient;
  }
  if (obj.appointment && typeof obj.appointment === "object") {
    return obj.appointment as QueuePatient;
  }
  return payload as QueuePatient;
}

function formatDateTime(item: QueuePatient): string {
  const rawDate = item.date ? new Date(item.date) : null;
  const dateLabel =
    rawDate && !Number.isNaN(rawDate.getTime())
      ? rawDate.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : item.date || "N/A";
  const timeLabel = item.time || item.startTime || "09:00 AM";
  return `${dateLabel} • ${timeLabel}`;
}

function statusSelectStyle(status?: string): string {
  const s = String(status || "Pending").toLowerCase();
  if (s === "approved" || s === "completed") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s === "rejected" || s === "cancelled") {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  if (s === "in consultation" || s === "in_consultation") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function normalizeStatusOption(status?: string): string {
  const raw = String(status || "Pending").trim().toLowerCase();
  const matched = STATUS_OPTIONS.find((opt) => opt.toLowerCase() === raw);
  return matched || "Pending";
}

function getPaymentStatusLabel(
  item: QueuePatient
): "Paid" | "Cancel" | "Pending" {
  const apptStatus = String(item.status || "").toLowerCase();
  const raw = String(item.paymentStatus || item.payment_status || "")
    .trim()
    .toLowerCase();

  if (raw === "paid" || raw === "succeeded" || raw === "completed") {
    return "Paid";
  }
  if (
    raw === "cancelled" ||
    raw === "canceled" ||
    raw === "cancel" ||
    raw === "failed" ||
    apptStatus === "cancelled" ||
    apptStatus === "rejected"
  ) {
    return "Cancel";
  }
  return "Pending";
}

function getTransactionId(item: QueuePatient): string {
  return (
    item.transactionId || item.transaction_id || item.stripeSessionId || "N/A"
  );
}

export default function PatientQueuePage({
  searchQuery = "",
}: {
  searchQuery?: string;
}) {
  const todayIso = useTodayIso();

  const [patients, setPatients] = useState<QueuePatient[]>([]);
  const [doctorEmail, setDoctorEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [page, setPage] = useState(1);
  const [prevSearchQuery, setPrevSearchQuery] = useState(searchQuery);

  const [viewingPatient, setViewingPatient] = useState<QueuePatient | null>(
    null
  );
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [editingPatient, setEditingPatient] = useState<QueuePatient | null>(
    null
  );
  const [editForm, setEditForm] = useState({
    disease: "",
    date: "",
    time: "09:00 AM",
    status: "Pending",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  if (prevSearchQuery !== searchQuery) {
    setPrevSearchQuery(searchQuery);
    setPage(1);
  }

  const fetchQueueData = useCallback(
    async (signal?: AbortSignal) => {
      let email = doctorEmail;
      if (!email) {
        try {
          const sessionRes = await fetch("/api/auth/get-session", {
            cache: "no-store",
            signal,
          });
          if (sessionRes.ok) {
            const sessionData = (await sessionRes.json()) as {
              user?: { email?: string };
            };
            if (sessionData?.user?.email) {
              email = sessionData.user.email.toLowerCase();
              setDoctorEmail(email);
            }
          }
        } catch {
          // Ignore session errors in local/preview mode
        }
      }

      const query = email ? `?doctorEmail=${encodeURIComponent(email)}` : "";
      let list: QueuePatient[] = [];
      let fetchedOk = false;

      try {
        const res = await fetch(`${API_URL}/appointments${query}`, {
          cache: "no-store",
          signal,
        });
        if (res.ok) {
          fetchedOk = true;
          list = extractArray(await res.json()) as QueuePatient[];
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") throw err;
      }

      if (list.length === 0) {
        try {
          const slotsRes = await fetch(`${API_URL}/slots${query}`, {
            cache: "no-store",
            signal,
          });
          if (slotsRes.ok) {
            fetchedOk = true;
            const rawSlots = extractArray(await slotsRes.json()) as Array<
              QueuePatient & { patientName?: string }
            >;
            list = rawSlots
              .filter((s) => Boolean(s.patientName || s.patientEmail))
              .map((s) => ({
                ...s,
                disease: s.disease || s.department || "Consultation",
                time: s.time || s.startTime || "09:00 AM",
              }));
          }
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") throw err;
        }
      }

      if (!fetchedOk && list.length === 0) {
        throw new Error("Failed to load queue");
      }

      if (email) {
        const mine = list.filter(
          (item) =>
            !item.doctorEmail ||
            String(item.doctorEmail).toLowerCase() === email
        );
        if (mine.length > 0) list = mine;
      }

      return list;
    },
    [doctorEmail]
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function run() {
      setLoading(true);
      try {
        const list = await fetchQueueData(controller.signal);
        if (active && !controller.signal.aborted) {
          setPatients(list);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (active && !controller.signal.aborted) {
          toast.error("Could not load patient queue from API.");
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void run();
    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchQueueData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const list = await fetchQueueData();
      setPatients(list);
    } catch {
      toast.error("Could not refresh patient queue.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleTabChange = (tab: FilterTab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const handleStatusChange = async (
    patient: QueuePatient,
    nextStatus: string,
    successMsg = `Status updated to ${nextStatus}.`
  ) => {
    setUpdatingStatusId(patient._id);
    try {
      const res = await fetch(`${API_URL}/appointments/${patient._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Status update failed");
      setPatients((prev) =>
        prev.map((p) =>
          p._id === patient._id ? { ...p, status: nextStatus } : p
        )
      );
      setViewingPatient((prev) =>
        prev && prev._id === patient._id ? { ...prev, status: nextStatus } : prev
      );
      toast.success(successMsg);
    } catch {
      toast.error("Failed to update patient status.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleOpenViewModal = async (patient: QueuePatient) => {
    setViewingPatient(patient);
    setLoadingDetails(true);
    try {
      const res = await fetch(
        `${API_URL}/appointments/${encodeURIComponent(patient._id)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const fresh = extractRecord(await res.json());
        if (fresh) {
          setViewingPatient({ ...patient, ...fresh });
        }
      }
    } catch {
      // Keep existing row data if single-record endpoint isn't available
    } finally {
      setLoadingDetails(false);
    }
  };

  const openEditModal = (patient: QueuePatient) => {
    setEditingPatient(patient);
    setEditForm({
      disease: patient.disease || "General Checkup",
      date: patient.date || todayIso,
      time: patient.time || patient.startTime || "09:00 AM",
      status: normalizeStatusOption(patient.status),
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPatient) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`${API_URL}/appointments/${editingPatient._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) throw new Error("Update failed");
      setPatients((prev) =>
        prev.map((p) =>
          p._id === editingPatient._id ? { ...p, ...editForm } : p
        )
      );
      toast.success("Appointment updated.");
      setEditingPatient(null);
    } catch {
      toast.error("Failed to update appointment.");
    } finally {
      setSavingEdit(false);
    }
  };

  const stats = useMemo(() => {
    const total = patients.length;
    const today = todayIso
      ? patients.filter((p) => String(p.date || "").startsWith(todayIso)).length
      : 0;
    const inQueue = patients.filter((p) => {
      const s = String(p.status || "Pending").toLowerCase();
      return s === "pending" || s === "approved" || s === "in consultation";
    }).length;
    return { total, today, inQueue };
  }, [patients, todayIso]);

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return patients.filter((p) => {
      const statusLower = String(p.status || "Pending").toLowerCase();
      const tabMatch =
        activeTab === "All" ||
        (activeTab === "Pending" && statusLower === "pending") ||
        (activeTab === "In Consultation" && statusLower === "in consultation") ||
        (activeTab === "Completed" && statusLower === "completed");

      if (!tabMatch) return false;
      if (!q) return true;
      return [
        p.patientName,
        p.patientEmail,
        p.disease,
        p.mode,
        p.status,
        p.paymentStatus,
        p.transactionId,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [patients, activeTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPatients = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPatients.slice(start, start + PAGE_SIZE);
  }, [filteredPatients, safePage]);

  const viewPhone =
    viewingPatient?.contactPhone ||
    viewingPatient?.patientPhone ||
    viewingPatient?.phone ||
    "N/A";

  return (
    <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
      {/* Header Banner */}
      <section
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-7"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(29,78,216,0.92) 0%, rgba(37,99,235,0.82) 55%, rgba(14,165,233,0.72) 100%), url('/HomePageBackground.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
            <Users className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Patient Queue
            </h1>
            <p className="text-sm text-blue-50/90">
              Manage your patient queue and appointments
            </p>
          </div>
        </div>
      </section>

      {/* 3 Stat Cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Patients</p>
            <p className="mt-1.5 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.total}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              ↑ +15%
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <CalendarCheck className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Today&apos;s Patients
            </p>
            <p className="mt-1.5 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.today}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              ↑ +8%
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">In Queue</p>
            <p className="mt-1.5 text-3xl font-bold text-slate-900">
              {loading ? "—" : stats.inQueue}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              <CheckCircle2 className="h-3 w-3" /> Active
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
            <Users className="h-6 w-6" />
          </div>
        </div>
      </section>

      {/* Queue Table Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Users className="h-4 w-4 text-blue-600" />
            Patient Queue
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {(
              ["All", "Pending", "In Consultation", "Completed"] as FilterTab[]
            ).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleTabChange(tab)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  {tab}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-3 font-semibold">#</th>
                <th className="py-3 font-semibold">Patient Name</th>
                <th className="py-3 font-semibold">Disease</th>
                <th className="py-3 font-semibold">
                  Appointment Date &amp; Time
                </th>
                <th className="py-3 font-semibold">Consultation Type</th>
                <th className="py-3 font-semibold">Payment</th>
                <th className="py-3 font-semibold">Status</th>
                <th className="py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading patient queue...
                  </td>
                </tr>
              ) : paginatedPatients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No patients found in this filter.
                  </td>
                </tr>
              ) : (
                paginatedPatients.map((patient, idx) => {
                  const statusLower = String(
                    patient.status || "Pending"
                  ).toLowerCase();
                  const rowNumber = (safePage - 1) * PAGE_SIZE + idx + 1;
                  const currentOption = normalizeStatusOption(patient.status);
                  const payStatus = getPaymentStatusLabel(patient);
                  const txId = getTransactionId(patient);

                  return (
                    <tr key={patient._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 font-medium text-slate-500">
                        {rowNumber}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          {patient.patientImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={patient.patientImage}
                              alt={patient.patientName || "Patient"}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                              {(patient.patientName || "P")[0].toUpperCase()}
                            </div>
                          )}
                          <span className="font-semibold text-slate-900">
                            {patient.patientName || "Patient"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 text-slate-600">
                        {patient.disease || patient.department || "General"}
                      </td>
                      <td className="py-3.5 text-slate-600">
                        {formatDateTime(patient)}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            String(patient.mode || "Online").toLowerCase() ===
                            "in-person"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {patient.mode || "Online"}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <div className="space-y-0.5">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              payStatus === "Paid"
                                ? "bg-emerald-50 text-emerald-700"
                                : payStatus === "Cancel"
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {payStatus}
                          </span>
                          <div
                            className="max-w-[140px] truncate font-mono text-[10px] text-slate-500"
                            title={txId}
                          >
                            {txId}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <select
                          aria-label={`Change status for ${patient.patientName || "patient"}`}
                          value={currentOption}
                          disabled={updatingStatusId === patient._id}
                          onChange={(e) =>
                            void handleStatusChange(
                              patient,
                              e.target.value,
                              `Status updated to ${e.target.value}.`
                            )
                          }
                          className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold outline-none transition disabled:cursor-not-allowed disabled:opacity-60 ${statusSelectStyle(
                            currentOption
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
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleOpenViewModal(patient)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>

                          {statusLower === "rejected" ||
                          statusLower === "cancelled" ? (
                            <button
                              type="button"
                              onClick={() =>
                                void handleStatusChange(
                                  patient,
                                  "Pending",
                                  "Appointment moved to reschedule."
                                )
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Reschedule
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openEditModal(patient)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Prev / Next Pagination Only */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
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
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* View Modal */}
      {viewingPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Patient Details
              </h3>
              <button
                type="button"
                onClick={() => setViewingPatient(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loadingDetails ? (
              <p className="py-4 text-xs text-slate-400">
                Fetching latest patient details...
              </p>
            ) : (
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <strong>Name:</strong>{" "}
                  {viewingPatient.patientName || "Patient"}
                </p>
                <p>
                  <strong>Disease:</strong>{" "}
                  {viewingPatient.disease || viewingPatient.department || "General"}
                </p>
                <p>
                  <strong>Date &amp; Time:</strong>{" "}
                  {formatDateTime(viewingPatient)}
                </p>
                <p>
                  <strong>Consultation:</strong>{" "}
                  {viewingPatient.mode || "Online"}
                </p>
                <p>
                  <strong>Status:</strong> {viewingPatient.status || "Pending"}
                </p>
                <p className="flex items-center gap-2">
                  <strong>Payment Status:</strong>
                  {(() => {
                    const payStatus = getPaymentStatusLabel(viewingPatient);
                    const badgeClass =
                      payStatus === "Paid"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : payStatus === "Cancel"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-amber-50 text-amber-700 border-amber-200";
                    return (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                      >
                        {payStatus}
                      </span>
                    );
                  })()}
                </p>
                <p className="break-all">
                  <strong>Payment (Transaction ID):</strong>{" "}
                  <span className="font-mono text-xs text-slate-800">
                    {getTransactionId(viewingPatient)}
                  </span>
                </p>
                <p>
                  <strong>Email:</strong> {viewingPatient.patientEmail || "N/A"}
                </p>
                <p>
                  <strong>Phone:</strong> {viewPhone}
                </p>
                <p>
                  <strong>Booking Type:</strong>{" "}
                  {viewingPatient.bookingType || "slot"}
                </p>
                <p>
                  <strong>Fee:</strong>{" "}
                  {typeof viewingPatient.fee === "number"
                    ? `৳${viewingPatient.fee.toLocaleString("en-US")}`
                    : "N/A"}
                </p>
                <p>
                  <strong>Symptoms:</strong> {viewingPatient.symptoms || "N/A"}
                </p>
                <p>
                  <strong>Medical History:</strong>{" "}
                  {viewingPatient.medicalHistory || "N/A"}
                </p>
                {viewingPatient.notes && (
                  <p>
                    <strong>Notes:</strong> {viewingPatient.notes}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              {String(viewingPatient.status || "").toLowerCase() !==
                "completed" && (
                <button
                  type="button"
                  onClick={() => {
                    void handleStatusChange(
                      viewingPatient,
                      "Completed",
                      "Marked as completed."
                    );
                    setViewingPatient(null);
                  }}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Mark Completed
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewingPatient(null)}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <form
            onSubmit={(e) => void handleSaveEdit(e)}
            className="w-full max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Edit Appointment
              </h3>
              <button
                type="button"
                onClick={() => setEditingPatient(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Disease
              </label>
              <input
                type="text"
                required
                value={editForm.disease}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, disease: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={editForm.date}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, date: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Time
                </label>
                <input
                  type="text"
                  required
                  value={editForm.time}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, time: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Status
              </label>
              <select
                value={editForm.status}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, status: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPatient(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}