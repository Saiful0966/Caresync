"use client";

import React, { useMemo } from "react";
import { authClient } from "@/lib/auth-client";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import DoctorDashboard from "@/components/dashboard/DoctorDashboard";
import PatientDashboard from "@/components/dashboard/PatientDashboard";

type RoleKey = "admin" | "doctor" | "patient";

function normalizeRole(role?: string | null): RoleKey {
  const lower = (role || "").trim().toLowerCase();
  if (lower === "admin" || lower === "administrator") return "admin";
  if (lower === "doctor") return "doctor";
  return "patient";
}

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const role = useMemo(() => {
    const user = session?.user as { role?: string | null } | undefined;
    return normalizeRole(user?.role);
  }, [session?.user]);

  if (isPending) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  if (role === "admin") return <AdminDashboard />;
  if (role === "doctor") return <DoctorDashboard />;
  return <PatientDashboard />;
}
