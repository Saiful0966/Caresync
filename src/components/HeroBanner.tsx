"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Calendar, ShieldCheck, Heart } from "lucide-react";

export default function HeroBanner() {
  const router = useRouter();
  const [specialty, setSpecialty] = useState("");
  const [location, setLocation] = useState("");
  const [dateSlot, setDateSlot] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (specialty.trim()) params.set("q", specialty.trim());
    if (location.trim()) params.set("location", location.trim());
    if (dateSlot.trim()) params.set("date", dateSlot.trim());

    const query = params.toString();
    router.push(query ? `/specialists?${query}` : "/specialists");
  };

  return (
    <section className="relative w-full bg-white pb-8">
      {/* Banner Container */}
      <div className="relative mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8">
        <div className="relative min-h-[460px] w-full overflow-hidden rounded-2xl bg-[#eaf3ff] sm:min-h-[500px] lg:min-h-[520px]">
          {/* Background Banner Image */}
          <img
            src="/HomePageBanner.png"
            alt="CareSync Doctor Banner"
            className="h-[460px] w-full object-cover object-[88%_20%] sm:h-[500px] lg:h-[520px]"
          />

          {/* Soft Left Blend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#eef5ff] via-[#eef5ff]/88 via-48% to-transparent"
          />

          {/* Left Content */}
          <div className="absolute inset-0 z-10 flex items-center">
            <div className="w-full max-w-[520px] px-6 pb-20 sm:px-10 lg:px-12 lg:pb-24">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB]">
                <Heart className="h-3.5 w-3.5 fill-[#8b5cf6] text-[#8b5cf6]" />
                <span>Your Health, Our Priority</span>
              </div>

              <h1 className="mt-4 text-[38px] leading-[1.06] font-extrabold tracking-tight text-[#0b132b] sm:text-5xl lg:text-[56px]">
                Expert Care
                <span className="mt-1 block text-[#2563EB]">Anywhere, Anytime</span>
              </h1>

              <p className="mt-4 max-w-[420px] text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                Book appointments with verified specialists, consult online or
                in-person, and get AI-powered health guidance.
              </p>
            </div>
          </div>

          {/* Trusted by Card: Bottom-Right inside Banner, above Search Bar */}
          <div className="absolute right-4 bottom-24 z-20 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-[0_12px_30px_rgba(15,23,42,0.12)] sm:right-6 sm:bottom-24 md:flex">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="leading-tight">
              <p className="text-[11px] font-medium text-slate-500">
                Trusted by
              </p>
              <p className="text-sm font-extrabold text-slate-900">
                100K+ Patients
              </p>
            </div>
          </div>
        </div>

        {/* Overlapping Specialist Search Bar */}
        <form
          onSubmit={handleSearch}
          className="relative z-30 mx-auto -mt-16 max-w-6xl rounded-2xl border border-slate-200/80 bg-white px-4 py-4 shadow-[0_14px_36px_rgba(15,23,42,0.08)] sm:px-6 sm:py-5"
        >
          <p className="mb-3 text-[13px] font-bold text-slate-900">
            Specialist Search Bar
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Medical Specialty or Doctor"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
            </div>

            <div className="relative md:col-span-3">
              <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location / City"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
            </div>

            <div className="relative md:col-span-3">
              <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={dateSlot}
                onChange={(e) => setDateSlot(e.target.value)}
                placeholder="Date / Slot"
                onFocus={(e) => (e.target.type = "date")}
                onBlur={(e) => {
                  if (!e.target.value) e.target.type = "text";
                }}
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-blue-700 cursor-pointer"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span>Search Specialists</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}


