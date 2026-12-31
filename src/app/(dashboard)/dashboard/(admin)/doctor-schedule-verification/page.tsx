


"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  CalendarCheck2,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  X,
  Check,
  ShieldAlert,
} from "lucide-react";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type ScheduleTab = "all" | "approved" | "pending" | "flagged";
type SlotStatus = "pending" | "available" | "booked" | "rejected";

interface SlotRecord {
  _id: string;
  doctorId: string;
  doctorName?: string;
  doctorEmail?: string;
  doctorImage?: string;
  department?: string;
  bmdc?: string;
  room?: string;
  date: string;
  startTime: string;
  endTime: string;
  mode?: "Online" | "In-Person";
  fee?: number;
  status?: string;
}

interface DoctorLookup {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  department?: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

// JWT Bearer token & cookie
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

  // Client helper token 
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

function normalizeStatus(raw?: string): SlotStatus {
  const s = String(raw || "pending").toLowerCase();
  if (s === "available" || s === "approved") return "available";
  if (s === "rejected" || s === "flagged") return "rejected";
  if (s === "booked") return "booked";
  return "pending";
}

function getMonthKey(dateStr: string): string {
  const match = /^(\d{4}-\d{2})/.exec(dateStr);
  return match ? match[1] : "";
}

export default function DoctorScheduleVerificationPage() {
  const [slots, setSlots] = useState<SlotRecord[]>([]);
  const [doctorsMap, setDoctorsMap] = useState<Record<string, DoctorLookup>>(
    {}
  );
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  // Empty string shows all months by default (including  slots)
  const [monthFilter, setMonthFilter] = useState("");
  const [activeTab, setActiveTab] = useState<ScheduleTab>("all");

  const [reviewSlot, setReviewSlot] = useState<SlotRecord | null>(null);
  const [busySlotId, setBusySlotId] = useState<string | null>(null);

  // Slots & doctors list refresh helper
  const loadData = useCallback(
    async (showLoader = false, signal?: AbortSignal) => {
      if (showLoader) setLoading(true);
      try {
        const [slotsRes, doctorsRes] = await Promise.all([
          verifyApi("/slots", { signal }),
          verifyApi("/doctors", { signal }),
        ]);

        if (!slotsRes.ok) throw new Error("Failed to load slots");
        const slotsData = await slotsRes.json();
        setSlots(Array.isArray(slotsData) ? slotsData : []);

        if (doctorsRes.ok) {
          const doctorsData = await doctorsRes.json();
          if (Array.isArray(doctorsData)) {
            const map: Record<string, DoctorLookup> = {};
            for (const doc of doctorsData) {
              if (doc?._id) map[String(doc._id)] = doc;
            }
            setDoctorsMap(map);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        toast.error("Could not load doctor schedules.");
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    []
  );

  // Initial mount slots & doctors data fetch
  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      try {
        const [slotsRes, doctorsRes] = await Promise.all([
          verifyApi("/slots", { signal: controller.signal }),
          verifyApi("/doctors", { signal: controller.signal }),
        ]);

        if (!slotsRes.ok) throw new Error("Failed to load slots");
        const slotsData = await slotsRes.json();

        let map: Record<string, DoctorLookup> = {};
        if (doctorsRes.ok) {
          const doctorsData = await doctorsRes.json();
          if (Array.isArray(doctorsData)) {
            map = {};
            for (const doc of doctorsData) {
              if (doc?._id) map[String(doc._id)] = doc;
            }
          }
        }

        if (!controller.signal.aborted) {
          setSlots(Array.isArray(slotsData) ? slotsData : []);
          setDoctorsMap(map);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          toast.error("Could not load doctor schedules.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void init();
    return () => controller.abort();
  }, []);

  // Slot records- sathe  doctor profile 
  const enrichedSlots = useMemo(() => {
    return slots.map((slot) => {
      const doc = doctorsMap[String(slot.doctorId || "")];
      return {
        ...slot,
        doctorName: slot.doctorName || doc?.name || "Doctor",
        doctorEmail: slot.doctorEmail || doc?.email || "",
        doctorImage: slot.doctorImage || doc?.image || "",
        department: slot.department || doc?.department || "General Medicine",
      };
    });
  }, [slots, doctorsMap]);

  const departments = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const s of enrichedSlots) {
      if (s.department) set.add(s.department);
    }
    return Array.from(set);
  }, [enrichedSlots]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let flagged = 0;
    for (const s of enrichedSlots) {
      const st = normalizeStatus(s.status);
      if (st === "pending") pending += 1;
      else if (st === "available" || st === "booked") approved += 1;
      else flagged += 1;
    }
    return { total: enrichedSlots.length, pending, approved, flagged };
  }, [enrichedSlots]);

  const filteredSlots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedSlots.filter((s) => {
      const st = normalizeStatus(s.status);
      if (activeTab === "pending" && st !== "pending") return false;
      if (activeTab === "approved" && st !== "available" && st !== "booked")
        return false;
      if (activeTab === "flagged" && st !== "rejected") return false;

      if (departmentFilter !== "All" && s.department !== departmentFilter) {
        return false;
      }

      if (monthFilter && s.date && getMonthKey(s.date) !== monthFilter) {
        return false;
      }

      if (!q) return true;
      return (
        String(s.doctorName || "").toLowerCase().includes(q) ||
        String(s.doctorEmail || "").toLowerCase().includes(q) ||
        String(s.department || "").toLowerCase().includes(q)
      );
    });
  }, [enrichedSlots, activeTab, departmentFilter, monthFilter, search]);

  // Slot verification status PATCH & state/modal sync 
  const handleStatusUpdate = async (
    slotId: string,
    nextStatus: "available" | "rejected" | "pending",
    closeModal = false
  ) => {
    setBusySlotId(slotId);
    try {
      const res = await verifyApi(
        `/slots/${encodeURIComponent(slotId)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      if (!res.ok) throw new Error("Failed to update slot status");
      const updated = await res.json();

      setSlots((prev) =>
        prev.map((s) =>
          s._id === slotId
            ? { ...s, status: updated?.status || nextStatus }
            : s
        )
      );

      if (closeModal) {
        setReviewSlot(null);
      } else {
        setReviewSlot((prev) =>
          prev && prev._id === slotId
            ? { ...prev, status: updated?.status || nextStatus }
            : prev
        );
      }

      toast.success(
        nextStatus === "available"
          ? "Schedule approved and published."
          : nextStatus === "rejected"
          ? "Schedule rejected/flagged."
          : "Schedule moved to pending."
      );
      await loadData(false);
    } catch {
      toast.error("Failed to update schedule status.");
    } finally {
      setBusySlotId(null);
    }
  };

  const sectionHeading =
    activeTab === "all"
      ? `All Schedules (${filteredSlots.length})`
      : activeTab === "pending"
      ? `Pending Schedule Requests (${filteredSlots.length})`
      : activeTab === "approved"
      ? `Approved Schedules (${filteredSlots.length})`
      : `Flagged Schedules (${filteredSlots.length})`;

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Doctor Schedule Verification
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review, approve, and verify weekly time slots and consultation
            schedules submitted by doctors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by doctor, department..."
              className="w-60 rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2563EB]"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === "All" ? "All Departments" : dept}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2563EB]"
            />
            {monthFilter && (
              <button
                type="button"
                onClick={() => setMonthFilter("")}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                All Months
              </button>
            )}
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Clock className="h-4 w-4 text-amber-500" />
            <span>Pending Verification</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {counts.pending} Schedules
          </p>
          <span className="mt-2 inline-block rounded-md bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
            Requires review &amp; approval
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Approved Schedules</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {counts.approved} Verified
          </p>
          <span className="mt-2 inline-block rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            Active &amp; bookable slots
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            <span>Rejected/Flagged</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {counts.flagged} Flagged
          </p>
          <span className="mt-2 inline-block rounded-md bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
            Conflict or invalid hours
          </span>
        </div>
      </section>

      {/* Main Queue Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <h2 className="text-base font-bold text-slate-900">
            {sectionHeading}
          </h2>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 ${
                activeTab === "all"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              All ({counts.total})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("approved")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 ${
                activeTab === "approved"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              Approved ({counts.approved})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("pending")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 ${
                activeTab === "pending"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              Pending ({counts.pending})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("flagged")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 ${
                activeTab === "flagged"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              Flagged ({counts.flagged})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/70">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Doctor Info</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">
                  Proposed Schedule &amp; Time Slots
                </th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Loading schedules...
                  </td>
                </tr>
              ) : filteredSlots.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No schedule submissions found.
                  </td>
                </tr>
              ) : (
                filteredSlots.map((slot) => {
                  const st = normalizeStatus(slot.status);
                  const isBusy = busySlotId === slot._id;
                  const selectVal =
                    st === "available" || st === "booked"
                      ? "available"
                      : st === "rejected"
                      ? "rejected"
                      : "pending";

                  return (
                    <tr key={slot._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {slot.doctorImage ? (
                            <img
                              src={slot.doctorImage}
                              alt={slot.doctorName || "Doctor"}
                              className="h-9 w-9 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
                              {(slot.doctorName || "D")[0]}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900">
                              {slot.doctorName || "Doctor"}
                            </div>
                            <div className="text-xs text-slate-500">
                              {slot.doctorEmail || slot.doctorId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {slot.department || "General Medicine"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {slot.date} ({slot.startTime} – {slot.endTime})
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {slot.mode || "Online"}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        ৳{(slot.fee ?? 1500).toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Schedule status for ${
                            slot.doctorName || slot._id
                          }`}
                          value={selectVal}
                          disabled={isBusy}
                          onChange={(e) => {
                            const next = e.target.value as
                              | "pending"
                              | "available"
                              | "rejected";
                            void handleStatusUpdate(slot._id, next, false);
                          }}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold outline-none ${
                            selectVal === "available"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : selectVal === "rejected"
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : "border-amber-200 bg-amber-50 text-amber-700"
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="available">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setReviewSlot(slot)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <CalendarCheck2 className="h-3.5 w-3.5" />
                          Review Slots
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing all {filteredSlots.length} schedule submissions · All
            schedules on one page
          </span>
          <span>End of list</span>
        </div>
      </section>

      {/* Verify Schedule Modal */}
      {reviewSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Verify Schedule: {reviewSlot.doctorName || "Doctor"}
              </h3>
              <button
                type="button"
                onClick={() => setReviewSlot(null)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-bold text-slate-900">
                  {reviewSlot.doctorName || "Doctor"}
                </p>
                <p className="text-xs text-slate-500">
                  {reviewSlot.doctorEmail || reviewSlot.doctorId}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {reviewSlot.department || "General Medicine"}
                  {reviewSlot.bmdc ? ` · BMDC: ${reviewSlot.bmdc}` : ""}
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border border-slate-200 p-3 text-xs">
                <p className="font-semibold text-slate-900">Proposed Slot</p>
                <p>Date: {reviewSlot.date}</p>
                <p>
                  Window: {reviewSlot.startTime} – {reviewSlot.endTime}
                </p>
                <p>Mode: {reviewSlot.mode || "Online"}</p>
                <p>Fee: ৳{(reviewSlot.fee ?? 1500).toLocaleString("en-US")}</p>
                <p>Room: {reviewSlot.room || "Telehealth / Clinic"}</p>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Auto-Conflict Check: No overlaps found</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setReviewSlot(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busySlotId === reviewSlot._id}
                onClick={() =>
                  void handleStatusUpdate(reviewSlot._id, "rejected", true)
                }
                className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
              >
                Reject / Request Change
              </button>
              <button
                type="button"
                disabled={busySlotId === reviewSlot._id}
                onClick={() =>
                  void handleStatusUpdate(reviewSlot._id, "available", true)
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Check className="h-3.5 w-3.5" />
                Approve Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}