"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Stethoscope,
  CalendarCheck,
  CreditCard,
  Building2,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Search,
} from "lucide-react";

interface PendingDoctor {
  id: string;
  name: string;
  specialty: string;
  bmdc: string;
  submittedAt: string;
}

interface RecentAppointment {
  id: string;
  patient: string;
  doctor: string;
  department: string;
  time: string;
  status: "Confirmed" | "Pending" | "Completed";
}

const INITIAL_PENDING_DOCTORS: PendingDoctor[] = [
  {
    id: "doc-1",
    name: "Dr. Tanjim Rahman",
    specialty: "Cardiology",
    bmdc: "A-84920",
    submittedAt: "2 hours ago",
  },
  {
    id: "doc-2",
    name: "Dr. Farhana Yasmin",
    specialty: "Dermatology",
    bmdc: "A-91204",
    submittedAt: "5 hours ago",
  },
  {
    id: "doc-3",
    name: "Dr. Rafiqul Islam",
    specialty: "Orthopedics",
    bmdc: "A-76511",
    submittedAt: "1 day ago",
  },
];

const RECENT_APPOINTMENTS: RecentAppointment[] = [
  {
    id: "apt-101",
    patient: "Nusrat Akter",
    doctor: "Dr. Mahfuz Alam",
    department: "Medicine",
    time: "Today, 04:30 PM",
    status: "Confirmed",
  },
  {
    id: "apt-102",
    patient: "Saiful Islam",
    doctor: "Dr. Tanjim Rahman",
    department: "Cardiology",
    time: "Today, 05:15 PM",
    status: "Pending",
  },
  {
    id: "apt-103",
    patient: "Mehedi Hasan",
    doctor: "Dr. Farhana Yasmin",
    department: "Dermatology",
    time: "Yesterday",
    status: "Completed",
  },
];

export default function AdminDashboard() {
  const [search, setSearch] = useState("");
  const [pendingDoctors, setPendingDoctors] = useState<PendingDoctor[]>(
    INITIAL_PENDING_DOCTORS
  );

  const handleDoctorAction = (id: string, action: "approve" | "reject") => {
    setPendingDoctors((prev) => prev.filter((doc) => doc.id !== id));
    void action;
  };

  const filteredAppointments = RECENT_APPOINTMENTS.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.patient.toLowerCase().includes(q) ||
      item.doctor.toLowerCase().includes(q) ||
      item.department.toLowerCase().includes(q)
    );
  });

  const stats = [
    {
      label: "Total Users",
      value: "4,820",
      delta: "+12.4%",
      icon: Users,
      href: "/dashboard/admin/users",
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending Doctors",
      value: String(pendingDoctors.length),
      delta: "Needs review",
      icon: Stethoscope,
      href: "/dashboard/admin/doctor-verification",
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Appointments",
      value: "1,294",
      delta: "+8.1%",
      icon: CalendarCheck,
      href: "/dashboard/admin/appointments",
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Transactions",
      value: "৳6,48,500",
      delta: "+19.2%",
      icon: CreditCard,
      href: "/dashboard/admin/transactions",
      iconClass: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Admin Overview
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            CareSync-এর ইউজার, ডক্টর ভেরিফিকেশন, অ্যাপয়েন্টমেন্ট ও লেনদেনের সারসংক্ষেপ।
          </p>
        </div>

        <Link
          href="/dashboard/admin/departments"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <Building2 className="h-4 w-4" />
          <span>Manage Departments</span>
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
                <span className="font-semibold text-emerald-600">
                  {stat.delta}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 xl:grid-cols-5">
        {/* Doctor Verification Queue */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Doctor Verification
              </h2>
              <p className="text-xs text-slate-500">
                অপেক্ষমাণ BMDC অনুমোদন তালিকা
              </p>
            </div>
            <Link
              href="/dashboard/admin/doctor-verification"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {pendingDoctors.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                কোনো পেন্ডিং ভেরিফিকেশন নেই।
              </div>
            ) : (
              pendingDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-lg border border-slate-200 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {doc.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {doc.specialty} · BMDC {doc.bmdc}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {doc.submittedAt}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDoctorAction(doc.id, "approve")}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDoctorAction(doc.id, "reject")}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Appointments */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Appointments
              </h2>
              <p className="text-xs text-slate-500">
                সাম্প্রতিক বুকিং ও স্ট্যাটাস
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient/doctor..."
                className="w-full rounded-lg border border-slate-200 py-1.5 pr-3 pl-8 text-xs text-slate-700 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="pb-2.5">Patient</th>
                  <th className="pb-2.5">Doctor</th>
                  <th className="pb-2.5">Department</th>
                  <th className="pb-2.5">Time</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.map((apt) => {
                  const statusStyle =
                    apt.status === "Confirmed"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : apt.status === "Completed"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200";

                  return (
                    <tr key={apt.id} className="text-slate-700">
                      <td className="py-3 font-medium text-slate-900">
                        {apt.patient}
                      </td>
                      <td className="py-3">{apt.doctor}</td>
                      <td className="py-3">{apt.department}</td>
                      <td className="py-3 text-xs text-slate-500">
                        {apt.time}
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle}`}
                        >
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}