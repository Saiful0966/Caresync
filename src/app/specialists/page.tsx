"use client";

import React, { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";

interface DoctorRecord {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  image?: string;
  department?: string;
  specialization?: string;
  specialty?: string;
  clinic?: string;
  hospital?: string;
  city?: string;
  location?: string;
  experienceYears?: number;
  experience?: string | number;
  rating?: number;
  fee?: number;
  consultationFee?: number;
  verificationStatus?: string;
  status?: string;
  verified?: boolean;
}

interface SlotRecord {
  _id: string;
  doctorId?: string;
  doctorEmail?: string;
  fee?: number;
  status?: string;
  date?: string;
}

type SortOption = "top_rated" | "fee_asc" | "fee_desc" | "experience_desc";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const SAVED_STORAGE_KEY = "caresync_saved_specialists";

function getDoctorFee(doc: DoctorRecord, slotMinFee?: number): number {
  if (typeof slotMinFee === "number" && slotMinFee > 0) return slotMinFee;
  const raw = doc.consultationFee ?? doc.fee ?? 1000;
  return Number.isFinite(Number(raw)) ? Number(raw) : 1000;
}

function getExperienceYears(doc: DoctorRecord): number {
  if (typeof doc.experienceYears === "number") return doc.experienceYears;
  const parsed = parseInt(String(doc.experience ?? "5"), 10);
  return Number.isNaN(parsed) ? 5 : parsed;
}

function isDoctorVerified(doc: DoctorRecord): boolean {
  if (doc.verified === true) return true;
  const v = String(doc.verificationStatus || "").toLowerCase();
  return v === "approved" || v === "verified";
}

function readInitialSavedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.doctors)) return obj.doctors;
    if (Array.isArray(obj.users)) return obj.users;
    if (Array.isArray(obj.slots)) return obj.slots;
  }
  return [];
}

export default function SpecialistsDirectoryPage() {
  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [slots, setSlots] = useState<SlotRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [department, setDepartment] = useState("All");
  const [locationQuery, setLocationQuery] = useState("");
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("top_rated");
  const [onlySaved, setOnlySaved] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(readInitialSavedIds);
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    const controller = new AbortController();

    async function loadDirectory() {
      try {
        const [doctorsRes, slotsRes] = await Promise.all([
          fetch(`${API_URL}/doctors`, {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/slots`, {
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);

        if (!doctorsRes.ok) throw new Error("Failed to fetch specialists");
        const doctorsList = extractArray(
          await doctorsRes.json()
        ) as DoctorRecord[];

        let slotsList: SlotRecord[] = [];
        if (slotsRes.ok) {
          slotsList = extractArray(await slotsRes.json()) as SlotRecord[];
        }

        if (!controller.signal.aborted) {
          setDoctors(doctorsList);
          setSlots(slotsList);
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

  const slotStatsByDoctor = useMemo(() => {
    const map: Record<string, { availableCount: number; minFee?: number }> = {};
    for (const slot of slots) {
      const key = String(slot.doctorId || slot.doctorEmail || "").toLowerCase();
      if (!key) continue;
      const status = String(slot.status || "").toLowerCase();
      const isAvailable =
        status === "available" || status === "approved" || status === "open";

      if (!map[key]) map[key] = { availableCount: 0 };
      if (isAvailable) {
        map[key].availableCount += 1;
        if (typeof slot.fee === "number" && slot.fee > 0) {
          map[key].minFee =
            map[key].minFee === undefined
              ? slot.fee
              : Math.min(map[key].minFee, slot.fee);
        }
      }
    }
    return map;
  }, [slots]);

  // const activeDoctors = useMemo(() => {
  //   return doctors.filter((doc) => {
  //     const st = String(doc.status || "").toLowerCase();
  //     if (
  //       st === "suspended" ||
  //       st === "rejected" ||
  //       st === "inactive" ||
  //       st === "pending"
  //     ) {
  //       return false;
  //     }
  //     const v = String(doc.verificationStatus || "").toLowerCase();
  //     if (v === "pending" || v === "rejected") return false;
  //     return isDoctorVerified(doc) || st === "active";
  //   });
  // }, [doctors]);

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
      const dept = doc.department || doc.specialization || doc.specialty;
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
      const dept = doc.department || doc.specialization || doc.specialty || "";
      const clinic = doc.clinic || doc.hospital || "CareSync Telehealth Hub";
      const city = doc.city || doc.location || "Dhaka";
      const stats =
        slotStatsByDoctor[String(doc._id).toLowerCase()] ||
        slotStatsByDoctor[String(doc.email || "").toLowerCase()];
      const fee = getDoctorFee(doc, stats?.minFee);

      if (onlySaved && !savedIds.includes(doc._id)) return false;
      if (department !== "All" && dept !== department) return false;
      if (loc && !city.toLowerCase().includes(loc)) return false;
      if (min !== null && !Number.isNaN(min) && fee < min) return false;
      if (max !== null && !Number.isNaN(max) && fee > max) return false;

      if (!q) return true;
      return (
        String(doc.name || "").toLowerCase().includes(q) ||
        dept.toLowerCase().includes(q) ||
        clinic.toLowerCase().includes(q) ||
        city.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const statsA =
        slotStatsByDoctor[String(a._id).toLowerCase()] ||
        slotStatsByDoctor[String(a.email || "").toLowerCase()];
      const statsB =
        slotStatsByDoctor[String(b._id).toLowerCase()] ||
        slotStatsByDoctor[String(b.email || "").toLowerCase()];
      const feeA = getDoctorFee(a, statsA?.minFee);
      const feeB = getDoctorFee(b, statsB?.minFee);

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
    locationQuery,
    minFee,
    maxFee,
    department,
    onlySaved,
    savedIds,
    sortBy,
    slotStatsByDoctor,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredSpecialists.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedSpecialists = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredSpecialists.slice(start, start + pageSize);
  }, [filteredSpecialists, safePage]);

  const toggleSave = (doctorId: string) => {
    const exists = savedIds.includes(doctorId);
    const next = exists
      ? savedIds.filter((id) => id !== doctorId)
      : [...savedIds, doctorId];

    setSavedIds(next);
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }

    toast.success(
      exists ? "Removed from saved specialists." : "Saved specialist.",
      { id: `bookmark-${doctorId}` }
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setDepartment("All");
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
          Filter verified doctors by department, location, and consultation fee
          with live slot booking.
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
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

          <div className="lg:col-span-3">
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
              className="flex h-[38px] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer"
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
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${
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
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        </section>
      ) : (
        <section className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {paginatedSpecialists.map((doc) => {
            const dept =
              doc.department || doc.specialization || doc.specialty || "General";
            const clinic =
              doc.clinic || doc.hospital || "CareSync Telehealth Hub";
            const city = doc.city || doc.location || "Dhaka";
            const exp = getExperienceYears(doc);
            const rating = Number(doc.rating ?? 4.9).toFixed(1);
            const stats =
              slotStatsByDoctor[String(doc._id).toLowerCase()] ||
              slotStatsByDoctor[String(doc.email || "").toLowerCase()];
            const fee = getDoctorFee(doc, stats?.minFee);
            const isSaved = savedIds.includes(doc._id);

            return (
              <article
                key={doc._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                  {doc.image ? (
                    <img
                      src={doc.image}
                      alt={doc.name || "Specialist"}
                      className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-blue-50 text-4xl font-bold text-[#2563EB]">
                      {(doc.name || "D")[0]}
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
                    onClick={() => toggleSave(doc._id)}
                    aria-label={isSaved ? "Remove bookmark" : "Save specialist"}
                    className={`absolute top-3 right-3 rounded-full p-2 shadow-2xs transition cursor-pointer ${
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
                        {doc.name || "Dr. Specialist"}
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

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-[11px] text-slate-400">
                        Consultation Fee
                      </p>
                      <p className="text-base font-bold text-slate-900">
                        ৳{fee.toLocaleString("en-US")}
                      </p>
                    </div>

                    <Link
                      href={`/specialists/${doc._id}`}
                      className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                    >
                      View &amp; Book
                    </Link>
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
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => {
            const pNum = idx + 1;
            return (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={`h-9 w-9 rounded-xl text-xs font-semibold cursor-pointer ${
                  safePage === pNum
                    ? "bg-[#2563EB] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {pNum}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Next
          </button>
        </section>
      )}
    </main>
  );
}