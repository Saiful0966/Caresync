"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  Search,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  Mail,
  Briefcase,
  MapPin,
  Calendar,
  FileText,
  GraduationCap,
  UserSquare2,
} from "lucide-react";

type VerificationTab = "all" | "approved" | "pending" | "rejected";
type VerificationStatus = "pending" | "approved" | "rejected";

interface DoctorRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  department?: string;
  specialization?: string;
  experience?: number;
  location?: string;
  clinic?: string;
  submittedAt?: string;
  createdAt?: string;
  verificationStatus?: string;
  documents?: {
    licenseUrl?: string;
    degreeUrl?: string;
    photoUrl?: string;
  };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function normalizeStatus(raw?: string): VerificationStatus {
  const s = String(raw || "pending").toLowerCase();
  if (s === "approved" || s === "verified") return "approved";
  if (s === "rejected") return "rejected";
  return "pending";
}

export default function DoctorVerificationPage() {
  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<VerificationTab>("all");
  const [search, setSearch] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorRecord | null>(
    null
  );
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadDoctors = useCallback(
    async (showLoader = false, signal?: AbortSignal) => {
      if (showLoader) {
        setLoading(true);
      }
      try {
        const res = await fetch(`${API_URL}/doctors`, {
          cache: "no-store",
          signal,
        });
        if (!res.ok) throw new Error("Failed to load doctors");
        const data = await res.json();
        setDoctors(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        toast.error("Could not load doctors from server.");
      } finally {
        if (showLoader) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      try {
        const res = await fetch(`${API_URL}/doctors`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load doctors");
        const data = await res.json();
        if (!controller.signal.aborted) {
          setDoctors(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          toast.error("Could not load doctors from server.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void init();

    return () => {
      controller.abort();
    };
  }, []);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const d of doctors) {
      const st = normalizeStatus(d.verificationStatus);
      if (st === "pending") pending += 1;
      else if (st === "approved") approved += 1;
      else rejected += 1;
    }
    return { total: doctors.length, pending, approved, rejected };
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((d) => {
      const st = normalizeStatus(d.verificationStatus);
      if (activeTab !== "all" && st !== activeTab) return false;
      if (!q) return true;
      return (
        String(d.name || "").toLowerCase().includes(q) ||
        String(d.email || "").toLowerCase().includes(q) ||
        String(d.department || "").toLowerCase().includes(q) ||
        String(d.specialization || "").toLowerCase().includes(q)
      );
    });
  }, [doctors, activeTab, search]);

  const handleStatusChange = async (
    doctorId: string,
    status: VerificationStatus,
    closeModal = false
  ) => {
    setActionLoadingId(doctorId);
    try {
      const res = await fetch(`${API_URL}/doctors/${doctorId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Status update failed");
      const updated = await res.json();
      const nextStatus = normalizeStatus(updated?.verificationStatus || status);

      setDoctors((prev) =>
        prev.map((d) =>
          d._id === doctorId ? { ...d, verificationStatus: nextStatus } : d
        )
      );

      if (closeModal) {
        setSelectedDoctor(null);
      } else {
        setSelectedDoctor((prev) =>
          prev && prev._id === doctorId
            ? { ...prev, verificationStatus: nextStatus }
            : prev
        );
      }

      toast.success(
        nextStatus === "approved"
          ? "Doctor approved."
          : nextStatus === "rejected"
          ? "Doctor rejected."
          : "Doctor moved to pending."
      );
      await loadDoctors(false);
    } catch {
      toast.error("Failed to update doctor status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const isModalBusy =
    selectedDoctor !== null && actionLoadingId === selectedDoctor._id;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-sky-50 p-6 shadow-2xs">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Doctor Verification
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Verify and manage doctor credentials to ensure high-quality
              healthcare services.
            </p>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Doctors</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {counts.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Approved Doctors</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {counts.approved}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Pending Verification
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-600">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Rejected Doctors</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">
            {counts.rejected}
          </p>
        </div>
      </section>

      {/* Table Section */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: `All (${counts.total})` },
                { key: "approved", label: `Approved (${counts.approved})` },
                { key: "pending", label: `Pending (${counts.pending})` },
                { key: "rejected", label: `Rejected (${counts.rejected})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === tab.key
                    ? "bg-[#2563EB] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctor..."
              className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/70">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Doctor Info</th>
                <th className="px-4 py-3">Specialty</th>
                <th className="px-4 py-3">Experience</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Loading doctors...
                  </td>
                </tr>
              ) : filteredDoctors.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No doctors found in this filter.
                  </td>
                </tr>
              ) : (
                filteredDoctors.map((doc, idx) => {
                  const st = normalizeStatus(doc.verificationStatus);
                  const isRowBusy = actionLoadingId === doc._id;

                  return (
                    <tr key={doc._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {doc.name}
                        </div>
                        <div className="text-xs text-slate-500">{doc.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {doc.department || doc.specialization || "General"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {doc.experience ?? 0} Years
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change status for ${doc.name}`}
                          value={st}
                          disabled={isRowBusy}
                          onChange={(e) => {
                            const nextValue = e.target
                              .value as VerificationStatus;
                            if (nextValue === st) return;
                            void handleStatusChange(doc._id, nextValue, false);
                          }}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize outline-none transition cursor-pointer disabled:opacity-60 ${
                            st === "approved"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : st === "rejected"
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : "border-amber-200 bg-amber-50 text-amber-700"
                          }`}
                        >
                          <option value="approved">Approved</option>
                          <option value="pending">Pending</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedDoctor(doc)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Doctor Details & Verification Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                <h2 className="text-base font-bold text-slate-900">
                  Doctor Details &amp; Verification
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
                disabled={isModalBusy}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer disabled:opacity-60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-[150px_1fr]">
              <div className="flex flex-col items-center rounded-xl bg-slate-50 p-3 text-center">
                {selectedDoctor.image ? (
                  <img
                    src={selectedDoctor.image}
                    alt={selectedDoctor.name}
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-blue-100 text-2xl font-bold text-blue-700">
                    {selectedDoctor.name?.[0] || "D"}
                  </div>
                )}
                <p className="mt-2.5 text-sm font-bold text-slate-900">
                  {selectedDoctor.name}
                </p>
                <span className="mt-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                  {selectedDoctor.department || "Specialist"}
                </span>
              </div>

              <div className="space-y-2.5 text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>{selectedDoctor.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-slate-400" />
                  <span>{selectedDoctor.experience ?? 0} Years Experience</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>
                    {selectedDoctor.location || selectedDoctor.clinic || "Dhaka"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>
                    Submitted:{" "}
                    {selectedDoctor.submittedAt ||
                      selectedDoctor.createdAt ||
                      "N/A"}
                  </span>
                </div>

                <div className="pt-2">
                  <p className="mb-2 text-xs font-semibold text-slate-600">
                    Documents
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="flex flex-col items-center rounded-lg border border-slate-200 p-2.5 text-slate-600">
                      <FileText className="mb-1 h-4 w-4 text-blue-600" />
                      Licence
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-slate-200 p-2.5 text-slate-600">
                      <GraduationCap className="mb-1 h-4 w-4 text-blue-600" />
                      Degree
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-slate-200 p-2.5 text-slate-600">
                      <UserSquare2 className="mb-1 h-4 w-4 text-blue-600" />
                      Profile Photo
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
                disabled={isModalBusy}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleStatusChange(selectedDoctor._id, "approved", true)
                }
                disabled={isModalBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve Doctor
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleStatusChange(selectedDoctor._id, "rejected", true)
                }
                disabled={isModalBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                <XCircle className="h-4 w-4" />
                Reject Doctor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}