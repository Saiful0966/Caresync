
"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  BadgeCheck,
  Building2,
  MapPin,
  Star,
  ArrowRight,
  Bookmark,
  CalendarClock,
  Video,
} from "lucide-react";

type ConsultationMode = "In-Person" | "Online";

interface DoctorFees {
  online?: number | null;
  inPerson?: number | null;
}

interface DoctorItem {
  _id: string;
  name?: string;
  fullName?: string;
  email?: string;
  image?: string;
  avatarUrl?: string;
  department?: string;
  primarySpecialty?: string;
  specialization?: string;
  specialty?: string;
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
  createdAt?: string;
}

interface SlotRecord {
  _id: string;
  doctorId?: string;
  doctorEmail?: string;
  fee?: number;
  mode?: string;
  status?: string;
  date?: string;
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

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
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

function extractArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "doctors", "users", "slots"]) {
      if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
    }
  }
  return [];
}

function parsePositiveFee(val: unknown): number | null {
  if (val === undefined || val === null || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : null;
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

function getProfileFees(doc: DoctorItem): {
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

function getExperienceLabel(doc: DoctorItem): string {
  if (typeof doc.experienceYears === "number") {
    return `${doc.experienceYears} yrs exp`;
  }
  const raw = String(doc.experience ?? "5").trim();
  return raw.toLowerCase().includes("exp") ? raw : `${raw} yrs exp`;
}

export default function FeaturedSpecialistsSection() {
  const [doctors, setDoctors] = useState<DoctorItem[]>([]);
  const [slots, setSlots] = useState<SlotRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [selectedModeByDoctor, setSelectedModeByDoctor] = useState<
    Record<string, ConsultationMode>
  >({});
  const [savingDoctorId, setSavingDoctorId] = useState<string | null>(null);

  const savedSnapshot = useSyncExternalStore(
    subscribeSavedStorage,
    getSavedSnapshot,
    getServerSavedSnapshot
  );
  const savedIds = useMemo(() => parseSavedIds(savedSnapshot), [savedSnapshot]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFeaturedDoctors() {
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

        const [doctorsRes, slotsRes] = await Promise.all([
          fetch(`${API_URL}/doctors`, {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_URL}/slots?includeExpired=false`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
        ]);

        if (!doctorsRes.ok) return;

        const list = extractArray(await doctorsRes.json()) as unknown as DoctorItem[];
        const slotList =
          slotsRes && slotsRes.ok
            ? (extractArray(await slotsRes.json()) as unknown as SlotRecord[])
            : [];

        const activeVerified = list.filter((doc) => {
          const st = String(doc.status || "").toLowerCase();
          const v = String(doc.verificationStatus || "").toLowerCase();
          if (["suspended", "rejected", "inactive"].includes(st)) return false;
          if (v === "rejected") return false;
          return true;
        });

        const sorted = [...activeVerified].sort((a, b) => {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          if (timeA !== timeB) return timeB - timeA;
          return Number(b.rating ?? 4.8) - Number(a.rating ?? 4.8);
        });

        if (!controller.signal.aborted) {
          setDoctors(sorted.slice(0, 6));
          setSlots(slotList);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadFeaturedDoctors();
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
      const feeNum = parsePositiveFee(slot.fee);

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
          fee: feeNum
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

  const getDoctorSlotStats = (doc: DoctorItem): DoctorSlotStats | undefined => {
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

  const getAvailableModes = (
    doc: DoctorItem,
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

  const getModeFee = (
    doc: DoctorItem,
    mode: ConsultationMode,
    stats?: DoctorSlotStats
  ): number => {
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
  };

  const toggleSave = async (doc: DoctorItem) => {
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
        const token = await getTokenFromClient();
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        await fetch(`${API_URL}/wishlist`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            userEmail,
            email: userEmail,
            doctorId,
            doctorName: docName,
            specialization: dept,
            rating: doc.rating ?? 4.9,
            reviewsCount: doc.reviewsCount ?? 0,
            availability: doc.availability || "Available Today",
            location: city,
            doctorImage: docImage,
          }),
        });
      } catch {
        // Ignore server sync error on home bookmark
      }
    }

    toast.success(
      exists ? "Removed from saved specialists." : "Saved specialist.",
      { id: `home-bookmark-${doctorId}` }
    );
    setSavingDoctorId(null);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Featured Medical Specialists
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Dynamically curated verified doctors with high patient satisfaction
            scores.
          </p>
        </div>

        <Link
          href="/specialists"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
        >
          View All Specialists
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-[390px] animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No verified specialists available right now.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => {
            const name = doc.name || doc.fullName || "Dr. Specialist";
            const dept =
              doc.department ||
              doc.primarySpecialty ||
              doc.specialization ||
              doc.specialty ||
              "General Medicine";
            const clinic =
              doc.clinic || doc.hospital || "CareSync Telehealth Hub";
            const city = doc.city || doc.location || "Dhaka";
            const rating = Number(doc.rating ?? 4.9).toFixed(1);
            const imgSrc = doc.image || doc.avatarUrl || "";
            const imgBroken = Boolean(brokenImages[doc._id]);
            const isSaved = savedIds.includes(doc._id);
            const stats = getDoctorSlotStats(doc);
            const modes = getAvailableModes(doc, stats);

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
                  {imgSrc && !imgBroken ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imgSrc}
                      alt={name}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [doc._id]: true }))
                      }
                      className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-blue-50 text-4xl font-bold text-[#2563EB]">
                      {name[0]}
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
                      <h3 className="text-lg font-bold text-slate-900">
                        {name}
                      </h3>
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
                          {city} · {getExperienceLabel(doc)}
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
        </div>
      )}
    </section>
  );
}