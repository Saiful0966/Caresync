



"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Link2,
  Pencil,
  Save,
  X,
  Plus,
  Trash2,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  status: "Completed" | "In Progress";
}

interface ProfileData {
  id?: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  imageUrl: string;
  address: string;
  roleLabel: string;
  accountStatus: string;
  joinedDate: string;
  education: EducationItem[];
}

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

const DEFAULT_PROFILE: ProfileData = {
  name: "Saiful Islam",
  email: "admin@caresync.com",
  phone: "",
  dateOfBirth: "",
  gender: "Male",
  imageUrl: "",
  address: "",
  roleLabel: "Administrator",
  accountStatus: "Active",
  joinedDate: "—",
  education: [],
};

// Attach Bearer token when available so protected Express routes accept the request.
async function getAuthHeaders(extra: HeadersInit = {}): Promise<HeadersInit> {
  try {
    const rawToken = await getTokenFromClient();
    const token = String(rawToken || "").replace(/^Bearer\s+/i, "").trim();
    return {
      ...extra,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  } catch {
    return extra;
  }
}

// Normalize API responses that may return an array or a wrapped object.
function extractUsersArray(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "users", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as Record<string, unknown>[];
    }
  }
  return [];
}

function isValidHttpUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return true;
  try {
    const u = new URL(val);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [draft, setDraft] = useState<ProfileData>(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarBroken, setAvatarBroken] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Education form state
  const [showEduForm, setShowEduForm] = useState(false);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [eduDegree, setEduDegree] = useState("");
  const [eduInstitution, setEduInstitution] = useState("");
  const [eduPeriod, setEduPeriod] = useState("");
  const [eduStatus, setEduStatus] = useState<"Completed" | "In Progress">(
    "Completed"
  );

  const showToast = (type: "success" | "error", message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = Date.now();
    setToast({ id, type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadProfile() {
      try {
        const sessionRes = await fetch("/api/auth/get-session", {
          cache: "no-store",
          credentials: "include",
          signal: controller.signal,
        }).catch(() => null);

        let email = "";
        let sessionName = "";
        let sessionImage = "";
        let sessionRole = "Administrator";

        if (sessionRes && sessionRes.ok) {
          const s = (await sessionRes.json()) as {
            user?: {
              email?: string;
              name?: string;
              image?: string;
              role?: string;
            };
          };
          email = String(s?.user?.email || "")
            .trim()
            .toLowerCase();
          sessionName = String(s?.user?.name || "").trim();
          sessionImage = String(s?.user?.image || "").trim();
          if (s?.user?.role) sessionRole = String(s.user.role);
        }

        const authHeaders = await getAuthHeaders();
        const usersRes = await fetch(`${API_URL}/user`, {
          headers: authHeaders,
          cache: "no-store",
          credentials: "include",
          signal: controller.signal,
        }).catch(() => null);

        if (!active || controller.signal.aborted) return;

        let matched: Record<string, unknown> | undefined;
        if (usersRes && usersRes.ok) {
          const list = extractUsersArray(await usersRes.json());
          if (list.length > 0) {
            matched = email
              ? list.find(
                  (u) =>
                    String(u.email || "").trim().toLowerCase() === email
                )
              : list[0];
          }
        }

        const nextProfile: ProfileData = {
          id: matched?._id ? String(matched._id) : undefined,
          name: String(matched?.name || sessionName || DEFAULT_PROFILE.name),
          email: String(matched?.email || email || DEFAULT_PROFILE.email),
          phone: String(matched?.phone || ""),
          dateOfBirth: String(matched?.dateOfBirth || ""),
          gender: String(matched?.gender || "Male"),
          imageUrl: String(
            matched?.imageUrl || matched?.image || sessionImage || ""
          ),
          address: String(matched?.address || ""),
          roleLabel: String(matched?.role || sessionRole || "Administrator"),
          accountStatus:
            String(matched?.status || "active").toLowerCase() === "active"
              ? "Active"
              : String(matched?.status || "Active"),
          joinedDate: matched?.createdAt
            ? new Date(String(matched.createdAt)).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "—",
          education: Array.isArray(matched?.education)
            ? (matched.education as EducationItem[])
            : [],
        };

        setProfile(nextProfile);
        setDraft(nextProfile);
        setAvatarBroken(false);
      } catch {
        // Keep defaults on error
      }
    }

    void loadProfile();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const startEditing = () => {
    setDraft(profile);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft(profile);
    setIsEditing(false);
    showToast("error", "Changes discarded.");
  };

  const syncProfileToServer = async (
    data: ProfileData
  ): Promise<{ ok: boolean; serverUser?: Record<string, unknown> }> => {
    if (!data.id) {
      showToast("error", "User record ID missing; cannot persist to server.");
      return { ok: false };
    }

    const payload = {
      name: data.name.trim(),
      phone: data.phone.trim(),
      dateOfBirth: data.dateOfBirth.trim(),
      gender: data.gender.trim(),
      image: data.imageUrl.trim(),
      imageUrl: data.imageUrl.trim(),
      address: data.address.trim(),
      education: data.education,
    };

    const headers = await getAuthHeaders({ "Content-Type": "application/json" });
    const res = await fetch(`${API_URL}/user/${encodeURIComponent(data.id)}`, {
      method: "PATCH",
      headers,
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const body = (await res.json().catch(() => null)) as {
      message?: string;
      data?: Record<string, unknown>;
      user?: Record<string, unknown>;
    } | null;

    if (!res.ok) {
      showToast(
        "error",
        body?.message || "Failed to save profile on server."
      );
      return { ok: false };
    }

    const serverUser =
      body?.data ||
      body?.user ||
      (body as Record<string, unknown> | null) ||
      undefined;

    return { ok: true, serverUser: serverUser ?? undefined };
  };

  const handleSave = async () => {
    if (!isValidHttpUrl(draft.imageUrl)) {
      showToast("error", "Image URL must be a valid http:// or https:// link.");
      return;
    }

    setSaving(true);
    try {
      const updated: ProfileData = {
        ...draft,
        email: profile.email,
        name: draft.name.trim(),
        phone: draft.phone.trim(),
        dateOfBirth: draft.dateOfBirth.trim(),
        gender: draft.gender.trim(),
        imageUrl: draft.imageUrl.trim(),
        address: draft.address.trim(),
      };

      const result = await syncProfileToServer(updated);
      if (!result.ok) return;

      const su = result.serverUser;
      const persisted: ProfileData = {
        ...updated,
        name: su && typeof su.name === "string" ? su.name : updated.name,
        phone: su && typeof su.phone === "string" ? su.phone : updated.phone,
        dateOfBirth:
          su && typeof su.dateOfBirth === "string"
            ? su.dateOfBirth
            : updated.dateOfBirth,
        address:
          su && typeof su.address === "string" ? su.address : updated.address,
        gender: su && typeof su.gender === "string" ? su.gender : updated.gender,
        imageUrl:
          su &&
          (typeof su.imageUrl === "string" || typeof su.image === "string")
            ? String(su.imageUrl || su.image)
            : updated.imageUrl,
        education: Array.isArray(su?.education)
          ? (su.education as EducationItem[])
          : updated.education,
      };

      setProfile(persisted);
      setDraft(persisted);
      setAvatarBroken(false);
      setIsEditing(false);
      showToast("success", "Profile updated successfully!");
    } catch {
      showToast("error", "Network error while updating profile.");
    } finally {
      setSaving(false);
    }
  };

  const openAddEducation = () => {
    setEditingEduId(null);
    setEduDegree("");
    setEduInstitution("");
    setEduPeriod("");
    setEduStatus("Completed");
    setShowEduForm(true);
  };

  const openEditEducation = (item: EducationItem) => {
    setEditingEduId(item.id);
    setEduDegree(item.degree);
    setEduInstitution(item.institution);
    setEduPeriod(item.period);
    setEduStatus(item.status);
    setShowEduForm(true);
  };

  const saveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduDegree.trim() || !eduInstitution.trim()) return;

    const nextItem: EducationItem = {
      id: editingEduId || `edu-${Date.now()}`,
      degree: eduDegree.trim(),
      institution: eduInstitution.trim(),
      period: eduPeriod.trim() || "—",
      status: eduStatus,
    };

    const nextList = editingEduId
      ? profile.education.map((x) => (x.id === editingEduId ? nextItem : x))
      : [...profile.education, nextItem];

    const updated = { ...profile, education: nextList };
    setProfile(updated);
    setDraft(updated);
    setShowEduForm(false);
    setEditingEduId(null);

    try {
      const result = await syncProfileToServer(updated);
      if (result.ok) {
        showToast(
          "success",
          editingEduId ? "Education updated!" : "Education added!"
        );
      }
    } catch {
      showToast("error", "Network error while saving education.");
    }
  };

  const deleteEducation = async (id: string) => {
    const nextList = profile.education.filter((x) => x.id !== id);
    const updated = { ...profile, education: nextList };
    setProfile(updated);
    setDraft(updated);

    try {
      const result = await syncProfileToServer(updated);
      if (result.ok) {
        showToast("success", "Education removed.");
      }
    } catch {
      showToast("error", "Network error while removing education.");
    }
  };

  const activeData = isEditing ? draft : profile;

  return (
    <div className="relative w-full space-y-5 px-3 py-4 text-slate-900 sm:px-5 lg:px-6">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg transition-all ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-600 text-white"
              : "border-rose-200 bg-rose-600 text-white"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 cursor-pointer rounded-md p-0.5 text-white/80 hover:bg-white/15 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              My Profile
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Manage your personal information and education details.
            </p>
          </div>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelEditing}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column: Avatar + Account Info */}
        <div className="space-y-5 lg:col-span-4">
          <section className="rounded-2xl border border-blue-100 bg-gradient-to-b from-blue-50/80 to-white p-6 text-center">
            <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-100 text-3xl font-extrabold text-[#2563EB] shadow-sm">
              {activeData.imageUrl && !avatarBroken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeData.imageUrl}
                  alt={activeData.name}
                  onError={() => setAvatarBroken(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{activeData.name.charAt(0).toUpperCase() || "A"}</span>
              )}
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              {activeData.name}
            </h2>
            <p className="text-xs text-slate-500">
              CareSync {activeData.roleLabel}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 capitalize">
                {activeData.roleLabel}
              </span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                {activeData.accountStatus} Account
              </span>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-left text-xs sm:text-sm">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span className="truncate">{activeData.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Phone className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>{activeData.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Calendar className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>{activeData.dateOfBirth || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <MapPin className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span className="truncate">{activeData.address || "—"}</span>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">
              Account Information
            </h3>
            <dl className="mt-3 space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Account Type</dt>
                <dd className="font-semibold capitalize text-slate-900">
                  {activeData.roleLabel}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Account Status</dt>
                <dd className="font-semibold text-emerald-700">
                  {activeData.accountStatus}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Joined Date</dt>
                <dd className="text-slate-700">{activeData.joinedDate}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Right Column: Personal Information + Education */}
        <div className="space-y-5 lg:col-span-8">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Personal Information
                </h2>
                <p className="text-xs text-slate-500">
                  Update your personal and contact details.
                </p>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="cursor-pointer rounded-lg p-2 text-[#2563EB] hover:bg-blue-50"
                  aria-label="Edit personal information"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={activeData.name}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, name: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 disabled:bg-slate-50 focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  readOnly
                  value={profile.email}
                  className="h-10 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={activeData.phone}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="+880 1XXX XXXXXX"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 disabled:bg-slate-50 focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Date of Birth
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={activeData.dateOfBirth}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, dateOfBirth: e.target.value }))
                  }
                  placeholder="Jan 10, 1990"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 disabled:bg-slate-50 focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Gender
                </label>
                <select
                  disabled={!isEditing}
                  value={activeData.gender}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, gender: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 disabled:bg-slate-50 focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Address
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={activeData.address}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="Dhaka, Bangladesh"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 disabled:bg-slate-50 focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Image URL
                </label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    disabled={!isEditing}
                    value={activeData.imageUrl}
                    onChange={(e) => {
                      setAvatarBroken(false);
                      setDraft((p) => ({ ...p, imageUrl: e.target.value }));
                    }}
                    placeholder="https://example.com/profile.jpg"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3.5 pl-9 text-sm text-slate-900 disabled:bg-slate-50 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="cursor-pointer rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </section>

          {/* Education Section */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Education
                </h2>
                <p className="text-xs text-slate-500">
                  Manage your educational background.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddEducation}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Education
              </button>
            </div>

            {showEduForm && (
              <form
                onSubmit={(e) => void saveEducation(e)}
                className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  value={eduDegree}
                  onChange={(e) => setEduDegree(e.target.value)}
                  placeholder="Degree (e.g., MBBS)"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  value={eduInstitution}
                  onChange={(e) => setEduInstitution(e.target.value)}
                  placeholder="Institution"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                />
                <input
                  type="text"
                  value={eduPeriod}
                  onChange={(e) => setEduPeriod(e.target.value)}
                  placeholder="Period (e.g., 2010 - 2016)"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                />
                <select
                  value={eduStatus}
                  onChange={(e) =>
                    setEduStatus(
                      e.target.value as "Completed" | "In Progress"
                    )
                  }
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="Completed">Completed</option>
                  <option value="In Progress">In Progress</option>
                </select>
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setShowEduForm(false)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="mt-4 space-y-3">
              {profile.education.map((edu) => (
                <div
                  key={edu.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {edu.degree}
                      </p>
                      <p className="text-xs text-slate-600">
                        {edu.institution}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {edu.period}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {edu.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEditEducation(edu)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteEducation(edu.id)}
                      className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {profile.education.length === 0 && !showEduForm && (
                <p className="py-6 text-center text-xs text-slate-400">
                  No education records added yet.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}