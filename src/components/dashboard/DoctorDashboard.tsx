


"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  CalendarCheck,
  Coins,
  ArrowRight,
  ChevronDown,
  FileSpreadsheet,
  TrendingUp,
} from "lucide-react";

interface ScheduleRow {
  id: string;
  time: string;
  patient: string;
  avatar: string;
  type: "Consultation" | "Follow-up" | "Emergency";
  status: "Upcoming" | "Completed";
}

interface QueueRow {
  id: string;
  patientName: string;
  visitType: "Consultation" | "Routine Checkup" | "Follow-up" | "Report Review";
  time: string;
  status: "Waiting" | "In Consultation" | "Scheduled";
}

const SCHEDULE_ITEMS: ScheduleRow[] = [
  {
    id: "s-1",
    time: "09:00 AM",
    patient: "Rafiul Islam",
    avatar: "https://i.pravatar.cc/64?img=12",
    type: "Consultation",
    status: "Upcoming",
  },
  {
    id: "s-2",
    time: "10:30 AM",
    patient: "Maria Akter",
    avatar: "https://i.pravatar.cc/64?img=45",
    type: "Consultation",
    status: "Upcoming",
  },
  {
    id: "s-3",
    time: "02:00 PM",
    patient: "Tanvir Ahmed",
    avatar: "https://i.pravatar.cc/64?img=15",
    type: "Follow-up",
    status: "Upcoming",
  },
  {
    id: "s-4",
    time: "03:30 PM",
    patient: "Nusrat Jahan",
    avatar: "https://i.pravatar.cc/64?img=32",
    type: "Follow-up",
    status: "Upcoming",
  },
  {
    id: "s-5",
    time: "04:45 PM",
    patient: "Arif Hossain",
    avatar: "https://i.pravatar.cc/64?img=53",
    type: "Emergency",
    status: "Upcoming",
  },
];

const QUEUE_ITEMS: QueueRow[] = [
  {
    id: "q-1",
    patientName: "Kamrul Hasan",
    visitType: "Consultation",
    time: "11:15 AM",
    status: "Waiting",
  },
  {
    id: "q-2",
    patientName: "Sultana Razia",
    visitType: "Routine Checkup",
    time: "11:45 AM",
    status: "In Consultation",
  },
  {
    id: "q-3",
    patientName: "Zubair Rahman",
    visitType: "Follow-up",
    time: "12:30 PM",
    status: "Scheduled",
  },
  {
    id: "q-4",
    patientName: "Fatima Begum",
    visitType: "Report Review",
    time: "01:15 PM",
    status: "Scheduled",
  },
];

const WEEKLY_EARNINGS = [
  { label: "Mon", value: 9500 },
  { label: "Tue", value: 8200 },
  { label: "Wed", value: 11200 },
  { label: "Thu", value: 13800 },
  { label: "Fri", value: 18000 },
  { label: "Sat", value: 14600 },
  { label: "Sun", value: 11800 },
];

const MONTHLY_EARNINGS = [
  { label: "W1", value: 16500 },
  { label: "W2", value: 19200 },
  { label: "W3", value: 15800 },
  { label: "W4", value: 18400 },
];

export default function DoctorDashboard() {
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");
  const [activeIndex, setActiveIndex] = useState<number>(4);

  const chartData = period === "weekly" ? WEEKLY_EARNINGS : MONTHLY_EARNINGS;
  const safeIndex = Math.min(activeIndex, chartData.length - 1);
  const maxVal = 20000;

  const totalPeriodText = useMemo(() => {
    const sum = chartData.reduce((acc, item) => acc + item.value, 0);
    return `৳${sum.toLocaleString("en-US")}`;
  }, [chartData]);

  const getTypeBadge = (type: ScheduleRow["type"]) => {
    if (type === "Emergency") {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    if (type === "Follow-up") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    return "bg-blue-50 text-blue-700 border-blue-200";
  };

  const getQueueBadge = (status: QueueRow["status"]) => {
    if (status === "In Consultation") {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }
    if (status === "Waiting") {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    return "bg-slate-100 text-slate-600 border-slate-200";
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Doctor Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Manage your patients and schedule
          </p>
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Patients</p>
              <p className="text-2xl font-bold text-slate-900">245</p>
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-500">
            <span className="font-semibold text-emerald-600">+12%</span> from last
            month
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Upcoming Today
              </p>
              <p className="text-2xl font-bold text-slate-900">12</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            4 consultation, 8 follow-ups
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Earnings
              </p>
              <p className="text-2xl font-bold text-slate-900">৳85,000</p>
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-500">
            <span className="font-semibold text-emerald-600">+18%</span> vs last
            week
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left Column: Today's Schedule + Recent Patient Queue */}
        <div className="space-y-5 xl:col-span-7">
          {/* Today's Schedule */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Today&apos;s Schedule
              </h2>
              <Link
                href="/dashboard/doctor/schedule"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {SCHEDULE_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="w-20 shrink-0 text-xs font-medium text-slate-500">
                      {item.time}
                    </span>
                    <img
                      src={item.avatar}
                      alt={item.patient}
                      className="h-8 w-8 shrink-0 rounded-full object-cover border border-slate-200"
                    />
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {item.patient}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${getTypeBadge(
                        item.type
                      )}`}
                    >
                      {item.type}
                    </span>
                    <span className="rounded-md border border-blue-100 bg-blue-50/70 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Patient Queue */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Recent Patient Queue
              </h2>
              <Link
                href="/dashboard/doctor/queue"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                <span>View Queue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="rounded-tl-lg px-3 py-2.5">Patient Name</th>
                    <th className="px-3 py-2.5">Visit Type</th>
                    <th className="px-3 py-2.5">Time</th>
                    <th className="rounded-tr-lg px-3 py-2.5 text-right">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {QUEUE_ITEMS.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/60">
                      <td className="px-3 py-3 font-medium text-slate-900">
                        {row.patientName}
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {row.visitType}
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-500">
                        {row.time}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span
                          className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${getQueueBadge(
                            row.status
                          )}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: Your Earnings + Patient Demographics & Insights */}
        <div className="space-y-5 xl:col-span-5">
          {/* Your Earnings Chart Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Your Earnings
              </h2>

              <div className="relative">
                <select
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value as "weekly" | "monthly");
                    setActiveIndex(0);
                  }}
                  aria-label="Earnings period"
                  className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pr-8 pl-3 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50 focus:border-blue-500 cursor-pointer"
                >
                  <option value="weekly">Weekly View</option>
                  <option value="monthly">Monthly View</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            {/* Bar Chart */}
            <div className="mt-5 flex gap-3">
              <div className="flex h-44 flex-col justify-between text-[11px] text-slate-400">
                <span>20k</span>
                <span>15k</span>
                <span>10k</span>
                <span>5k</span>
                <span>0k</span>
              </div>

              <div className="relative flex h-44 flex-1 items-end justify-between gap-2 border-b border-slate-200 px-1 pt-6">
                {chartData.map((bar, idx) => {
                  const heightPct = Math.min(
                    100,
                    Math.max(12, Math.round((bar.value / maxVal) * 100))
                  );
                  const isSelected = idx === safeIndex;

                  return (
                    <div
                      key={bar.label}
                      className="relative flex h-full flex-1 flex-col items-center justify-end"
                    >
                      {isSelected && (
                        <div className="mb-1.5 rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm whitespace-nowrap">
                          ৳{bar.value.toLocaleString("en-US")}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        aria-label={`${bar.label}: ৳${bar.value}`}
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-8 rounded-t-md transition-all cursor-pointer ${
                          isSelected
                            ? "bg-blue-600 shadow-xs"
                            : "bg-blue-400/75 hover:bg-blue-500"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 flex gap-3 pl-8">
              <div className="flex flex-1 justify-between gap-2 px-1 text-[11px] text-slate-500">
                {chartData.map((bar) => (
                  <span key={bar.label} className="flex-1 text-center">
                    {bar.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
              <span className="text-sm font-medium text-slate-500">
                {period === "weekly" ? "This Week:" : "This Month:"}
              </span>
              <span className="text-lg font-bold text-slate-900">
                {totalPeriodText}
              </span>
            </div>
          </section>

          {/* Patient Demographics & Insights */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Patient Demographics &amp; Insights
              </h2>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileSpreadsheet className="h-8 w-8" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500">
                  Total Appointments Completed:
                </p>
                <p className="text-2xl font-bold text-slate-900">184</p>

                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    Consultation · 108
                  </span>
                  <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Follow-up · 76
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}