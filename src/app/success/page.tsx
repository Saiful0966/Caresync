

import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { stripe } from "@/lib/stripe";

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

interface AppointmentSummary {
  doctorName?: string;
  date?: string;
  time?: string;
  mode?: string;
  fee?: number;
  status?: string;
  paymentStatus?: string;
}

function SuccessFallback() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-emerald-100" />
      <h1 className="mt-5 text-xl font-bold text-slate-900">
        Verifying your payment...
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Please wait a moment while we confirm your payment with Stripe.
      </p>
    </div>
  );
}

async function SuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  // Opt into runtime dynamic rendering without route segment config exports.
  await connection();

  const { session_id: sessionId } = await searchParams;

  let isPaid = false;
  let verified = false;
  let amountTotal: number | null = null;
  let currency = "BDT";
  let transactionId = "";
  let appointment: AppointmentSummary | null = null;

  if (sessionId) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      isPaid = session.payment_status === "paid";
      verified = true;
      amountTotal =
        typeof session.amount_total === "number"
          ? session.amount_total / 100
          : null;
      currency = (session.currency || "bdt").toUpperCase();

      transactionId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id || session.id;

      const appointmentId = session.metadata?.appointmentId;

      if (isPaid && appointmentId) {
        const patchRes = await fetch(
          `${API_URL}/appointments/${encodeURIComponent(appointmentId)}`,
          {
            method: "PATCH",
            headers: internalHeaders({ "Content-Type": "application/json" }),
            cache: "no-store",
            body: JSON.stringify({
              paymentStatus: "paid",
              paymentMethod: "Stripe",
              transactionId,
              // Keep appointment status "pending" so the doctor approves it later
            }),
          }
        );

        if (patchRes.ok) {
          const json = (await patchRes.json().catch(() => null)) as
            | { data?: AppointmentSummary }
            | AppointmentSummary
            | null;
          if (json && typeof json === "object" && "data" in json && json.data) {
            appointment = json.data;
          } else {
            appointment = json as AppointmentSummary | null;
          }
        }
      }
    } catch (err) {
      console.error("Stripe session verification error:", err);
    }
  }

  const displayAmount =
    appointment && typeof appointment.fee === "number"
      ? appointment.fee
      : amountTotal;

  if (!isPaid) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50">
          <XCircle className="h-9 w-9 text-rose-500" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Payment Not Verified
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {verified
            ? "পেমেন্ট এখনো সম্পন্ন হয়নি। যদি পেমেন্ট করেন তবে কিছুক্ষণ পর আবার চেষ্টা করুন।"
            : "পেমেন্ট সেশনটি যাচাই করা যায়নি। সঠিক লিংক দিয়ে প্রবেশ করেছেন কি না নিশ্চিত করুন।"}
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/specialists"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Back to Specialists
          </Link>
          <Link
            href="/dashboard/appointments"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            My Appointments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/50">
          <CheckCircle2 className="h-9 w-9 text-emerald-500" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Payment Successful!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          আপনার পেমেন্ট সম্পন্ন হয়েছে। অ্যাপয়েন্টমেন্টটি ডাক্তারের অ্যাপ্রুভালের
          জন্য অপেক্ষমাণ।
        </p>
      </div>

      <div className="mt-6 space-y-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm">
        {appointment?.doctorName && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-500">Doctor</span>
            <span className="font-semibold text-slate-900">
              {appointment.doctorName}
            </span>
          </div>
        )}
        {appointment?.date && (
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Calendar className="h-3.5 w-3.5" /> Date
            </span>
            <span className="font-medium text-slate-800">
              {appointment.date}
            </span>
          </div>
        )}
        {appointment?.time && (
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Clock className="h-3.5 w-3.5" /> Time
            </span>
            <span className="font-medium text-slate-800">
              {appointment.time}
            </span>
          </div>
        )}
        {displayAmount !== null && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-3">
            <span className="text-slate-500">Amount Paid</span>
            <span className="text-base font-bold text-emerald-600">
              ৳{displayAmount.toLocaleString("en-US")}
              {currency !== "BDT" ? ` (${currency})` : ""}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Payment Status</span>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            Paid
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Appointment Status</span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            Pending Approval
          </span>
        </div>
        {transactionId && (
          <div className="flex flex-col gap-1 border-t border-slate-200/70 pt-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500">
              <CreditCard className="h-3.5 w-3.5" /> Transaction ID
            </span>
            <span className="font-mono break-all text-slate-700">
              {transactionId}
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <Link
          href="/dashboard/appointments"
          className="flex-1 rounded-xl bg-teal-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          View My Appointments
        </Link>
        <Link
          href="/specialists"
          className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Find More Doctors
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#F4F7FB] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-lg">
        <Suspense fallback={<SuccessFallback />}>
          <SuccessContent searchParams={searchParams} />
        </Suspense>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Secured and verified by Stripe
        </p>
      </div>
    </main>
  );
}