"use client";

import React from "react";
import Link from "next/link";
import {
  HeartPulse,
  Brain,
  Baby,
  Sparkles,
  Bone,
  Stethoscope,
} from "lucide-react";

interface DepartmentItem {
  name: string;
  doctorsCount: number;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  cardClass: string;
  iconBoxClass: string;
}

const DEPARTMENTS: DepartmentItem[] = [
  {
    name: "Cardiology",
    doctorsCount: 14,
    href: "/specialists?department=cardiology",
    icon: HeartPulse,
    cardClass:
      "border-sky-200/80 bg-[#f2f9fc] hover:border-sky-300 hover:shadow-xs",
    iconBoxClass: "bg-sky-100/90 text-sky-600",
  },
  {
    name: "Neurology",
    doctorsCount: 12,
    href: "/specialists?department=neurology",
    icon: Brain,
    cardClass:
      "border-rose-200/80 bg-[#fdf3f4] hover:border-rose-300 hover:shadow-xs",
    iconBoxClass: "bg-rose-100/90 text-rose-500",
  },
  {
    name: "Pediatrics",
    doctorsCount: 8,
    href: "/specialists?department=pediatrics",
    icon: Baby,
    cardClass:
      "border-emerald-200/80 bg-[#f2fbf5] hover:border-emerald-300 hover:shadow-xs",
    iconBoxClass: "bg-emerald-100/90 text-emerald-600",
  },
  {
    name: "Dermatology",
    doctorsCount: 6,
    href: "/specialists?department=dermatology",
    icon: Sparkles,
    cardClass:
      "border-amber-200/80 bg-[#fef9f0] hover:border-amber-300 hover:shadow-xs",
    iconBoxClass: "bg-amber-100/90 text-amber-600",
  },
  {
    name: "Orthopedics",
    doctorsCount: 9,
    href: "/specialists?department=orthopedics",
    icon: Bone,
    cardClass:
      "border-blue-200/80 bg-[#f3f7fe] hover:border-blue-300 hover:shadow-xs",
    iconBoxClass: "bg-blue-100/90 text-[#2563EB]",
  },
  {
    name: "General Medicine",
    doctorsCount: 15,
    href: "/specialists?department=general-medicine",
    icon: Stethoscope,
    cardClass:
      "border-violet-200/80 bg-[#f7f4fe] hover:border-violet-300 hover:shadow-xs",
    iconBoxClass: "bg-violet-100/90 text-violet-600",
  },
];

export default function DepartmentSpecialty() {
  return (
    <section id="DepartmentSpecialty"
      aria-labelledby="department-specialty-heading"
      className="w-full bg-white py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="department-specialty-heading"
          className="mb-5 text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
        >
          Browse by Department &amp; Specialty
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((dept) => {
            const Icon = dept.icon;
            return (
              <Link
                key={dept.name}
                href={dept.href}
                className={`group flex items-center gap-5 rounded-2xl border px-6 py-5 transition-all ${dept.cardClass}`}
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${dept.iconBoxClass}`}
                >
                  <Icon className="h-7 w-7" />
                </div>

                <div className="min-w-0 flex-1 leading-snug">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#2563EB]">
                    {dept.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {dept.doctorsCount} Doctors Available
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}