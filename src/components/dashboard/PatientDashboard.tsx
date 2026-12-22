"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Heart,
  Receipt,
  Bot,
  User,
  ArrowUpRight,
  Stethoscope,
} from "lucide-react";

interface UpcomingAppointment {
  id: string;
  doctor: string;
  specialty: string;
  dateTime: string;
  mode: string;
  status: "Upcoming" | "Completed";
}

const APPOINTMENTS: UpcomingAppointment[] = [
  {
    id: "apt-1",
    doctor: "Dr. Mahfuz Alam",
    specialty: "Internal Medicine",
    dateTime: "Tomorrow, 11:00 AM",
    mode: "In-Clinic",
    status: "Upcoming",
  },
  {
    id: "apt-2",
    doctor: "Dr. Tanjim Rahman",
    specialty: "Cardiology",
    dateTime: "Dec 28, 04:00 PM",
    mode: "Video Consultation",
    status: "Upcoming",
  },
];

export default function PatientDashboard() {
  const stats = [
    {
      label: "My Appointments",
      value: "2",
      note: "Upcoming visits",
      icon: CalendarCheck,
      href: "/dashboard/patient/appointments",
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      label: "Wishlist",
      value: "5",
      note: "Saved specialists",
      icon: Heart,
      href: "/dashboard/patient/wishlist",
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Payment History",
      value: "৳3,600",
      note: "3 paid invoices",
      icon: Receipt,
      href: "/dashboard/patient/payments",
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "AI Health Assistant",
      value: "Ready",
      note: "Symptom guidance",
      icon: Bot,
      href: "/dashboard/patient/ai-assistant",
      iconClass: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Patient Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            আপনার অ্যাপয়েন্টমেন্ট, সেভ করা ডাক্তার, পেমেন্ট ও AI হেলথ অ্যাসিস্ট্যান্ট।
          </p>
        </div>

        <Link
          href="/dashboard/patient/profile"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <User className="h-4 w-4" />
          <span>My Profile</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.iconClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-blue-600" />
              </div>

              <p className="mt-4 text-2xl font-bold text-slate-900">
                {stat.value}
              </p>
              <div className="mt-1 flex items-center justify-between text-xs">
                <span className="text-slate-500">{stat.label}</span>
                <span className="font-semibold text-slate-600">
                  {stat.note}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Upcoming Appointments & AI Quick Card */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Upcoming Appointments
              </h2>
              <p className="text-xs text-slate-500">
                আপনার নির্ধারিত পরামর্শের সময়সূচি
              </p>
            </div>
            <Link
              href="/dashboard/patient/appointments"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {APPOINTMENTS.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {apt.doctor}
                    </p>
                    <p className="text-xs text-slate-500">
                      {apt.specialty} · {apt.mode}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-800">
                    {apt.dateTime}
                  </p>
                  <span className="mt-1 inline-flex rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    {apt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Bot className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-bold text-slate-900">
              AI Health Assistant
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              উপসর্গ বা রিপোর্ট নিয়ে প্রাথমিক তথ্য জানতে চাইলে চ্যাট শুরু করতে পারেন।
            </p>
          </div>

          <Link
            href="/dashboard/patient/ai-assistant"
            className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Open Assistant
          </Link>
        </section>
      </div>
    </div>
  );
}