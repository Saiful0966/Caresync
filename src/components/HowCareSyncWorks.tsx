"use client";

import React from "react";
import { ArrowRight, Search, CalendarCheck, CreditCard, Stethoscope } from "lucide-react";

interface StepItem {
  step: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: StepItem[] = [
  {
    step: "01",
    title: "Find Specialist",
    description: "Search by department, condition, or name",
    icon: Search,
  },
  {
    step: "02",
    title: "Pick Available Slot",
    description: "Select convenient in-person or video consultation timing",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Instant Payment",
    description: "Secure SSLi payment / Stripe verification",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Get Consultation",
    description: "Video call or clinic consultation with digital prescriptions",
    icon: Stethoscope,
  },
];

export default function HowCareSyncWorks() {
  return (
    <section id="HowCareSyncWorks"
      aria-labelledby="how-caresync-works-heading"
      className="w-full bg-white py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2
              id="how-caresync-works-heading"
              className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
            >
              How CareSync Works
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Book and complete your consultation in four simple steps
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="relative flex">
                <div className="group flex w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_10px_24px_rgba(37,99,235,0.08)]">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-xl bg-blue-50 px-2.5 text-sm font-extrabold tracking-tight text-[#2563EB]">
                        {item.step}
                      </span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition-colors group-hover:bg-blue-50 group-hover:text-[#2563EB]">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>

                    <h3 className="mt-4 text-[15px] font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 h-1 w-10 rounded-full bg-blue-100 transition-all duration-300 group-hover:w-16 group-hover:bg-[#2563EB]" />
                </div>

                {index < STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -right-4 z-10 hidden -translate-y-1/2 lg:flex"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-2xs">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

