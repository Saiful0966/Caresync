

"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import {
  Calendar,
  Eye,
  Heart,
  MapPin,
  Search,
  Star,
  Trash2,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

// JWT token  Authorization header 
async function getAuthHeaders(includeJson = false): Promise<HeadersInit> {
  const rawToken = await getTokenFromClient();
  const token = String(rawToken || "").replace(/^Bearer\s+/i, "").trim();
  const headers: Record<string, string> = {};

  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

interface WishlistItem {
  _id?: string;
  id?: string;
  doctorId?: string;
  name?: string;
  doctorName?: string;
  specialization?: string;
  specialty?: string;
  department?: string;
  rating?: number | string;
  reviewsCount?: number | string;
  reviews?: number | string;
  availability?: string;
  location?: string;
  city?: string;
  image?: string;
  doctorImage?: string;
  userEmail?: string;
  email?: string;
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.wishlist)) return obj.wishlist;
    if (Array.isArray(obj.items)) return obj.items;
  }
  return [];
}

function formatReviews(count?: number | string): string {
  if (count === undefined || count === null || count === "") return "0 reviews";
  const num = Number(count);
  if (!Number.isNaN(num)) {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k reviews`;
    return `${num} reviews`;
  }
  return String(count);
}

async function fetchWishlistData(signal: AbortSignal): Promise<{
  items: WishlistItem[];
  email: string;
}> {
  let email = "";

  try {
    const sessionRes = await fetch("/api/auth/get-session", {
      cache: "no-store",
      credentials: "include",
      signal,
    });
    if (sessionRes.ok) {
      const data = (await sessionRes.json()) as {
        user?: { email?: string };
      };
      email = String(data?.user?.email || "").trim();
    }
  } catch {
    // ignore session errors
  }

  const headers = await getAuthHeaders();
  const query = email ? `?email=${encodeURIComponent(email)}` : "";
  const res = await fetch(`${API_URL}/wishlist${query}`, {
    headers,
    credentials: "include",
    cache: "no-store",
    signal,
  });

  if (!res.ok) {
    throw new Error("Failed to fetch wishlist");
  }

  const raw = extractArray(await res.json()) as WishlistItem[];
  const emailKey = email.toLowerCase();

  const filtered = emailKey
    ? raw.filter(
        (item) =>
          (!item.userEmail && !item.email) ||
          String(item.userEmail || item.email || "")
            .toLowerCase()
            .trim() === emailKey
      )
    : raw;

  return { items: filtered, email };
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [clearingAll, setClearingAll] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchWishlistData(controller.signal)
      .then(({ items: list, email }) => {
        if (!active || controller.signal.aborted) return;
        setItems(list);
        setUserEmail(email);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (active) toast.error("Failed to load wishlist.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleRemove = useCallback(async (item: WishlistItem) => {
    const itemId = String(item._id || item.id || "");
    if (!itemId) return;

    setRemovingId(itemId);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(
        `${API_URL}/wishlist/${encodeURIComponent(itemId)}`,
        {
          method: "DELETE",
          headers,
          credentials: "include",
        }
      );
      if (!res.ok) throw new Error("Remove failed");

      setItems((prev) =>
        prev.filter((w) => String(w._id || w.id || "") !== itemId)
      );
      toast.success("Removed from wishlist.");
    } catch {
      toast.error("Failed to remove doctor.");
    } finally {
      setRemovingId(null);
    }
  }, []);

  const handleClearAll = useCallback(async () => {
    if (items.length === 0) return;
    setClearingAll(true);

    try {
      const headers = await getAuthHeaders();
      const query = userEmail
        ? `?email=${encodeURIComponent(userEmail)}`
        : "";
      const bulkRes = await fetch(`${API_URL}/wishlist${query}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });

      if (!bulkRes.ok) {
        const results = await Promise.all(
          items.map(async (item) => {
            const id = String(item._id || item.id || "");
            if (!id) return true;
            const res = await fetch(
              `${API_URL}/wishlist/${encodeURIComponent(id)}`,
              {
                method: "DELETE",
                headers,
                credentials: "include",
              }
            );
            return res.ok;
          })
        );
        if (results.some((ok) => !ok)) {
          throw new Error("Clear all failed");
        }
      }

      setItems([]);
      toast.success("Cleared all wishlist items.");
    } catch {
      toast.error("Failed to clear wishlist.");
    } finally {
      setClearingAll(false);
    }
  }, [items, userEmail]);

  return (
    <div className="w-full space-y-5 px-3 py-4 sm:px-5 lg:px-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10">
          <h1 className="text-2xl font-extrabold sm:text-3xl">Wishlist</h1>
          <p className="mt-1 text-sm text-blue-50/90">
            Your favorite doctors, all in one place.
          </p>
        </div>
      </section>

      {/* Summary Bar */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Heart className="h-6 w-6 fill-blue-600 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Wishlist</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {loading ? "—" : items.length}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading || items.length === 0 || clearingAll}
          onClick={() => void handleClearAll()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
          {clearingAll ? "Clearing..." : "Clear All"}
        </button>
      </section>

      {/* Wishlist Cards */}
      {loading ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-400">
          Loading wishlist...
        </div>
      ) : items.length === 0 ? (
        <EmptyWishlistCard />
      ) : (
        <section className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item, idx) => {
              const id = String(item._id || item.id || idx);
              const doctorName = item.doctorName || item.name || "Doctor";
              const specialty =
                item.specialization ||
                item.specialty ||
                item.department ||
                "Specialist";
              const avatar = item.doctorImage || item.image;
              const rating = item.rating ?? "4.8";
              const reviews = formatReviews(item.reviewsCount ?? item.reviews);
              const availability = item.availability || "Available Today";
              const location =
                item.location || item.city || "Dhaka, Bangladesh";
              const detailId = item.doctorId || item._id || item.id || "";
              const isRemoving = removingId === id;

              return (
                <div
                  key={id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-blue-200"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={avatar}
                            alt={doctorName}
                            className="h-16 w-16 rounded-2xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-lg font-bold text-blue-700">
                            {doctorName.replace("Dr. ", "")[0] || "D"}
                          </div>
                        )}
                        <div>
                          <h2 className="text-base font-bold text-slate-900">
                            {doctorName}
                          </h2>
                          <p className="text-xs font-medium text-slate-500">
                            {specialty}
                          </p>
                          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            <span className="font-bold text-slate-800">
                              {rating}
                            </span>
                            <span className="text-slate-400">({reviews})</span>
                          </div>
                        </div>
                      </div>

                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-100 bg-rose-50/70 text-rose-500">
                        <Heart className="h-4 w-4 fill-rose-500" />
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-500" />
                        <span>{availability}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-500" />
                        <span>{location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <Link
                      href={
                        detailId ? `/specialists/${detailId}` : "/specialists"
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </Link>
                    <button
                      type="button"
                      disabled={isRemoving}
                      onClick={() => void handleRemove(item)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isRemoving ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <EmptyWishlistCard compact />
        </section>
      )}
    </div>
  );
}

function EmptyWishlistCard({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex flex-col items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white text-center shadow-xs sm:flex-row sm:text-left ${
        compact ? "px-6 py-5" : "px-8 py-10"
      }`}
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Search className="h-7 w-7" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            No More Wishlist Items!
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Start adding your favorite doctors to your wishlist.
          </p>
        </div>
      </div>

      <Link
        href="/specialists"
        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
      >
        <Search className="h-3.5 w-3.5" />
        Browse Doctors
      </Link>
    </div>
  );
}