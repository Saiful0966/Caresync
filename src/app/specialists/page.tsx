



// "use client";

// import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
// import Link from "next/link";
// import toast from "react-hot-toast";
// import {
//   Search,
//   MapPin,
//   Building2,
//   Star,
//   Bookmark,
//   BadgeCheck,
//   RotateCcw,
//   SlidersHorizontal,
//   CalendarClock,
//   Video,
// } from "lucide-react";

// type ConsultationMode = "In-Person" | "Online";

// interface DoctorRecord {
//   _id: string;
//   name?: string;
//   email?: string;
//   role?: string;
//   image?: string;
//   department?: string;
//   specialization?: string;
//   specialty?: string;
//   clinic?: string;
//   hospital?: string;
//   city?: string;
//   location?: string;
//   experienceYears?: number;
//   experience?: string | number;
//   rating?: number;
//   reviewsCount?: number;
//   availability?: string;
//   fee?: number;
//   consultationFee?: number;
//   verificationStatus?: string;
//   status?: string;
//   verified?: boolean;
// }

// interface SlotRecord {
//   _id: string;
//   doctorId?: string;
//   doctorEmail?: string;
//   fee?: number;
//   mode?: string;
//   status?: string;
//   date?: string;
//   createdAt?: string;
// }

// interface WishlistApiItem {
//   _id?: string;
//   doctorId?: string;
// }

// interface DoctorModeSummary {
//   fee: number;
//   availableCount: number;
// }

// interface DoctorSlotStats {
//   availableCount: number;
//   modes: ConsultationMode[];
//   byMode: Partial<Record<ConsultationMode, DoctorModeSummary>>;
// }

// type SortOption = "top_rated" | "fee_asc" | "fee_desc" | "experience_desc";

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// ).replace(/\/+$/, "");
// const SAVED_STORAGE_KEY = "caresync_saved_specialists";
// const EMPTY_SAVED_SNAPSHOT = "[]";
// const listeners = new Set<() => void>();

// function notifySavedListeners() {
//   listeners.forEach((listener) => listener());
// }

// function subscribeSavedStorage(listener: () => void) {
//   listeners.add(listener);
//   const onStorage = (event: StorageEvent) => {
//     if (event.key === SAVED_STORAGE_KEY) {
//       listener();
//     }
//   };
//   window.addEventListener("storage", onStorage);
//   return () => {
//     listeners.delete(listener);
//     window.removeEventListener("storage", onStorage);
//   };
// }

// function getSavedSnapshot(): string {
//   try {
//     return localStorage.getItem(SAVED_STORAGE_KEY) || EMPTY_SAVED_SNAPSHOT;
//   } catch {
//     return EMPTY_SAVED_SNAPSHOT;
//   }
// }

// function getServerSavedSnapshot(): string {
//   return EMPTY_SAVED_SNAPSHOT;
// }

// function writeSavedIdsToStorage(ids: string[]) {
//   const unique = Array.from(new Set(ids.map((item) => String(item))));
//   try {
//     localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(unique));
//   } catch {
//     // Ignore storage errors
//   }
//   notifySavedListeners();
// }

// function parseSavedIds(snapshot: string): string[] {
//   try {
//     const parsed: unknown = JSON.parse(snapshot);
//     return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
//   } catch {
//     return [];
//   }
// }

// function normalizeMode(raw?: string): ConsultationMode {
//   const val = String(raw || "")
//     .trim()
//     .toLowerCase();
//   if (
//     val.includes("person") ||
//     val.includes("clinic") ||
//     val.includes("offline")
//   ) {
//     return "In-Person";
//   }
//   return "Online";
// }

// function getExperienceYears(doc: DoctorRecord): number {
//   if (typeof doc.experienceYears === "number") return doc.experienceYears;
//   const parsed = parseInt(String(doc.experience ?? "5"), 10);
//   return Number.isNaN(parsed) ? 5 : parsed;
// }

// function extractArray(payload: unknown): unknown[] {
//   if (Array.isArray(payload)) return payload;
//   if (payload && typeof payload === "object") {
//     const obj = payload as Record<string, unknown>;
//     if (Array.isArray(obj.data)) return obj.data;
//     if (Array.isArray(obj.doctors)) return obj.doctors;
//     if (Array.isArray(obj.users)) return obj.users;
//     if (Array.isArray(obj.slots)) return obj.slots;
//     if (Array.isArray(obj.wishlist)) return obj.wishlist;
//   }
//   return [];
// }

// function getMinFeeForDoctor(
//   doc: DoctorRecord,
//   stats?: DoctorSlotStats
// ): number {
//   const modeFees = Object.values(stats?.byMode ?? {})
//     .map((m) => Number(m?.fee))
//     .filter((f) => Number.isFinite(f) && f > 0);

//   if (modeFees.length > 0) return Math.min(...modeFees);

//   const fallback = Number(doc.consultationFee ?? doc.fee ?? 0);
//   return Number.isFinite(fallback) && fallback > 0 ? fallback : 0;
// }

// export default function SpecialistsDirectoryPage() {
//   const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
//   const [slots, setSlots] = useState<SlotRecord[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [userEmail, setUserEmail] = useState("");
//   const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
//   const [selectedModeByDoctor, setSelectedModeByDoctor] = useState<
//     Record<string, ConsultationMode>
//   >({});

//   const [searchQuery, setSearchQuery] = useState("");
//   const [department, setDepartment] = useState("All");
//   const [modeFilter, setModeFilter] = useState<"All" | ConsultationMode>("All");
//   const [locationQuery, setLocationQuery] = useState("");
//   const [minFee, setMinFee] = useState("");
//   const [maxFee, setMaxFee] = useState("");
//   const [sortBy, setSortBy] = useState<SortOption>("top_rated");
//   const [onlySaved, setOnlySaved] = useState(false);

//   const savedSnapshot = useSyncExternalStore(
//     subscribeSavedStorage,
//     getSavedSnapshot,
//     getServerSavedSnapshot
//   );
//   const savedIds = useMemo(() => parseSavedIds(savedSnapshot), [savedSnapshot]);

//   const [savingDoctorId, setSavingDoctorId] = useState<string | null>(null);
//   const [page, setPage] = useState(1);
//   const pageSize = 6;

//   useEffect(() => {
//     const controller = new AbortController();

//     async function loadDirectory() {
//       try {
//         let email = "";
//         try {
//           const sessionRes = await fetch("/api/auth/get-session", {
//             cache: "no-store",
//             signal: controller.signal,
//           });
//           if (sessionRes.ok) {
//             const sessionData = (await sessionRes.json()) as {
//               user?: { email?: string };
//             };
//             email = String(sessionData?.user?.email || "").trim().toLowerCase();
//             if (!controller.signal.aborted) {
//               setUserEmail(email);
//             }
//           }
//         } catch {
//           // ignore session errors
//         }

//         const [doctorsRes, slotsRes, wishlistRes] = await Promise.all([
//           fetch(`${API_URL}/doctors`, {
//             cache: "no-store",
//             signal: controller.signal,
//           }),
//           fetch(`${API_URL}/slots`, {
//             cache: "no-store",
//             signal: controller.signal,
//           }),
//           email
//             ? fetch(
//                 `${API_URL}/wishlist?email=${encodeURIComponent(email)}`,
//                 {
//                   cache: "no-store",
//                   signal: controller.signal,
//                 }
//               ).catch(() => null)
//             : Promise.resolve(null),
//         ]);

//         if (!doctorsRes.ok) throw new Error("Failed to fetch specialists");
//         const doctorsList = extractArray(
//           await doctorsRes.json()
//         ) as DoctorRecord[];

//         let slotsList: SlotRecord[] = [];
//         if (slotsRes.ok) {
//           slotsList = extractArray(await slotsRes.json()) as SlotRecord[];
//         }

//         if (slotsList.length === 0) {
//           const schedRes = await fetch(`${API_URL}/doctor-schedules`, {
//             cache: "no-store",
//             signal: controller.signal,
//           }).catch(() => null);
//           if (schedRes && schedRes.ok) {
//             slotsList = extractArray(await schedRes.json()) as SlotRecord[];
//           }
//         }

//         if (!controller.signal.aborted) {
//           setDoctors(doctorsList);
//           setSlots(slotsList);

//           if (wishlistRes && wishlistRes.ok) {
//             const wishlistItems = extractArray(
//               await wishlistRes.json()
//             ) as WishlistApiItem[];
//             const dbIds = wishlistItems
//               .map((item) => String(item.doctorId || "").trim())
//               .filter(Boolean);
//             writeSavedIdsToStorage(dbIds);
//           }
//         }
//       } catch (err) {
//         if (err instanceof DOMException && err.name === "AbortError") return;
//         if (!controller.signal.aborted) {
//           toast.error("Could not load specialists directory.", {
//             id: "specialists-fetch-error",
//           });
//         }
//       } finally {
//         if (!controller.signal.aborted) {
//           setLoading(false);
//         }
//       }
//     }

//     void loadDirectory();
//     return () => controller.abort();
//   }, []);

//   const slotStatsByKey = useMemo(() => {
//     const map: Record<string, DoctorSlotStats> = {};

//     const ensureEntry = (key: string) => {
//       if (!map[key]) {
//         map[key] = { availableCount: 0, modes: [], byMode: {} };
//       }
//       return map[key];
//     };

//     for (const slot of slots) {
//       const status = String(slot.status || "").toLowerCase();
//       if (status === "rejected" || status === "cancelled") continue;

//       const isAvailable =
//         status === "available" ||
//         status === "approved" ||
//         status === "open" ||
//         status === "pending";

//       const mode = normalizeMode(slot.mode);
//       const feeNum = Number(slot.fee);
//       const hasValidFee = Number.isFinite(feeNum) && feeNum > 0;

//       const keys = [
//         String(slot.doctorId || "")
//           .trim()
//           .toLowerCase(),
//         String(slot.doctorEmail || "")
//           .trim()
//           .toLowerCase(),
//       ].filter(Boolean);

//       for (const key of keys) {
//         const entry = ensureEntry(key);
//         if (isAvailable) entry.availableCount += 1;
//         if (!entry.modes.includes(mode)) entry.modes.push(mode);

//         const prevMode = entry.byMode[mode];
//         entry.byMode[mode] = {
//           fee: hasValidFee
//             ? prevMode?.fee
//               ? Math.min(prevMode.fee, feeNum)
//               : feeNum
//             : (prevMode?.fee ?? 0),
//           availableCount:
//             (prevMode?.availableCount ?? 0) + (isAvailable ? 1 : 0),
//         };
//       }
//     }

//     return map;
//   }, [slots]);

//   const getDoctorSlotStats = (doc: DoctorRecord): DoctorSlotStats | undefined => {
//     const byId = slotStatsByKey[String(doc._id || "").trim().toLowerCase()];
//     const byEmail =
//       slotStatsByKey[String(doc.email || "").trim().toLowerCase()];
//     if (!byId && !byEmail) return undefined;
//     if (byId && !byEmail) return byId;
//     if (!byId && byEmail) return byEmail;

//     const mergedByMode: Partial<Record<ConsultationMode, DoctorModeSummary>> = {};
//     for (const mode of ["Online", "In-Person"] as ConsultationMode[]) {
//       const m1 = byId?.byMode[mode];
//       const m2 = byEmail?.byMode[mode];
//       if (m1 || m2) {
//         const fees = [m1?.fee, m2?.fee].filter(
//           (f): f is number => typeof f === "number" && f > 0
//         );
//         mergedByMode[mode] = {
//           fee: fees.length > 0 ? Math.min(...fees) : 0,
//           availableCount: Math.max(
//             m1?.availableCount ?? 0,
//             m2?.availableCount ?? 0
//           ),
//         };
//       }
//     }

//     return {
//       availableCount: Math.max(
//         byId?.availableCount ?? 0,
//         byEmail?.availableCount ?? 0
//       ),
//       modes: Array.from(
//         new Set([...(byId?.modes ?? []), ...(byEmail?.modes ?? [])])
//       ),
//       byMode: mergedByMode,
//     };
//   };

//   const activeDoctors = useMemo(() => {
//     return doctors.filter((doc) => {
//       const st = String(doc.status || "").toLowerCase();
//       const v = String(doc.verificationStatus || "").toLowerCase();
//       if (["suspended", "rejected", "inactive"].includes(st)) return false;
//       if (v === "rejected") return false;
//       return true;
//     });
//   }, [doctors]);

//   const departments = useMemo(() => {
//     const set = new Set<string>();
//     for (const doc of activeDoctors) {
//       const dept = doc.department || doc.specialization || doc.specialty;
//       if (dept) set.add(dept);
//     }
//     return ["All", ...Array.from(set)];
//   }, [activeDoctors]);

//   const filteredSpecialists = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     const loc = locationQuery.trim().toLowerCase();
//     const min = minFee.trim() ? Number(minFee) : null;
//     const max = maxFee.trim() ? Number(maxFee) : null;

//     const list = activeDoctors.filter((doc) => {
//       const dept = doc.department || doc.specialization || doc.specialty || "";
//       const clinic = doc.clinic || doc.hospital || "CareSync Telehealth Hub";
//       const city = doc.city || doc.location || "Dhaka";
//       const stats = getDoctorSlotStats(doc);
//       const fee = getMinFeeForDoctor(doc, stats);

//       if (onlySaved && !savedIds.includes(doc._id)) return false;
//       if (department !== "All" && dept !== department) return false;
//       if (modeFilter !== "All" && !(stats?.modes ?? []).includes(modeFilter)) {
//         return false;
//       }
//       if (loc && !city.toLowerCase().includes(loc)) return false;
//       if (min !== null && !Number.isNaN(min) && fee < min) return false;
//       if (max !== null && !Number.isNaN(max) && fee > max) return false;

//       if (!q) return true;
//       return (
//         String(doc.name || "").toLowerCase().includes(q) ||
//         dept.toLowerCase().includes(q) ||
//         clinic.toLowerCase().includes(q) ||
//         city.toLowerCase().includes(q)
//       );
//     });

//     return [...list].sort((a, b) => {
//       const feeA = getMinFeeForDoctor(a, getDoctorSlotStats(a));
//       const feeB = getMinFeeForDoctor(b, getDoctorSlotStats(b));

//       if (sortBy === "fee_asc") return feeA - feeB;
//       if (sortBy === "fee_desc") return feeB - feeA;
//       if (sortBy === "experience_desc") {
//         return getExperienceYears(b) - getExperienceYears(a);
//       }
//       return Number(b.rating ?? 4.8) - Number(a.rating ?? 4.8);
//     });
//   }, [
//     activeDoctors,
//     searchQuery,
//     department,
//     modeFilter,
//     locationQuery,
//     minFee,
//     maxFee,
//     onlySaved,
//     savedIds,
//     sortBy,
//     slotStatsByKey,
//   ]);

//   const totalPages = Math.max(
//     1,
//     Math.ceil(filteredSpecialists.length / pageSize)
//   );
//   const safePage = Math.min(page, totalPages);
//   const paginatedSpecialists = useMemo(() => {
//     const start = (safePage - 1) * pageSize;
//     return filteredSpecialists.slice(start, start + pageSize);
//   }, [filteredSpecialists, safePage]);

//   const toggleSave = async (doc: DoctorRecord) => {
//     const doctorId = doc._id;
//     if (!doctorId || savingDoctorId === doctorId) return;

//     const exists = savedIds.includes(doctorId);
//     const next = exists
//       ? savedIds.filter((id) => id !== doctorId)
//       : [...savedIds, doctorId];

//     setSavingDoctorId(doctorId);
//     writeSavedIdsToStorage(next);

//     if (userEmail) {
//       try {
//         const dept =
//           doc.department || doc.specialization || doc.specialty || "Specialist";
//         const city = doc.city || doc.location || "Dhaka, Bangladesh";
//         const res = await fetch(`${API_URL}/wishlist`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             userEmail,
//             email: userEmail,
//             doctorId,
//             doctorName: doc.name || "Doctor",
//             specialization: dept,
//             rating: doc.rating ?? 4.8,
//             reviewsCount: doc.reviewsCount ?? 0,
//             availability: doc.availability || "Available Today",
//             location: city,
//             doctorImage: doc.image || "",
//           }),
//         });
//         if (!res.ok) throw new Error("Failed to sync wishlist");
//       } catch {
//         toast.error("Saved locally, but could not sync with server.", {
//           id: `bookmark-sync-${doctorId}`,
//         });
//       }
//     }

//     toast.success(
//       exists ? "Removed from saved specialists." : "Saved specialist.",
//       { id: `bookmark-${doctorId}` }
//     );
//     setSavingDoctorId(null);
//   };

//   const resetFilters = () => {
//     setSearchQuery("");
//     setDepartment("All");
//     setModeFilter("All");
//     setLocationQuery("");
//     setMinFee("");
//     setMaxFee("");
//     setSortBy("top_rated");
//     setOnlySaved(false);
//     setPage(1);
//   };

//   return (
//     <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
//       <section className="space-y-2">
//         <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
//           <BadgeCheck className="h-3.5 w-3.5" />
//           Verified Specialist Directory
//         </span>
//         <h1 className="text-3xl font-bold tracking-tight text-slate-900">
//           Find Medical Specialists
//         </h1>
//         <p className="text-sm text-slate-500">
//           Filter verified doctors by department, location, mode, and consultation
//           fee with live slot booking.
//         </p>
//       </section>

//       <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
//         <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
//           <div className="lg:col-span-3">
//             <label className="mb-1 block text-xs font-semibold text-slate-600">
//               Search Specialist / Clinic
//             </label>
//             <div className="relative">
//               <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//               <input
//                 type="text"
//                 value={searchQuery}
//                 onChange={(e) => {
//                   setSearchQuery(e.target.value);
//                   setPage(1);
//                 }}
//                 placeholder="Name, specialty, clinic..."
//                 className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-[#2563EB]"
//               />
//             </div>
//           </div>

//           <div className="lg:col-span-2">
//             <label className="mb-1 block text-xs font-semibold text-slate-600">
//               Department
//             </label>
//             <select
//               value={department}
//               onChange={(e) => {
//                 setDepartment(e.target.value);
//                 setPage(1);
//               }}
//               className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2563EB]"
//             >
//               {departments.map((dept) => (
//                 <option key={dept} value={dept}>
//                   {dept === "All" ? "All Departments" : dept}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="lg:col-span-2">
//             <label className="mb-1 block text-xs font-semibold text-slate-600">
//               Mode
//             </label>
//             <select
//               value={modeFilter}
//               onChange={(e) => {
//                 setModeFilter(e.target.value as "All" | ConsultationMode);
//                 setPage(1);
//               }}
//               className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2563EB]"
//             >
//               <option value="All">All Modes</option>
//               <option value="Online">Online</option>
//               <option value="In-Person">In-Person</option>
//             </select>
//           </div>

//           <div className="lg:col-span-2">
//             <label className="mb-1 block text-xs font-semibold text-slate-600">
//               Location / City
//             </label>
//             <div className="relative">
//               <MapPin className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
//               <input
//                 type="text"
//                 value={locationQuery}
//                 onChange={(e) => {
//                   setLocationQuery(e.target.value);
//                   setPage(1);
//                 }}
//                 placeholder="e.g. Dhaka"
//                 className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-2.5 pl-8 text-sm outline-none focus:border-[#2563EB]"
//               />
//             </div>
//           </div>

//           <div className="grid grid-cols-2 gap-2 lg:col-span-2">
//             <div>
//               <label className="mb-1 block text-xs font-semibold text-slate-600">
//                 Min Fee
//               </label>
//               <input
//                 type="number"
//                 min={0}
//                 value={minFee}
//                 onChange={(e) => {
//                   setMinFee(e.target.value);
//                   setPage(1);
//                 }}
//                 placeholder="500"
//                 className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm outline-none focus:border-[#2563EB]"
//               />
//             </div>
//             <div>
//               <label className="mb-1 block text-xs font-semibold text-slate-600">
//                 Max Fee
//               </label>
//               <input
//                 type="number"
//                 min={0}
//                 value={maxFee}
//                 onChange={(e) => {
//                   setMaxFee(e.target.value);
//                   setPage(1);
//                 }}
//                 placeholder="2500"
//                 className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm outline-none focus:border-[#2563EB]"
//               />
//             </div>
//           </div>

//           <div className="flex items-end gap-2 lg:col-span-1">
//             <button
//               type="button"
//               onClick={resetFilters}
//               title="Reset filters"
//               className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
//             >
//               <RotateCcw className="h-4 w-4" />
//             </button>
//           </div>
//         </div>

//         <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
//           <button
//             type="button"
//             onClick={() => {
//               setOnlySaved((prev) => !prev);
//               setPage(1);
//             }}
//             className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${
//               onlySaved
//                 ? "bg-blue-50 text-[#2563EB] ring-1 ring-blue-200"
//                 : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//             }`}
//           >
//             <Bookmark className="h-3.5 w-3.5" />
//             Saved ({savedIds.length})
//           </button>

//           <div className="flex items-center gap-2">
//             <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
//             <select
//               value={sortBy}
//               onChange={(e) => setSortBy(e.target.value as SortOption)}
//               className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 outline-none focus:border-[#2563EB]"
//             >
//               <option value="top_rated">Top Rated</option>
//               <option value="fee_asc">Fee: Low to High</option>
//               <option value="fee_desc">Fee: High to Low</option>
//               <option value="experience_desc">Most Experienced</option>
//             </select>
//           </div>
//         </div>
//       </section>

//       <section className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
//         <p>
//           Showing{" "}
//           <span className="font-semibold text-slate-900">
//             {filteredSpecialists.length}
//           </span>{" "}
//           of{" "}
//           <span className="font-semibold text-slate-900">
//             {activeDoctors.length}
//           </span>{" "}
//           verified specialists
//         </p>
//         <p className="text-xs text-slate-500">
//           Page {safePage} of {totalPages}
//         </p>
//       </section>

//       {loading ? (
//         <section className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
//           {Array.from({ length: 6 }).map((_, idx) => (
//             <div
//               key={idx}
//               className="h-[380px] animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
//             />
//           ))}
//         </section>
//       ) : paginatedSpecialists.length === 0 ? (
//         <section className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
//           <h2 className="text-base font-bold text-slate-900">
//             No specialists match your filters
//           </h2>
//           <p className="mt-1 text-sm text-slate-500">
//             Try clearing your search text, fee range, or department filter.
//           </p>
//           <button
//             type="button"
//             onClick={resetFilters}
//             className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
//           >
//             <RotateCcw className="h-4 w-4" />
//             Reset Filters
//           </button>
//         </section>
//       ) : (
//         <section className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
//           {paginatedSpecialists.map((doc) => {
//             const dept =
//               doc.department || doc.specialization || doc.specialty || "General";
//             const clinic =
//               doc.clinic || doc.hospital || "CareSync Telehealth Hub";
//             const city = doc.city || doc.location || "Dhaka";
//             const exp = getExperienceYears(doc);
//             const rating = Number(doc.rating ?? 4.9).toFixed(1);
//             const stats = getDoctorSlotStats(doc);
//             const isSaved = savedIds.includes(doc._id);
//             const imgBroken = Boolean(brokenImages[doc._id]);

//             const modes = stats?.modes ?? [];
//             const fallbackFee = Number(doc.consultationFee ?? doc.fee ?? 0);
//             const activeMode =
//               selectedModeByDoctor[doc._id] &&
//               modes.includes(selectedModeByDoctor[doc._id])
//                 ? selectedModeByDoctor[doc._id]
//                 : (modes[0] ?? "Online");

//             return (
//               <article
//                 key={doc._id}
//                 className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
//               >
//                 <div className="relative h-52 w-full overflow-hidden bg-slate-100">
//                   {doc.image && !imgBroken ? (
//                     <img
//                       src={doc.image}
//                       alt={doc.name || "Specialist"}
//                       onError={() =>
//                         setBrokenImages((prev) => ({ ...prev, [doc._id]: true }))
//                       }
//                       className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
//                     />
//                   ) : (
//                     <div className="flex h-full w-full items-center justify-center bg-blue-50 text-4xl font-bold text-[#2563EB]">
//                       {(doc.name || "D")[0]}
//                     </div>
//                   )}

//                   <div className="absolute top-3 left-3 flex items-center gap-1.5">
//                     <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-2xs">
//                       {dept}
//                     </span>
//                     <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs">
//                       <BadgeCheck className="h-3 w-3" />
//                       Verified
//                     </span>
//                   </div>

//                   <button
//                     type="button"
//                     disabled={savingDoctorId === doc._id}
//                     onClick={() => void toggleSave(doc)}
//                     aria-label={isSaved ? "Remove bookmark" : "Save specialist"}
//                     className={`absolute top-3 right-3 cursor-pointer rounded-full p-2 shadow-2xs transition disabled:opacity-60 ${
//                       isSaved
//                         ? "bg-[#2563EB] text-white"
//                         : "bg-white/95 text-slate-600 hover:text-[#2563EB]"
//                     }`}
//                   >
//                     <Bookmark
//                       className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
//                     />
//                   </button>
//                 </div>

//                 <div className="flex flex-1 flex-col justify-between p-5">
//                   <div>
//                     <div className="flex items-start justify-between gap-2">
//                       <h2 className="text-lg font-bold text-slate-900">
//                         {doc.name || "Dr. Specialist"}
//                       </h2>
//                       <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
//                         <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
//                         {rating}
//                       </span>
//                     </div>

//                     <p className="mt-0.5 text-xs font-medium text-slate-500">
//                       {doc.specialization || dept}
//                     </p>

//                     <div className="mt-3 space-y-1.5 text-xs text-slate-600">
//                       <div className="flex items-center gap-2">
//                         <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
//                         <span className="truncate">{clinic}</span>
//                       </div>
//                       <div className="flex items-center justify-between gap-2">
//                         <span className="flex items-center gap-2">
//                           <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
//                           {city} · {exp} yrs exp
//                         </span>
//                         {stats && stats.availableCount > 0 && (
//                           <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
//                             <CalendarClock className="h-3.5 w-3.5" />
//                             {stats.availableCount} slots
//                           </span>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
//                     <div className="flex flex-wrap items-center gap-1.5">
//                       {modes.length > 0 ? (
//                         modes.map((mode) => {
//                           const modeFee = stats?.byMode[mode]?.fee || fallbackFee;
//                           const isSelected = activeMode === mode;

//                           return (
//                             <button
//                               key={mode}
//                               type="button"
//                               onClick={() =>
//                                 setSelectedModeByDoctor((prev) => ({
//                                   ...prev,
//                                   [doc._id]: mode,
//                                 }))
//                               }
//                               className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
//                                 isSelected
//                                   ? "border-teal-700 bg-teal-50 text-teal-800 ring-1 ring-teal-700/20"
//                                   : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
//                               }`}
//                             >
//                               {mode === "Online" ? (
//                                 <Video className="h-3.5 w-3.5 text-teal-700" />
//                               ) : (
//                                 <Building2 className="h-3.5 w-3.5 text-slate-600" />
//                               )}
//                               <span>{mode}</span>
//                               {modeFee > 0 && (
//                                 <span className="font-bold text-slate-900">
//                                   · ৳{modeFee.toLocaleString("en-US")}
//                                 </span>
//                               )}
//                             </button>
//                           );
//                         })
//                       ) : (
//                         <span className="text-sm font-bold text-slate-900">
//                           {fallbackFee > 0
//                             ? `৳${fallbackFee.toLocaleString("en-US")}`
//                             : "Fee on request"}
//                         </span>
//                       )}
//                     </div>

//                     <Link
//                       href={`/specialists/${doc._id}?mode=${encodeURIComponent(
//                         activeMode.toLowerCase()
//                       )}`}
//                       className="shrink-0 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
//                     >
//                       View &amp; Book
//                     </Link>
//                   </div>
//                 </div>
//               </article>
//             );
//           })}
//         </section>
//       )}

//       {totalPages > 1 && (
//         <section className="mt-8 flex items-center justify-center gap-2">
//           <button
//             type="button"
//             disabled={safePage <= 1}
//             onClick={() => setPage((p) => Math.max(1, p - 1))}
//             className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
//           >
//             Previous
//           </button>

//           {Array.from({ length: totalPages }).map((_, idx) => {
//             const pNum = idx + 1;
//             return (
//               <button
//                 key={pNum}
//                 type="button"
//                 onClick={() => setPage(pNum)}
//                 className={`h-9 w-9 cursor-pointer rounded-xl text-xs font-semibold ${
//                   safePage === pNum
//                     ? "bg-[#2563EB] text-white"
//                     : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
//                 }`}
//               >
//                 {pNum}
//               </button>
//             );
//           })}

//           <button
//             type="button"
//             disabled={safePage >= totalPages}
//             onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
//             className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
//           >
//             Next
//           </button>
//         </section>
//       )}
//     </main>
//   );
// }





"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Search,
  MapPin,
  Building2,
  Star,
  Bookmark,
  BadgeCheck,
  RotateCcw,
  SlidersHorizontal,
  CalendarClock,
  Video,
} from "lucide-react";

type ConsultationMode = "In-Person" | "Online";

interface DoctorFees {
  online?: number | null;
  inPerson?: number | null;
}

interface DoctorRecord {
  _id: string;
  name?: string;
  fullName?: string;
  email?: string;
  role?: string;
  image?: string;
  avatarUrl?: string;
  department?: string;
  specialization?: string;
  specialty?: string;
  primarySpecialty?: string;
  clinic?: string;
  hospital?: string;
  city?: string;
  location?: string;
  experienceYears?: number;
  experience?: string | number;
  rating?: number;
  reviewsCount?: number;
  availability?: string;
  fee?: number;
  consultationFee?: number;
  onlineFee?: number | null;
  onlineVideoFee?: number | null;
  videoFee?: number | null;
  inClinicFee?: number | null;
  clinicFee?: number | null;
  inPersonFee?: number | null;
  fees?: DoctorFees;
  verificationStatus?: string;
  status?: string;
  verified?: boolean;
}

interface SlotRecord {
  _id: string;
  doctorId?: string;
  doctorEmail?: string;
  fee?: number;
  mode?: string;
  status?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  createdAt?: string;
}

interface WishlistApiItem {
  _id?: string;
  doctorId?: string;
}

interface DoctorModeSummary {
  fee: number;
  availableCount: number;
}

interface DoctorSlotStats {
  availableCount: number;
  modes: ConsultationMode[];
  byMode: Partial<Record<ConsultationMode, DoctorModeSummary>>;
}

type SortOption = "top_rated" | "fee_asc" | "fee_desc" | "experience_desc";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
const SAVED_STORAGE_KEY = "caresync_saved_specialists";
const EMPTY_SAVED_SNAPSHOT = "[]";
const listeners = new Set<() => void>();

function notifySavedListeners() {
  listeners.forEach((listener) => listener());
}

function subscribeSavedStorage(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === SAVED_STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSavedSnapshot(): string {
  try {
    return localStorage.getItem(SAVED_STORAGE_KEY) || EMPTY_SAVED_SNAPSHOT;
  } catch {
    return EMPTY_SAVED_SNAPSHOT;
  }
}

function getServerSavedSnapshot(): string {
  return EMPTY_SAVED_SNAPSHOT;
}

function writeSavedIdsToStorage(ids: string[]) {
  const unique = Array.from(new Set(ids.map((item) => String(item))));
  try {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage errors
  }
  notifySavedListeners();
}

function parseSavedIds(snapshot: string): string[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

function normalizeMode(raw?: string): ConsultationMode {
  const val = String(raw || "")
    .trim()
    .toLowerCase();
  if (
    val.includes("person") ||
    val.includes("clinic") ||
    val.includes("offline")
  ) {
    return "In-Person";
  }
  return "Online";
}

function parsePositiveFee(val: unknown): number | null {
  if (val === undefined || val === null || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function isSlotExpired(slot: SlotRecord): boolean {
  const dateStr = String(slot.date || "").trim();
  if (!dateStr) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (match) {
    const slotDate = new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    );
    slotDate.setHours(0, 0, 0, 0);
    return slotDate < today;
  }

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;
  parsed.setHours(0, 0, 0, 0);
  return parsed < today;
}

function getProfileFees(doc: DoctorRecord): {
  onlineFee: number | null;
  inPersonFee: number | null;
} {
  const baseFee = parsePositiveFee(doc.consultationFee ?? doc.fee);
  const onlineFee =
    parsePositiveFee(doc.onlineFee) ??
    parsePositiveFee(doc.onlineVideoFee) ??
    parsePositiveFee(doc.videoFee) ??
    parsePositiveFee(doc.fees?.online) ??
    baseFee;

  const inPersonFee =
    parsePositiveFee(doc.inClinicFee) ??
    parsePositiveFee(doc.clinicFee) ??
    parsePositiveFee(doc.inPersonFee) ??
    parsePositiveFee(doc.fees?.inPerson) ??
    baseFee;

  return { onlineFee, inPersonFee };
}

function getExperienceYears(doc: DoctorRecord): number {
  if (typeof doc.experienceYears === "number") return doc.experienceYears;
  const parsed = parseInt(String(doc.experience ?? "5"), 10);
  return Number.isNaN(parsed) ? 5 : parsed;
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.doctors)) return obj.doctors;
    if (Array.isArray(obj.users)) return obj.users;
    if (Array.isArray(obj.slots)) return obj.slots;
    if (Array.isArray(obj.wishlist)) return obj.wishlist;
  }
  return [];
}

function getModeFee(
  doc: DoctorRecord,
  mode: ConsultationMode,
  stats?: DoctorSlotStats
): number {
  const profile = getProfileFees(doc);
  if (mode === "Online" && profile.onlineFee !== null) return profile.onlineFee;
  if (mode === "In-Person" && profile.inPersonFee !== null) {
    return profile.inPersonFee;
  }

  const slotFee = parsePositiveFee(stats?.byMode[mode]?.fee);
  if (slotFee !== null) return slotFee;

  return (
    profile.onlineFee ??
    profile.inPersonFee ??
    parsePositiveFee(doc.consultationFee ?? doc.fee) ??
    0
  );
}

function getMinFeeForDoctor(
  doc: DoctorRecord,
  stats?: DoctorSlotStats
): number {
  const profile = getProfileFees(doc);
  const fees = [profile.onlineFee, profile.inPersonFee].filter(
    (f): f is number => typeof f === "number" && f > 0
  );
  if (fees.length > 0) return Math.min(...fees);

  const modeFees = Object.values(stats?.byMode ?? {})
    .map((m) => Number(m?.fee))
    .filter((f) => Number.isFinite(f) && f > 0);

  if (modeFees.length > 0) return Math.min(...modeFees);

  return parsePositiveFee(doc.consultationFee ?? doc.fee) ?? 0;
}

export default function SpecialistsDirectoryPage() {
  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [slots, setSlots] = useState<SlotRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [selectedModeByDoctor, setSelectedModeByDoctor] = useState<
    Record<string, ConsultationMode>
  >({});

  const [searchQuery, setSearchQuery] = useState("");
  const [department, setDepartment] = useState("All");
  const [modeFilter, setModeFilter] = useState<"All" | ConsultationMode>("All");
  const [locationQuery, setLocationQuery] = useState("");
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("top_rated");
  const [onlySaved, setOnlySaved] = useState(false);

  const savedSnapshot = useSyncExternalStore(
    subscribeSavedStorage,
    getSavedSnapshot,
    getServerSavedSnapshot
  );
  const savedIds = useMemo(() => parseSavedIds(savedSnapshot), [savedSnapshot]);

  const [savingDoctorId, setSavingDoctorId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    const controller = new AbortController();

    async function loadDirectory() {
      try {
        let email = "";
        try {
          const sessionRes = await fetch("/api/auth/get-session", {
            cache: "no-store",
            signal: controller.signal,
          });
          if (sessionRes.ok) {
            const sessionData = (await sessionRes.json()) as {
              user?: { email?: string };
            };
            email = String(sessionData?.user?.email || "").trim().toLowerCase();
            if (!controller.signal.aborted) {
              setUserEmail(email);
            }
          }
        } catch {
          // ignore session errors
        }

        const [doctorsRes, slotsRes, wishlistRes] = await Promise.all([
          fetch(`${API_URL}/doctors`, {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/slots?includeExpired=false`, {
            cache: "no-store",
            signal: controller.signal,
          }),
          email
            ? fetch(
                `${API_URL}/wishlist?email=${encodeURIComponent(email)}`,
                {
                  cache: "no-store",
                  signal: controller.signal,
                }
              ).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (!doctorsRes.ok) throw new Error("Failed to fetch specialists");
        const doctorsList = extractArray(
          await doctorsRes.json()
        ) as DoctorRecord[];

        let slotsList: SlotRecord[] = [];
        if (slotsRes.ok) {
          slotsList = extractArray(await slotsRes.json()) as SlotRecord[];
        }

        if (slotsList.length === 0) {
          const schedRes = await fetch(`${API_URL}/doctor-schedules`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null);
          if (schedRes && schedRes.ok) {
            slotsList = extractArray(await schedRes.json()) as SlotRecord[];
          }
        }

        if (!controller.signal.aborted) {
          setDoctors(doctorsList);
          setSlots(slotsList);

          if (wishlistRes && wishlistRes.ok) {
            const wishlistItems = extractArray(
              await wishlistRes.json()
            ) as WishlistApiItem[];
            const dbIds = wishlistItems
              .map((item) => String(item.doctorId || "").trim())
              .filter(Boolean);
            writeSavedIdsToStorage(dbIds);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          toast.error("Could not load specialists directory.", {
            id: "specialists-fetch-error",
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDirectory();
    return () => controller.abort();
  }, []);

  const slotStatsByKey = useMemo(() => {
    const map: Record<string, DoctorSlotStats> = {};

    const ensureEntry = (key: string) => {
      if (!map[key]) {
        map[key] = { availableCount: 0, modes: [], byMode: {} };
      }
      return map[key];
    };

    for (const slot of slots) {
      const status = String(slot.status || "").toLowerCase();
      if (
        status === "rejected" ||
        status === "cancelled" ||
        status === "booked"
      ) {
        continue;
      }

      if (isSlotExpired(slot)) continue;

      const isAvailable =
        status === "available" ||
        status === "approved" ||
        status === "open" ||
        status === "pending";

      const mode = normalizeMode(slot.mode);
      const feeNum = Number(slot.fee);
      const hasValidFee = Number.isFinite(feeNum) && feeNum > 0;

      const keys = [
        String(slot.doctorId || "")
          .trim()
          .toLowerCase(),
        String(slot.doctorEmail || "")
          .trim()
          .toLowerCase(),
      ].filter(Boolean);

      for (const key of keys) {
        const entry = ensureEntry(key);
        if (isAvailable) entry.availableCount += 1;
        if (!entry.modes.includes(mode)) entry.modes.push(mode);

        const prevMode = entry.byMode[mode];
        entry.byMode[mode] = {
          fee: hasValidFee
            ? prevMode?.fee
              ? Math.min(prevMode.fee, feeNum)
              : feeNum
            : (prevMode?.fee ?? 0),
          availableCount:
            (prevMode?.availableCount ?? 0) + (isAvailable ? 1 : 0),
        };
      }
    }

    return map;
  }, [slots]);

  const getDoctorSlotStats = (doc: DoctorRecord): DoctorSlotStats | undefined => {
    const byId = slotStatsByKey[String(doc._id || "").trim().toLowerCase()];
    const byEmail =
      slotStatsByKey[String(doc.email || "").trim().toLowerCase()];
    if (!byId && !byEmail) return undefined;
    if (byId && !byEmail) return byId;
    if (!byId && byEmail) return byEmail;

    const mergedByMode: Partial<Record<ConsultationMode, DoctorModeSummary>> = {};
    for (const mode of ["Online", "In-Person"] as ConsultationMode[]) {
      const m1 = byId?.byMode[mode];
      const m2 = byEmail?.byMode[mode];
      if (m1 || m2) {
        const fees = [m1?.fee, m2?.fee].filter(
          (f): f is number => typeof f === "number" && f > 0
        );
        mergedByMode[mode] = {
          fee: fees.length > 0 ? Math.min(...fees) : 0,
          availableCount: Math.max(
            m1?.availableCount ?? 0,
            m2?.availableCount ?? 0
          ),
        };
      }
    }

    return {
      availableCount: Math.max(
        byId?.availableCount ?? 0,
        byEmail?.availableCount ?? 0
      ),
      modes: Array.from(
        new Set([...(byId?.modes ?? []), ...(byEmail?.modes ?? [])])
      ),
      byMode: mergedByMode,
    };
  };

  const getAvailableModesForDoctor = (
    doc: DoctorRecord,
    stats?: DoctorSlotStats
  ): ConsultationMode[] => {
    const profile = getProfileFees(doc);
    const modes: ConsultationMode[] = [];

    if (profile.onlineFee !== null || stats?.modes.includes("Online")) {
      modes.push("Online");
    }
    if (profile.inPersonFee !== null || stats?.modes.includes("In-Person")) {
      modes.push("In-Person");
    }

    return modes.length > 0 ? modes : ["Online", "In-Person"];
  };

  const activeDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const st = String(doc.status || "").toLowerCase();
      const v = String(doc.verificationStatus || "").toLowerCase();
      if (["suspended", "rejected", "inactive"].includes(st)) return false;
      if (v === "rejected") return false;
      return true;
    });
  }, [doctors]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    for (const doc of activeDoctors) {
      const dept =
        doc.department ||
        doc.primarySpecialty ||
        doc.specialization ||
        doc.specialty;
      if (dept) set.add(dept);
    }
    return ["All", ...Array.from(set)];
  }, [activeDoctors]);

  const filteredSpecialists = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();
    const min = minFee.trim() ? Number(minFee) : null;
    const max = maxFee.trim() ? Number(maxFee) : null;

    const list = activeDoctors.filter((doc) => {
      const dept =
        doc.department ||
        doc.primarySpecialty ||
        doc.specialization ||
        doc.specialty ||
        "";
      const clinic = doc.clinic || doc.hospital || "CareSync Telehealth Hub";
      const city = doc.city || doc.location || "Dhaka";
      const stats = getDoctorSlotStats(doc);
      const modes = getAvailableModesForDoctor(doc, stats);
      const fee = getMinFeeForDoctor(doc, stats);
      const docName = doc.name || doc.fullName || "";

      if (onlySaved && !savedIds.includes(doc._id)) return false;
      if (department !== "All" && dept !== department) return false;
      if (modeFilter !== "All" && !modes.includes(modeFilter)) return false;
      if (loc && !city.toLowerCase().includes(loc)) return false;
      if (min !== null && !Number.isNaN(min) && fee < min) return false;
      if (max !== null && !Number.isNaN(max) && fee > max) return false;

      if (!q) return true;
      return (
        docName.toLowerCase().includes(q) ||
        dept.toLowerCase().includes(q) ||
        clinic.toLowerCase().includes(q) ||
        city.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const feeA = getMinFeeForDoctor(a, getDoctorSlotStats(a));
      const feeB = getMinFeeForDoctor(b, getDoctorSlotStats(b));

      if (sortBy === "fee_asc") return feeA - feeB;
      if (sortBy === "fee_desc") return feeB - feeA;
      if (sortBy === "experience_desc") {
        return getExperienceYears(b) - getExperienceYears(a);
      }
      return Number(b.rating ?? 4.8) - Number(a.rating ?? 4.8);
    });
  }, [
    activeDoctors,
    searchQuery,
    department,
    modeFilter,
    locationQuery,
    minFee,
    maxFee,
    onlySaved,
    savedIds,
    sortBy,
    slotStatsByKey,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSpecialists.length / pageSize)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedSpecialists = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredSpecialists.slice(start, start + pageSize);
  }, [filteredSpecialists, safePage]);

  const toggleSave = async (doc: DoctorRecord) => {
    const doctorId = doc._id;
    if (!doctorId || savingDoctorId === doctorId) return;

    const exists = savedIds.includes(doctorId);
    const next = exists
      ? savedIds.filter((id) => id !== doctorId)
      : [...savedIds, doctorId];

    setSavingDoctorId(doctorId);
    writeSavedIdsToStorage(next);

    if (userEmail) {
      try {
        const dept =
          doc.department ||
          doc.primarySpecialty ||
          doc.specialization ||
          doc.specialty ||
          "Specialist";
        const city = doc.city || doc.location || "Dhaka, Bangladesh";
        const docName = doc.name || doc.fullName || "Doctor";
        const docImage = doc.image || doc.avatarUrl || "";
        const res = await fetch(`${API_URL}/wishlist`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userEmail,
            email: userEmail,
            doctorId,
            doctorName: docName,
            specialization: dept,
            rating: doc.rating ?? 4.8,
            reviewsCount: doc.reviewsCount ?? 0,
            availability: doc.availability || "Available Today",
            location: city,
            doctorImage: docImage,
          }),
        });
        if (!res.ok) throw new Error("Failed to sync wishlist");
      } catch {
        toast.error("Saved locally, but could not sync with server.", {
          id: `bookmark-sync-${doctorId}`,
        });
      }
    }

    toast.success(
      exists ? "Removed from saved specialists." : "Saved specialist.",
      { id: `bookmark-${doctorId}` }
    );
    setSavingDoctorId(null);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setDepartment("All");
    setModeFilter("All");
    setLocationQuery("");
    setMinFee("");
    setMaxFee("");
    setSortBy("top_rated");
    setOnlySaved(false);
    setPage(1);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
          <BadgeCheck className="h-3.5 w-3.5" />
          Verified Specialist Directory
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Find Medical Specialists
        </h1>
        <p className="text-sm text-slate-500">
          Filter verified doctors by department, location, mode, and consultation
          fee with live slot booking.
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Search Specialist / Clinic
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Name, specialty, clinic..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2563EB]"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === "All" ? "All Departments" : dept}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Mode
            </label>
            <select
              value={modeFilter}
              onChange={(e) => {
                setModeFilter(e.target.value as "All" | ConsultationMode);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2563EB]"
            >
              <option value="All">All Modes</option>
              <option value="Online">Online</option>
              <option value="In-Person">In-Person</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Location / City
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => {
                  setLocationQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. Dhaka"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-2.5 pl-8 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:col-span-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Min Fee
              </label>
              <input
                type="number"
                min={0}
                value={minFee}
                onChange={(e) => {
                  setMinFee(e.target.value);
                  setPage(1);
                }}
                placeholder="500"
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Max Fee
              </label>
              <input
                type="number"
                min={0}
                value={maxFee}
                onChange={(e) => {
                  setMaxFee(e.target.value);
                  setPage(1);
                }}
                placeholder="2500"
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="flex items-end gap-2 lg:col-span-1">
            <button
              type="button"
              onClick={resetFilters}
              title="Reset filters"
              className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
          <button
            type="button"
            onClick={() => {
              setOnlySaved((prev) => !prev);
              setPage(1);
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${
              onlySaved
                ? "bg-blue-50 text-[#2563EB] ring-1 ring-blue-200"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved ({savedIds.length})
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 outline-none focus:border-[#2563EB]"
            >
              <option value="top_rated">Top Rated</option>
              <option value="fee_asc">Fee: Low to High</option>
              <option value="fee_desc">Fee: High to Low</option>
              <option value="experience_desc">Most Experienced</option>
            </select>
          </div>
        </div>
      </section>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p>
          Showing{" "}
          <span className="font-semibold text-slate-900">
            {filteredSpecialists.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-900">
            {activeDoctors.length}
          </span>{" "}
          verified specialists
        </p>
        <p className="text-xs text-slate-500">
          Page {safePage} of {totalPages}
        </p>
      </section>

      {loading ? (
        <section className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[380px] animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
            />
          ))}
        </section>
      ) : paginatedSpecialists.length === 0 ? (
        <section className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-base font-bold text-slate-900">
            No specialists match your filters
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search text, fee range, or department filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        </section>
      ) : (
        <section className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {paginatedSpecialists.map((doc) => {
            const dept =
              doc.department ||
              doc.primarySpecialty ||
              doc.specialization ||
              doc.specialty ||
              "General";
            const clinic =
              doc.clinic || doc.hospital || "CareSync Telehealth Hub";
            const city = doc.city || doc.location || "Dhaka";
            const exp = getExperienceYears(doc);
            const rating = Number(doc.rating ?? 4.9).toFixed(1);
            const stats = getDoctorSlotStats(doc);
            const isSaved = savedIds.includes(doc._id);
            const docImage = doc.image || doc.avatarUrl || "";
            const docName = doc.name || doc.fullName || "Dr. Specialist";
            const imgBroken = Boolean(brokenImages[doc._id]);

            const modes = getAvailableModesForDoctor(doc, stats);
            const activeMode =
              selectedModeByDoctor[doc._id] &&
              modes.includes(selectedModeByDoctor[doc._id])
                ? selectedModeByDoctor[doc._id]
                : (modes[0] ?? "Online");

            const bookingHref = `/specialists/${doc._id}?mode=${
              activeMode === "In-Person" ? "in-person" : "online"
            }`;

            return (
              <article
                key={doc._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                  {docImage && !imgBroken ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={docImage}
                      alt={docName}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [doc._id]: true }))
                      }
                      className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-blue-50 text-4xl font-bold text-[#2563EB]">
                      {docName[0]}
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-2xs">
                      {dept}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs">
                      <BadgeCheck className="h-3 w-3" />
                      Verified
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={savingDoctorId === doc._id}
                    onClick={() => void toggleSave(doc)}
                    aria-label={isSaved ? "Remove bookmark" : "Save specialist"}
                    className={`absolute top-3 right-3 cursor-pointer rounded-full p-2 shadow-2xs transition disabled:opacity-60 ${
                      isSaved
                        ? "bg-[#2563EB] text-white"
                        : "bg-white/95 text-slate-600 hover:text-[#2563EB]"
                    }`}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-slate-900">
                        {docName}
                      </h2>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rating}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {doc.specialization || dept}
                    </p>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{clinic}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          {city} · {exp} yrs exp
                        </span>
                        {stats && stats.availableCount > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CalendarClock className="h-3.5 w-3.5" />
                            {stats.availableCount} slots
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {modes.map((mode) => {
                        const modeFee = getModeFee(doc, mode, stats);
                        const isSelected = activeMode === mode;

                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() =>
                              setSelectedModeByDoctor((prev) => ({
                                ...prev,
                                [doc._id]: mode,
                              }))
                            }
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                              isSelected
                                ? "border-teal-700 bg-teal-50 text-teal-800 ring-1 ring-teal-700/20"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                            }`}
                          >
                            {mode === "Online" ? (
                              <Video className="h-3.5 w-3.5 text-teal-700" />
                            ) : (
                              <Building2 className="h-3.5 w-3.5 text-slate-600" />
                            )}
                            <span>{mode}</span>
                            {modeFee > 0 && (
                              <span className="font-bold text-slate-900">
                                · ৳{modeFee.toLocaleString("en-US")}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-end">
                      <Link
                        href={bookingHref}
                        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
                      >
                        View &amp; Book
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {totalPages > 1 && (
        <section className="mt-8 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 text-xs font-semibold text-slate-600">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </section>
      )}
    </main>
  );
}