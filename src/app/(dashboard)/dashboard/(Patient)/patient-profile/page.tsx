
"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  Camera,
  Edit3,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";

interface UserProfile {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  image?: string;
  imageUrl?: string;
  gender?: string;
  age?: string | number;
  bloodGroup?: string;
  address?: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

//  Better Auth  JWT  Authorization: Bearer <token> 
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

function normalizeGender(value?: string): "Male" | "Female" | "" {
  const v = String(value || "").trim().toLowerCase();
  if (v === "male" || v === "meal") return "Male";
  if (v === "female" || v === "femanle") return "Female";
  return "";
}

export default function PatientProfileSection({
  patientEmail,
}: {
  patientEmail?: string;
}) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState<{
    name: string;
    phone: string;
    gender: "Male" | "Female" | "";
    age: string;
    bloodGroup: string;
    address: string;
    imageUrl: string;
  }>({
    name: "",
    phone: "",
    gender: "",
    age: "",
    bloodGroup: "",
    address: "",
    imageUrl: "",
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      setLoading(true);
      try {
        let email = patientEmail?.trim().toLowerCase() || "";
        if (!email) {
          const sessionRes = await fetch("/api/auth/get-session", {
            cache: "no-store",
            signal: controller.signal,
          });
          if (sessionRes.ok) {
            const sessionData = (await sessionRes.json()) as {
              user?: { email?: string };
            };
            email = sessionData?.user?.email?.trim().toLowerCase() || "";
          }
        }

        //  GET /users- Bearer token  (Express verifyApi  401 )
        const headers = await getAuthHeaders();
        const res = await fetch(`${API_URL}/users`, {
          headers,
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const users = (await res.json()) as UserProfile[];
        const found =
          users.find(
            (u) => String(u.email || "").trim().toLowerCase() === email
          ) || null;

        if (found) {
          setProfile(found);
          const avatar = String(found.image || found.imageUrl || "");
          setForm({
            name: String(found.name || ""),
            phone: String(found.phone || ""),
            gender: normalizeGender(found.gender),
            age: found.age !== undefined ? String(found.age) : "",
            bloodGroup: String(found.bloodGroup || ""),
            address: String(found.address || ""),
            imageUrl: avatar,
          });
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        toast.error("Failed to load profile.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, [patientEmail]);

  const avatarSrc =
    form.imageUrl.trim() || profile?.image || profile?.imageUrl || "";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?._id) return;

    setSaving(true);
    try {
      const cleanUrl = form.imageUrl.trim();
      //  PATCH /user/:id- Content-Type + Bearer token
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/user/${profile._id}`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          gender: form.gender,
          age: form.age.trim(),
          bloodGroup: form.bloodGroup.trim(),
          address: form.address.trim(),
          image: cleanUrl,
          imageUrl: cleanUrl,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const updated = (await res.json()) as UserProfile;
      setProfile(updated);
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 px-6 py-7 text-white shadow-sm">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-blue-100">
          Manage your profile information and preferences.
        </p>
      </section>

      {/* Main Grid */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Left Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-xs lg:col-span-4">
          <div className="relative mx-auto h-32 w-32">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={profile?.name || "User avatar"}
                className="h-32 w-32 rounded-full border-4 border-blue-50 object-cover"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-blue-50 bg-blue-100 text-3xl font-bold text-blue-700">
                {(profile?.name || "U")[0]?.toUpperCase()}
              </div>
            )}
            <button
              type="button"
              onClick={() => setEditing(true)}
              title="Edit image URL"
              className="absolute right-0 bottom-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow transition hover:bg-blue-700"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {loading ? "Loading..." : profile?.name || "Patient"}
          </h2>
          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 capitalize">
            <User className="h-3.5 w-3.5" />
            {profile?.role || "patient"}
          </span>

          <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-left text-sm text-slate-600">
            <p className="flex items-center gap-2.5 truncate">
              <Mail className="h-4 w-4 shrink-0 text-blue-600" />
              <span className="truncate">{profile?.email || "—"}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-blue-600" />
              <span>{profile?.phone || "—"}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
              <span>{profile?.address || "—"}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Edit3 className="h-4 w-4" />
            {editing ? "Cancel Edit" : "Edit Profile"}
          </button>
        </div>

        {/* Right Card: Personal Information */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <User className="h-5 w-5 text-blue-600" />
              Personal Information
            </h2>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        gender: e.target.value as "Male" | "Female" | "",
                      })
                    }
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Age
                  </label>
                  <input
                    type="text"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Blood Group
                  </label>
                  <input
                    type="text"
                    value={form.bloodGroup}
                    onChange={(e) =>
                      setForm({ ...form, bloodGroup: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Address
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Image URL Field (No file upload) */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Profile Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Lock className="h-3.5 w-3.5" />
                  Email cannot be changed
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="border-b border-slate-100 pb-3">
                <p className="text-xs font-medium text-slate-400">Full Name</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {profile?.name || "—"}
                </p>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <p className="text-xs font-medium text-slate-400">Email</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {profile?.email || "—"}
                </p>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <p className="text-xs font-medium text-slate-400">Gender</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {normalizeGender(profile?.gender) || "—"}
                </p>
              </div>
              <div className="border-b border-slate-100 pb-3">
                <p className="text-xs font-medium text-slate-400">Phone</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {profile?.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Age</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {profile?.age ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Blood Group
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {profile?.bloodGroup || "—"}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}