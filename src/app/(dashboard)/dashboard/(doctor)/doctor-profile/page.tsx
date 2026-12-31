

"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Globe,
  GraduationCap,
  Link2,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Star,
  Stethoscope,
  Trash2,
  User,
  Users,
} from "lucide-react";

export interface DoctorProfileData {
  _id?: string;
  fullName: string;
  email: string;
  phone: string;
  gender: "Male" | "Female";
  dateOfBirth: string;
  bloodGroup: string;
  bmdcRegNo: string;
  specialtyTitle: string;
  bio: string;
  primarySpecialty: string;
  subSpecialties: string[];
  inClinicFee: number;
  onlineFee: number;
  hospitalAffiliation: string;
  location: string;
  languages: string;
  rating: number;
  reviewCount: number;
  totalPatientsSeen: number;
  experienceYears: number;
  verified: boolean;
  avatarUrl?: string;
  education: string[];
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

//   JWT thakle  Authorization: Bearer <token> header baniye dei 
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

const DEFAULT_PROFILE: DoctorProfileData = {
  fullName: "Full Name",
  email: "eh405080@gmail.com",
  phone: "+880 1712-345678",
  gender: "Male",
  dateOfBirth: "14 Nov 1996",
  bloodGroup: "O+",
  bmdcRegNo: "BMDC-A-84512",
  specialtyTitle: "Cardiology",
  bio: "Dedicated Cardiologist and General Physician with over 6 years of clinical experience specializing in cardiovascular diagnostics, hypertension management, preventive healthcare, and patient-centric therapy at CareSync Health Clinic.",
  primarySpecialty: "Cardiology",
  subSpecialties: [
    "Hypertension",
    "Echocardiography",
    "Preventive Cardiology",
  ],
  inClinicFee: 800,
  onlineFee: 600,
  hospitalAffiliation: "CareSync Central Clinic, Dhanmondi, Dhaka",
  location: "Dhaka, Bangladesh",
  languages: "Bangla, English",
  rating: 4.9,
  reviewCount: 142,
  totalPatientsSeen: 0,
  experienceYears: 6,
  verified: true,
  avatarUrl: "",
  education: [
    "MBBS – Dhaka Medical College (DMC)",
    "FCPS (Cardiology) – BCPS, Bangladesh",
    "Diploma in Clinical Cardiology – BSMMU",
  ],
};

function extractArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "appointments", "patients", "records"]) {
      if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
    }
  }
  return [];
}

function computeCompleteness(profile: DoctorProfileData): number {
  const checks = [
    Boolean(profile.fullName.trim()),
    Boolean(profile.email.trim()),
    Boolean(profile.phone.trim()),
    Boolean(profile.gender),
    Boolean(profile.dateOfBirth.trim()),
    Boolean(profile.bloodGroup.trim()),
    Boolean(profile.bmdcRegNo.trim()),
    profile.experienceYears > 0,
    Boolean(profile.bio.trim()),
    Boolean(profile.primarySpecialty.trim()),
    profile.inClinicFee > 0 || profile.onlineFee > 0,
    Boolean(profile.hospitalAffiliation.trim()),
    profile.education.length > 0,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

function normalizeImageUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("data:image/")) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Ignore invalid URLs
  }
  return "";
}

/** Patient-facing full Doctor Profile view */
export function PatientDoctorProfileView({
  doctor,
  onBookAppointment,
}: {
  doctor: DoctorProfileData;
  onBookAppointment?: (mode: "In-Clinic" | "Online Video") => void;
}) {
  const ratingPercent = Math.max(
    0,
    Math.min(100, (Number(doctor.rating || 0) / 5) * 100)
  );
  const avatarSrc = normalizeImageUrl(doctor.avatarUrl);

  return (
    <div className="w-full space-y-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-4">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={doctor.fullName}
              className="h-20 w-20 rounded-2xl border-2 border-blue-100 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-blue-100 bg-blue-50 text-2xl font-extrabold text-blue-700">
              {doctor.fullName
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </div>
          )}

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {doctor.fullName}
            </h2>
            <p className="text-sm font-semibold text-blue-700">
              {doctor.primarySpecialty}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {doctor.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Doctor
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {doctor.bmdcRegNo}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onBookAppointment?.("In-Clinic")}
            className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            Book In-Clinic (৳{doctor.inClinicFee})
          </button>
          <button
            type="button"
            onClick={() => onBookAppointment?.("Online Video")}
            className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
          >
            Online Video (৳{doctor.onlineFee})
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {doctor.rating} ({doctor.reviewCount} reviews)
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-amber-400"
              style={{ width: `${ratingPercent}%` }}
            />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-xs text-slate-500">Patients Treated</p>
          <p className="mt-1 text-lg font-extrabold text-slate-900">
            {doctor.totalPatientsSeen}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-xs text-slate-500">Experience</p>
          <p className="mt-1 text-lg font-extrabold text-slate-900">
            {doctor.experienceYears} Years
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
          <p className="text-xs font-semibold text-blue-700">
            In-Clinic Fee (৳)
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            ৳{Number(doctor.inClinicFee || 0).toLocaleString("en-US")}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Per physical chamber visit
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
          <p className="text-xs font-semibold text-emerald-700">
            Online Video Fee (৳)
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            ৳{Number(doctor.onlineFee || 0).toLocaleString("en-US")}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Per live video consultation
          </p>
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
        <h3 className="text-xs font-bold tracking-wide text-slate-800 uppercase">
          Professional Bio &amp; About
        </h3>
        <p className="text-sm leading-relaxed text-slate-700">{doctor.bio}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-2xl border border-slate-200/80 p-4">
          <h3 className="text-sm font-bold text-slate-900">Sub-Specialties</h3>
          <div className="flex flex-wrap gap-1.5">
            {doctor.subSpecialties.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
              >
                {tag}
              </span>
            ))}
          </div>
          <p className="pt-2 text-xs text-slate-600">
            <strong>Affiliation:</strong> {doctor.hospitalAffiliation}
          </p>
          <p className="text-xs text-slate-600">
            <strong>Location:</strong> {doctor.location} •{" "}
            <strong>Languages:</strong> {doctor.languages}
          </p>
        </div>

        <div className="space-y-2 rounded-2xl border border-slate-200/80 p-4">
          <h3 className="text-sm font-bold text-slate-900">
            Education &amp; Qualifications
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-xs text-slate-700">
            {doctor.education.map((edu, i) => (
              <li key={`${i}-${edu}`}>{edu}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function DoctorMyProfilePage() {
  const [profile, setProfile] = useState<DoctorProfileData>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [patientPreviewOpen, setPatientPreviewOpen] = useState(false);

  const [newSubSpecialty, setNewSubSpecialty] = useState("");
  const [newEducation, setNewEducation] = useState("");
  const [editingEduIndex, setEditingEduIndex] = useState<number | null>(null);
  const [editingEduValue, setEditingEduValue] = useState("");

  const fetchDynamicPatientsCount = useCallback(
    async (email: string, signal?: AbortSignal): Promise<number | null> => {
      try {
        //  Protected GET /appointments- Bearer token
        const authHeaders = await getAuthHeaders();
        const res = await fetch(
          `${API_URL}/appointments?doctorEmail=${encodeURIComponent(email)}`,
          {
            headers: authHeaders,
            credentials: "include",
            cache: "no-store",
            signal,
          }
        );
        if (!res.ok) return null;
        const rows = extractArray(await res.json());
        if (rows.length === 0) return 0;

        const seenKeys = new Set<string>();
        const completedKeys = new Set<string>();

        for (const row of rows) {
          const key = String(
            row.patientEmail || row.patientId || row.patientName || ""
          )
            .trim()
            .toLowerCase();
          if (!key) continue;
          seenKeys.add(key);
          const status = String(row.status || "").toLowerCase();
          if (status === "completed" || status === "in consultation") {
            completedKeys.add(key);
          }
        }

        return completedKeys.size > 0 ? completedKeys.size : seenKeys.size;
      } catch {
        return null;
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function run() {
      setLoading(true);
      try {
        let email = DEFAULT_PROFILE.email;
        try {
          const sessionRes = await fetch("/api/auth/get-session", {
            cache: "no-store",
            signal: controller.signal,
          });
          if (sessionRes.ok) {
            const sessionData = (await sessionRes.json()) as {
              user?: { email?: string; image?: string };
            };
            if (sessionData?.user?.email) {
              email = sessionData.user.email.toLowerCase();
            }
          }
        } catch {
          // Local/preview fallback
        }

        // Protected GET /doctors/profile-এ Bearer token 
        const authHeaders = await getAuthHeaders();
        const [profileRes, dynamicCount] = await Promise.all([
          fetch(
            `${API_URL}/doctors/profile?email=${encodeURIComponent(email)}`,
            {
              headers: authHeaders,
              credentials: "include",
              cache: "no-store",
              signal: controller.signal,
            }
          ).catch(() => null),
          fetchDynamicPatientsCount(email, controller.signal),
        ]);

        if (!active || controller.signal.aborted) return;

        let nextProfile: DoctorProfileData = { ...DEFAULT_PROFILE, email };

        if (profileRes && profileRes.ok) {
          const raw = (await profileRes.json()) as
            | Partial<DoctorProfileData>
            | { data?: Partial<DoctorProfileData> };
          const data =
            raw && typeof raw === "object" && "data" in raw && raw.data
              ? raw.data
              : (raw as Partial<DoctorProfileData>);

          if (data && typeof data === "object") {
            const normalizedGender: "Male" | "Female" =
              String(data.gender).toLowerCase() === "female"
                ? "Female"
                : "Male";
            const specialty =
              data.primarySpecialty ||
              data.specialtyTitle ||
              nextProfile.primarySpecialty;
            const rawRecord = data as Record<string, unknown>;
            const savedAvatar = normalizeImageUrl(
              data.avatarUrl ?? rawRecord.image ?? ""
            );

            nextProfile = {
              ...nextProfile,
              ...data,
              email,
              avatarUrl: savedAvatar,
              gender: normalizedGender,
              primarySpecialty: specialty,
              specialtyTitle: specialty,
              inClinicFee:
                typeof data.inClinicFee === "number"
                  ? data.inClinicFee
                  : nextProfile.inClinicFee,
              onlineFee:
                typeof data.onlineFee === "number"
                  ? data.onlineFee
                  : nextProfile.onlineFee,
              experienceYears:
                typeof data.experienceYears === "number"
                  ? data.experienceYears
                  : nextProfile.experienceYears,
              subSpecialties: Array.isArray(data.subSpecialties)
                ? data.subSpecialties
                : nextProfile.subSpecialties,
              education: Array.isArray(data.education)
                ? data.education
                : nextProfile.education,
            };
          }
        }

        if (typeof dynamicCount === "number") {
          nextProfile.totalPatientsSeen = dynamicCount;
        }

        setProfile(nextProfile);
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
  }, [fetchDynamicPatientsCount]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const cleanedAvatar = normalizeImageUrl(profile.avatarUrl);
      const payload = {
        fullName: profile.fullName,
        name: profile.fullName,
        phone: profile.phone,
        gender: profile.gender,
        dateOfBirth: profile.dateOfBirth,
        bloodGroup: profile.bloodGroup,
        bmdcRegNo: profile.bmdcRegNo,
        experienceYears: Number(profile.experienceYears) || 0,
        specialtyTitle: profile.primarySpecialty,
        bio: profile.bio,
        primarySpecialty: profile.primarySpecialty,
        department: profile.primarySpecialty,
        subSpecialties: profile.subSpecialties,
        inClinicFee: Number(profile.inClinicFee) || 0,
        onlineFee: Number(profile.onlineFee) || 0,
        hospitalAffiliation: profile.hospitalAffiliation,
        location: profile.location,
        languages: profile.languages,
        education: profile.education,
        avatarUrl: cleanedAvatar,
        image: cleanedAvatar,
      };

      // Protected PATCH /doctors/profile-এ Content-Type + Bearer token 
      const authHeaders = await getAuthHeaders(true);
      const res = await fetch(
        `${API_URL}/doctors/profile?email=${encodeURIComponent(profile.email)}`,
        {
          method: "PATCH",
          headers: authHeaders,
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error("Save failed");

      const savedJson = (await res.json().catch(() => null)) as {
        data?: Partial<DoctorProfileData> & { image?: string };
      } | null;

      const rawSavedAvatar =
        savedJson?.data?.avatarUrl ?? savedJson?.data?.image ?? cleanedAvatar;
      const nextAvatar = normalizeImageUrl(rawSavedAvatar);

      setProfile((prev) => ({
        ...prev,
        ...(savedJson?.data || {}),
        avatarUrl: nextAvatar,
      }));

      window.dispatchEvent(
        new CustomEvent("caresync:profile-updated", {
          detail: {
            email: profile.email,
            name: profile.fullName,
            image: nextAvatar,
          },
        })
      );

      setEditingField(null);
      setEditingEduIndex(null);
      toast.success("Doctor profile saved successfully.", {
        id: "profile-toast",
      });
    } catch {
      toast.error("Failed to update profile. Please try again.", {
        id: "profile-toast",
      });
    } finally {
      setSaving(false);
    }
  };

  const addSubSpecialty = () => {
    const trimmed = newSubSpecialty.trim();
    if (!trimmed) return;
    if (!profile.subSpecialties.includes(trimmed)) {
      setProfile((prev) => ({
        ...prev,
        subSpecialties: [...prev.subSpecialties, trimmed],
      }));
    }
    setNewSubSpecialty("");
  };

  const removeSubSpecialty = (item: string) => {
    setProfile((prev) => ({
      ...prev,
      subSpecialties: prev.subSpecialties.filter((s) => s !== item),
    }));
  };

  const addEducation = () => {
    const trimmed = newEducation.trim();
    if (!trimmed) return;
    setProfile((prev) => ({
      ...prev,
      education: [...prev.education, trimmed],
    }));
    setNewEducation("");
  };

  const startEditEducation = (idx: number) => {
    setEditingEduIndex(idx);
    setEditingEduValue(profile.education[idx] || "");
  };

  const saveEditEducation = (idx: number) => {
    const trimmed = editingEduValue.trim();
    if (!trimmed) return;
    setProfile((prev) => ({
      ...prev,
      education: prev.education.map((item, i) => (i === idx ? trimmed : item)),
    }));
    setEditingEduIndex(null);
    setEditingEduValue("");
  };

  const deleteEducation = (idx: number) => {
    setProfile((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== idx),
    }));
    if (editingEduIndex === idx) {
      setEditingEduIndex(null);
    }
  };

  const completeness = computeCompleteness(profile);
  const ratingPercent = Math.max(
    0,
    Math.min(100, (Number(profile.rating || 0) / 5) * 100)
  );
  const avatarSrc = normalizeImageUrl(profile.avatarUrl);

  return (
    <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
      {/* Clean Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-7">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-blue-50/95">
          View and manage your professional medical profile, credentials, and
          practice information
        </p>
      </section>

      {patientPreviewOpen ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPatientPreviewOpen(false)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              Back to Edit
            </button>
          </div>
          <PatientDoctorProfileView
            doctor={profile}
            onBookAppointment={(mode) =>
              toast.success(`Selected ${mode} booking for ${profile.fullName}`)
            }
          />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Profile Summary Card */}
          <aside className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-4">
            <div className="flex flex-col items-center text-center">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={profile.fullName}
                  className="h-28 w-28 rounded-full border-4 border-blue-100 object-cover"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-blue-100 bg-blue-50 text-3xl font-extrabold text-blue-700">
                  {profile.fullName
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")}
                </div>
              )}

              <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                {profile.fullName}
              </h2>
              <p className="text-xs font-semibold text-blue-700">
                {profile.primarySpecialty}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {profile.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Doctor
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {profile.bmdcRegNo}
                </span>
              </div>

              <div className="mt-3.5 w-full rounded-2xl border border-blue-100 bg-blue-50/50 p-3 text-left">
                <p className="text-[10px] font-bold tracking-wide text-blue-700 uppercase">
                  Professional Bio &amp; About
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                  {profile.bio}
                </p>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70 py-3 text-center">
              <div className="px-2">
                <div className="flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {profile.rating}
                </div>
                <p className="text-[10px] text-slate-500">
                  ({profile.reviewCount} reviews)
                </p>
                <div className="mx-auto mt-1.5 h-1.5 w-14 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{ width: `${ratingPercent}%` }}
                  />
                </div>
              </div>

              <div className="px-2">
                <div className="flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900">
                  <Users className="h-3.5 w-3.5 text-blue-600" />
                  {loading ? "—" : profile.totalPatientsSeen}
                </div>
                <p className="text-[10px] text-slate-500">Total Patients</p>
              </div>

              <div className="px-2">
                <div className="flex items-center justify-center gap-1 text-sm font-extrabold text-slate-900">
                  <Award className="h-3.5 w-3.5 text-blue-600" />
                  {profile.experienceYears} Years
                </div>
                <p className="text-[10px] text-slate-500">Experience</p>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-600" />
                <span className="truncate font-medium">{profile.email}</span>
                <Lock
                  className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-400"
                  aria-label="Email locked"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{profile.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{profile.location}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{profile.languages}</span>
              </div>
            </div>

            {/* Completeness */}
            <div className="space-y-1.5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">
                  Profile Completeness:
                </span>
                <span className="font-extrabold text-emerald-600">
                  {completeness}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>
          </aside>

          {/* Right Details Column */}
          <div className="space-y-5 lg:col-span-8">
            {/* Personal Information */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <User className="h-4 w-4 text-blue-600" />
                  Personal Information
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-400">
                    Email cannot be changed
                  </span>
                  <button
                    type="button"
                    onClick={() => setPatientPreviewOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    Patient View
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSaveProfile()}
                    disabled={saving || loading}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Full Name
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={profile.fullName}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, fullName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                    />
                    <Pencil className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Email Address</span>
                    <span className="text-[10px] font-medium text-slate-400">
                      Locked
                    </span>
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="email"
                      value={profile.email}
                      readOnly
                      disabled
                      aria-readonly="true"
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100/90 py-2 pr-9 pl-3 text-xs font-medium text-slate-600 select-none"
                    />
                    <Lock className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Phone Number
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, phone: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                    />
                    <Pencil className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Gender
                  </label>
                  <select
                    value={profile.gender}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        gender:
                          e.target.value === "Female" ? "Female" : "Male",
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Date of Birth
                  </label>
                  <input
                    type="text"
                    value={profile.dateOfBirth}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, dateOfBirth: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Blood Group
                  </label>
                  <input
                    type="text"
                    value={profile.bloodGroup}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, bloodGroup: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {/* Profile Image URL right above Medical Council Reg No */}
                <div className="sm:col-span-3">
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <Link2 className="h-3.5 w-3.5 text-blue-600" />
                    Profile Image URL
                  </label>
                  <input
                    type="url"
                    value={profile.avatarUrl || ""}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, avatarUrl: e.target.value }))
                    }
                    placeholder="https://example.com/doctor.jpg"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Medical Council Reg No
                  </label>
                  <input
                    type="text"
                    value={profile.bmdcRegNo}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, bmdcRegNo: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={profile.experienceYears}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        experienceYears: Math.max(
                          0,
                          Number(e.target.value) || 0
                        ),
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Professional Bio &amp; About
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingField(editingField === "bio" ? null : "bio")
                    }
                    className="cursor-pointer text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    {editingField === "bio" ? "Done" : "Edit"}
                  </button>
                </div>
                {editingField === "bio" ? (
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, bio: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-700"
                  />
                ) : (
                  <p className="text-xs leading-relaxed text-slate-700">
                    {profile.bio}
                  </p>
                )}
              </div>
            </section>

            {/* Specialty & Practice Information */}
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Stethoscope className="h-4 w-4 text-blue-600" />
                Specialty &amp; Practice Information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Primary Specialty
                  </label>
                  <select
                    value={profile.primarySpecialty}
                    onChange={(e) => {
                      const nextSpecialty = e.target.value;
                      setProfile((p) => ({
                        ...p,
                        primarySpecialty: nextSpecialty,
                        specialtyTitle: nextSpecialty,
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="Pediatrics">Pediatrics</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Sub-Specialties / Tags
                  </label>
                  <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 p-2">
                    {profile.subSpecialties.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeSubSpecialty(tag)}
                          className="cursor-pointer text-blue-500 hover:text-blue-800"
                          aria-label={`Remove ${tag}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    <input
                      type="text"
                      placeholder="Add tag..."
                      value={newSubSpecialty}
                      onChange={(e) => setNewSubSpecialty(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSubSpecialty();
                        }
                      }}
                      className="min-w-[80px] flex-1 bg-transparent px-1 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      In-Clinic Fee (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={profile.inClinicFee}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          inClinicFee: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Online Video Fee (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={profile.onlineFee}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          onlineFee: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                    <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                    Clinic / Hospital Affiliation
                  </label>
                  <input
                    type="text"
                    value={profile.hospitalAffiliation}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        hospitalAffiliation: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
                  />
                </div>
              </div>
            </section>

            {/* Education & Qualifications */}
            <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <GraduationCap className="h-4 w-4 text-blue-600" />
                Education &amp; Qualifications
              </h3>

              <div className="space-y-2">
                {profile.education.map((deg, idx) => (
                  <div
                    key={`${idx}-${deg}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700"
                  >
                    {editingEduIndex === idx ? (
                      <input
                        type="text"
                        value={editingEduValue}
                        onChange={(e) => setEditingEduValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            saveEditEducation(idx);
                          }
                        }}
                        className="flex-1 rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 text-xs outline-none"
                      />
                    ) : (
                      <span className="flex-1">• {deg}</span>
                    )}

                    <div className="flex items-center gap-1">
                      {editingEduIndex === idx ? (
                        <button
                          type="button"
                          onClick={() => saveEditEducation(idx)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEditEducation(idx)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteEducation(idx)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Add degree or qualification..."
                  value={newEducation}
                  onChange={(e) => setNewEducation(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addEducation();
                    }
                  }}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={addEducation}
                  className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}