
// // // // "use client";

// // // // import React, { Suspense, useEffect, useMemo, useState } from "react";
// // // // import Link from "next/link";
// // // // import { useParams, useSearchParams } from "next/navigation";
// // // // import toast from "react-hot-toast";
// // // // import {
// // // //   ArrowLeft,
// // // //   BadgeCheck,
// // // //   Building2,
// // // //   Calendar,
// // // //   CheckCircle2,
// // // //   Clock,
// // // //   GraduationCap,
// // // //   Languages,
// // // //   MapPin,
// // // //   ShieldCheck,
// // // //   Star,
// // // //   Video,
// // // //   Zap,
// // // // } from "lucide-react";

// // // // type ConsultationMode = "In-Person" | "Online";
// // // // type TabKey = "overview" | "education" | "clinic" | "reviews";

// // // // interface DoctorRecord {
// // // //   _id?: string;
// // // //   id?: string;
// // // //   name?: string;
// // // //   email?: string;
// // // //   image?: string;
// // // //   department?: string;
// // // //   specialization?: string;
// // // //   specialty?: string;
// // // //   bmdc?: string;
// // // //   clinic?: string;
// // // //   hospital?: string;
// // // //   city?: string;
// // // //   location?: string;
// // // //   experienceYears?: number;
// // // //   experience?: string | number;
// // // //   rating?: number;
// // // //   reviewCount?: number;
// // // //   consultationsCount?: number;
// // // //   responseTime?: string;
// // // //   satisfactionRate?: number;
// // // //   fee?: number;
// // // //   consultationFee?: number;
// // // //   bio?: string;
// // // //   specialties?: string[];
// // // //   education?: string[];
// // // //   languages?: string[];
// // // // }

// // // // interface SlotRecord {
// // // //   _id?: string;
// // // //   id?: string;
// // // //   doctorId?: string;
// // // //   doctorEmail?: string;
// // // //   mode?: string;
// // // //   fee?: number;
// // // //   date?: string;
// // // //   day?: string;
// // // //   time?: string;
// // // //   timeSlot?: string;
// // // //   slots?: string[];
// // // //   status?: string;
// // // // }

// // // // interface SessionUser {
// // // //   id?: string;
// // // //   name?: string;
// // // //   email?: string;
// // // //   role?: string;
// // // // }

// // // // const API_URL = (
// // // //   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// // // // ).replace(/\/+$/, "");

// // // // function normalizeMode(raw?: string | null): ConsultationMode {
// // // //   const val = String(raw || "")
// // // //     .trim()
// // // //     .toLowerCase();
// // // //   if (
// // // //     val.includes("person") ||
// // // //     val.includes("clinic") ||
// // // //     val.includes("offline")
// // // //   ) {
// // // //     return "In-Person";
// // // //   }
// // // //   return "Online";
// // // // }

// // // // function extractArray(payload: unknown): unknown[] {
// // // //   if (Array.isArray(payload)) return payload;
// // // //   if (payload && typeof payload === "object") {
// // // //     const obj = payload as Record<string, unknown>;
// // // //     if (Array.isArray(obj.data)) return obj.data;
// // // //     if (Array.isArray(obj.slots)) return obj.slots;
// // // //     if (Array.isArray(obj.schedules)) return obj.schedules;
// // // //     if (Array.isArray(obj.doctors)) return obj.doctors;
// // // //   }
// // // //   return [];
// // // // }

// // // // function getNextDates(count = 5): { key: string; label: string; full: string }[] {
// // // //   const out: { key: string; label: string; full: string }[] = [];
// // // //   const now = new Date();
// // // //   for (let i = 0; i < count; i++) {
// // // //     const d = new Date(now);
// // // //     d.setDate(now.getDate() + i);
// // // //     const iso = d.toISOString().slice(0, 10);
// // // //     const shortLabel = d.toLocaleDateString("en-US", {
// // // //       weekday: "short",
// // // //       month: "short",
// // // //       day: "numeric",
// // // //     });
// // // //     const fullLabel = d.toLocaleDateString("en-US", {
// // // //       weekday: "long",
// // // //       month: "long",
// // // //       day: "numeric",
// // // //       year: "numeric",
// // // //     });
// // // //     out.push({ key: iso, label: shortLabel, full: fullLabel });
// // // //   }
// // // //   return out;
// // // // }

// // // // function SpecialistDetailsContent() {
// // // //   const params = useParams<{ id: string }>();
// // // //   const searchParams = useSearchParams();
// // // //   const doctorId = String(params?.id || "").trim();

// // // //   const [doctor, setDoctor] = useState<DoctorRecord | null>(null);
// // // //   const [slots, setSlots] = useState<SlotRecord[]>([]);
// // // //   const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
// // // //   const [sessionLoading, setSessionLoading] = useState(true);
// // // //   const [loading, setLoading] = useState(true);
// // // //   const [activeTab, setActiveTab] = useState<TabKey>("overview");

// // // //   const [selectedMode, setSelectedMode] = useState<ConsultationMode>(() =>
// // // //     normalizeMode(searchParams.get("mode"))
// // // //   );
// // // //   const dateOptions = useMemo(() => getNextDates(5), []);
// // // //   const [selectedDate, setSelectedDate] = useState<string>(
// // // //     dateOptions[0]?.key || ""
// // // //   );
// // // //   const [selectedTime, setSelectedTime] = useState<string>("");
// // // //   const [submitting, setSubmitting] = useState(false);
// // // //   const [bookedConfirm, setBookedConfirm] = useState<string | null>(null);

// // // //   useEffect(() => {
// // // //     setSelectedMode(normalizeMode(searchParams.get("mode")));
// // // //   }, [searchParams]);

// // // //   // Fetch current session/role
// // // //   useEffect(() => {
// // // //     const controller = new AbortController();

// // // //     async function loadSession() {
// // // //       try {
// // // //         const res = await fetch("/api/auth/get-session", {
// // // //           cache: "no-store",
// // // //           credentials: "include",
// // // //           signal: controller.signal,
// // // //         }).catch(() => null);

// // // //         if (res && res.ok) {
// // // //           const data = (await res.json().catch(() => null)) as {
// // // //             user?: SessionUser;
// // // //             data?: { user?: SessionUser };
// // // //           } | null;
// // // //           const user = data?.user || data?.data?.user || null;
// // // //           if (!controller.signal.aborted && user) {
// // // //             setCurrentUser(user);
// // // //             return;
// // // //           }
// // // //         }

// // // //         const fallbackRes = await fetch(`${API_URL}/auth/me`, {
// // // //           cache: "no-store",
// // // //           credentials: "include",
// // // //           signal: controller.signal,
// // // //         }).catch(() => null);

// // // //         if (fallbackRes && fallbackRes.ok) {
// // // //           const raw = (await fallbackRes.json().catch(() => null)) as
// // // //             | SessionUser
// // // //             | { user?: SessionUser }
// // // //             | null;
// // // //           const user =
// // // //             raw && "user" in raw && raw.user ? raw.user : (raw as SessionUser);
// // // //           if (!controller.signal.aborted && user?.email) {
// // // //             setCurrentUser(user);
// // // //           }
// // // //         }
// // // //       } finally {
// // // //         if (!controller.signal.aborted) {
// // // //           setSessionLoading(false);
// // // //         }
// // // //       }
// // // //     }

// // // //     void loadSession();
// // // //     return () => controller.abort();
// // // //   }, []);

// // // //   // Fetch doctor & slots from API
// // // //   useEffect(() => {
// // // //     if (!doctorId) return;
// // // //     const controller = new AbortController();

// // // //     async function loadDetails() {
// // // //       setLoading(true);
// // // //       try {
// // // //         const [docRes, slotsRes] = await Promise.all([
// // // //           fetch(`${API_URL}/doctors/${encodeURIComponent(doctorId)}`, {
// // // //             cache: "no-store",
// // // //             signal: controller.signal,
// // // //           }).catch(() => null),
// // // //           fetch(`${API_URL}/slots`, {
// // // //             cache: "no-store",
// // // //             signal: controller.signal,
// // // //           }).catch(() => null),
// // // //         ]);

// // // //         let loadedDoctor: DoctorRecord | null = null;
// // // //         if (docRes && docRes.ok) {
// // // //           const raw = await docRes.json();
// // // //           loadedDoctor =
// // // //             raw && typeof raw === "object" && "data" in raw
// // // //               ? ((raw as { data: DoctorRecord }).data ?? null)
// // // //               : (raw as DoctorRecord);
// // // //         }

// // // //         if (!loadedDoctor) {
// // // //           const allDocsRes = await fetch(`${API_URL}/doctors`, {
// // // //             cache: "no-store",
// // // //             signal: controller.signal,
// // // //           }).catch(() => null);
// // // //           if (allDocsRes && allDocsRes.ok) {
// // // //             const list = extractArray(
// // // //               await allDocsRes.json()
// // // //             ) as DoctorRecord[];
// // // //             loadedDoctor =
// // // //               list.find(
// // // //                 (d) =>
// // // //                   String(d._id || d.id || "").toLowerCase() ===
// // // //                   doctorId.toLowerCase()
// // // //               ) || null;
// // // //           }
// // // //         }

// // // //         let allSlots: SlotRecord[] = [];
// // // //         if (slotsRes && slotsRes.ok) {
// // // //           allSlots = extractArray(await slotsRes.json()) as SlotRecord[];
// // // //         }
// // // //         if (allSlots.length === 0) {
// // // //           const schedRes = await fetch(`${API_URL}/doctor-schedules`, {
// // // //             cache: "no-store",
// // // //             signal: controller.signal,
// // // //           }).catch(() => null);
// // // //           if (schedRes && schedRes.ok) {
// // // //             allSlots = extractArray(await schedRes.json()) as SlotRecord[];
// // // //           }
// // // //         }

// // // //         const emailKey = String(loadedDoctor?.email || "")
// // // //           .trim()
// // // //           .toLowerCase();
// // // //         const idKey = String(loadedDoctor?._id || loadedDoctor?.id || doctorId)
// // // //           .trim()
// // // //           .toLowerCase();

// // // //         const matchedSlots = allSlots.filter((s) => {
// // // //           const st = String(s.status || "").toLowerCase();
// // // //           if (st === "rejected" || st === "cancelled") return false;
// // // //           const sId = String(s.doctorId || "")
// // // //             .trim()
// // // //             .toLowerCase();
// // // //           const sEmail = String(s.doctorEmail || "")
// // // //             .trim()
// // // //             .toLowerCase();
// // // //           return (idKey && sId === idKey) || (emailKey && sEmail === emailKey);
// // // //         });

// // // //         if (!controller.signal.aborted) {
// // // //           setDoctor(loadedDoctor);
// // // //           setSlots(matchedSlots);
// // // //         }
// // // //       } catch (err) {
// // // //         if (err instanceof DOMException && err.name === "AbortError") return;
// // // //         if (!controller.signal.aborted) {
// // // //           toast.error("Could not load specialist details.");
// // // //         }
// // // //       } finally {
// // // //         if (!controller.signal.aborted) setLoading(false);
// // // //       }
// // // //     }

// // // //     void loadDetails();
// // // //     return () => controller.abort();
// // // //   }, [doctorId]);

// // // //   const role = String(currentUser?.role || "")
// // // //     .trim()
// // // //     .toLowerCase();
// // // //   const isRestrictedRole = role === "admin" || role === "doctor";
// // // //   const canBook = !sessionLoading && Boolean(currentUser) && !isRestrictedRole;

// // // //   const fallbackFee = Number(doctor?.consultationFee ?? doctor?.fee ?? 1000);

// // // //   const feeByMode = useMemo(() => {
// // // //     const map: Record<ConsultationMode, number> = {
// // // //       "In-Person": fallbackFee,
// // // //       Online: fallbackFee,
// // // //     };
// // // //     for (const mode of ["In-Person", "Online"] as ConsultationMode[]) {
// // // //       const fees = slots
// // // //         .filter((s) => normalizeMode(s.mode) === mode)
// // // //         .map((s) => Number(s.fee))
// // // //         .filter((f) => Number.isFinite(f) && f > 0);
// // // //       if (fees.length > 0) map[mode] = Math.min(...fees);
// // // //     }
// // // //     return map;
// // // //   }, [slots, fallbackFee]);

// // // //   const availableTimes = useMemo(() => {
// // // //     const fromApi = slots
// // // //       .filter((s) => {
// // // //         if (normalizeMode(s.mode) !== selectedMode) return false;
// // // //         if (!s.date) return true;
// // // //         return String(s.date).slice(0, 10) === selectedDate;
// // // //       })
// // // //       .flatMap((s) => {
// // // //         if (Array.isArray(s.slots) && s.slots.length > 0) return s.slots;
// // // //         const t = s.time || s.timeSlot;
// // // //         return t ? [String(t)] : [];
// // // //       });

// // // //     if (fromApi.length > 0) return Array.from(new Set(fromApi));
// // // //     return ["09:00 AM", "10:30 AM", "04:30 PM", "06:00 PM", "07:30 PM"];
// // // //   }, [slots, selectedMode, selectedDate]);

// // // //   useEffect(() => {
// // // //     if (!availableTimes.includes(selectedTime)) {
// // // //       setSelectedTime(availableTimes[0] || "");
// // // //     }
// // // //   }, [availableTimes, selectedTime]);

// // // //   const selectedDateObj =
// // // //     dateOptions.find((d) => d.key === selectedDate) || dateOptions[0];
// // // //   const currentFee = feeByMode[selectedMode] || fallbackFee;

// // // //   const handleConfirmAppointment = async () => {
// // // //     if (!doctor || !selectedTime) return;

// // // //     if (!currentUser) {
// // // //       toast.error("Please sign in as a Patient to book an appointment.");
// // // //       return;
// // // //     }

// // // //     if (isRestrictedRole) {
// // // //       toast.error(
// // // //         `Only Patients can book appointments. ${role.toUpperCase()} accounts cannot book.`
// // // //       );
// // // //       return;
// // // //     }

// // // //     setSubmitting(true);
// // // //     setBookedConfirm(null);
// // // //     try {
// // // //       const payload = {
// // // //         doctorId: doctor._id || doctor.id || doctorId,
// // // //         doctorName: doctor.name || "Dr. Specialist",
// // // //         doctorEmail: doctor.email || "",
// // // //         patientId: currentUser.id || "",
// // // //         patientEmail: currentUser.email || "",
// // // //         patientName: currentUser.name || "",
// // // //         mode: selectedMode,
// // // //         date: selectedDate,
// // // //         time: selectedTime,
// // // //         fee: currentFee,
// // // //         status: "pending",
// // // //       };

// // // //       const res = await fetch(`${API_URL}/appointments`, {
// // // //         method: "POST",
// // // //         headers: { "Content-Type": "application/json" },
// // // //         credentials: "include",
// // // //         body: JSON.stringify(payload),
// // // //       });

// // // //       if (!res.ok) {
// // // //         const errData = (await res.json().catch(() => null)) as {
// // // //           message?: string;
// // // //         } | null;
// // // //         toast.error(errData?.message || "Could not book appointment.");
// // // //         return;
// // // //       }

// // // //       setBookedConfirm(
// // // //         `Appointment requested for ${selectedDateObj?.full} at ${selectedTime} (${selectedMode}).`
// // // //       );
// // // //       toast.success("Appointment booked successfully!");
// // // //     } catch {
// // // //       toast.error("Network error while booking appointment.");
// // // //     } finally {
// // // //       setSubmitting(false);
// // // //     }
// // // //   };

// // // //   if (loading) {
// // // //     return (
// // // //       <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
// // // //         <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
// // // //       </main>
// // // //     );
// // // //   }

// // // //   if (!doctor) {
// // // //     return (
// // // //       <main className="mx-auto max-w-3xl px-4 py-16 text-center">
// // // //         <h1 className="text-xl font-bold text-slate-900">
// // // //           Specialist not found
// // // //         </h1>
// // // //         <Link
// // // //           href="/specialists"
// // // //           className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
// // // //         >
// // // //           <ArrowLeft className="h-4 w-4" />
// // // //           Back to Find Specialists
// // // //         </Link>
// // // //       </main>
// // // //     );
// // // //   }

// // // //   const name = doctor.name || "Dr. Emon Hasan";
// // // //   const specialty =
// // // //     doctor.specialization ||
// // // //     doctor.specialty ||
// // // //     doctor.department ||
// // // //     "General Physician";
// // // //   const department = doctor.department || "Cardiologist";
// // // //   const clinic = doctor.clinic || doctor.hospital || "CareSync Telehealth Hub";
// // // //   const city = doctor.city || doctor.location || "Dhanmondi, Dhaka";
// // // //   const expYears =
// // // //     typeof doctor.experienceYears === "number"
// // // //       ? doctor.experienceYears
// // // //       : parseInt(String(doctor.experience ?? "6"), 10) || 6;
// // // //   const rating = Number(doctor.rating ?? 4.9).toFixed(1);
// // // //   const reviewCount = Number(doctor.reviewCount ?? 142);

// // // //   const specialtiesList =
// // // //     doctor.specialties && doctor.specialties.length > 0
// // // //       ? doctor.specialties
// // // //       : [
// // // //           "General Medicine",
// // // //           "Cardiology",
// // // //           "Hypertension",
// // // //           "Preventive Care",
// // // //           "Family Medicine",
// // // //         ];

// // // //   const educationList =
// // // //     doctor.education && doctor.education.length > 0
// // // //       ? doctor.education
// // // //       : [
// // // //           "MBBS — Dhaka Medical College (DMC)",
// // // //           "FCPS (Cardiology) — Bangladesh College of Physicians and Surgeons (BCPS)",
// // // //           "Post Graduate Course in Cardiology — BSMMU",
// // // //         ];

// // // //   const languagesList =
// // // //     doctor.languages && doctor.languages.length > 0
// // // //       ? doctor.languages
// // // //       : ["Bangla", "English"];

// // // //   return (
// // // //     <main className="min-h-screen bg-[#F4F7FB] pb-16">
// // // //       <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
// // // //         <div className="space-y-1.5">
// // // //           <Link
// // // //             href="/specialists"
// // // //             className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
// // // //           >
// // // //             <ArrowLeft className="h-3.5 w-3.5" />
// // // //             Back to Find Specialists
// // // //           </Link>
// // // //           <p className="text-xs text-slate-500">
// // // //             <Link href="/" className="hover:text-slate-800">
// // // //               Home
// // // //             </Link>{" "}
// // // //             /{" "}
// // // //             <Link href="/specialists" className="hover:text-slate-800">
// // // //               Find Specialists
// // // //             </Link>{" "}
// // // //             / <span className="font-medium text-slate-700">{name}</span>
// // // //           </p>
// // // //         </div>

// // // //         <div className="mt-5 grid gap-6 lg:grid-cols-12">
// // // //           <div className="space-y-5 lg:col-span-8">
// // // //             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
// // // //               <div className="flex flex-col gap-5 sm:flex-row">
// // // //                 <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-44">
// // // //                   {doctor.image ? (
// // // //                     // eslint-disable-next-line @next/next/no-img-element
// // // //                     <img
// // // //                       src={doctor.image}
// // // //                       alt={name}
// // // //                       className="h-full w-full object-cover object-top"
// // // //                     />
// // // //                   ) : (
// // // //                     <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-[#2563EB]">
// // // //                       {name.replace(/^Dr\.\s*/i, "").charAt(0) || "D"}
// // // //                     </div>
// // // //                   )}
// // // //                 </div>

// // // //                 <div className="min-w-0 flex-1 space-y-2.5">
// // // //                   <div className="flex flex-wrap items-center gap-1.5">
// // // //                     <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
// // // //                       <BadgeCheck className="h-3.5 w-3.5" />
// // // //                       Verified
// // // //                     </span>
// // // //                     <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
// // // //                       {specialty}
// // // //                     </span>
// // // //                     {doctor.bmdc && (
// // // //                       <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
// // // //                         BMDC: {doctor.bmdc}
// // // //                       </span>
// // // //                     )}
// // // //                   </div>

// // // //                   <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
// // // //                   <p className="text-sm text-slate-600">
// // // //                     {specialty} · {department}
// // // //                   </p>

// // // //                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
// // // //                     <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
// // // //                       <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
// // // //                       {rating}{" "}
// // // //                       <span className="font-normal text-slate-500">
// // // //                         ({reviewCount} reviews)
// // // //                       </span>
// // // //                     </span>
// // // //                     <span className="inline-flex items-center gap-1">
// // // //                       <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
// // // //                       {expYears}+ Years Experience
// // // //                     </span>
// // // //                   </div>

// // // //                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
// // // //                     <span className="inline-flex items-center gap-1.5">
// // // //                       <Building2 className="h-3.5 w-3.5 text-slate-400" />
// // // //                       {clinic}
// // // //                     </span>
// // // //                     <span className="inline-flex items-center gap-1.5">
// // // //                       <MapPin className="h-3.5 w-3.5 text-slate-400" />
// // // //                       {city}
// // // //                     </span>
// // // //                   </div>
// // // //                 </div>
// // // //               </div>

// // // //               <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
// // // //                 <span>
// // // //                   Consultations:{" "}
// // // //                   <strong className="text-slate-900">
// // // //                     {doctor.consultationsCount ?? 520}+
// // // //                   </strong>
// // // //                 </span>
// // // //                 <span>
// // // //                   Response Time:{" "}
// // // //                   <strong className="text-slate-900">
// // // //                     {doctor.responseTime || "< 30 mins"}
// // // //                   </strong>
// // // //                 </span>
// // // //                 <span>
// // // //                   Patient Satisfaction:{" "}
// // // //                   <strong className="text-slate-900">
// // // //                     {doctor.satisfactionRate ?? 99}%
// // // //                   </strong>
// // // //                 </span>
// // // //               </div>
// // // //             </section>

// // // //             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
// // // //               <div className="flex flex-wrap gap-6 border-b border-slate-200 text-sm font-semibold">
// // // //                 {(
// // // //                   [
// // // //                     ["overview", "Overview"],
// // // //                     ["education", "Experience & Education"],
// // // //                     ["clinic", "Clinic & Fee"],
// // // //                     ["reviews", `Reviews (${reviewCount})`],
// // // //                   ] as [TabKey, string][]
// // // //                 ).map(([key, label]) => (
// // // //                   <button
// // // //                     key={key}
// // // //                     type="button"
// // // //                     onClick={() => setActiveTab(key)}
// // // //                     className={`cursor-pointer border-b-2 pb-3 transition ${
// // // //                       activeTab === key
// // // //                         ? "border-[#2563EB] text-[#2563EB]"
// // // //                         : "border-transparent text-slate-500 hover:text-slate-800"
// // // //                     }`}
// // // //                   >
// // // //                     {label}
// // // //                   </button>
// // // //                 ))}
// // // //               </div>

// // // //               {activeTab === "overview" && (
// // // //                 <div className="mt-5 space-y-6">
// // // //                   <div>
// // // //                     <h2 className="text-sm font-bold text-slate-900">
// // // //                       About Doctor
// // // //                     </h2>
// // // //                     <p className="mt-2 text-sm leading-relaxed text-slate-600">
// // // //                       {doctor.bio ||
// // // //                         `${name} is a dedicated ${specialty} and ${department} with over ${expYears} years of experience specializing in clinical diagnostics, chronic care management, lifestyle counseling, and preventive healthcare at ${clinic}.`}
// // // //                     </p>
// // // //                   </div>

// // // //                   <div>
// // // //                     <h3 className="text-sm font-bold text-slate-900">
// // // //                       Specialties
// // // //                     </h3>
// // // //                     <div className="mt-2.5 flex flex-wrap gap-2">
// // // //                       {specialtiesList.map((item) => (
// // // //                         <span
// // // //                           key={item}
// // // //                           className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
// // // //                         >
// // // //                           {item}
// // // //                         </span>
// // // //                       ))}
// // // //                     </div>
// // // //                   </div>

// // // //                   <div>
// // // //                     <h3 className="text-sm font-bold text-slate-900">
// // // //                       Education &amp; Training
// // // //                     </h3>
// // // //                     <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
// // // //                       {educationList.map((edu) => (
// // // //                         <li key={edu} className="flex items-start gap-2.5">
// // // //                           <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
// // // //                           <span>{edu}</span>
// // // //                         </li>
// // // //                       ))}
// // // //                     </ul>
// // // //                   </div>

// // // //                   <div>
// // // //                     <h3 className="text-sm font-bold text-slate-900">
// // // //                       Languages Spoken
// // // //                     </h3>
// // // //                     <p className="mt-2 inline-flex items-center gap-2 text-sm text-slate-700">
// // // //                       <Languages className="h-4 w-4 text-slate-400" />
// // // //                       {languagesList.join(", ")}
// // // //                     </p>
// // // //                   </div>
// // // //                 </div>
// // // //               )}

// // // //               {activeTab === "education" && (
// // // //                 <div className="mt-5 space-y-3">
// // // //                   {educationList.map((edu) => (
// // // //                     <div
// // // //                       key={edu}
// // // //                       className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm text-slate-800"
// // // //                     >
// // // //                       <GraduationCap className="h-4 w-4 text-[#2563EB]" />
// // // //                       <span>{edu}</span>
// // // //                     </div>
// // // //                   ))}
// // // //                 </div>
// // // //               )}

// // // //               {activeTab === "clinic" && (
// // // //                 <div className="mt-5 grid gap-3 sm:grid-cols-2">
// // // //                   <div className="rounded-xl border border-slate-200 p-4">
// // // //                     <p className="text-xs font-semibold text-slate-500">
// // // //                       In-Clinic Consultation
// // // //                     </p>
// // // //                     <p className="mt-1 text-xl font-bold text-slate-900">
// // // //                       ৳{feeByMode["In-Person"].toLocaleString("en-US")}
// // // //                     </p>
// // // //                     <p className="mt-1 text-xs text-slate-500">
// // // //                       {clinic} · {city}
// // // //                     </p>
// // // //                   </div>
// // // //                   <div className="rounded-xl border border-slate-200 p-4">
// // // //                     <p className="text-xs font-semibold text-slate-500">
// // // //                       Online Video Consultation
// // // //                     </p>
// // // //                     <p className="mt-1 text-xl font-bold text-slate-900">
// // // //                       ৳{feeByMode["Online"].toLocaleString("en-US")}
// // // //                     </p>
// // // //                     <p className="mt-1 text-xs text-slate-500">
// // // //                       Includes digital prescription
// // // //                     </p>
// // // //                   </div>
// // // //                 </div>
// // // //               )}

// // // //               {activeTab === "reviews" && (
// // // //                 <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
// // // //                   Rated <strong className="text-slate-900">{rating}/5</strong>{" "}
// // // //                   based on {reviewCount} verified patient consultations.
// // // //                 </div>
// // // //               )}
// // // //             </section>
// // // //           </div>

// // // //           <div className="lg:col-span-4">
// // // //             <aside className="sticky top-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
// // // //               <div className="h-1.5 w-full bg-[#2563EB]" />

// // // //               <div className="space-y-5 p-5">
// // // //                 <div>
// // // //                   <h2 className="text-lg font-bold text-slate-900">
// // // //                     Book Appointment
// // // //                   </h2>
// // // //                   <p className="text-xs text-slate-500">
// // // //                     Select mode, date, and time slot
// // // //                   </p>
// // // //                 </div>

// // // //                 <div>
// // // //                   <p className="mb-2 text-xs font-semibold text-slate-700">
// // // //                     Consultation Mode
// // // //                   </p>
// // // //                   <div className="grid grid-cols-2 gap-2.5">
// // // //                     {(
// // // //                       [
// // // //                         ["In-Person", "In-Clinic", Building2],
// // // //                         ["Online", "Online Video", Video],
// // // //                       ] as [ConsultationMode, string, typeof Video][]
// // // //                     ).map(([mode, label, Icon]) => {
// // // //                       const active = selectedMode === mode;
// // // //                       return (
// // // //                         <button
// // // //                           key={mode}
// // // //                           type="button"
// // // //                           onClick={() => {
// // // //                             setSelectedMode(mode);
// // // //                             setBookedConfirm(null);
// // // //                           }}
// // // //                           className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition ${
// // // //                             active
// // // //                               ? "border-[#2563EB] bg-blue-50/70 text-[#2563EB] ring-1 ring-[#2563EB]"
// // // //                               : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
// // // //                           }`}
// // // //                         >
// // // //                           {active && (
// // // //                             <CheckCircle2 className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-white text-[#2563EB]" />
// // // //                           )}
// // // //                           <Icon className="h-4 w-4" />
// // // //                           <span className="mt-1 text-xs font-semibold">
// // // //                             {label}
// // // //                           </span>
// // // //                           <span className="text-[11px] font-medium text-slate-500">
// // // //                             ৳{feeByMode[mode].toLocaleString("en-US")}
// // // //                           </span>
// // // //                         </button>
// // // //                       );
// // // //                     })}
// // // //                   </div>
// // // //                 </div>

// // // //                 <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
// // // //                   <div>
// // // //                     <p className="text-xs font-semibold text-slate-700">
// // // //                       Consultation Fee
// // // //                     </p>
// // // //                     <p className="text-[11px] text-slate-500">
// // // //                       Includes digital prescription
// // // //                     </p>
// // // //                   </div>
// // // //                   <div className="text-right">
// // // //                     <span className="text-lg font-extrabold text-[#2563EB]">
// // // //                       ৳{currentFee.toLocaleString("en-US")}
// // // //                     </span>
// // // //                     <span className="ml-1 text-[11px] text-slate-500">
// // // //                       / visit
// // // //                     </span>
// // // //                   </div>
// // // //                 </div>

// // // //                 <div>
// // // //                   <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
// // // //                     <Calendar className="h-3.5 w-3.5 text-slate-400" />
// // // //                     Date Selector
// // // //                   </label>
// // // //                   <div className="flex gap-2 overflow-x-auto pb-1">
// // // //                     {dateOptions.map((d) => {
// // // //                       const active = d.key === selectedDate;
// // // //                       return (
// // // //                         <button
// // // //                           key={d.key}
// // // //                           type="button"
// // // //                           onClick={() => {
// // // //                             setSelectedDate(d.key);
// // // //                             setBookedConfirm(null);
// // // //                           }}
// // // //                           className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
// // // //                             active
// // // //                               ? "border-[#2563EB] bg-[#2563EB] text-white"
// // // //                               : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
// // // //                           }`}
// // // //                         >
// // // //                           {d.label}
// // // //                         </button>
// // // //                       );
// // // //                     })}
// // // //                   </div>
// // // //                 </div>

// // // //                 <div>
// // // //                   <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
// // // //                     <Clock className="h-3.5 w-3.5 text-slate-400" />
// // // //                     Time Slots
// // // //                   </label>
// // // //                   <div className="grid grid-cols-3 gap-2">
// // // //                     {availableTimes.map((time) => {
// // // //                       const active = selectedTime === time;
// // // //                       return (
// // // //                         <button
// // // //                           key={time}
// // // //                           type="button"
// // // //                           onClick={() => {
// // // //                             setSelectedTime(time);
// // // //                             setBookedConfirm(null);
// // // //                           }}
// // // //                           className={`relative cursor-pointer rounded-lg border px-2 py-2 text-center transition ${
// // // //                             active
// // // //                               ? "border-[#2563EB] bg-[#2563EB] text-white"
// // // //                               : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
// // // //                           }`}
// // // //                         >
// // // //                           {active && (
// // // //                             <CheckCircle2 className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-white text-[#2563EB]" />
// // // //                           )}
// // // //                           <span className="block text-xs font-bold">{time}</span>
// // // //                           <span
// // // //                             className={`block text-[10px] ${
// // // //                               active ? "text-blue-100" : "text-slate-400"
// // // //                             }`}
// // // //                           >
// // // //                             Available
// // // //                           </span>
// // // //                         </button>
// // // //                       );
// // // //                     })}
// // // //                   </div>
// // // //                 </div>

// // // //                 <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs">
// // // //                   <div className="flex justify-between gap-2">
// // // //                     <span className="text-slate-500">Date:</span>
// // // //                     <span className="font-semibold text-slate-900">
// // // //                       {selectedDateObj?.full}
// // // //                     </span>
// // // //                   </div>
// // // //                   <div className="flex justify-between gap-2">
// // // //                     <span className="text-slate-500">Time:</span>
// // // //                     <span className="font-semibold text-slate-900">
// // // //                       {selectedTime} (
// // // //                       {selectedMode === "Online" ? "Online Video" : "In-Clinic"})
// // // //                     </span>
// // // //                   </div>
// // // //                   <div className="flex justify-between gap-2 border-t border-slate-200/70 pt-2">
// // // //                     <span className="text-slate-500">Total Fee:</span>
// // // //                     <span className="text-sm font-extrabold text-[#2563EB]">
// // // //                       ৳{currentFee.toLocaleString("en-US")}
// // // //                     </span>
// // // //                   </div>
// // // //                 </div>

// // // //                 {isRestrictedRole && (
// // // //                   <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
// // // //                     Logged in as <strong>{role}</strong>. Only{" "}
// // // //                     <strong>Patient</strong> accounts can book appointments.
// // // //                   </div>
// // // //                 )}

// // // //                 <button
// // // //                   type="button"
// // // //                   disabled={
// // // //                     submitting ||
// // // //                     sessionLoading ||
// // // //                     !selectedTime ||
// // // //                     isRestrictedRole
// // // //                   }
// // // //                   onClick={() => void handleConfirmAppointment()}
// // // //                   className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
// // // //                 >
// // // //                   <Calendar className="h-4 w-4" />
// // // //                   {submitting
// // // //                     ? "Confirming..."
// // // //                     : isRestrictedRole
// // // //                       ? "Booking Disabled for Staff"
// // // //                       : canBook
// // // //                         ? "Confirm Appointment"
// // // //                         : "Sign in as Patient to Book"}
// // // //                 </button>

// // // //                 {bookedConfirm && (
// // // //                   <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
// // // //                     {bookedConfirm}
// // // //                   </div>
// // // //                 )}

// // // //                 <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
// // // //                   <Zap className="h-3.5 w-3.5 text-amber-500" />
// // // //                   Instant confirmation · Free cancellation up to 2 hours before
// // // //                 </p>
// // // //               </div>
// // // //             </aside>
// // // //           </div>
// // // //         </div>
// // // //       </div>
// // // //     </main>
// // // //   );
// // // // }

// // // // export default function SpecialistDetailsPage() {
// // // //   return (
// // // //     <Suspense
// // // //       fallback={
// // // //         <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
// // // //           <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
// // // //         </main>
// // // //       }
// // // //     >
// // // //       <SpecialistDetailsContent />
// // // //     </Suspense>
// // // //   );
// // // // }










// // // "use client";

// // // import React, { Suspense, useEffect, useMemo, useState } from "react";
// // // import Link from "next/link";
// // // import { useParams, useSearchParams } from "next/navigation";
// // // import toast from "react-hot-toast";
// // // import {
// // //   ArrowLeft,
// // //   BadgeCheck,
// // //   Building2,
// // //   Calendar,
// // //   CheckCircle2,
// // //   ChevronLeft,
// // //   ChevronRight,
// // //   Clock,
// // //   GraduationCap,
// // //   Languages,
// // //   MapPin,
// // //   ShieldCheck,
// // //   Star,
// // //   Video,
// // //   Zap,
// // // } from "lucide-react";

// // // type ConsultationMode = "In-Person" | "Online";
// // // type TabKey = "overview" | "education" | "clinic" | "reviews";

// // // interface DoctorRecord {
// // //   _id?: string;
// // //   id?: string;
// // //   name?: string;
// // //   email?: string;
// // //   image?: string;
// // //   department?: string;
// // //   specialization?: string;
// // //   specialty?: string;
// // //   bmdc?: string;
// // //   clinic?: string;
// // //   hospital?: string;
// // //   city?: string;
// // //   location?: string;
// // //   experienceYears?: number;
// // //   experience?: string | number;
// // //   rating?: number;
// // //   reviewCount?: number;
// // //   consultationsCount?: number;
// // //   responseTime?: string;
// // //   satisfactionRate?: number;
// // //   fee?: number;
// // //   consultationFee?: number;
// // //   bio?: string;
// // //   specialties?: string[] | string | null;
// // //   education?: string[] | string | null;
// // //   languages?: string[] | string | null;
// // // }

// // // interface SlotRecord {
// // //   _id?: string;
// // //   id?: string;
// // //   doctorId?: string;
// // //   doctorEmail?: string;
// // //   mode?: string;
// // //   fee?: number;
// // //   date?: string;
// // //   day?: string;
// // //   time?: string;
// // //   timeSlot?: string;
// // //   timeWindow?: string;
// // //   slots?: string[];
// // //   status?: string;
// // // }

// // // interface AppointmentRecord {
// // //   doctorId?: string;
// // //   doctorEmail?: string;
// // //   date?: string;
// // //   time?: string;
// // //   mode?: string;
// // //   status?: string;
// // // }

// // // interface SessionUser {
// // //   id?: string;
// // //   name?: string;
// // //   email?: string;
// // //   role?: string;
// // // }

// // // const API_URL = (
// // //   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// // // ).replace(/\/+$/, "");

// // // const FULL_DAY_WEEKDAYS = new Set([0, 2, 4, 6]); // Sun, Tue, Thu, Sat

// // // const DEFAULT_MORNING_SLOTS = [
// // //   "09:00 AM",
// // //   "10:00 AM",
// // //   "11:00 AM",
// // //   "12:00 PM",
// // //   "01:00 PM",
// // // ];

// // // const DEFAULT_EVENING_SLOTS = [
// // //   "04:00 PM",
// // //   "05:00 PM",
// // //   "06:00 PM",
// // //   "07:00 PM",
// // //   "08:00 PM",
// // //   "09:00 PM",
// // // ];

// // // function normalizeMode(raw?: string | null): ConsultationMode {
// // //   const val = String(raw || "")
// // //     .trim()
// // //     .toLowerCase();
// // //   if (
// // //     val.includes("person") ||
// // //     val.includes("clinic") ||
// // //     val.includes("offline")
// // //   ) {
// // //     return "In-Person";
// // //   }
// // //   return "Online";
// // // }

// // // function toStringArray(value: unknown, fallback: string[]): string[] {
// // //   if (Array.isArray(value)) {
// // //     const cleaned = value
// // //       .map((item) => String(item ?? "").trim())
// // //       .filter(Boolean);
// // //     return cleaned.length > 0 ? cleaned : fallback;
// // //   }
// // //   if (typeof value === "string") {
// // //     const parts = value
// // //       .split(",")
// // //       .map((item) => item.trim())
// // //       .filter(Boolean);
// // //     return parts.length > 0 ? parts : fallback;
// // //   }
// // //   return fallback;
// // // }

// // // function extractArray(payload: unknown): unknown[] {
// // //   if (Array.isArray(payload)) return payload;
// // //   if (payload && typeof payload === "object") {
// // //     const obj = payload as Record<string, unknown>;
// // //     if (Array.isArray(obj.data)) return obj.data;
// // //     if (Array.isArray(obj.slots)) return obj.slots;
// // //     if (Array.isArray(obj.schedules)) return obj.schedules;
// // //     if (Array.isArray(obj.doctors)) return obj.doctors;
// // //     if (Array.isArray(obj.appointments)) return obj.appointments;
// // //   }
// // //   return [];
// // // }

// // // function parseTimeToMinutes(label: string): number | null {
// // //   const m = label.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
// // //   if (!m) return null;
// // //   let h = Number(m[1]);
// // //   const min = Number(m[2]);
// // //   const mer = m[3].toUpperCase();
// // //   if (mer === "PM" && h !== 12) h += 12;
// // //   if (mer === "AM" && h === 12) h = 0;
// // //   return h * 60 + min;
// // // }

// // // function formatMinutesToLabel(mins: number): string {
// // //   const norm = ((mins % 1440) + 1440) % 1440;
// // //   const h24 = Math.floor(norm / 60);
// // //   const m = norm % 60;
// // //   const mer = h24 >= 12 ? "PM" : "AM";
// // //   const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
// // //   return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${mer}`;
// // // }

// // // function expandTimeWindow(raw: string, stepMinutes = 60): string[] {
// // //   const trimmed = raw.trim();
// // //   if (!trimmed) return [];
// // //   const match = trimmed.match(
// // //     /(\d{1,2}:\d{2}\s*(?:AM|PM))\s*-\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/i
// // //   );
// // //   if (!match) return [trimmed];

// // //   const start = parseTimeToMinutes(match[1]);
// // //   let end = parseTimeToMinutes(match[2]);
// // //   if (start === null || end === null) return [trimmed];
// // //   if (end <= start) end += 1440;

// // //   const out: string[] = [];
// // //   for (let cur = start; cur <= end; cur += stepMinutes) {
// // //     out.push(formatMinutesToLabel(cur));
// // //     if (out.length >= 16) break;
// // //   }
// // //   return out.length > 0 ? out : [trimmed];
// // // }

// // // function toLocalIso(d: Date): string {
// // //   const y = d.getFullYear();
// // //   const m = String(d.getMonth() + 1).padStart(2, "0");
// // //   const day = String(d.getDate()).padStart(2, "0");
// // //   return `${y}-${m}-${day}`;
// // // }

// // // interface CalendarDayItem {
// // //   key: string;
// // //   weekdayShort: string;
// // //   dayNumber: number;
// // //   fullLabel: string;
// // //   isFullDay: boolean;
// // //   hasDoctorSlot: boolean;
// // // }

// // // function buildCalendarDays(
// // //   year: number,
// // //   monthIndex: number,
// // //   doctorSlotDates: Set<string>
// // // ): CalendarDayItem[] {
// // //   const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
// // //   const items: CalendarDayItem[] = [];

// // //   for (let day = 1; day <= daysInMonth; day++) {
// // //     const d = new Date(year, monthIndex, day);
// // //     const key = toLocalIso(d);
// // //     const weekday = d.getDay();
// // //     items.push({
// // //       key,
// // //       weekdayShort: d.toLocaleDateString("en-US", { weekday: "short" }),
// // //       dayNumber: day,
// // //       fullLabel: d.toLocaleDateString("en-US", {
// // //         weekday: "long",
// // //         month: "long",
// // //         day: "numeric",
// // //         year: "numeric",
// // //       }),
// // //       isFullDay: FULL_DAY_WEEKDAYS.has(weekday),
// // //       hasDoctorSlot: doctorSlotDates.has(key),
// // //     });
// // //   }
// // //   return items;
// // // }

// // // function SpecialistDetailsContent() {
// // //   const params = useParams<{ id: string }>();
// // //   const searchParams = useSearchParams();
// // //   const doctorId = String(params?.id || "").trim();

// // //   const [doctor, setDoctor] = useState<DoctorRecord | null>(null);
// // //   const [slots, setSlots] = useState<SlotRecord[]>([]);
// // //   const [bookedAppointments, setBookedAppointments] = useState<
// // //     AppointmentRecord[]
// // //   >([]);
// // //   const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
// // //   const [sessionLoading, setSessionLoading] = useState(true);
// // //   const [loading, setLoading] = useState(true);
// // //   const [activeTab, setActiveTab] = useState<TabKey>("overview");

// // //   const queryModeParam = searchParams.get("mode");
// // //   const queryMode = useMemo(
// // //     () => normalizeMode(queryModeParam),
// // //     [queryModeParam]
// // //   );
// // //   const [modeOverride, setModeOverride] = useState<{
// // //     queryParam: string | null;
// // //     mode: ConsultationMode;
// // //   } | null>(null);

// // //   const selectedMode: ConsultationMode =
// // //     modeOverride && modeOverride.queryParam === queryModeParam
// // //       ? modeOverride.mode
// // //       : queryMode;

// // //   const setSelectedMode = (mode: ConsultationMode) => {
// // //     setModeOverride({ queryParam: queryModeParam, mode });
// // //   };

// // //   const initialDate = useMemo(() => new Date(), []);
// // //   const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
// // //   const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());
// // //   const [windowStartIdx, setWindowStartIdx] = useState<number>(() =>
// // //     Math.max(0, initialDate.getDate() - 1)
// // //   );
// // //   const [selectedDate, setSelectedDate] = useState<string>(() =>
// // //     toLocalIso(initialDate)
// // //   );
// // //   const [selectedTime, setSelectedTime] = useState<string>("");
// // //   const [submitting, setSubmitting] = useState(false);
// // //   const [bookedConfirm, setBookedConfirm] = useState<string | null>(null);

// // //   // Fetch current session/role
// // //   useEffect(() => {
// // //     const controller = new AbortController();

// // //     async function loadSession() {
// // //       try {
// // //         const res = await fetch("/api/auth/get-session", {
// // //           cache: "no-store",
// // //           credentials: "include",
// // //           signal: controller.signal,
// // //         }).catch(() => null);

// // //         if (res && res.ok) {
// // //           const data = (await res.json().catch(() => null)) as {
// // //             user?: SessionUser;
// // //             data?: { user?: SessionUser };
// // //           } | null;
// // //           const user = data?.user || data?.data?.user || null;
// // //           if (!controller.signal.aborted && user) {
// // //             setCurrentUser(user);
// // //             return;
// // //           }
// // //         }

// // //         const fallbackRes = await fetch(`${API_URL}/auth/me`, {
// // //           cache: "no-store",
// // //           credentials: "include",
// // //           signal: controller.signal,
// // //         }).catch(() => null);

// // //         if (fallbackRes && fallbackRes.ok) {
// // //           const raw = (await fallbackRes.json().catch(() => null)) as
// // //             | SessionUser
// // //             | { user?: SessionUser }
// // //             | null;
// // //           const user =
// // //             raw && "user" in raw && raw.user ? raw.user : (raw as SessionUser);
// // //           if (!controller.signal.aborted && user?.email) {
// // //             setCurrentUser(user);
// // //           }
// // //         }
// // //       } finally {
// // //         if (!controller.signal.aborted) {
// // //           setSessionLoading(false);
// // //         }
// // //       }
// // //     }

// // //     void loadSession();
// // //     return () => controller.abort();
// // //   }, []);

// // //   // Fetch doctor, slots & appointments from API
// // //   useEffect(() => {
// // //     if (!doctorId) return;
// // //     const controller = new AbortController();

// // //     async function loadDetails() {
// // //       setLoading(true);
// // //       try {
// // //         const [docRes, slotsRes, apptRes] = await Promise.all([
// // //           fetch(`${API_URL}/doctors/${encodeURIComponent(doctorId)}`, {
// // //             cache: "no-store",
// // //             signal: controller.signal,
// // //           }).catch(() => null),
// // //           fetch(`${API_URL}/slots`, {
// // //             cache: "no-store",
// // //             signal: controller.signal,
// // //           }).catch(() => null),
// // //           fetch(`${API_URL}/appointments`, {
// // //             cache: "no-store",
// // //             credentials: "include",
// // //             signal: controller.signal,
// // //           }).catch(() => null),
// // //         ]);

// // //         let loadedDoctor: DoctorRecord | null = null;
// // //         if (docRes && docRes.ok) {
// // //           const raw = await docRes.json();
// // //           loadedDoctor =
// // //             raw && typeof raw === "object" && "data" in raw
// // //               ? ((raw as { data: DoctorRecord }).data ?? null)
// // //               : (raw as DoctorRecord);
// // //         }

// // //         if (!loadedDoctor) {
// // //           const allDocsRes = await fetch(`${API_URL}/doctors`, {
// // //             cache: "no-store",
// // //             signal: controller.signal,
// // //           }).catch(() => null);
// // //           if (allDocsRes && allDocsRes.ok) {
// // //             const list = extractArray(
// // //               await allDocsRes.json()
// // //             ) as DoctorRecord[];
// // //             loadedDoctor =
// // //               list.find(
// // //                 (d) =>
// // //                   String(d._id || d.id || "").toLowerCase() ===
// // //                   doctorId.toLowerCase()
// // //               ) || null;
// // //           }
// // //         }

// // //         let allSlots: SlotRecord[] = [];
// // //         if (slotsRes && slotsRes.ok) {
// // //           allSlots = extractArray(await slotsRes.json()) as SlotRecord[];
// // //         }
// // //         if (allSlots.length === 0) {
// // //           const schedRes = await fetch(`${API_URL}/doctor-schedules`, {
// // //             cache: "no-store",
// // //             signal: controller.signal,
// // //           }).catch(() => null);
// // //           if (schedRes && schedRes.ok) {
// // //             allSlots = extractArray(await schedRes.json()) as SlotRecord[];
// // //           }
// // //         }

// // //         const emailKey = String(loadedDoctor?.email || "")
// // //           .trim()
// // //           .toLowerCase();
// // //         const idKey = String(loadedDoctor?._id || loadedDoctor?.id || doctorId)
// // //           .trim()
// // //           .toLowerCase();

// // //         const matchedSlots = allSlots.filter((s) => {
// // //           const st = String(s.status || "").toLowerCase();
// // //           if (st === "rejected" || st === "cancelled") return false;
// // //           const sId = String(s.doctorId || "")
// // //             .trim()
// // //             .toLowerCase();
// // //           const sEmail = String(s.doctorEmail || "")
// // //             .trim()
// // //             .toLowerCase();
// // //           return (idKey && sId === idKey) || (emailKey && sEmail === emailKey);
// // //         });

// // //         let matchedAppts: AppointmentRecord[] = [];
// // //         if (apptRes && apptRes.ok) {
// // //           const allAppts = extractArray(
// // //             await apptRes.json()
// // //           ) as AppointmentRecord[];
// // //           matchedAppts = allAppts.filter((a) => {
// // //             const st = String(a.status || "").toLowerCase();
// // //             if (st === "cancelled" || st === "rejected") return false;
// // //             const aId = String(a.doctorId || "")
// // //               .trim()
// // //               .toLowerCase();
// // //             const aEmail = String(a.doctorEmail || "")
// // //               .trim()
// // //               .toLowerCase();
// // //             return (idKey && aId === idKey) || (emailKey && aEmail === emailKey);
// // //           });
// // //         }

// // //         if (!controller.signal.aborted) {
// // //           setDoctor(loadedDoctor);
// // //           setSlots(matchedSlots);
// // //           setBookedAppointments(matchedAppts);

// // //           // If doctor has slots on a specific date and current selectedDate has none, jump there
// // //           const firstSlotDate = matchedSlots
// // //             .map((s) => String(s.date || "").slice(0, 10))
// // //             .find((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
// // //           if (firstSlotDate) {
// // //             const [y, m, day] = firstSlotDate.split("-").map(Number);
// // //             setViewYear(y);
// // //             setViewMonth(m - 1);
// // //             setSelectedDate(firstSlotDate);
// // //             setWindowStartIdx(Math.max(0, day - 1));
// // //           }
// // //         }
// // //       } catch (err) {
// // //         if (err instanceof DOMException && err.name === "AbortError") return;
// // //         if (!controller.signal.aborted) {
// // //           toast.error("Could not load specialist details.");
// // //         }
// // //       } finally {
// // //         if (!controller.signal.aborted) setLoading(false);
// // //       }
// // //     }

// // //     void loadDetails();
// // //     return () => controller.abort();
// // //   }, [doctorId]);

// // //   const role = String(currentUser?.role || "")
// // //     .trim()
// // //     .toLowerCase();
// // //   const isRestrictedRole = role === "admin" || role === "doctor";
// // //   const canBook = !sessionLoading && Boolean(currentUser) && !isRestrictedRole;

// // //   const fallbackFee = Number(doctor?.consultationFee ?? doctor?.fee ?? 850);

// // //   const feeByMode = useMemo(() => {
// // //     const map: Record<ConsultationMode, number> = {
// // //       "In-Person": fallbackFee,
// // //       Online: fallbackFee,
// // //     };
// // //     for (const mode of ["In-Person", "Online"] as ConsultationMode[]) {
// // //       const fees = slots
// // //         .filter((s) => normalizeMode(s.mode) === mode)
// // //         .map((s) => Number(s.fee))
// // //         .filter((f) => Number.isFinite(f) && f > 0);
// // //       if (fees.length > 0) map[mode] = Math.min(...fees);
// // //     }
// // //     return map;
// // //   }, [slots, fallbackFee]);

// // //   const doctorSlotDates = useMemo(() => {
// // //     const set = new Set<string>();
// // //     for (const s of slots) {
// // //       const iso = String(s.date || "").slice(0, 10);
// // //       if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) set.add(iso);
// // //     }
// // //     return set;
// // //   }, [slots]);

// // //   const monthDays = useMemo(
// // //     () => buildCalendarDays(viewYear, viewMonth, doctorSlotDates),
// // //     [viewYear, viewMonth, doctorSlotDates]
// // //   );

// // //   const visibleDays = useMemo(
// // //     () => monthDays.slice(windowStartIdx, windowStartIdx + 7),
// // //     [monthDays, windowStartIdx]
// // //   );

// // //   const monthTitle = useMemo(
// // //     () =>
// // //       new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
// // //         month: "long",
// // //         year: "numeric",
// // //       }),
// // //     [viewYear, viewMonth]
// // //   );

// // //   const bookedTimeSet = useMemo(() => {
// // //     const set = new Set<string>();
// // //     for (const a of bookedAppointments) {
// // //       const aDate = String(a.date || "").slice(0, 10);
// // //       if (aDate === selectedDate && a.time) {
// // //         set.add(String(a.time).trim().toLowerCase());
// // //       }
// // //     }
// // //     return set;
// // //   }, [bookedAppointments, selectedDate]);

// // //   const { morningSlots, eveningSlots, allSlotsList } = useMemo(() => {
// // //     const dateSlots = slots.filter((s) => {
// // //       if (normalizeMode(s.mode) !== selectedMode) return false;
// // //       if (!s.date) return true;
// // //       return String(s.date).slice(0, 10) === selectedDate;
// // //     });

// // //     const rawTimes: string[] = [];
// // //     for (const s of dateSlots) {
// // //       if (Array.isArray(s.slots) && s.slots.length > 0) {
// // //         for (const item of s.slots) {
// // //           rawTimes.push(...expandTimeWindow(String(item)));
// // //         }
// // //       } else {
// // //         const win = s.time || s.timeSlot || s.timeWindow;
// // //         if (win) rawTimes.push(...expandTimeWindow(String(win)));
// // //       }
// // //     }

// // //     const unique = Array.from(new Set(rawTimes.map((t) => t.trim()).filter(Boolean)));

// // //     if (unique.length === 0) {
// // //       return {
// // //         morningSlots: DEFAULT_MORNING_SLOTS,
// // //         eveningSlots: DEFAULT_EVENING_SLOTS,
// // //         allSlotsList: [...DEFAULT_MORNING_SLOTS, ...DEFAULT_EVENING_SLOTS],
// // //       };
// // //     }

// // //     const morning: string[] = [];
// // //     const evening: string[] = [];
// // //     for (const t of unique) {
// // //       const mins = parseTimeToMinutes(t);
// // //       if (mins !== null && mins < 14 * 60) {
// // //         morning.push(t);
// // //       } else {
// // //         evening.push(t);
// // //       }
// // //     }

// // //     return {
// // //       morningSlots: morning,
// // //       eveningSlots: evening,
// // //       allSlotsList: unique,
// // //     };
// // //   }, [slots, selectedMode, selectedDate]);

// // //   const effectiveSelectedTime = useMemo(() => {
// // //     const firstFree =
// // //       allSlotsList.find((t) => !bookedTimeSet.has(t.toLowerCase())) || "";
// // //     if (
// // //       selectedTime &&
// // //       allSlotsList.includes(selectedTime) &&
// // //       !bookedTimeSet.has(selectedTime.toLowerCase())
// // //     ) {
// // //       return selectedTime;
// // //     }
// // //     return firstFree;
// // //   }, [allSlotsList, bookedTimeSet, selectedTime]);

// // //   const selectedDateObj =
// // //     monthDays.find((d) => d.key === selectedDate) || visibleDays[0];
// // //   const currentFee = feeByMode[selectedMode] || fallbackFee;

// // //   const shiftMonth = (delta: number) => {
// // //     const next = new Date(viewYear, viewMonth + delta, 1);
// // //     const y = next.getFullYear();
// // //     const m = next.getMonth();
// // //     setViewYear(y);
// // //     setViewMonth(m);
// // //     setWindowStartIdx(0);
// // //     setSelectedDate(toLocalIso(new Date(y, m, 1)));
// // //     setBookedConfirm(null);
// // //   };

// // //   const shiftDaysWindow = (delta: number) => {
// // //     const maxStart = Math.max(0, monthDays.length - 7);
// // //     const nextStart = Math.min(maxStart, Math.max(0, windowStartIdx + delta));
// // //     setWindowStartIdx(nextStart);
// // //   };

// // //   const handleConfirmAppointment = async () => {
// // //     if (!doctor || !effectiveSelectedTime) return;

// // //     if (!currentUser) {
// // //       toast.error("Please sign in as a Patient to book an appointment.");
// // //       return;
// // //     }

// // //     if (isRestrictedRole) {
// // //       toast.error(
// // //         `Only Patients can book appointments. ${role.toUpperCase()} accounts cannot book.`
// // //       );
// // //       return;
// // //     }

// // //     setSubmitting(true);
// // //     setBookedConfirm(null);
// // //     try {
// // //       const payload = {
// // //         doctorId: doctor._id || doctor.id || doctorId,
// // //         doctorName: doctor.name || "Dr. Specialist",
// // //         doctorEmail: doctor.email || "",
// // //         patientId: currentUser.id || "",
// // //         patientEmail: currentUser.email || "",
// // //         patientName: currentUser.name || "",
// // //         mode: selectedMode,
// // //         date: selectedDate,
// // //         time: effectiveSelectedTime,
// // //         fee: currentFee,
// // //         status: "pending",
// // //       };

// // //       const res = await fetch(`${API_URL}/appointments`, {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         credentials: "include",
// // //         body: JSON.stringify(payload),
// // //       });

// // //       if (!res.ok) {
// // //         const errData = (await res.json().catch(() => null)) as {
// // //           message?: string;
// // //         } | null;
// // //         toast.error(errData?.message || "Could not book appointment.");
// // //         return;
// // //       }

// // //       setBookedAppointments((prev) => [
// // //         ...prev,
// // //         {
// // //           doctorId: String(payload.doctorId),
// // //           doctorEmail: payload.doctorEmail,
// // //           date: payload.date,
// // //           time: payload.time,
// // //           mode: payload.mode,
// // //           status: "pending",
// // //         },
// // //       ]);

// // //       setBookedConfirm(
// // //         `Appointment requested for ${selectedDateObj?.fullLabel} at ${effectiveSelectedTime} (${selectedMode}).`
// // //       );
// // //       toast.success("Appointment booked successfully!");
// // //     } catch {
// // //       toast.error("Network error while booking appointment.");
// // //     } finally {
// // //       setSubmitting(false);
// // //     }
// // //   };

// // //   if (loading) {
// // //     return (
// // //       <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
// // //         <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
// // //       </main>
// // //     );
// // //   }

// // //   if (!doctor) {
// // //     return (
// // //       <main className="mx-auto max-w-3xl px-4 py-16 text-center">
// // //         <h1 className="text-xl font-bold text-slate-900">
// // //           Specialist not found
// // //         </h1>
// // //         <Link
// // //           href="/specialists"
// // //           className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
// // //         >
// // //           <ArrowLeft className="h-4 w-4" />
// // //           Back to Find Specialists
// // //         </Link>
// // //       </main>
// // //     );
// // //   }

// // //   const name = doctor.name || "Dr. Emon Hasan";
// // //   const specialty =
// // //     doctor.specialization ||
// // //     doctor.specialty ||
// // //     doctor.department ||
// // //     "General Physician";
// // //   const department = doctor.department || "General Physician";
// // //   const clinic = doctor.clinic || doctor.hospital || "CareSync Telehealth Hub";
// // //   const city = doctor.city || doctor.location || "Dhaka, Bangladesh";
// // //   const expYears =
// // //     typeof doctor.experienceYears === "number"
// // //       ? doctor.experienceYears
// // //       : parseInt(String(doctor.experience ?? "6"), 10) || 6;
// // //   const rating = Number(doctor.rating ?? 4.9).toFixed(1);
// // //   const reviewCount = Number(doctor.reviewCount ?? 142);

// // //   const specialtiesList = toStringArray(doctor.specialties, [
// // //     "General Medicine",
// // //     "Cardiology",
// // //     "Hypertension",
// // //     "Preventive Care",
// // //     "Family Medicine",
// // //   ]);

// // //   const educationList = toStringArray(doctor.education, [
// // //     "MBBS — Dhaka Medical College (DMC)",
// // //     "FCPS (Cardiology) — BCPS, Bangladesh",
// // //     "Diploma in Clinical Cardiology — BSMMU",
// // //   ]);

// // //   const languagesList = toStringArray(doctor.languages, ["Bangla", "English"]);

// // //   const renderSlotButton = (time: string) => {
// // //     const isBooked = bookedTimeSet.has(time.toLowerCase());
// // //     const active = !isBooked && time === effectiveSelectedTime;
// // //     return (
// // //       <button
// // //         key={time}
// // //         type="button"
// // //         disabled={isBooked}
// // //         onClick={() => {
// // //           setSelectedTime(time);
// // //           setBookedConfirm(null);
// // //         }}
// // //         className={`relative flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition ${
// // //           isBooked
// // //             ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
// // //             : active
// // //               ? "cursor-pointer border-[#2563EB] bg-[#2563EB] text-white shadow-xs"
// // //               : "cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-blue-300"
// // //         }`}
// // //       >
// // //         {active && (
// // //           <CheckCircle2 className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-white text-[#2563EB]" />
// // //         )}
// // //         <span className="text-[11px] font-bold">{time}</span>
// // //         <span
// // //           className={`text-[9px] ${
// // //             isBooked
// // //               ? "text-slate-400"
// // //               : active
// // //                 ? "text-blue-100"
// // //                 : "text-slate-400"
// // //           }`}
// // //         >
// // //           {isBooked ? "Booked" : "Available"}
// // //         </span>
// // //       </button>
// // //     );
// // //   };

// // //   return (
// // //     <main className="min-h-screen bg-[#F4F7FB] pb-16">
// // //       <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
// // //         <div className="space-y-1.5">
// // //           <Link
// // //             href="/specialists"
// // //             className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
// // //           >
// // //             <ArrowLeft className="h-3.5 w-3.5" />
// // //             Back to Find Specialists
// // //           </Link>
// // //           <p className="text-xs text-slate-500">
// // //             <Link href="/" className="hover:text-slate-800">
// // //               Home
// // //             </Link>{" "}
// // //             /{" "}
// // //             <Link href="/specialists" className="hover:text-slate-800">
// // //               Find Specialists
// // //             </Link>{" "}
// // //             / <span className="font-medium text-slate-700">{name}</span>
// // //           </p>
// // //         </div>

// // //         <div className="mt-5 grid gap-6 lg:grid-cols-12">
// // //           <div className="space-y-5 lg:col-span-8">
// // //             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
// // //               <div className="flex flex-col gap-5 sm:flex-row">
// // //                 <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-44">
// // //                   {doctor.image ? (
// // //                     // eslint-disable-next-line @next/next/no-img-element
// // //                     <img
// // //                       src={doctor.image}
// // //                       alt={name}
// // //                       className="h-full w-full object-cover object-top"
// // //                     />
// // //                   ) : (
// // //                     <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-[#2563EB]">
// // //                       {name.replace(/^Dr\.\s*/i, "").charAt(0) || "D"}
// // //                     </div>
// // //                   )}
// // //                 </div>

// // //                 <div className="min-w-0 flex-1 space-y-2.5">
// // //                   <div className="flex flex-wrap items-center gap-1.5">
// // //                     <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
// // //                       <BadgeCheck className="h-3.5 w-3.5" />
// // //                       Verified
// // //                     </span>
// // //                     <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
// // //                       {specialty}
// // //                     </span>
// // //                   </div>

// // //                   <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
// // //                   <p className="text-sm text-slate-600">
// // //                     {specialty} - {department}
// // //                   </p>

// // //                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
// // //                     <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
// // //                       <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
// // //                       {rating}{" "}
// // //                       <span className="font-normal text-slate-500">
// // //                         ({reviewCount} reviews)
// // //                       </span>
// // //                     </span>
// // //                     <span className="inline-flex items-center gap-1">
// // //                       <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
// // //                       {expYears}+ Years Experience
// // //                     </span>
// // //                   </div>

// // //                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
// // //                     <span className="inline-flex items-center gap-1.5">
// // //                       <Building2 className="h-3.5 w-3.5 text-slate-400" />
// // //                       {clinic}
// // //                     </span>
// // //                     <span className="inline-flex items-center gap-1.5">
// // //                       <MapPin className="h-3.5 w-3.5 text-slate-400" />
// // //                       {city}
// // //                     </span>
// // //                   </div>
// // //                 </div>
// // //               </div>

// // //               <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
// // //                 <span>
// // //                   Consultations:{" "}
// // //                   <strong className="text-slate-900">
// // //                     {doctor.consultationsCount ?? 520}+
// // //                   </strong>
// // //                 </span>
// // //                 <span>
// // //                   Response Time:{" "}
// // //                   <strong className="text-slate-900">
// // //                     {doctor.responseTime || "< 30 mins"}
// // //                   </strong>
// // //                 </span>
// // //                 <span>
// // //                   Patient Satisfaction:{" "}
// // //                   <strong className="text-slate-900">
// // //                     {doctor.satisfactionRate ?? 99}%
// // //                   </strong>
// // //                 </span>
// // //               </div>
// // //             </section>

// // //             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
// // //               <div className="flex flex-wrap gap-6 border-b border-slate-200 text-sm font-semibold">
// // //                 {(
// // //                   [
// // //                     ["overview", "Overview"],
// // //                     ["education", "Experience & Education"],
// // //                     ["clinic", "Clinic & Fee"],
// // //                     ["reviews", `Reviews (${reviewCount})`],
// // //                   ] as [TabKey, string][]
// // //                 ).map(([key, label]) => (
// // //                   <button
// // //                     key={key}
// // //                     type="button"
// // //                     onClick={() => setActiveTab(key)}
// // //                     className={`cursor-pointer border-b-2 pb-3 transition ${
// // //                       activeTab === key
// // //                         ? "border-[#2563EB] text-[#2563EB]"
// // //                         : "border-transparent text-slate-500 hover:text-slate-800"
// // //                     }`}
// // //                   >
// // //                     {label}
// // //                   </button>
// // //                 ))}
// // //               </div>

// // //               {activeTab === "overview" && (
// // //                 <div className="mt-5 space-y-6">
// // //                   <div>
// // //                     <h2 className="text-sm font-bold text-slate-900">
// // //                       About Doctor
// // //                     </h2>
// // //                     <p className="mt-2 text-sm leading-relaxed text-slate-600">
// // //                       {doctor.bio ||
// // //                         `Dedicated Cardiologist and General Physician with over ${expYears} years of clinical experience specializing in cardiovascular diagnostics, hypertension management, preventive healthcare, and patient-centric therapy at ${clinic}.`}
// // //                     </p>
// // //                   </div>

// // //                   <div>
// // //                     <h3 className="text-sm font-bold text-slate-900">
// // //                       Specialties
// // //                     </h3>
// // //                     <div className="mt-2.5 flex flex-wrap gap-2">
// // //                       {specialtiesList.map((item) => (
// // //                         <span
// // //                           key={item}
// // //                           className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
// // //                         >
// // //                           {item}
// // //                         </span>
// // //                       ))}
// // //                     </div>
// // //                   </div>

// // //                   <div>
// // //                     <h3 className="text-sm font-bold text-slate-900">
// // //                       Education &amp; Training
// // //                     </h3>
// // //                     <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
// // //                       {educationList.map((edu) => (
// // //                         <li key={edu} className="flex items-start gap-2.5">
// // //                           <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
// // //                           <span>{edu}</span>
// // //                         </li>
// // //                       ))}
// // //                     </ul>
// // //                   </div>

// // //                   <div>
// // //                     <h3 className="text-sm font-bold text-slate-900">
// // //                       Languages Spoken
// // //                     </h3>
// // //                     <p className="mt-2 inline-flex items-center gap-2 text-sm text-slate-700">
// // //                       <Languages className="h-4 w-4 text-slate-400" />
// // //                       {languagesList.join(", ")}
// // //                     </p>
// // //                   </div>
// // //                 </div>
// // //               )}

// // //               {activeTab === "education" && (
// // //                 <div className="mt-5 space-y-3">
// // //                   {educationList.map((edu) => (
// // //                     <div
// // //                       key={edu}
// // //                       className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm text-slate-800"
// // //                     >
// // //                       <GraduationCap className="h-4 w-4 text-[#2563EB]" />
// // //                       <span>{edu}</span>
// // //                     </div>
// // //                   ))}
// // //                 </div>
// // //               )}

// // //               {activeTab === "clinic" && (
// // //                 <div className="mt-5 grid gap-3 sm:grid-cols-2">
// // //                   <div className="rounded-xl border border-slate-200 p-4">
// // //                     <p className="text-xs font-semibold text-slate-500">
// // //                       In-Clinic Consultation
// // //                     </p>
// // //                     <p className="mt-1 text-xl font-bold text-slate-900">
// // //                       ৳{feeByMode["In-Person"].toLocaleString("en-US")}
// // //                     </p>
// // //                     <p className="mt-1 text-xs text-slate-500">
// // //                       {clinic} · {city}
// // //                     </p>
// // //                   </div>
// // //                   <div className="rounded-xl border border-slate-200 p-4">
// // //                     <p className="text-xs font-semibold text-slate-500">
// // //                       Online Video Consultation
// // //                     </p>
// // //                     <p className="mt-1 text-xl font-bold text-slate-900">
// // //                       ৳{feeByMode["Online"].toLocaleString("en-US")}
// // //                     </p>
// // //                     <p className="mt-1 text-xs text-slate-500">
// // //                       Includes digital prescription
// // //                     </p>
// // //                   </div>
// // //                 </div>
// // //               )}

// // //               {activeTab === "reviews" && (
// // //                 <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
// // //                   Rated <strong className="text-slate-900">{rating}/5</strong>{" "}
// // //                   based on {reviewCount} verified patient consultations.
// // //                 </div>
// // //               )}
// // //             </section>
// // //           </div>

// // //           <div className="lg:col-span-4">
// // //             <aside className="sticky top-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
// // //               <div className="h-1.5 w-full bg-[#2563EB]" />

// // //               <div className="space-y-4 p-5">
// // //                 <div>
// // //                   <h2 className="text-lg font-bold text-slate-900">
// // //                     Book Appointment
// // //                   </h2>
// // //                   <p className="text-xs text-slate-500">
// // //                     Select mode, date, and time slot
// // //                   </p>
// // //                 </div>

// // //                 {/* Mode switcher */}
// // //                 <div className="grid grid-cols-2 gap-2">
// // //                   {(
// // //                     [
// // //                       ["In-Person", "In-Clinic", Building2],
// // //                       ["Online", "Online Video", Video],
// // //                     ] as [ConsultationMode, string, typeof Video][]
// // //                   ).map(([mode, label, Icon]) => {
// // //                     const active = selectedMode === mode;
// // //                     return (
// // //                       <button
// // //                         key={mode}
// // //                         type="button"
// // //                         onClick={() => {
// // //                           setSelectedMode(mode);
// // //                           setBookedConfirm(null);
// // //                         }}
// // //                         className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
// // //                           active
// // //                             ? "border-[#2563EB] bg-blue-50/70 text-[#2563EB]"
// // //                             : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
// // //                         }`}
// // //                       >
// // //                         <Icon className="h-3.5 w-3.5" />
// // //                         <span>{label}</span>
// // //                       </button>
// // //                     );
// // //                   })}
// // //                 </div>

// // //                 {/* Select Appointment Date */}
// // //                 <div>
// // //                   <div className="mb-2 flex items-center justify-between">
// // //                     <span className="text-xs font-semibold text-slate-800">
// // //                       Select Appointment Date
// // //                     </span>
// // //                     <div className="flex items-center gap-1">
// // //                       <span className="mr-1 text-[11px] font-medium text-slate-500">
// // //                         {monthTitle}
// // //                       </span>
// // //                       <button
// // //                         type="button"
// // //                         onClick={() => shiftMonth(-1)}
// // //                         aria-label="Previous month"
// // //                         className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100"
// // //                       >
// // //                         <ChevronLeft className="h-3.5 w-3.5" />
// // //                       </button>
// // //                       <button
// // //                         type="button"
// // //                         onClick={() => shiftMonth(1)}
// // //                         aria-label="Next month"
// // //                         className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100"
// // //                       >
// // //                         <ChevronRight className="h-3.5 w-3.5" />
// // //                       </button>
// // //                     </div>
// // //                   </div>

// // //                   <div className="flex items-center gap-1">
// // //                     <button
// // //                       type="button"
// // //                       disabled={windowStartIdx === 0}
// // //                       onClick={() => shiftDaysWindow(-1)}
// // //                       aria-label="Previous days"
// // //                       className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
// // //                     >
// // //                       <ChevronLeft className="h-3.5 w-3.5" />
// // //                     </button>

// // //                     <div className="grid flex-1 grid-cols-7 gap-1">
// // //                       {visibleDays.map((d) => {
// // //                         const active = d.key === selectedDate;
// // //                         return (
// // //                           <button
// // //                             key={d.key}
// // //                             type="button"
// // //                             onClick={() => {
// // //                               setSelectedDate(d.key);
// // //                               setBookedConfirm(null);
// // //                             }}
// // //                             className={`relative flex cursor-pointer flex-col items-center rounded-lg py-1.5 text-center transition ${
// // //                               active
// // //                                 ? "bg-[#2563EB] text-white shadow-xs"
// // //                                 : "border border-slate-100 bg-slate-50/70 text-slate-700 hover:border-blue-200"
// // //                             }`}
// // //                           >
// // //                             <span
// // //                               className={`text-[9px] font-medium ${
// // //                                 active ? "text-blue-100" : "text-slate-400"
// // //                               }`}
// // //                             >
// // //                               {d.weekdayShort}
// // //                             </span>
// // //                             <span className="text-xs font-bold leading-tight">
// // //                               {d.dayNumber}
// // //                             </span>
// // //                             <span
// // //                               className={`text-[8px] ${
// // //                                 active ? "text-blue-100" : "text-slate-400"
// // //                               }`}
// // //                             >
// // //                               {d.isFullDay ? "Full Day" : "Half Day"}
// // //                             </span>
// // //                             {d.hasDoctorSlot && !active && (
// // //                               <span className="mt-0.5 h-1 w-1 rounded-full bg-emerald-500" />
// // //                             )}
// // //                           </button>
// // //                         );
// // //                       })}
// // //                     </div>

// // //                     <button
// // //                       type="button"
// // //                       disabled={windowStartIdx + 7 >= monthDays.length}
// // //                       onClick={() => shiftDaysWindow(1)}
// // //                       aria-label="Next days"
// // //                       className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
// // //                     >
// // //                       <ChevronRight className="h-3.5 w-3.5" />
// // //                     </button>
// // //                   </div>
// // //                 </div>

// // //                 {/* Consultation Fee box */}
// // //                 <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
// // //                   <div>
// // //                     <p className="text-xs font-semibold text-slate-800">
// // //                       Consultation Fee
// // //                     </p>
// // //                     <p className="text-[10px] text-slate-500">
// // //                       Includes digital prescription
// // //                     </p>
// // //                   </div>
// // //                   <div className="text-right">
// // //                     <span className="text-base font-extrabold text-[#2563EB]">
// // //                       ৳{currentFee.toLocaleString("en-US")}
// // //                     </span>
// // //                     <span className="ml-1 text-[10px] text-slate-500">
// // //                       / visit
// // //                     </span>
// // //                   </div>
// // //                 </div>

// // //                 {/* Schedule rule note */}
// // //                 <div className="space-y-1 rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-[10px] text-slate-500">
// // //                   <p>
// // //                     <strong className="text-slate-700">
// // //                       Full Day (Sat, Sun, Tue, Thu):
// // //                     </strong>{" "}
// // //                     9 AM - 2 PM &amp; 4 PM - 10 PM
// // //                   </p>
// // //                   <p>
// // //                     <strong className="text-slate-700">
// // //                       Half Day (Mon, Wed, Fri):
// // //                     </strong>{" "}
// // //                     9 AM - 2 PM
// // //                   </p>
// // //                 </div>

// // //                 {/* Available Time Slots */}
// // //                 <div className="space-y-3">
// // //                   <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
// // //                     <Clock className="h-3.5 w-3.5 text-slate-400" />
// // //                     Available Time Slots
// // //                   </div>

// // //                   {morningSlots.length > 0 && (
// // //                     <div>
// // //                       <p className="mb-1.5 text-[10px] font-semibold text-slate-600">
// // //                         Morning Shift (9:00 AM - 2:00 PM)
// // //                       </p>
// // //                       <div className="grid grid-cols-3 gap-1.5">
// // //                         {morningSlots.map(renderSlotButton)}
// // //                       </div>
// // //                     </div>
// // //                   )}

// // //                   {eveningSlots.length > 0 && (
// // //                     <div>
// // //                       <p className="mb-1.5 text-[10px] font-semibold text-slate-600">
// // //                         Evening Shift (4:00 PM - 10:00 PM)
// // //                       </p>
// // //                       <div className="grid grid-cols-3 gap-1.5">
// // //                         {eveningSlots.map(renderSlotButton)}
// // //                       </div>
// // //                     </div>
// // //                   )}

// // //                   {allSlotsList.length === 0 && (
// // //                     <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center text-xs text-slate-500">
// // //                       No slots available for this date.
// // //                     </div>
// // //                   )}
// // //                 </div>

// // //                 {/* Summary */}
// // //                 <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
// // //                   <div className="flex justify-between gap-2">
// // //                     <span className="text-slate-500">Date:</span>
// // //                     <span className="font-semibold text-slate-900">
// // //                       {selectedDateObj?.fullLabel}
// // //                     </span>
// // //                   </div>
// // //                   <div className="flex justify-between gap-2">
// // //                     <span className="text-slate-500">Time:</span>
// // //                     <span className="font-semibold text-slate-900">
// // //                       {effectiveSelectedTime || "—"} (
// // //                       {selectedMode === "Online" ? "Online Video" : "In-Clinic"})
// // //                     </span>
// // //                   </div>
// // //                   <div className="flex justify-between gap-2 border-t border-slate-200/70 pt-1.5">
// // //                     <span className="text-slate-500">Total Fee:</span>
// // //                     <span className="text-sm font-extrabold text-[#2563EB]">
// // //                       ৳{currentFee.toLocaleString("en-US")}
// // //                     </span>
// // //                   </div>
// // //                 </div>

// // //                 {isRestrictedRole && (
// // //                   <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
// // //                     Logged in as <strong>{role}</strong>. Only{" "}
// // //                     <strong>Patient</strong> accounts can book appointments.
// // //                   </div>
// // //                 )}

// // //                 <button
// // //                   type="button"
// // //                   disabled={
// // //                     submitting ||
// // //                     sessionLoading ||
// // //                     !effectiveSelectedTime ||
// // //                     isRestrictedRole
// // //                   }
// // //                   onClick={() => void handleConfirmAppointment()}
// // //                   className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
// // //                 >
// // //                   <Calendar className="h-4 w-4" />
// // //                   {submitting
// // //                     ? "Confirming..."
// // //                     : isRestrictedRole
// // //                       ? "Booking Disabled for Staff"
// // //                       : canBook
// // //                         ? "Confirm Appointment"
// // //                         : "Sign in as Patient to Book"}
// // //                 </button>

// // //                 {bookedConfirm && (
// // //                   <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
// // //                     {bookedConfirm}
// // //                   </div>
// // //                 )}

// // //                 <p className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
// // //                   <Zap className="h-3 w-3 text-amber-500" />
// // //                   Instant confirmation · Free cancellation up to 2 hours before
// // //                 </p>
// // //               </div>
// // //             </aside>
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </main>
// // //   );
// // // }

// // // export default function SpecialistDetailsPage() {
// // //   return (
// // //     <Suspense
// // //       fallback={
// // //         <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
// // //           <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
// // //         </main>
// // //       }
// // //     >
// // //       <SpecialistDetailsContent />
// // //     </Suspense>
// // //   );
// // // }









// // "use client";

// // import React, { Suspense, useEffect, useMemo, useState } from "react";
// // import Link from "next/link";
// // import { useParams, useSearchParams } from "next/navigation";
// // import toast from "react-hot-toast";
// // import {
// //   ArrowLeft,
// //   BadgeCheck,
// //   Building2,
// //   Calendar,
// //   CheckCircle2,
// //   Clock,
// //   GraduationCap,
// //   Languages,
// //   MapPin,
// //   ShieldCheck,
// //   Star,
// //   Video,
// //   Zap,
// // } from "lucide-react";

// // type ConsultationMode = "In-Person" | "Online";
// // type TabKey = "overview" | "education" | "clinic" | "reviews";

// // interface DoctorRecord {
// //   _id?: string;
// //   id?: string;
// //   name?: string;
// //   email?: string;
// //   image?: string;
// //   department?: string;
// //   specialization?: string;
// //   specialty?: string;
// //   bmdc?: string;
// //   clinic?: string;
// //   hospital?: string;
// //   city?: string;
// //   location?: string;
// //   experienceYears?: number;
// //   experience?: string | number;
// //   rating?: number;
// //   reviewCount?: number;
// //   consultationsCount?: number;
// //   responseTime?: string;
// //   satisfactionRate?: number;
// //   fee?: number;
// //   consultationFee?: number;
// //   bio?: string;
// //   specialties?: string[] | string | null;
// //   education?: string[] | string | null;
// //   languages?: string[] | string | null;
// // }

// // interface SlotRecord {
// //   _id?: string;
// //   id?: string;
// //   doctorId?: string;
// //   doctorEmail?: string;
// //   doctorName?: string;
// //   email?: string;
// //   scheduleDate?: string;
// //   mode?: string;
// //   fee?: number;
// //   date?: string;
// //   day?: string;
// //   time?: string;
// //   timeSlot?: string;
// //   timeWindow?: string;
// //   startTime?: string;
// //   endTime?: string;
// //   slots?: string[];
// //   status?: string;
// // }

// // interface AppointmentRecord {
// //   doctorId?: string;
// //   doctorEmail?: string;
// //   slotId?: string;
// //   date?: string;
// //   time?: string;
// //   mode?: string;
// //   status?: string;
// // }

// // interface SessionUser {
// //   id?: string;
// //   name?: string;
// //   email?: string;
// //   role?: string;
// // }

// // const API_URL = (
// //   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// // ).replace(/\/+$/, "");

// // function normalizeMode(raw?: string | null): ConsultationMode {
// //   const val = String(raw || "")
// //     .trim()
// //     .toLowerCase();
// //   if (
// //     val.includes("person") ||
// //     val.includes("clinic") ||
// //     val.includes("offline")
// //   ) {
// //     return "In-Person";
// //   }
// //   return "Online";
// // }

// // function toStringArray(value: unknown, fallback: string[]): string[] {
// //   if (Array.isArray(value)) {
// //     const cleaned = value
// //       .map((item) => String(item ?? "").trim())
// //       .filter(Boolean);
// //     return cleaned.length > 0 ? cleaned : fallback;
// //   }
// //   if (typeof value === "string") {
// //     const parts = value
// //       .split(",")
// //       .map((item) => item.trim())
// //       .filter(Boolean);
// //     return parts.length > 0 ? parts : fallback;
// //   }
// //   return fallback;
// // }

// // function extractArray(payload: unknown): unknown[] {
// //   if (Array.isArray(payload)) return payload;
// //   if (payload && typeof payload === "object") {
// //     const obj = payload as Record<string, unknown>;
// //     if (Array.isArray(obj.data)) return obj.data;
// //     if (Array.isArray(obj.slots)) return obj.slots;
// //     if (Array.isArray(obj.schedules)) return obj.schedules;
// //     if (Array.isArray(obj.doctors)) return obj.doctors;
// //     if (Array.isArray(obj.appointments)) return obj.appointments;
// //   }
// //   return [];
// // }

// // function getSlotKey(slot: SlotRecord, index: number): string {
// //   return String(slot._id || slot.id || `slot-${index}`);
// // }

// // function getSlotDate(slot: SlotRecord): string {
// //   const raw = String(slot.date || slot.scheduleDate || slot.day || "").trim();
// //   return raw ? raw.slice(0, 10) : "Flexible Date";
// // }

// // function getSlotTimeWindow(slot: SlotRecord): string {
// //   if (slot.timeWindow) return String(slot.timeWindow).trim();
// //   if (slot.time) return String(slot.time).trim();
// //   if (slot.timeSlot) return String(slot.timeSlot).trim();
// //   if (slot.startTime && slot.endTime) {
// //     return `${slot.startTime} - ${slot.endTime}`;
// //   }
// //   if (Array.isArray(slot.slots) && slot.slots.length > 0) {
// //     return String(slot.slots[0]);
// //   }
// //   return "Available Time";
// // }

// // function SpecialistDetailsContent() {
// //   const params = useParams<{ id: string }>();
// //   const searchParams = useSearchParams();
// //   const doctorId = String(params?.id || "").trim();

// //   const [doctor, setDoctor] = useState<DoctorRecord | null>(null);
// //   const [slots, setSlots] = useState<SlotRecord[]>([]);
// //   const [bookedAppointments, setBookedAppointments] = useState<
// //     AppointmentRecord[]
// //   >([]);
// //   const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
// //   const [sessionLoading, setSessionLoading] = useState(true);
// //   const [loading, setLoading] = useState(true);
// //   const [activeTab, setActiveTab] = useState<TabKey>("overview");

// //   const [modeFilter, setModeFilter] = useState<"All" | ConsultationMode>(() => {
// //     const raw = String(searchParams.get("mode") || "").toLowerCase();
// //     if (raw.includes("person") || raw.includes("clinic")) return "In-Person";
// //     if (raw.includes("online")) return "Online";
// //     return "All";
// //   });

// //   const [selectedSlotKey, setSelectedSlotKey] = useState<string>("");
// //   const [phone, setPhone] = useState<string>("");
// //   const [symptoms, setSymptoms] = useState<string>("");
// //   const [history, setHistory] = useState<string>("");
// //   const [submitting, setSubmitting] = useState(false);
// //   const [bookedConfirm, setBookedConfirm] = useState<string | null>(null);

// //   // Fetch current session/role
// //   useEffect(() => {
// //     const controller = new AbortController();

// //     async function loadSession() {
// //       try {
// //         const res = await fetch("/api/auth/get-session", {
// //           cache: "no-store",
// //           credentials: "include",
// //           signal: controller.signal,
// //         }).catch(() => null);

// //         if (res && res.ok) {
// //           const data = (await res.json().catch(() => null)) as {
// //             user?: SessionUser;
// //             data?: { user?: SessionUser };
// //           } | null;
// //           const user = data?.user || data?.data?.user || null;
// //           if (!controller.signal.aborted && user) {
// //             setCurrentUser(user);
// //             return;
// //           }
// //         }

// //         const fallbackRes = await fetch(`${API_URL}/auth/me`, {
// //           cache: "no-store",
// //           credentials: "include",
// //           signal: controller.signal,
// //         }).catch(() => null);

// //         if (fallbackRes && fallbackRes.ok) {
// //           const raw = (await fallbackRes.json().catch(() => null)) as
// //             | SessionUser
// //             | { user?: SessionUser }
// //             | null;
// //           const user =
// //             raw && "user" in raw && raw.user ? raw.user : (raw as SessionUser);
// //           if (!controller.signal.aborted && user?.email) {
// //             setCurrentUser(user);
// //           }
// //         }
// //       } finally {
// //         if (!controller.signal.aborted) {
// //           setSessionLoading(false);
// //         }
// //       }
// //     }

// //     void loadSession();
// //     return () => controller.abort();
// //   }, []);

// //   // Fetch doctor, slots & appointments
// //   useEffect(() => {
// //     if (!doctorId) return;
// //     const controller = new AbortController();

// //     async function loadDetails() {
// //       setLoading(true);
// //       try {
// //         const [docRes, slotsRes, schedRes, apptRes] = await Promise.all([
// //           fetch(`${API_URL}/doctors/${encodeURIComponent(doctorId)}`, {
// //             cache: "no-store",
// //             signal: controller.signal,
// //           }).catch(() => null),
// //           fetch(`${API_URL}/slots`, {
// //             cache: "no-store",
// //             signal: controller.signal,
// //           }).catch(() => null),
// //           fetch(`${API_URL}/doctor-schedules`, {
// //             cache: "no-store",
// //             signal: controller.signal,
// //           }).catch(() => null),
// //           fetch(`${API_URL}/appointments`, {
// //             cache: "no-store",
// //             credentials: "include",
// //             signal: controller.signal,
// //           }).catch(() => null),
// //         ]);

// //         let loadedDoctor: DoctorRecord | null = null;
// //         if (docRes && docRes.ok) {
// //           const raw = await docRes.json();
// //           loadedDoctor =
// //             raw && typeof raw === "object" && "data" in raw
// //               ? ((raw as { data: DoctorRecord }).data ?? null)
// //               : (raw as DoctorRecord);
// //         }

// //         if (!loadedDoctor) {
// //           const allDocsRes = await fetch(`${API_URL}/doctors`, {
// //             cache: "no-store",
// //             signal: controller.signal,
// //           }).catch(() => null);
// //           if (allDocsRes && allDocsRes.ok) {
// //             const list = extractArray(
// //               await allDocsRes.json()
// //             ) as DoctorRecord[];
// //             loadedDoctor =
// //               list.find(
// //                 (d) =>
// //                   String(d._id || d.id || "").toLowerCase() ===
// //                   doctorId.toLowerCase()
// //               ) || null;
// //           }
// //         }

// //         const rawSlots: SlotRecord[] = [];
// //         if (slotsRes && slotsRes.ok) {
// //           rawSlots.push(...(extractArray(await slotsRes.json()) as SlotRecord[]));
// //         }
// //         if (schedRes && schedRes.ok) {
// //           rawSlots.push(...(extractArray(await schedRes.json()) as SlotRecord[]));
// //         }

// //         const emailKey = String(loadedDoctor?.email || "")
// //           .trim()
// //           .toLowerCase();
// //         const nameKey = String(loadedDoctor?.name || "")
// //           .trim()
// //           .toLowerCase();
// //         const idKey = String(loadedDoctor?._id || loadedDoctor?.id || doctorId)
// //           .trim()
// //           .toLowerCase();

// //         const matchedSlots = rawSlots.filter((s) => {
// //           const st = String(s.status || "").toLowerCase();
// //           if (st === "rejected" || st === "cancelled") return false;
// //           const sId = String(s.doctorId || "")
// //             .trim()
// //             .toLowerCase();
// //           const sEmail = String(s.doctorEmail || s.email || "")
// //             .trim()
// //             .toLowerCase();
// //           const sName = String(s.doctorName || "")
// //             .trim()
// //             .toLowerCase();
// //           return (
// //             (idKey && sId === idKey) ||
// //             (emailKey && sEmail === emailKey) ||
// //             (nameKey && sName === nameKey)
// //           );
// //         });

// //         let matchedAppts: AppointmentRecord[] = [];
// //         if (apptRes && apptRes.ok) {
// //           const allAppts = extractArray(
// //             await apptRes.json()
// //           ) as AppointmentRecord[];
// //           matchedAppts = allAppts.filter((a) => {
// //             const st = String(a.status || "").toLowerCase();
// //             if (st === "cancelled" || st === "rejected") return false;
// //             const aId = String(a.doctorId || "")
// //               .trim()
// //               .toLowerCase();
// //             const aEmail = String(a.doctorEmail || "")
// //               .trim()
// //               .toLowerCase();
// //             return (idKey && aId === idKey) || (emailKey && aEmail === emailKey);
// //           });
// //         }

// //         if (!controller.signal.aborted) {
// //           setDoctor(loadedDoctor);
// //           setSlots(matchedSlots);
// //           setBookedAppointments(matchedAppts);
// //         }
// //       } catch (err) {
// //         if (err instanceof DOMException && err.name === "AbortError") return;
// //         if (!controller.signal.aborted) {
// //           toast.error("Could not load specialist details.");
// //         }
// //       } finally {
// //         if (!controller.signal.aborted) setLoading(false);
// //       }
// //     }

// //     void loadDetails();
// //     return () => controller.abort();
// //   }, [doctorId]);

// //   const role = String(currentUser?.role || "")
// //     .trim()
// //     .toLowerCase();
// //   const isRestrictedRole = role === "admin" || role === "doctor";
// //   const canBook = !sessionLoading && Boolean(currentUser) && !isRestrictedRole;

// //   const fallbackFee = Number(doctor?.consultationFee ?? doctor?.fee ?? 1000);

// //   const visibleSlots = useMemo(() => {
// //     return slots.filter((s) => {
// //       if (modeFilter === "All") return true;
// //       return normalizeMode(s.mode) === modeFilter;
// //     });
// //   }, [slots, modeFilter]);

// //   const isSlotBooked = (slot: SlotRecord, key: string): boolean => {
// //     const status = String(slot.status || "").toLowerCase();
// //     if (status === "booked" || status === "reserved") return true;
// //     const slotDate = getSlotDate(slot);
// //     const slotTime = getSlotTimeWindow(slot).toLowerCase();
// //     const slotMode = normalizeMode(slot.mode);

// //     return bookedAppointments.some((a) => {
// //       if (a.slotId && String(a.slotId) === key) return true;
// //       const aDate = String(a.date || "").slice(0, 10);
// //       const aTime = String(a.time || "").trim().toLowerCase();
// //       const aMode = normalizeMode(a.mode);
// //       return aDate === slotDate && aTime === slotTime && aMode === slotMode;
// //     });
// //   };

// //   const activeSlot = useMemo(() => {
// //     const indexed = visibleSlots.map((slot, idx) => ({
// //       slot,
// //       key: getSlotKey(slot, idx),
// //       booked: isSlotBooked(slot, getSlotKey(slot, idx)),
// //     }));

// //     const selected = indexed.find(
// //       (item) => item.key === selectedSlotKey && !item.booked
// //     );
// //     if (selected) return selected;
// //     return indexed.find((item) => !item.booked) || null;
// //   }, [visibleSlots, selectedSlotKey, bookedAppointments]);

// //   const currentFee = Number(
// //     activeSlot?.slot.fee ?? doctor?.consultationFee ?? doctor?.fee ?? fallbackFee
// //   );

// //   const handleConfirmBooking = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!doctor || !activeSlot) return;

// //     if (!currentUser) {
// //       toast.error("Please sign in as a Patient to book an appointment.");
// //       return;
// //     }

// //     if (isRestrictedRole) {
// //       toast.error(
// //         `Only Patients can book appointments. ${role.toUpperCase()} accounts cannot book.`
// //       );
// //       return;
// //     }

// //     if (!symptoms.trim()) {
// //       toast.error("Please enter primary symptoms / reason for visit.");
// //       return;
// //     }

// //     setSubmitting(true);
// //     setBookedConfirm(null);
// //     try {
// //       const slotDate = getSlotDate(activeSlot.slot);
// //       const slotTime = getSlotTimeWindow(activeSlot.slot);
// //       const slotMode = normalizeMode(activeSlot.slot.mode);

// //       const payload = {
// //         doctorId: doctor._id || doctor.id || doctorId,
// //         doctorName: doctor.name || "Dr. Specialist",
// //         doctorEmail: doctor.email || "",
// //         slotId: activeSlot.key,
// //         patientId: currentUser.id || "",
// //         patientEmail: currentUser.email || "",
// //         patientName: currentUser.name || "",
// //         contactPhone: phone.trim(),
// //         symptoms: symptoms.trim(),
// //         medicalHistory: history.trim(),
// //         mode: slotMode,
// //         date: slotDate,
// //         time: slotTime,
// //         fee: currentFee,
// //         status: "pending",
// //       };

// //       const res = await fetch(`${API_URL}/appointments`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         credentials: "include",
// //         body: JSON.stringify(payload),
// //       });

// //       if (!res.ok) {
// //         const errData = (await res.json().catch(() => null)) as {
// //           message?: string;
// //         } | null;
// //         toast.error(errData?.message || "Could not reserve slot.");
// //         return;
// //       }

// //       setBookedAppointments((prev) => [
// //         ...prev,
// //         {
// //           doctorId: String(payload.doctorId),
// //           doctorEmail: payload.doctorEmail,
// //           slotId: activeSlot.key,
// //           date: slotDate,
// //           time: slotTime,
// //           mode: slotMode,
// //           status: "pending",
// //         },
// //       ]);

// //       setBookedConfirm(
// //         `Slot reserved: ${slotDate} · ${slotTime} (${slotMode}) — ৳${currentFee.toLocaleString("en-US")}`
// //       );
// //       toast.success("Slot reserved!");
// //     } catch {
// //       toast.error("Network error while booking slot.");
// //     } finally {
// //       setSubmitting(false);
// //     }
// //   };

// //   if (loading) {
// //     return (
// //       <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
// //         <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
// //       </main>
// //     );
// //   }

// //   if (!doctor) {
// //     return (
// //       <main className="mx-auto max-w-3xl px-4 py-16 text-center">
// //         <h1 className="text-xl font-bold text-slate-900">
// //           Specialist not found
// //         </h1>
// //         <Link
// //           href="/specialists"
// //           className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
// //         >
// //           <ArrowLeft className="h-4 w-4" />
// //           Back to Find Specialists
// //         </Link>
// //       </main>
// //     );
// //   }

// //   const name = doctor.name || "Dr. Emon Hasan";
// //   const specialty =
// //     doctor.specialization ||
// //     doctor.specialty ||
// //     doctor.department ||
// //     "General Physician";
// //   const clinic = doctor.clinic || doctor.hospital || "CareSync Telehealth Hub";
// //   const city = doctor.city || doctor.location || "Dhaka, Bangladesh";
// //   const expYears =
// //     typeof doctor.experienceYears === "number"
// //       ? doctor.experienceYears
// //       : parseInt(String(doctor.experience ?? "6"), 10) || 6;
// //   const rating = Number(doctor.rating ?? 4.9).toFixed(1);
// //   const reviewCount = Number(doctor.reviewCount ?? 142);

// //   const specialtiesList = toStringArray(doctor.specialties, [
// //     "General Medicine",
// //     "Cardiology",
// //     "Hypertension",
// //     "Preventive Care",
// //   ]);

// //   const educationList = toStringArray(doctor.education, [
// //     "MBBS — Dhaka Medical College (DMC)",
// //     "FCPS — BCPS, Bangladesh",
// //   ]);

// //   const languagesList = toStringArray(doctor.languages, ["Bangla", "English"]);

// //   return (
// //     <main className="min-h-screen bg-[#F4F7FB] pb-16">
// //       <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
// //         <div className="space-y-1.5">
// //           <Link
// //             href="/specialists"
// //             className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
// //           >
// //             <ArrowLeft className="h-3.5 w-3.5" />
// //             Back to Find Specialists
// //           </Link>
// //           <p className="text-xs text-slate-500">
// //             <Link href="/" className="hover:text-slate-800">
// //               Home
// //             </Link>{" "}
// //             /{" "}
// //             <Link href="/specialists" className="hover:text-slate-800">
// //               Find Specialists
// //             </Link>{" "}
// //             / <span className="font-medium text-slate-700">{name}</span>
// //           </p>
// //         </div>

// //         <div className="mt-5 grid gap-6 lg:grid-cols-12">
// //           {/* Left Column */}
// //           <div className="space-y-5 lg:col-span-7">
// //             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
// //               <div className="flex flex-col gap-5 sm:flex-row">
// //                 <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-40">
// //                   {doctor.image ? (
// //                     // eslint-disable-next-line @next/next/no-img-element
// //                     <img
// //                       src={doctor.image}
// //                       alt={name}
// //                       className="h-full w-full object-cover object-top"
// //                     />
// //                   ) : (
// //                     <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-[#2563EB]">
// //                       {name.replace(/^Dr\.\s*/i, "").charAt(0) || "D"}
// //                     </div>
// //                   )}
// //                 </div>

// //                 <div className="min-w-0 flex-1 space-y-2">
// //                   <div className="flex flex-wrap items-center gap-1.5">
// //                     <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
// //                       {specialty}
// //                     </span>
// //                     <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
// //                       <BadgeCheck className="h-3.5 w-3.5" />
// //                       Verified Specialist
// //                     </span>
// //                   </div>

// //                   <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
// //                   <p className="text-sm text-slate-600">{specialty}</p>

// //                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
// //                     <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
// //                       <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
// //                       {rating}{" "}
// //                       <span className="font-normal text-slate-500">
// //                         ({reviewCount} reviews)
// //                       </span>
// //                     </span>
// //                     <span className="inline-flex items-center gap-1">
// //                       <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
// //                       {expYears} years experience
// //                     </span>
// //                     {doctor.bmdc && <span>Reg: {doctor.bmdc}</span>}
// //                   </div>

// //                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
// //                     <span className="inline-flex items-center gap-1.5">
// //                       <Building2 className="h-3.5 w-3.5 text-slate-400" />
// //                       {clinic}
// //                     </span>
// //                     <span className="inline-flex items-center gap-1.5">
// //                       <MapPin className="h-3.5 w-3.5 text-slate-400" />
// //                       {city}
// //                     </span>
// //                   </div>

// //                   <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
// //                     <Languages className="h-3.5 w-3.5 text-slate-400" />
// //                     {languagesList.join(", ")}
// //                   </p>
// //                 </div>
// //               </div>
// //             </section>

// //             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
// //               <div className="flex flex-wrap gap-6 border-b border-slate-200 text-sm font-semibold">
// //                 {(
// //                   [
// //                     ["overview", "Clinical Biography & Qualifications"],
// //                     ["education", "Education"],
// //                     ["clinic", "Specialties"],
// //                     ["reviews", `Patient Reviews (${reviewCount})`],
// //                   ] as [TabKey, string][]
// //                 ).map(([key, label]) => (
// //                   <button
// //                     key={key}
// //                     type="button"
// //                     onClick={() => setActiveTab(key)}
// //                     className={`cursor-pointer border-b-2 pb-3 transition ${
// //                       activeTab === key
// //                         ? "border-[#2563EB] text-[#2563EB]"
// //                         : "border-transparent text-slate-500 hover:text-slate-800"
// //                     }`}
// //                   >
// //                     {label}
// //                   </button>
// //                 ))}
// //               </div>

// //               {activeTab === "overview" && (
// //                 <div className="mt-5 space-y-4">
// //                   <p className="text-sm leading-relaxed text-slate-600">
// //                     {doctor.bio ||
// //                       `Dedicated ${specialty} providing clinical consultations, diagnostics, and follow-up care at ${clinic}.`}
// //                   </p>
// //                   <div className="flex flex-wrap gap-2">
// //                     {educationList.map((edu) => (
// //                       <span
// //                         key={edu}
// //                         className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
// //                       >
// //                         {edu}
// //                       </span>
// //                     ))}
// //                   </div>
// //                 </div>
// //               )}

// //               {activeTab === "education" && (
// //                 <ul className="mt-5 space-y-2 text-sm text-slate-700">
// //                   {educationList.map((edu) => (
// //                     <li key={edu} className="flex items-center gap-2">
// //                       <GraduationCap className="h-4 w-4 text-[#2563EB]" />
// //                       <span>{edu}</span>
// //                     </li>
// //                   ))}
// //                 </ul>
// //               )}

// //               {activeTab === "clinic" && (
// //                 <div className="mt-5 flex flex-wrap gap-2">
// //                   {specialtiesList.map((item) => (
// //                     <span
// //                       key={item}
// //                       className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
// //                     >
// //                       {item}
// //                     </span>
// //                   ))}
// //                 </div>
// //               )}

// //               {activeTab === "reviews" && (
// //                 <p className="mt-5 text-sm text-slate-600">
// //                   Rated <strong className="text-slate-900">{rating}/5</strong>{" "}
// //                   based on {reviewCount} patient reviews.
// //                 </p>
// //               )}
// //             </section>
// //           </div>

// //           {/* Right Column: Book Consultation Slot (matching image_5a5e3a.png) */}
// //           <div className="lg:col-span-5">
// //             <form
// //               onSubmit={(e) => void handleConfirmBooking(e)}
// //               className="sticky top-6 space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
// //             >
// //               <div className="flex items-center justify-between border-b border-slate-100 pb-3">
// //                 <h2 className="text-base font-bold text-slate-900">
// //                   Book Consultation Slot
// //                 </h2>
// //                 <span className="text-lg font-extrabold text-slate-900">
// //                   ৳{currentFee.toLocaleString("en-US")}
// //                 </span>
// //               </div>

// //               {/* Mode filter */}
// //               <div className="flex items-center gap-1.5">
// //                 {(["All", "Online", "In-Person"] as const).map((m) => (
// //                   <button
// //                     key={m}
// //                     type="button"
// //                     onClick={() => setModeFilter(m)}
// //                     className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
// //                       modeFilter === m
// //                         ? "bg-[#2563EB] text-white"
// //                         : "bg-slate-100 text-slate-600 hover:bg-slate-200"
// //                     }`}
// //                   >
// //                     {m === "In-Person" ? "In-Person" : m}
// //                   </button>
// //                 ))}
// //               </div>

// //               {/* Doctor-created slot cards */}
// //               <div>
// //                 <p className="mb-2 text-xs font-semibold text-slate-700">
// //                   Select Available Date &amp; Time
// //                 </p>

// //                 {visibleSlots.length === 0 ? (
// //                   <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
// //                     No slots created by this doctor yet.
// //                   </div>
// //                 ) : (
// //                   <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
// //                     {visibleSlots.map((slot, idx) => {
// //                       const key = getSlotKey(slot, idx);
// //                       const booked = isSlotBooked(slot, key);
// //                       const selected = !booked && activeSlot?.key === key;
// //                       const mode = normalizeMode(slot.mode);
// //                       const fee = Number(slot.fee ?? fallbackFee);
// //                       const dateStr = getSlotDate(slot);
// //                       const timeStr = getSlotTimeWindow(slot);

// //                       return (
// //                         <button
// //                           key={key}
// //                           type="button"
// //                           disabled={booked}
// //                           onClick={() => {
// //                             setSelectedSlotKey(key);
// //                             setBookedConfirm(null);
// //                           }}
// //                           className={`w-full rounded-xl border p-3 text-left transition ${
// //                             booked
// //                               ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
// //                               : selected
// //                                 ? "cursor-pointer border-teal-500 bg-teal-50/60 ring-1 ring-teal-500"
// //                                 : "cursor-pointer border-slate-200 bg-white hover:border-slate-300"
// //                           }`}
// //                         >
// //                           <div className="flex items-center justify-between gap-2">
// //                             <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
// //                               <Calendar className="h-3.5 w-3.5 text-slate-500" />
// //                               <span>{dateStr}</span>
// //                               <Clock className="ml-1 h-3.5 w-3.5 text-slate-500" />
// //                               <span>{timeStr}</span>
// //                             </div>

// //                             {booked ? (
// //                               <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
// //                                 Booked
// //                               </span>
// //                             ) : (
// //                               <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
// //                                 Available
// //                               </span>
// //                             )}
// //                           </div>

// //                           <div className="mt-2 flex items-center gap-2 text-[11px]">
// //                             <span
// //                               className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
// //                                 mode === "Online"
// //                                   ? "bg-sky-50 text-sky-700"
// //                                   : "bg-indigo-50 text-indigo-700"
// //                               }`}
// //                             >
// //                               {mode === "Online" ? (
// //                                 <Video className="h-3 w-3" />
// //                               ) : (
// //                                 <Building2 className="h-3 w-3" />
// //                               )}
// //                               {mode}
// //                             </span>
// //                             <span className="font-bold text-slate-700">
// //                               ৳{fee.toLocaleString("en-US")}
// //                             </span>
// //                             {selected && (
// //                               <CheckCircle2 className="ml-auto h-4 w-4 text-teal-600" />
// //                             )}
// //                           </div>
// //                         </button>
// //                       );
// //                     })}
// //                   </div>
// //                 )}
// //               </div>

// //               {/* Patient details */}
// //               <div className="space-y-3">
// //                 <div>
// //                   <label className="mb-1 block text-xs font-semibold text-slate-700">
// //                     Contact Phone
// //                   </label>
// //                   <input
// //                     type="tel"
// //                     value={phone}
// //                     onChange={(e) => setPhone(e.target.value)}
// //                     placeholder="+880 1XXX-XXXXXX"
// //                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="mb-1 block text-xs font-semibold text-slate-700">
// //                     Primary Symptoms / Reason for Visit *
// //                   </label>
// //                   <textarea
// //                     rows={3}
// //                     value={symptoms}
// //                     onChange={(e) => setSymptoms(e.target.value)}
// //                     placeholder="Describe your symptoms..."
// //                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="mb-1 block text-xs font-semibold text-slate-700">
// //                     Relevant Medical History (Optional)
// //                   </label>
// //                   <input
// //                     type="text"
// //                     value={history}
// //                     onChange={(e) => setHistory(e.target.value)}
// //                     placeholder="Previous conditions, medications..."
// //                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
// //                   />
// //                 </div>
// //               </div>

// //               {isRestrictedRole && (
// //                 <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
// //                   Logged in as <strong>{role}</strong>. Only{" "}
// //                   <strong>Patient</strong> accounts can book appointments.
// //                 </div>
// //               )}

// //               <button
// //                 type="submit"
// //                 disabled={
// //                   submitting ||
// //                   sessionLoading ||
// //                   !activeSlot ||
// //                   isRestrictedRole
// //                 }
// //                 className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
// //               >
// //                 {submitting
// //                   ? "Securing Slot..."
// //                   : isRestrictedRole
// //                     ? "Booking Disabled for Staff"
// //                     : !activeSlot
// //                       ? "No Available Slots"
// //                       : canBook
// //                         ? "Confirm & Reserve Slot"
// //                         : "Sign in as Patient to Book"}
// //               </button>

// //               {bookedConfirm && (
// //                 <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
// //                   {bookedConfirm}
// //                 </div>
// //               )}

// //               <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
// //                 <Zap className="h-3.5 w-3.5 text-amber-500" />
// //                 Instant slot reservation · Synced with doctor schedule
// //               </p>
// //             </form>
// //           </div>
// //         </div>
// //       </div>
// //     </main>
// //   );
// // }

// // export default function SpecialistDetailsPage() {
// //   return (
// //     <Suspense
// //       fallback={
// //         <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
// //           <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
// //         </main>
// //       }
// //     >
// //       <SpecialistDetailsContent />
// //     </Suspense>
// //   );
// // }


// "use client";

// import React, { Suspense, useEffect, useMemo, useState } from "react";
// import Link from "next/link";
// import { useParams, useSearchParams } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//   ArrowLeft,
//   BadgeCheck,
//   Building2,
//   Calendar,
//   CheckCircle2,
//   Clock,
//   GraduationCap,
//   Languages,
//   MapPin,
//   ShieldCheck,
//   Star,
//   Video,
//   Zap,
// } from "lucide-react";

// type ConsultationMode = "In-Person" | "Online";
// type TabKey = "overview" | "education" | "clinic" | "reviews";

// interface DoctorRecord {
//   _id?: string;
//   id?: string;
//   name?: string;
//   email?: string;
//   image?: string;
//   department?: string;
//   specialization?: string;
//   specialty?: string;
//   bmdc?: string;
//   clinic?: string;
//   hospital?: string;
//   city?: string;
//   location?: string;
//   experienceYears?: number;
//   experience?: string | number;
//   rating?: number;
//   reviewCount?: number;
//   consultationsCount?: number;
//   responseTime?: string;
//   satisfactionRate?: number;
//   fee?: number;
//   consultationFee?: number;
//   bio?: string;
//   specialties?: string[] | string | null;
//   education?: string[] | string | null;
//   languages?: string[] | string | null;
// }

// interface SlotRecord {
//   _id?: string;
//   id?: string;
//   doctorId?: string;
//   doctorEmail?: string;
//   doctorName?: string;
//   email?: string;
//   scheduleDate?: string;
//   mode?: string;
//   fee?: number;
//   date?: string;
//   day?: string;
//   time?: string;
//   timeSlot?: string;
//   timeWindow?: string;
//   startTime?: string;
//   endTime?: string;
//   slots?: string[];
//   status?: string;
// }

// interface AppointmentRecord {
//   doctorId?: string;
//   doctorEmail?: string;
//   slotId?: string;
//   date?: string;
//   time?: string;
//   mode?: string;
//   status?: string;
// }

// interface SessionUser {
//   id?: string;
//   name?: string;
//   email?: string;
//   role?: string;
// }

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// ).replace(/\/+$/, "");

// function normalizeMode(raw?: string | null): ConsultationMode {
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

// function toStringArray(value: unknown, fallback: string[]): string[] {
//   if (Array.isArray(value)) {
//     const cleaned = value
//       .map((item) => String(item ?? "").trim())
//       .filter(Boolean);
//     return cleaned.length > 0 ? cleaned : fallback;
//   }
//   if (typeof value === "string") {
//     const parts = value
//       .split(",")
//       .map((item) => item.trim())
//       .filter(Boolean);
//     return parts.length > 0 ? parts : fallback;
//   }
//   return fallback;
// }

// function extractArray(payload: unknown): unknown[] {
//   if (Array.isArray(payload)) return payload;
//   if (payload && typeof payload === "object") {
//     const obj = payload as Record<string, unknown>;
//     if (Array.isArray(obj.data)) return obj.data;
//     if (Array.isArray(obj.slots)) return obj.slots;
//     if (Array.isArray(obj.schedules)) return obj.schedules;
//     if (Array.isArray(obj.doctors)) return obj.doctors;
//     if (Array.isArray(obj.appointments)) return obj.appointments;
//   }
//   return [];
// }

// function getTodayIso(): string {
//   const now = new Date();
//   const y = now.getFullYear();
//   const m = String(now.getMonth() + 1).padStart(2, "0");
//   const d = String(now.getDate()).padStart(2, "0");
//   return `${y}-${m}-${d}`;
// }

// function parseTimeToMinutes(label: string): number | null {
//   const m = label.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
//   if (!m) return null;
//   let h = Number(m[1]);
//   const min = Number(m[2]);
//   const mer = m[3].toUpperCase();
//   if (mer === "PM" && h !== 12) h += 12;
//   if (mer === "AM" && h === 12) h = 0;
//   return h * 60 + min;
// }

// function getSlotKey(slot: SlotRecord, index: number): string {
//   const id = String(slot._id || slot.id || "").trim();
//   if (id) return id;
//   return [
//     String(slot.date || slot.scheduleDate || slot.day || "date"),
//     String(slot.timeWindow || slot.time || slot.timeSlot || "time"),
//     normalizeMode(slot.mode),
//     index,
//   ].join("-");
// }

// function getSlotDate(slot: SlotRecord): string {
//   const raw = String(slot.date || slot.scheduleDate || slot.day || "").trim();
//   return raw ? raw.slice(0, 10) : "Flexible Date";
// }

// function getSlotTimeWindow(slot: SlotRecord): string {
//   if (slot.timeWindow) return String(slot.timeWindow).trim();
//   if (slot.time) return String(slot.time).trim();
//   if (slot.timeSlot) return String(slot.timeSlot).trim();
//   if (slot.startTime && slot.endTime) {
//     return `${slot.startTime} - ${slot.endTime}`;
//   }
//   if (Array.isArray(slot.slots) && slot.slots.length > 0) {
//     return String(slot.slots[0]);
//   }
//   return "Available Time";
// }

// function isSlotExpired(slot: SlotRecord): boolean {
//   const dateStr = getSlotDate(slot);
//   if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;

//   const todayIso = getTodayIso();
//   if (dateStr < todayIso) return true;

//   if (dateStr === todayIso) {
//     const windowStr = getSlotTimeWindow(slot);
//     const match = windowStr.match(
//       /(\d{1,2}:\d{2}\s*(?:AM|PM))\s*(?:-|–|—)\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/i
//     );
//     if (match) {
//       const startMin = parseTimeToMinutes(match[1]);
//       const endMin = parseTimeToMinutes(match[2]);
//       if (startMin !== null && endMin !== null && endMin > startMin) {
//         const now = new Date();
//         const nowMin = now.getHours() * 60 + now.getMinutes();
//         if (endMin <= nowMin) return true;
//       }
//     }
//   }

//   return false;
// }

// function SpecialistDetailsContent() {
//   const params = useParams<{ id: string }>();
//   const searchParams = useSearchParams();
//   const doctorId = String(params?.id || "").trim();

//   const [doctor, setDoctor] = useState<DoctorRecord | null>(null);
//   const [slots, setSlots] = useState<SlotRecord[]>([]);
//   const [bookedAppointments, setBookedAppointments] = useState<
//     AppointmentRecord[]
//   >([]);
//   const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
//   const [sessionLoading, setSessionLoading] = useState(true);
//   const [loading, setLoading] = useState(true);
//   const [activeTab, setActiveTab] = useState<TabKey>("overview");

//   const [modeFilter, setModeFilter] = useState<"All" | ConsultationMode>(() => {
//     const raw = String(searchParams.get("mode") || "").toLowerCase();
//     if (raw.includes("person") || raw.includes("clinic")) return "In-Person";
//     if (raw.includes("online")) return "Online";
//     return "All";
//   });

//   const [selectedSlotKey, setSelectedSlotKey] = useState<string>("");
//   const [phone, setPhone] = useState<string>("");
//   const [symptoms, setSymptoms] = useState<string>("");
//   const [history, setHistory] = useState<string>("");
//   const [submitting, setSubmitting] = useState(false);
//   const [bookedConfirm, setBookedConfirm] = useState<string | null>(null);

//   useEffect(() => {
//     const controller = new AbortController();

//     async function loadSession() {
//       try {
//         const res = await fetch("/api/auth/get-session", {
//           cache: "no-store",
//           credentials: "include",
//           signal: controller.signal,
//         }).catch(() => null);

//         if (res && res.ok) {
//           const data = (await res.json().catch(() => null)) as {
//             user?: SessionUser;
//             data?: { user?: SessionUser };
//           } | null;
//           const user = data?.user || data?.data?.user || null;
//           if (!controller.signal.aborted && user) {
//             setCurrentUser(user);
//             return;
//           }
//         }

//         const fallbackRes = await fetch(`${API_URL}/auth/me`, {
//           cache: "no-store",
//           credentials: "include",
//           signal: controller.signal,
//         }).catch(() => null);

//         if (fallbackRes && fallbackRes.ok) {
//           const raw = (await fallbackRes.json().catch(() => null)) as
//             | SessionUser
//             | { user?: SessionUser }
//             | null;
//           const user =
//             raw && "user" in raw && raw.user ? raw.user : (raw as SessionUser);
//           if (!controller.signal.aborted && user?.email) {
//             setCurrentUser(user);
//           }
//         }
//       } finally {
//         if (!controller.signal.aborted) {
//           setSessionLoading(false);
//         }
//       }
//     }

//     void loadSession();
//     return () => controller.abort();
//   }, []);

//   useEffect(() => {
//     if (!doctorId) return;
//     const controller = new AbortController();

//     async function loadDetails() {
//       setLoading(true);
//       try {
//         const [docRes, slotsRes, apptRes] = await Promise.all([
//           fetch(`${API_URL}/doctors/${encodeURIComponent(doctorId)}`, {
//             cache: "no-store",
//             signal: controller.signal,
//           }).catch(() => null),
//           fetch(`${API_URL}/slots`, {
//             cache: "no-store",
//             signal: controller.signal,
//           }).catch(() => null),
//           fetch(`${API_URL}/appointments`, {
//             cache: "no-store",
//             credentials: "include",
//             signal: controller.signal,
//           }).catch(() => null),
//         ]);

//         let loadedDoctor: DoctorRecord | null = null;
//         if (docRes && docRes.ok) {
//           const raw = await docRes.json();
//           loadedDoctor =
//             raw && typeof raw === "object" && "data" in raw
//               ? ((raw as { data: DoctorRecord }).data ?? null)
//               : (raw as DoctorRecord);
//         }

//         if (!loadedDoctor) {
//           const allDocsRes = await fetch(`${API_URL}/doctors`, {
//             cache: "no-store",
//             signal: controller.signal,
//           }).catch(() => null);
//           if (allDocsRes && allDocsRes.ok) {
//             const list = extractArray(
//               await allDocsRes.json()
//             ) as DoctorRecord[];
//             loadedDoctor =
//               list.find(
//                 (d) =>
//                   String(d._id || d.id || "").toLowerCase() ===
//                   doctorId.toLowerCase()
//               ) || null;
//           }
//         }

//         let rawSlots: SlotRecord[] = [];
//         if (slotsRes && slotsRes.ok) {
//           rawSlots = extractArray(await slotsRes.json()) as SlotRecord[];
//         }
//         if (rawSlots.length === 0) {
//           const schedRes = await fetch(`${API_URL}/doctor-schedules`, {
//             cache: "no-store",
//             signal: controller.signal,
//           }).catch(() => null);
//           if (schedRes && schedRes.ok) {
//             rawSlots = extractArray(await schedRes.json()) as SlotRecord[];
//           }
//         }

//         const dedupedRawSlots: SlotRecord[] = [];
//         const seenSlotKeys = new Set<string>();
//         for (const item of rawSlots) {
//           const id = String(item._id || item.id || "").trim();
//           const sig = [
//             String(item.doctorId || item.doctorEmail || item.email || "")
//               .trim()
//               .toLowerCase(),
//             getSlotDate(item),
//             getSlotTimeWindow(item).toLowerCase(),
//             normalizeMode(item.mode).toLowerCase(),
//           ].join("|");
//           const key = id || sig;
//           if (seenSlotKeys.has(key)) continue;
//           seenSlotKeys.add(key);
//           dedupedRawSlots.push(item);
//         }

//         const emailKey = String(loadedDoctor?.email || "")
//           .trim()
//           .toLowerCase();
//         const nameKey = String(loadedDoctor?.name || "")
//           .trim()
//           .toLowerCase();
//         const idKey = String(loadedDoctor?._id || loadedDoctor?.id || doctorId)
//           .trim()
//           .toLowerCase();

//         const matchedSlots = dedupedRawSlots.filter((s) => {
//           const st = String(s.status || "").toLowerCase();
//           if (st === "rejected" || st === "cancelled" || st === "expired") {
//             return false;
//           }
//           if (isSlotExpired(s)) return false;

//           const sId = String(s.doctorId || "")
//             .trim()
//             .toLowerCase();
//           const sEmail = String(s.doctorEmail || s.email || "")
//             .trim()
//             .toLowerCase();
//           const sName = String(s.doctorName || "")
//             .trim()
//             .toLowerCase();
//           return (
//             (idKey && sId === idKey) ||
//             (emailKey && sEmail === emailKey) ||
//             (nameKey && sName === nameKey)
//           );
//         });

//         let matchedAppts: AppointmentRecord[] = [];
//         if (apptRes && apptRes.ok) {
//           const allAppts = extractArray(
//             await apptRes.json()
//           ) as AppointmentRecord[];
//           matchedAppts = allAppts.filter((a) => {
//             const st = String(a.status || "").toLowerCase();
//             if (st === "cancelled" || st === "rejected") return false;
//             const aId = String(a.doctorId || "")
//               .trim()
//               .toLowerCase();
//             const aEmail = String(a.doctorEmail || "")
//               .trim()
//               .toLowerCase();
//             return (idKey && aId === idKey) || (emailKey && aEmail === emailKey);
//           });
//         }

//         if (!controller.signal.aborted) {
//           setDoctor(loadedDoctor);
//           setSlots(matchedSlots);
//           setBookedAppointments(matchedAppts);
//         }
//       } catch (err) {
//         if (err instanceof DOMException && err.name === "AbortError") return;
//         if (!controller.signal.aborted) {
//           toast.error("Could not load specialist details.");
//         }
//       } finally {
//         if (!controller.signal.aborted) setLoading(false);
//       }
//     }

//     void loadDetails();
//     return () => controller.abort();
//   }, [doctorId]);

//   const role = String(currentUser?.role || "")
//     .trim()
//     .toLowerCase();
//   const isRestrictedRole = role === "admin" || role === "doctor";
//   const canBook = !sessionLoading && Boolean(currentUser) && !isRestrictedRole;

//   const fallbackFee = Number(doctor?.consultationFee ?? doctor?.fee ?? 1000);

//   const visibleSlots = useMemo(() => {
//     return slots.filter((s) => {
//       if (isSlotExpired(s)) return false;
//       if (modeFilter === "All") return true;
//       return normalizeMode(s.mode) === modeFilter;
//     });
//   }, [slots, modeFilter]);

//   const isSlotBooked = (slot: SlotRecord, key: string): boolean => {
//     const status = String(slot.status || "").toLowerCase();
//     if (status === "booked" || status === "reserved") return true;
//     const slotDate = getSlotDate(slot);
//     const slotTime = getSlotTimeWindow(slot).toLowerCase();
//     const slotMode = normalizeMode(slot.mode);

//     return bookedAppointments.some((a) => {
//       if (a.slotId && String(a.slotId) === key) return true;
//       const aDate = String(a.date || "").slice(0, 10);
//       const aTime = String(a.time || "").trim().toLowerCase();
//       const aMode = normalizeMode(a.mode);
//       return aDate === slotDate && aTime === slotTime && aMode === slotMode;
//     });
//   };

//   const activeSlot = useMemo(() => {
//     const indexed = visibleSlots.map((slot, idx) => {
//       const key = getSlotKey(slot, idx);
//       return {
//         slot,
//         key,
//         booked: isSlotBooked(slot, key),
//       };
//     });

//     const selected = indexed.find(
//       (item) => item.key === selectedSlotKey && !item.booked
//     );
//     if (selected) return selected;
//     return indexed.find((item) => !item.booked) || null;
//   }, [visibleSlots, selectedSlotKey, bookedAppointments]);

//   const currentFee = Number(
//     activeSlot?.slot.fee ?? doctor?.consultationFee ?? doctor?.fee ?? fallbackFee
//   );

//   const handleConfirmBooking = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!doctor || !activeSlot) return;

//     if (!currentUser) {
//       toast.error("Please sign in as a Patient to book an appointment.");
//       return;
//     }

//     if (isRestrictedRole) {
//       toast.error(
//         `Only Patients can book appointments. ${role.toUpperCase()} accounts cannot book.`
//       );
//       return;
//     }

//     if (!symptoms.trim()) {
//       toast.error("Please enter primary symptoms / reason for visit.");
//       return;
//     }

//     setSubmitting(true);
//     setBookedConfirm(null);
//     try {
//       const slotDate = getSlotDate(activeSlot.slot);
//       const slotTime = getSlotTimeWindow(activeSlot.slot);
//       const slotMode = normalizeMode(activeSlot.slot.mode);

//       const payload = {
//         doctorId: doctor._id || doctor.id || doctorId,
//         doctorName: doctor.name || "Dr. Specialist",
//         doctorEmail: doctor.email || "",
//         slotId: activeSlot.key,
//         patientId: currentUser.id || "",
//         patientEmail: currentUser.email || "",
//         patientName: currentUser.name || "",
//         contactPhone: phone.trim(),
//         symptoms: symptoms.trim(),
//         medicalHistory: history.trim(),
//         mode: slotMode,
//         date: slotDate,
//         time: slotTime,
//         fee: currentFee,
//         status: "pending",
//       };

//       const res = await fetch(`${API_URL}/appointments`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify(payload),
//       });

//       if (!res.ok) {
//         const errData = (await res.json().catch(() => null)) as {
//           message?: string;
//         } | null;
//         toast.error(errData?.message || "Could not reserve slot.");
//         return;
//       }

//       setBookedAppointments((prev) => [
//         ...prev,
//         {
//           doctorId: String(payload.doctorId),
//           doctorEmail: payload.doctorEmail,
//           slotId: activeSlot.key,
//           date: slotDate,
//           time: slotTime,
//           mode: slotMode,
//           status: "pending",
//         },
//       ]);

//       setBookedConfirm(
//         `Slot reserved: ${slotDate} · ${slotTime} (${slotMode}) — ৳${currentFee.toLocaleString("en-US")}`
//       );
//       toast.success("Slot reserved!");
//     } catch {
//       toast.error("Network error while booking slot.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   if (loading) {
//     return (
//       <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
//         <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
//       </main>
//     );
//   }

//   if (!doctor) {
//     return (
//       <main className="mx-auto max-w-3xl px-4 py-16 text-center">
//         <h1 className="text-xl font-bold text-slate-900">
//           Specialist not found
//         </h1>
//         <Link
//           href="/specialists"
//           className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
//         >
//           <ArrowLeft className="h-4 w-4" />
//           Back to Find Specialists
//         </Link>
//       </main>
//     );
//   }

//   const name = doctor.name || "Dr. Emon Hasan";
//   const specialty =
//     doctor.specialization ||
//     doctor.specialty ||
//     doctor.department ||
//     "General Physician";
//   const clinic = doctor.clinic || doctor.hospital || "CareSync Telehealth Hub";
//   const city = doctor.city || doctor.location || "Dhaka, Bangladesh";
//   const expYears =
//     typeof doctor.experienceYears === "number"
//       ? doctor.experienceYears
//       : parseInt(String(doctor.experience ?? "6"), 10) || 6;
//   const rating = Number(doctor.rating ?? 4.9).toFixed(1);
//   const reviewCount = Number(doctor.reviewCount ?? 142);

//   const specialtiesList = toStringArray(doctor.specialties, [
//     "General Medicine",
//     "Cardiology",
//     "Hypertension",
//     "Preventive Care",
//   ]);

//   const educationList = toStringArray(doctor.education, [
//     "MBBS — Dhaka Medical College (DMC)",
//     "FCPS — BCPS, Bangladesh",
//   ]);

//   const languagesList = toStringArray(doctor.languages, ["Bangla", "English"]);

//   return (
//     <main className="min-h-screen bg-[#F4F7FB] pb-16">
//       <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
//         <div className="space-y-1.5">
//           <Link
//             href="/specialists"
//             className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
//           >
//             <ArrowLeft className="h-3.5 w-3.5" />
//             Back to Find Specialists
//           </Link>
//           <p className="text-xs text-slate-500">
//             <Link href="/" className="hover:text-slate-800">
//               Home
//             </Link>{" "}
//             /{" "}
//             <Link href="/specialists" className="hover:text-slate-800">
//               Find Specialists
//             </Link>{" "}
//             / <span className="font-medium text-slate-700">{name}</span>
//           </p>
//         </div>

//         <div className="mt-5 grid gap-6 lg:grid-cols-12">
//           <div className="space-y-5 lg:col-span-7">
//             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
//               <div className="flex flex-col gap-5 sm:flex-row">
//                 <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-40">
//                   {doctor.image ? (
//                     // eslint-disable-next-line @next/next/no-img-element
//                     <img
//                       src={doctor.image}
//                       alt={name}
//                       className="h-full w-full object-cover object-top"
//                     />
//                   ) : (
//                     <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-[#2563EB]">
//                       {name.replace(/^Dr\.\s*/i, "").charAt(0) || "D"}
//                     </div>
//                   )}
//                 </div>

//                 <div className="min-w-0 flex-1 space-y-2">
//                   <div className="flex flex-wrap items-center gap-1.5">
//                     <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
//                       {specialty}
//                     </span>
//                     <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
//                       <BadgeCheck className="h-3.5 w-3.5" />
//                       Verified Specialist
//                     </span>
//                   </div>

//                   <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
//                   <p className="text-sm text-slate-600">{specialty}</p>

//                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
//                     <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
//                       <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
//                       {rating}{" "}
//                       <span className="font-normal text-slate-500">
//                         ({reviewCount} reviews)
//                       </span>
//                     </span>
//                     <span className="inline-flex items-center gap-1">
//                       <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
//                       {expYears} years experience
//                     </span>
//                     {doctor.bmdc && <span>Reg: {doctor.bmdc}</span>}
//                   </div>

//                   <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
//                     <span className="inline-flex items-center gap-1.5">
//                       <Building2 className="h-3.5 w-3.5 text-slate-400" />
//                       {clinic}
//                     </span>
//                     <span className="inline-flex items-center gap-1.5">
//                       <MapPin className="h-3.5 w-3.5 text-slate-400" />
//                       {city}
//                     </span>
//                   </div>

//                   <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
//                     <Languages className="h-3.5 w-3.5 text-slate-400" />
//                     {languagesList.join(", ")}
//                   </p>
//                 </div>
//               </div>
//             </section>

//             <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
//               <div className="flex flex-wrap gap-6 border-b border-slate-200 text-sm font-semibold">
//                 {(
//                   [
//                     ["overview", "Clinical Biography & Qualifications"],
//                     ["education", "Education"],
//                     ["clinic", "Specialties"],
//                     ["reviews", `Patient Reviews (${reviewCount})`],
//                   ] as [TabKey, string][]
//                 ).map(([key, label]) => (
//                   <button
//                     key={key}
//                     type="button"
//                     onClick={() => setActiveTab(key)}
//                     className={`cursor-pointer border-b-2 pb-3 transition ${
//                       activeTab === key
//                         ? "border-[#2563EB] text-[#2563EB]"
//                         : "border-transparent text-slate-500 hover:text-slate-800"
//                     }`}
//                   >
//                     {label}
//                   </button>
//                 ))}
//               </div>

//               {activeTab === "overview" && (
//                 <div className="mt-5 space-y-4">
//                   <p className="text-sm leading-relaxed text-slate-600">
//                     {doctor.bio ||
//                       `Dedicated ${specialty} providing clinical consultations, diagnostics, and follow-up care at ${clinic}.`}
//                   </p>
//                   <div className="flex flex-wrap gap-2">
//                     {educationList.map((edu) => (
//                       <span
//                         key={edu}
//                         className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
//                       >
//                         {edu}
//                       </span>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {activeTab === "education" && (
//                 <ul className="mt-5 space-y-2 text-sm text-slate-700">
//                   {educationList.map((edu) => (
//                     <li key={edu} className="flex items-center gap-2">
//                       <GraduationCap className="h-4 w-4 text-[#2563EB]" />
//                       <span>{edu}</span>
//                     </li>
//                   ))}
//                 </ul>
//               )}

//               {activeTab === "clinic" && (
//                 <div className="mt-5 flex flex-wrap gap-2">
//                   {specialtiesList.map((item) => (
//                     <span
//                       key={item}
//                       className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
//                     >
//                       {item}
//                     </span>
//                   ))}
//                 </div>
//               )}

//               {activeTab === "reviews" && (
//                 <p className="mt-5 text-sm text-slate-600">
//                   Rated <strong className="text-slate-900">{rating}/5</strong>{" "}
//                   based on {reviewCount} patient reviews.
//                 </p>
//               )}
//             </section>
//           </div>

//           <div className="lg:col-span-5">
//             <form
//               onSubmit={(e) => void handleConfirmBooking(e)}
//               className="sticky top-6 space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
//             >
//               <div className="flex items-center justify-between border-b border-slate-100 pb-3">
//                 <h2 className="text-base font-bold text-slate-900">
//                   Book Consultation Slot
//                 </h2>
//                 <span className="text-lg font-extrabold text-slate-900">
//                   ৳{currentFee.toLocaleString("en-US")}
//                 </span>
//               </div>

//               <div className="flex items-center gap-1.5">
//                 {(["All", "Online", "In-Person"] as const).map((m) => (
//                   <button
//                     key={m}
//                     type="button"
//                     onClick={() => setModeFilter(m)}
//                     className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
//                       modeFilter === m
//                         ? "bg-[#2563EB] text-white"
//                         : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                     }`}
//                   >
//                     {m}
//                   </button>
//                 ))}
//               </div>

//               <div>
//                 <p className="mb-2 text-xs font-semibold text-slate-700">
//                   Select Available Date &amp; Time
//                 </p>

//                 {visibleSlots.length === 0 ? (
//                   <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
//                     No active (non-expired) slots available for this doctor.
//                   </div>
//                 ) : (
//                   <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
//                     {visibleSlots.map((slot, idx) => {
//                       const baseKey = getSlotKey(slot, idx);
//                       const reactKey = `${baseKey}-${idx}`;
//                       const booked = isSlotBooked(slot, baseKey);
//                       const selected = !booked && activeSlot?.key === baseKey;
//                       const mode = normalizeMode(slot.mode);
//                       const fee = Number(slot.fee ?? fallbackFee);
//                       const dateStr = getSlotDate(slot);
//                       const timeStr = getSlotTimeWindow(slot);

//                       return (
//                         <button
//                           key={reactKey}
//                           type="button"
//                           disabled={booked}
//                           onClick={() => {
//                             setSelectedSlotKey(baseKey);
//                             setBookedConfirm(null);
//                           }}
//                           className={`w-full rounded-xl border p-3 text-left transition ${
//                             booked
//                               ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
//                               : selected
//                                 ? "cursor-pointer border-teal-500 bg-teal-50/60 ring-1 ring-teal-500"
//                                 : "cursor-pointer border-slate-200 bg-white hover:border-slate-300"
//                           }`}
//                         >
//                           <div className="flex items-center justify-between gap-2">
//                             <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
//                               <Calendar className="h-3.5 w-3.5 text-slate-500" />
//                               <span>{dateStr}</span>
//                               <Clock className="ml-1 h-3.5 w-3.5 text-slate-500" />
//                               <span>{timeStr}</span>
//                             </div>

//                             {booked ? (
//                               <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
//                                 Booked
//                               </span>
//                             ) : (
//                               <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
//                                 Available
//                               </span>
//                             )}
//                           </div>

//                           <div className="mt-2 flex items-center gap-2 text-[11px]">
//                             <span
//                               className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
//                                 mode === "Online"
//                                   ? "bg-sky-50 text-sky-700"
//                                   : "bg-indigo-50 text-indigo-700"
//                               }`}
//                             >
//                               {mode === "Online" ? (
//                                 <Video className="h-3 w-3" />
//                               ) : (
//                                 <Building2 className="h-3 w-3" />
//                               )}
//                               {mode}
//                             </span>
//                             <span className="font-bold text-slate-700">
//                               ৳{fee.toLocaleString("en-US")}
//                             </span>
//                             {selected && (
//                               <CheckCircle2 className="ml-auto h-4 w-4 text-teal-600" />
//                             )}
//                           </div>
//                         </button>
//                       );
//                     })}
//                   </div>
//                 )}
//               </div>

//               <div className="space-y-3">
//                 <div>
//                   <label className="mb-1 block text-xs font-semibold text-slate-700">
//                     Contact Phone
//                   </label>
//                   <input
//                     type="tel"
//                     value={phone}
//                     onChange={(e) => setPhone(e.target.value)}
//                     placeholder="+880 1XXX-XXXXXX"
//                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
//                   />
//                 </div>

//                 <div>
//                   <label className="mb-1 block text-xs font-semibold text-slate-700">
//                     Primary Symptoms / Reason for Visit *
//                   </label>
//                   <textarea
//                     rows={3}
//                     value={symptoms}
//                     onChange={(e) => setSymptoms(e.target.value)}
//                     placeholder="Describe your symptoms..."
//                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
//                   />
//                 </div>

//                 <div>
//                   <label className="mb-1 block text-xs font-semibold text-slate-700">
//                     Relevant Medical History (Optional)
//                   </label>
//                   <input
//                     type="text"
//                     value={history}
//                     onChange={(e) => setHistory(e.target.value)}
//                     placeholder="Previous conditions, medications..."
//                     className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
//                   />
//                 </div>
//               </div>

//               {isRestrictedRole && (
//                 <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
//                   Logged in as <strong>{role}</strong>. Only{" "}
//                   <strong>Patient</strong> accounts can book appointments.
//                 </div>
//               )}

//               <button
//                 type="submit"
//                 disabled={
//                   submitting ||
//                   sessionLoading ||
//                   !activeSlot ||
//                   isRestrictedRole
//                 }
//                 className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
//               >
//                 {submitting
//                   ? "Securing Slot..."
//                   : isRestrictedRole
//                     ? "Booking Disabled for Staff"
//                     : !activeSlot
//                       ? "No Available Slots"
//                       : canBook
//                         ? "Confirm & Reserve Slot"
//                         : "Sign in as Patient to Book"}
//               </button>

//               {bookedConfirm && (
//                 <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
//                   {bookedConfirm}
//                 </div>
//               )}

//               <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
//                 <Zap className="h-3.5 w-3.5 text-amber-500" />
//                 Instant slot reservation · Synced with doctor schedule
//               </p>
//             </form>
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }

// export default function SpecialistDetailsPage() {
//   return (
//     <Suspense
//       fallback={
//         <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
//           <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
//         </main>
//       }
//     >
//       <SpecialistDetailsContent />
//     </Suspense>
//   );
// }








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
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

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

        const fallbackRes = await fetch(`${API_URL}/auth/me`, {
          cache: "no-store",
          credentials: "include",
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
          fetch(`${API_URL}/appointments`, {
            cache: "no-store",
            credentials: "include",
            signal: controller.signal,
          }).catch(() => null),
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
    return typeof candidate === "number" && Number.isFinite(candidate) && candidate > 0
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

      const res = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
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

      const checkoutData = (await checkoutRes
        .json()
        .catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!checkoutRes.ok || !checkoutData?.url) {
        // Release the unpaid appointment and slot so the patient can retry immediately
        await fetch(`${API_URL}/appointments/${appointmentId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status: "cancelled" }),
        }).catch(() => null);

        if (payload.slotId) {
          await fetch(`${API_URL}/slots/${payload.slotId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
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