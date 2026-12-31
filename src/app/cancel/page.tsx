import { Suspense } from "react";
import Link from "next/link";
import { ShieldCheck, XCircle } from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/+$/, "");

const INTERNAL_API_SECRET = String(
  process.env.INTERNAL_API_SECRET || ""
).trim();

function internalHeaders(extra: Record<string, string> = {}) {
  return {
    ...extra,
    ...(INTERNAL_API_SECRET ? { "x-internal-secret": INTERNAL_API_SECRET } : {}),
  };
}

interface PendingAppointment {
  doctorId?: string;
  slotId?: string | null;
  status?: string;
  paymentStatus?: string;
}

function CancelFallback() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-amber-100" />
      <h1 className="mt-5 text-xl font-bold text-slate-900">
        Payment Cancelled
      </h1>
      <p className="mt-2 text-sm text-slate-500">One moment...</p>
    </div>
  );
}

async function CancelContent({
  searchParams,
}: {
  searchParams: Promise<{
    session_id?: string;
    appointmentId?: string;
    doctorId?: string;
  }>;
}) {
  const { appointmentId, doctorId: queryDoctorId } = await searchParams;

  let resolvedDoctorId = String(queryDoctorId || "").trim();
  let alreadyPaid = false;

  if (appointmentId) {
    try {
      const apptRes = await fetch(
        `${API_URL}/appointments/${encodeURIComponent(appointmentId)}`,
        { cache: "no-store", headers: internalHeaders() }
      );

      if (apptRes.ok) {
        const json = await apptRes.json().catch(() => null);
        const appt = (json?.data || json) as PendingAppointment | null;

        if (appt) {
          if (!resolvedDoctorId && appt.doctorId) {
            resolvedDoctorId = String(appt.doctorId).trim();
          }

          alreadyPaid =
            String(appt.paymentStatus || "").toLowerCase() === "paid" ||
            String(appt.status || "").toLowerCase() === "paid";

          // Only cancel unpaid pending appointments so paid bookings are never touched
          if (
            !alreadyPaid &&
            String(appt.status || "").toLowerCase() !== "cancelled"
          ) {
            await fetch(
              `${API_URL}/appointments/${encodeURIComponent(appointmentId)}`,
              {
                method: "PATCH",
                headers: internalHeaders({ "Content-Type": "application/json" }),
                cache: "no-store",
                body: JSON.stringify({ status: "cancelled" }),
              }
            ).catch(() => null);

            if (appt.slotId) {
              await fetch(
                `${API_URL}/slots/${encodeURIComponent(String(appt.slotId))}`,
                {
                  method: "PATCH",
                  headers: internalHeaders({ "Content-Type": "application/json" }),
                  cache: "no-store",
                  body: JSON.stringify({ status: "available" }),
                }
              ).catch(() => null);
            }
          }
        }
      }
    } catch (err) {
      console.error("Cancel cleanup error:", err);
    }
  }

  const retryUrl = resolvedDoctorId
    ? `/specialists/${encodeURIComponent(resolvedDoctorId)}`
    : "/specialists";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 ring-8 ring-amber-50/50">
        <XCircle className="h-9 w-9 text-amber-500" />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-slate-900">
        {alreadyPaid ? "Payment Already Completed" : "Payment Cancelled"}
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {alreadyPaid
          ? "এই অ্যাপয়েন্টমেন্টের পেমেন্ট আগেই সম্পন্ন হয়েছে। নিচের লিংক থেকে আপনার অ্যাপয়েন্টমেন্ট দেখতে পারেন।"
          : "আপনি পেমেন্ট সম্পন্ন করেননি। আপনার কার্ড থেকে কোনো টাকা কাটা হয়নি।"}
      </p>

      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        {alreadyPaid ? (
          <Link
            href="/dashboard/appointments"
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            View My Appointments
          </Link>
        ) : (
          <Link
            href={retryUrl}
            className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            Try Payment Again
          </Link>
        )}
        <Link
          href="/specialists"
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Browse Specialists
        </Link>
      </div>
    </div>
  );
}

export default function CancelPage({
  searchParams,
}: {
  searchParams: Promise<{
    session_id?: string;
    appointmentId?: string;
    doctorId?: string;
  }>;
}) {
  return (
    <main className="min-h-screen bg-[#F4F7FB] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-lg">
        <Suspense fallback={<CancelFallback />}>
          <CancelContent searchParams={searchParams} />
        </Suspense>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Secured checkout powered by Stripe
        </p>
      </div>
    </main>
  );
}
