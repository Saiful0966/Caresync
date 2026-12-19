import React from "react";
import { Users, Building2, Smile, ShieldCheck } from "lucide-react";

const METRICS = [
  {
    value: "500+",
    label: "Specialists",
    icon: Users,
    iconBg: "bg-blue-50/90 text-[#2563EB]",
  },
  {
    value: "50+",
    label: "Clinics",
    icon: Building2,
    iconBg: "bg-indigo-50/90 text-indigo-600",
  },
  {
    value: "1M+",
    label: "Happy Patients",
    icon: Smile,
    iconBg: "bg-emerald-50/90 text-emerald-600",
  },
  {
    value: "99%",
    label: "Satisfaction",
    icon: ShieldCheck,
    iconBg: "bg-sky-50/90 text-sky-600",
  },
];

export default function TrustMetrics() {
  return (
    <section aria-label="Trust Metrics" className="w-full bg-white py-3">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-xl border border-slate-200/75 bg-white px-4 py-3 shadow-[0_1px_6px_rgba(15,23,42,0.03)] transition hover:border-blue-200"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[15px] font-extrabold tracking-tight text-slate-900">
                    {item.value}
                  </p>
                  <p className="truncate text-xs font-medium text-slate-500">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}