

"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Calendar,
  Plus,
  Pencil,
  Trash2,
  X,
  Clock,
  Video,
  Send,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getTokenFromClient } from "@/lib/getTokenFromClient";

type SlotMode = "Online" | "In-Person";
type SlotStatus = "Pending" | "Available" | "Booked" | "Rejected";

interface SlotItem {
  _id: string;
  doctorId: string;
  doctorName?: string;
  doctorEmail?: string;
  doctorPhone?: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: SlotMode;
  fee: number;
  status: SlotStatus;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

// JWT Bearer token & cookie authenticated API request wrapper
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

const TIME_OPTIONS = [
  "08:00 AM",
  "08:30 AM",
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM",
];

const INITIAL_FORM = {
  date: "2026-12-26",
  startTime: "10:00 AM",
  endTime: "10:30 AM",
  fee: "1500",
  mode: "Online" as SlotMode,
};

function normalizeStatus(raw: unknown): SlotStatus {
  const value = String(raw || "").toLowerCase();
  if (value === "booked") return "Booked";
  if (value === "available") return "Available";
  if (value === "rejected") return "Rejected";
  return "Pending";
}

export default function SchedulePage() {
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user as
    | { id?: string; name?: string; email?: string; phone?: string }
    | undefined;

  const doctorId = sessionUser?.id || "doctor-demo";
  const doctorName = sessionUser?.name || "";
  const doctorEmail = sessionUser?.email || "";
  const doctorPhone = sessionUser?.phone || "";

  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<SlotItem | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const triggerReload = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchSlots() {
      setLoading(true);
      try {
        const path = doctorId
          ? `/slots?doctorId=${encodeURIComponent(doctorId)}`
          : "/slots";
        const res = await verifyApi(path);
        if (!res.ok) throw new Error("Failed to load slots");
        const data = await res.json();
        if (cancelled) return;

        const normalized: SlotItem[] = (Array.isArray(data) ? data : []).map(
          (item) => ({
            _id: String(item._id),
            doctorId: String(item.doctorId || doctorId),
            doctorName: item.doctorName ? String(item.doctorName) : doctorName,
            doctorEmail: item.doctorEmail
              ? String(item.doctorEmail)
              : doctorEmail,
            doctorPhone: item.doctorPhone
              ? String(item.doctorPhone)
              : doctorPhone,
            date: String(item.date || ""),
            startTime: String(item.startTime || "09:00 AM"),
            endTime: String(item.endTime || "09:30 AM"),
            mode: item.mode === "In-Person" ? "In-Person" : "Online",
            fee: Number(item.fee) || 1500,
            status: normalizeStatus(item.status),
          })
        );
        setSlots(normalized);
      } catch {
        if (!cancelled) {
          toast.error("Could not load slots from server.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchSlots();

    return () => {
      cancelled = true;
    };
  }, [doctorId, doctorName, doctorEmail, doctorPhone, reloadTick]);

  const openAddModal = () => {
    setEditingSlot(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (slot: SlotItem) => {
    setEditingSlot(slot);
    setForm({
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      fee: String(slot.fee),
      mode: slot.mode,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setEditingSlot(null);
  };

  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) {
      toast.error("Please select a date.");
      return;
    }

    setSubmitting(true);
    const payload = {
      doctorId,
      doctorName: editingSlot?.doctorName || doctorName,
      doctorEmail: editingSlot?.doctorEmail || doctorEmail,
      doctorPhone: editingSlot?.doctorPhone || doctorPhone,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      fee: Number(form.fee) || 1500,
      mode: form.mode,
      status: editingSlot ? editingSlot.status.toLowerCase() : "pending",
    };

    try {
      if (editingSlot) {
        const res = await verifyApi(`/slots/${encodeURIComponent(editingSlot._id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errData = (await res.json().catch(() => null)) as {
            message?: string;
          } | null;
          throw new Error(errData?.message || `Update failed (${res.status})`);
        }
        toast.success("Time slot updated.");
      } else {
        const res = await verifyApi("/slots", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errData = (await res.json().catch(() => null)) as {
            message?: string;
          } | null;
          throw new Error(errData?.message || `Create failed (${res.status})`);
        }
        toast.success("Time slot sent for admin approval.");
      }

      setModalOpen(false);
      setEditingSlot(null);
      triggerReload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save slot."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSlot = async (slot: SlotItem) => {
    if (slot.status === "Booked") {
      toast.error("Booked slot cannot be deleted.");
      return;
    }

    try {
      const res = await verifyApi(`/slots/${encodeURIComponent(slot._id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(errData?.message || `Delete failed (${res.status})`);
      }
      toast.success("Slot deleted.");
      setSlots((prev) => prev.filter((item) => item._id !== slot._id));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete slot."
      );
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Schedule &amp; Time Slots
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Create and manage consultation availability for better patient
                care.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Slot</span>
          </button>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200/70">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/70 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Time Window</th>
                <th className="px-4 py-3.5">Mode</th>
                <th className="px-4 py-3.5">Fee</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    Loading slots...
                  </td>
                </tr>
              ) : slots.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No consultation slots yet. Click &ldquo;Add Slot&rdquo; to
                    create one.
                  </td>
                </tr>
              ) : (
                slots.map((slot) => (
                  <tr
                    key={slot._id}
                    className="transition hover:bg-slate-50/60"
                  >
                    <td className="px-4 py-3.5 font-medium text-slate-800">
                      {slot.date}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {slot.startTime} – {slot.endTime}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                          slot.mode === "Online"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-purple-50 text-purple-700"
                        }`}
                      >
                        {slot.mode}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">
                      ৳{slot.fee.toLocaleString("en-US")}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          slot.status === "Available"
                            ? "bg-emerald-50 text-emerald-700"
                            : slot.status === "Pending"
                            ? "bg-amber-50 text-amber-700"
                            : slot.status === "Rejected"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            slot.status === "Available"
                              ? "bg-emerald-500"
                              : slot.status === "Pending"
                              ? "bg-amber-500"
                              : slot.status === "Rejected"
                              ? "bg-rose-500"
                              : "bg-slate-400"
                          }`}
                        />
                        {slot.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(slot)}
                          aria-label="Edit slot"
                          className="rounded-lg border border-blue-100 bg-blue-50/60 p-2 text-blue-600 transition hover:bg-blue-100 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slot)}
                          disabled={slot.status === "Booked"}
                          aria-label="Delete slot"
                          className="rounded-lg border border-rose-100 bg-rose-50/60 p-2 text-rose-600 transition hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-xs text-slate-500">
          Showing <strong className="text-slate-700">{slots.length}</strong>{" "}
          {slots.length === 1 ? "slot" : "slots"}
        </div>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {editingSlot
                      ? "Edit Consultation Slot"
                      : "Add New Consultation Slot"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {editingSlot
                      ? "Update this time slot's details."
                      : "Create a new time slot for your patients."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSlot} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Date
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Start Time
                  </label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <select
                      value={form.startTime}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          startTime: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-sm text-slate-800 outline-none focus:border-[#2563EB]"
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    End Time
                  </label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <select
                      value={form.endTime}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          endTime: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-sm text-slate-800 outline-none focus:border-[#2563EB]"
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Fee (BDT)
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-200 px-3 py-2 focus-within:border-[#2563EB]">
                    <span className="mr-2 text-sm font-semibold text-slate-400">
                      ৳
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={form.fee}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, fee: e.target.value }))
                      }
                      required
                      className="w-full bg-transparent text-sm text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Mode
                  </label>
                  <div className="relative">
                    <Video className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#2563EB]" />
                    <select
                      value={form.mode}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          mode: e.target.value as SlotMode,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-sm text-slate-800 outline-none focus:border-[#2563EB]"
                    >
                      <option value="Online">Online</option>
                      <option value="In-Person">In-Person</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {submitting
                      ? "Saving..."
                      : editingSlot
                      ? "Update Slot"
                      : "Publish Time Slot"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}