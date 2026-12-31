

"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Languages,
  MapPin,
  ShieldCheck,
  Star,
  Video,
  Zap,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type ConsultationMode = "In-Person" | "Online";
type TabKey = "overview" | "education" | "clinic" | "reviews";

interface DoctorRecord {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  image?: string;
  department?: string;
  specialization?: string;
  specialty?: string;
  bmdc?: string;
  clinic?: string;
  hospital?: string;
  city?: string;
  location?: string;
  experienceYears?: number;
  experience?: string | number;
  rating?: number;
  reviewCount?: number;
  consultationsCount?: number;
  responseTime?: string;
  satisfactionRate?: number;
  fee?: number;
  consultationFee?: number;
  onlineFee?: number;
  inClinicFee?: number;
  bio?: string;
  specialties?: string[] | string | null;
  education?: string[] | string | null;
  languages?: string[] | string | null;
}

interface SlotRecord {
  _id?: string;
  id?: string;
  doctorId?: string;
  doctorEmail?: string;
  doctorName?: string;
  email?: string;
  scheduleDate?: string;
  mode?: string;
  fee?: number;
  date?: string;
  day?: string;
  time?: string;
  timeSlot?: string;
  timeWindow?: string;
  startTime?: string;
  endTime?: string;
  slots?: string[];
  status?: string;
}

interface AppointmentRecord {
  doctorId?: string;
  doctorEmail?: string;
  slotId?: string;
  date?: string;
  time?: string;
  mode?: string;
  status?: string;
}

interface SessionUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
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

function toLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalIso(d);
}

function normalizeMode(raw?: string | null): ConsultationMode {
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

function toStringArray(value: unknown, fallback: string[]): string[] {
  if (Array.isArray(value)) {
    const cleaned = value
      .map((item) => String(item ?? "").trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  }
  if (typeof value === "string") {
    const parts = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return parts.length > 0 ? parts : fallback;
  }
  return fallback;
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.slots)) return obj.slots;
    if (Array.isArray(obj.schedules)) return obj.schedules;
    if (Array.isArray(obj.doctors)) return obj.doctors;
    if (Array.isArray(obj.appointments)) return obj.appointments;
  }
  return [];
}

function getSlotKey(slot: SlotRecord, index: number): string {
  const id = String(slot._id || slot.id || "").trim();
  if (id) return id;
  return [
    String(slot.date || slot.scheduleDate || slot.day || "date"),
    String(slot.timeWindow || slot.time || slot.timeSlot || "time"),
    normalizeMode(slot.mode),
    index,
  ].join("-");
}

function getSlotDate(slot: SlotRecord): string {
  const raw = String(slot.date || slot.scheduleDate || slot.day || "").trim();
  return raw ? raw.slice(0, 10) : "Flexible Date";
}

function getSlotTimeWindow(slot: SlotRecord): string {
  if (slot.timeWindow) return String(slot.timeWindow).trim();
  if (slot.time) return String(slot.time).trim();
  if (slot.timeSlot) return String(slot.timeSlot).trim();
  if (slot.startTime && slot.endTime) {
    return `${slot.startTime} - ${slot.endTime}`;
  }
  if (Array.isArray(slot.slots) && slot.slots.length > 0) {
    return String(slot.slots[0]);
  }
  return "10:00 AM - 10:30 AM";
}

function isSlotExpired(slot: SlotRecord, todayIso: string): boolean {
  const st = String(slot.status || "").toLowerCase();
  if (st === "expired" || st === "cancelled" || st === "rejected") return true;
  const dateStr = getSlotDate(slot);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  return dateStr < todayIso;
}

function SpecialistDetailsContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const doctorId = String(params?.id || "").trim();

  const todayIso = useMemo(() => toLocalIso(new Date()), []);

  const [doctor, setDoctor] = useState<DoctorRecord | null>(null);
  const [slots, setSlots] = useState<SlotRecord[]>([]);
  const [bookedAppointments, setBookedAppointments] = useState<
    AppointmentRecord[]
  >([]);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  const [modeFilter, setModeFilter] = useState<"All" | ConsultationMode>(() => {
    const raw = String(searchParams.get("mode") || "").toLowerCase();
    if (raw.includes("person") || raw.includes("clinic")) return "In-Person";
    if (raw.includes("online")) return "Online";
    return "All";
  });

  const [selectedSlotKey, setSelectedSlotKey] = useState<string>("");
  const [advanceDate, setAdvanceDate] = useState<string>(() => addDaysIso(1));
  const [advanceTime, setAdvanceTime] = useState<string>("10:00 AM - 10:30 AM");
  const [phone, setPhone] = useState<string>("");
  const [symptoms, setSymptoms] = useState<string>("");
  const [history, setHistory] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [bookedConfirm, setBookedConfirm] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSession() {
      try {
        const res = await fetch("/api/auth/get-session", {
          cache: "no-store",
          credentials: "include",
          signal: controller.signal,
        }).catch(() => null);

        if (res && res.ok) {
          const data = (await res.json().catch(() => null)) as {
            user?: SessionUser;
            data?: { user?: SessionUser };
          } | null;
          const user = data?.user || data?.data?.user || null;
          if (!controller.signal.aborted && user) {
            setCurrentUser(user);
            return;
          }
        }

        const fallbackRes = await verifyApi("/auth/me", {
          signal: controller.signal,
        }).catch(() => null);

        if (fallbackRes && fallbackRes.ok) {
          const raw = (await fallbackRes.json().catch(() => null)) as
            | SessionUser
            | { user?: SessionUser }
            | null;
          const user =
            raw && "user" in raw && raw.user ? raw.user : (raw as SessionUser);
          if (!controller.signal.aborted && user?.email) {
            setCurrentUser(user);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setSessionLoading(false);
        }
      }
    }

    void loadSession();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!doctorId) return;
    const controller = new AbortController();

    async function loadDetails() {
      setLoading(true);
      try {
        const [docRes, slotsRes, apptRes] = await Promise.all([
          fetch(`${API_URL}/doctors/${encodeURIComponent(doctorId)}`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
          fetch(`${API_URL}/slots`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null),
          verifyApi("/appointments", { signal: controller.signal }).catch(
            () => null
          ),
        ]);

        let loadedDoctor: DoctorRecord | null = null;
        if (docRes && docRes.ok) {
          const raw = await docRes.json();
          loadedDoctor =
            raw && typeof raw === "object" && "data" in raw
              ? ((raw as { data: DoctorRecord }).data ?? null)
              : (raw as DoctorRecord);
        }

        if (!loadedDoctor) {
          const allDocsRes = await fetch(`${API_URL}/doctors`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null);
          if (allDocsRes && allDocsRes.ok) {
            const list = extractArray(
              await allDocsRes.json()
            ) as DoctorRecord[];
            loadedDoctor =
              list.find(
                (d) =>
                  String(d._id || d.id || "").toLowerCase() ===
                  doctorId.toLowerCase()
              ) || null;
          }
        }

        let rawSlots: SlotRecord[] = [];
        if (slotsRes && slotsRes.ok) {
          rawSlots = extractArray(await slotsRes.json()) as SlotRecord[];
        }
        if (rawSlots.length === 0) {
          const schedRes = await fetch(`${API_URL}/doctor-schedules`, {
            cache: "no-store",
            signal: controller.signal,
          }).catch(() => null);
          if (schedRes && schedRes.ok) {
            rawSlots = extractArray(await schedRes.json()) as SlotRecord[];
          }
        }

        const dedupedRawSlots: SlotRecord[] = [];
        const seenSlotKeys = new Set<string>();
        for (const item of rawSlots) {
          const id = String(item._id || item.id || "").trim();
          const sig = [
            String(item.doctorId || item.doctorEmail || item.email || "")
              .trim()
              .toLowerCase(),
            getSlotDate(item),
            getSlotTimeWindow(item).toLowerCase(),
            normalizeMode(item.mode).toLowerCase(),
          ].join("|");
          const key = id || sig;
          if (seenSlotKeys.has(key)) continue;
          seenSlotKeys.add(key);
          dedupedRawSlots.push(item);
        }

        const emailKey = String(loadedDoctor?.email || "")
          .trim()
          .toLowerCase();
        const nameKey = String(loadedDoctor?.name || "")
          .trim()
          .toLowerCase();
        const idKey = String(loadedDoctor?._id || loadedDoctor?.id || doctorId)
          .trim()
          .toLowerCase();

        const matchedSlots = dedupedRawSlots.filter((s) => {
          if (isSlotExpired(s, todayIso)) return false;
          const sId = String(s.doctorId || "")
            .trim()
            .toLowerCase();
          const sEmail = String(s.doctorEmail || s.email || "")
            .trim()
            .toLowerCase();
          const sName = String(s.doctorName || "")
            .trim()
            .toLowerCase();
          return (
            (idKey && sId === idKey) ||
            (emailKey && sEmail === emailKey) ||
            (nameKey && sName === nameKey)
          );
        });

        let matchedAppts: AppointmentRecord[] = [];
        if (apptRes && apptRes.ok) {
          const allAppts = extractArray(
            await apptRes.json()
          ) as AppointmentRecord[];
          matchedAppts = allAppts.filter((a) => {
            const st = String(a.status || "").toLowerCase();
            if (st === "cancelled" || st === "rejected") return false;
            const aId = String(a.doctorId || "")
              .trim()
              .toLowerCase();
            const aEmail = String(a.doctorEmail || "")
              .trim()
              .toLowerCase();
            return (idKey && aId === idKey) || (emailKey && aEmail === emailKey);
          });
        }

        if (!controller.signal.aborted) {
          setDoctor(loadedDoctor);
          setSlots(matchedSlots);
          setBookedAppointments(matchedAppts);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          toast.error("Could not load specialist details.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadDetails();
    return () => controller.abort();
  }, [doctorId, todayIso]);

  const role = String(currentUser?.role || "")
    .trim()
    .toLowerCase();
  const isRestrictedRole = role === "admin" || role === "doctor";
  const canBook = !sessionLoading && Boolean(currentUser) && !isRestrictedRole;

  const getDoctorFeeForMode = (mode: ConsultationMode): number | null => {
    const candidate =
      mode === "In-Person"
        ? (doctor?.inClinicFee ?? doctor?.consultationFee ?? doctor?.fee)
        : (doctor?.onlineFee ?? doctor?.consultationFee ?? doctor?.fee);
    return typeof candidate === "number" &&
      Number.isFinite(candidate) &&
      candidate > 0
      ? candidate
      : null;
  };

  const visibleSlots = useMemo(() => {
    return slots.filter((s) => {
      if (isSlotExpired(s, todayIso)) return false;
      if (modeFilter === "All") return true;
      return normalizeMode(s.mode) === modeFilter;
    });
  }, [slots, modeFilter, todayIso]);

  const isSlotBooked = (slot: SlotRecord, key: string): boolean => {
    const status = String(slot.status || "").toLowerCase();
    if (status === "booked" || status === "reserved") return true;
    const slotDate = getSlotDate(slot);
    const slotTime = getSlotTimeWindow(slot).toLowerCase();
    const slotMode = normalizeMode(slot.mode);

    return bookedAppointments.some((a) => {
      if (a.slotId && String(a.slotId) === key) return true;
      const aDate = String(a.date || "").slice(0, 10);
      const aTime = String(a.time || "").trim().toLowerCase();
      const aMode = normalizeMode(a.mode);
      return aDate === slotDate && aTime === slotTime && aMode === slotMode;
    });
  };

  const activeSlot = useMemo(() => {
    const indexed = visibleSlots.map((slot, idx) => {
      const key = getSlotKey(slot, idx);
      return {
        slot,
        key,
        booked: isSlotBooked(slot, key),
      };
    });

    const selected = indexed.find(
      (item) => item.key === selectedSlotKey && !item.booked
    );
    return selected || null;
  }, [visibleSlots, selectedSlotKey, bookedAppointments]);

  const effectiveMode: ConsultationMode = activeSlot
    ? normalizeMode(activeSlot.slot.mode)
    : modeFilter === "All"
      ? "Online"
      : modeFilter;

  const effectiveDate = activeSlot ? getSlotDate(activeSlot.slot) : advanceDate;
  const effectiveTime = activeSlot
    ? getSlotTimeWindow(activeSlot.slot)
    : advanceTime;

  const doctorFeeForMode = getDoctorFeeForMode(effectiveMode);

  const selectedFee: number | null = useMemo(() => {
    if (activeSlot) {
      const slotFee = Number(activeSlot.slot.fee);
      if (Number.isFinite(slotFee) && slotFee > 0) return slotFee;
      return doctorFeeForMode;
    }
    return doctorFeeForMode;
  }, [activeSlot, doctorFeeForMode]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor) return;

    if (!currentUser) {
      toast.error("Please sign in as a Patient to book an appointment.");
      return;
    }

    if (isRestrictedRole) {
      toast.error(
        `Only Patients can book appointments. ${role.toUpperCase()} accounts cannot book.`
      );
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate) || effectiveDate < todayIso) {
      toast.error("Please select today or a future/advance date.");
      return;
    }

    if (!symptoms.trim()) {
      toast.error("Please enter primary symptoms / reason for visit.");
      return;
    }

    setSubmitting(true);
    setBookedConfirm(null);
    let redirecting = false;
    try {
      const payload = {
        doctorId: doctor._id || doctor.id || doctorId,
        doctorName: doctor.name || "Dr. Specialist",
        doctorEmail: doctor.email || "",
        slotId: activeSlot?.key || null,
        bookingType: activeSlot ? "slot" : "advance",
        patientId: currentUser.id || "",
        patientEmail: currentUser.email || "",
        patientName: currentUser.name || "",
        contactPhone: phone.trim(),
        symptoms: symptoms.trim(),
        medicalHistory: history.trim(),
        mode: effectiveMode,
        date: effectiveDate,
        time: effectiveTime,
        fee: selectedFee ?? 0,
        status: "pending",
      };

      const res = await verifyApi("/appointments", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        toast.error(errData?.message || "Could not book appointment.");
        return;
      }

      const created = (await res.json().catch(() => null)) as {
        _id?: string;
      } | null;
      const appointmentId = String(created?._id || "").trim();

      if (!appointmentId) {
        toast.error("Appointment could not be created. Please try again.");
        return;
      }

      const checkoutRes = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId }),
      });

      const checkoutData = (await checkoutRes.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!checkoutRes.ok || !checkoutData?.url) {
        await verifyApi(`/appointments/${encodeURIComponent(appointmentId)}`, {
          method: "PATCH",
          body: JSON.stringify({ status: "cancelled" }),
        }).catch(() => null);

        if (payload.slotId) {
          await verifyApi(`/slots/${encodeURIComponent(payload.slotId)}`, {
            method: "PATCH",
            body: JSON.stringify({ status: "available" }),
          }).catch(() => null);
        }

        toast.error(
          checkoutData?.error ||
            "Could not start Stripe checkout. Please try again."
        );
        return;
      }

      redirecting = true;
      window.location.href = checkoutData.url;
    } catch {
      toast.error("Network error while starting payment. Please try again.");
    } finally {
      if (!redirecting) {
        setSubmitting(false);
      }
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </main>
    );
  }

  if (!doctor) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">
          Specialist not found
        </h1>
        <Link
          href="/specialists"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Find Specialists
        </Link>
      </main>
    );
  }

  const name = doctor.name || "Dr. Emon Hasan";
  const specialty =
    doctor.specialization ||
    doctor.specialty ||
    doctor.department ||
    "General Physician";
  const clinic = doctor.clinic || doctor.hospital || "CareSync Telehealth Hub";
  const city = doctor.city || doctor.location || "Dhaka, Bangladesh";
  const expYears =
    typeof doctor.experienceYears === "number"
      ? doctor.experienceYears
      : parseInt(String(doctor.experience ?? "6"), 10) || 6;
  const rating = Number(doctor.rating ?? 4.9).toFixed(1);
  const reviewCount = Number(doctor.reviewCount ?? 142);

  const specialtiesList = toStringArray(doctor.specialties, [
    "General Medicine",
    "Cardiology",
    "Hypertension",
    "Preventive Care",
  ]);
  const educationList = toStringArray(doctor.education, [
    "MBBS — Dhaka Medical College (DMC)",
    "FCPS — BCPS, Bangladesh",
  ]);
  const languagesList = toStringArray(doctor.languages, ["Bangla", "English"]);

  return (
    <main className="min-h-screen bg-[#F4F7FB] pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <Link
            href="/specialists"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Find Specialists
          </Link>
          <p className="text-xs text-slate-500">
            <Link href="/" className="hover:text-slate-800">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/specialists" className="hover:text-slate-800">
              Find Specialists
            </Link>{" "}
            / <span className="font-medium text-slate-700">{name}</span>
          </p>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-40">
                  {doctor.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={doctor.image}
                      alt={name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-[#2563EB]">
                      {name.replace(/^Dr\.\s*/i, "").charAt(0) || "D"}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                      {specialty}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified Specialist
                    </span>
                  </div>

                  <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
                  <p className="text-sm text-slate-600">{specialty}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {rating}{" "}
                      <span className="font-normal text-slate-500">
                        ({reviewCount} reviews)
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                      {expYears} years experience
                    </span>
                    {doctor.bmdc && <span>Reg: {doctor.bmdc}</span>}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {clinic}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {city}
                    </span>
                  </div>

                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                    <Languages className="h-3.5 w-3.5 text-slate-400" />
                    {languagesList.join(", ")}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
              <div className="flex flex-wrap gap-6 border-b border-slate-200 text-sm font-semibold">
                {(
                  [
                    ["overview", "Clinical Biography & Qualifications"],
                    ["education", "Education"],
                    ["clinic", "Specialties"],
                    ["reviews", `Patient Reviews (${reviewCount})`],
                  ] as [TabKey, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`cursor-pointer border-b-2 pb-3 transition ${
                      activeTab === key
                        ? "border-[#2563EB] text-[#2563EB]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activeTab === "overview" && (
                <div className="mt-5 space-y-4">
                  <p className="text-sm leading-relaxed text-slate-600">
                    {doctor.bio ||
                      `Dedicated ${specialty} providing clinical consultations, diagnostics, and follow-up care at ${clinic}.`}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {educationList.map((edu) => (
                      <span
                        key={edu}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {edu}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "education" && (
                <ul className="mt-5 space-y-2 text-sm text-slate-700">
                  {educationList.map((edu) => (
                    <li key={edu} className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-[#2563EB]" />
                      <span>{edu}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === "clinic" && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {specialtiesList.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}

              {activeTab === "reviews" && (
                <p className="mt-5 text-sm text-slate-600">
                  Rated <strong className="text-slate-900">{rating}/5</strong>{" "}
                  based on {reviewCount} patient reviews.
                </p>
              )}
            </section>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={(e) => void handleConfirmBooking(e)}
              className="sticky top-6 space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Book Consultation Slot
                </h2>
                <span className="text-lg font-extrabold text-slate-900">
                  {selectedFee !== null
                    ? `৳${selectedFee.toLocaleString("en-US")}`
                    : "Select slot"}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(["All", "Online", "In-Person"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModeFilter(m)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                      modeFilter === m
                        ? "bg-[#2563EB] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700">
                  Doctor&apos;s Active Slots (Expired Hidden)
                </p>

                {visibleSlots.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-center text-xs text-slate-500">
                    No active slots right now — you can pick an advance date
                    below.
                  </div>
                ) : (
                  <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                    {visibleSlots.map((slot, idx) => {
                      const baseKey = getSlotKey(slot, idx);
                      const reactKey = `${baseKey}-${idx}`;
                      const booked = isSlotBooked(slot, baseKey);
                      const selected = !booked && activeSlot?.key === baseKey;
                      const mode = normalizeMode(slot.mode);
                      const slotFee = Number(
                        slot.fee ?? getDoctorFeeForMode(mode) ?? 0
                      );
                      const dateStr = getSlotDate(slot);
                      const timeStr = getSlotTimeWindow(slot);

                      return (
                        <button
                          key={reactKey}
                          type="button"
                          disabled={booked}
                          onClick={() => {
                            setSelectedSlotKey(selected ? "" : baseKey);
                            setBookedConfirm(null);
                          }}
                          className={`w-full rounded-xl border p-3 text-left transition ${
                            booked
                              ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
                              : selected
                                ? "cursor-pointer border-teal-500 bg-teal-50/60 ring-1 ring-teal-500"
                                : "cursor-pointer border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                              <Calendar className="h-3.5 w-3.5 text-slate-500" />
                              <span>{dateStr}</span>
                              <Clock className="ml-1 h-3.5 w-3.5 text-slate-500" />
                              <span>{timeStr}</span>
                            </div>

                            {booked ? (
                              <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                Booked
                              </span>
                            ) : (
                              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                Available
                              </span>
                            )}
                          </div>

                          <div className="mt-2 flex items-center gap-2 text-[11px]">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
                                mode === "Online"
                                  ? "bg-sky-50 text-sky-700"
                                  : "bg-indigo-50 text-indigo-700"
                              }`}
                            >
                              {mode === "Online" ? (
                                <Video className="h-3 w-3" />
                              ) : (
                                <Building2 className="h-3 w-3" />
                              )}
                              {mode}
                            </span>
                            {slotFee > 0 && (
                              <span className="font-bold text-slate-700">
                                ৳{slotFee.toLocaleString("en-US")}
                              </span>
                            )}
                            {selected && (
                              <CheckCircle2 className="ml-auto h-4 w-4 text-teal-600" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2.5 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Or Book an Advance Date
                  </span>
                  {activeSlot && (
                    <button
                      type="button"
                      onClick={() => setSelectedSlotKey("")}
                      className="cursor-pointer text-[11px] font-semibold text-[#2563EB] hover:underline"
                    >
                      Use custom date
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Advance Date
                    </label>
                    <input
                      type="date"
                      min={todayIso}
                      value={advanceDate}
                      onChange={(e) => {
                        setSelectedSlotKey("");
                        setAdvanceDate(e.target.value);
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Preferred Time
                    </label>
                    <select
                      value={advanceTime}
                      onChange={(e) => setAdvanceTime(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                    >
                      <option value="10:00 AM - 10:30 AM">
                        10:00 AM - 10:30 AM
                      </option>
                      <option value="11:30 AM - 12:00 PM">
                        11:30 AM - 12:00 PM
                      </option>
                      <option value="04:00 PM - 04:30 PM">
                        04:00 PM - 04:30 PM
                      </option>
                      <option value="07:00 PM - 07:30 PM">
                        07:00 PM - 07:30 PM
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Primary Symptoms / Reason for Visit *
                  </label>
                  <textarea
                    rows={3}
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="Describe your symptoms..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Relevant Medical History (Optional)
                  </label>
                  <input
                    type="text"
                    value={history}
                    onChange={(e) => setHistory(e.target.value)}
                    placeholder="Previous conditions, medications..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              {isRestrictedRole && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                  Logged in as <strong>{role}</strong>. Only{" "}
                  <strong>Patient</strong> accounts can book appointments.
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || sessionLoading || isRestrictedRole}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Redirecting to Stripe..."
                  : isRestrictedRole
                    ? "Booking Disabled for Staff"
                    : canBook
                      ? selectedFee !== null && selectedFee > 0
                        ? `Pay ৳${selectedFee.toLocaleString("en-US")} with Stripe`
                        : "Pay with Stripe"
                      : "Sign in as Patient to Book"}
              </button>

              {bookedConfirm && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  {bookedConfirm}
                </div>
              )}

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Advance dates supported · Expired dates automatically hidden
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function SpecialistDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </main>
      }
    >
      <SpecialistDetailsContent />
    </Suspense>
  );
}