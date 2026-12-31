
// "use client";

// import React, { useState } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import { useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//   Mail,
//   Lock,
//   Eye,
//   EyeOff,
//   ArrowRight,
//   ShieldCheck,
// } from "lucide-react";
// import { authClient } from "@/lib/auth-client";

// type RoleTab = "patient" | "doctor";

// export default function LoginPage() {
//   const router = useRouter();

//   const [role, setRole] = useState<RoleTab>("patient");
//   const [identifier, setIdentifier] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(false);
//   const [error, setError] = useState("");
//   const [submitting, setSubmitting] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");

//     const trimmedIdentifier = identifier.trim();

//     if (!trimmedIdentifier || !password) {
//       const msg = "Please enter your email/phone number and password.";
//       setError(msg);
//       toast.error(msg);
//       return;
//     }

//     if (!trimmedIdentifier.includes("@")) {
//       const msg = "Please sign in using your registered email address.";
//       setError(msg);
//       toast.error(msg);
//       return;
//     }

//     setSubmitting(true);
//     const toastId = toast.loading("Signing in to CareSync...");

//     try {
//       const { error: signInError } = await authClient.signIn.email({
//         email: trimmedIdentifier,
//         password,
//         rememberMe,
//         callbackURL: "/",
//       });

//       if (signInError) {
//         const message =
//           signInError.message || "Invalid credentials. Please try again.";
//         setError(message);
//         toast.error(message, { id: toastId });
//         return;
//       }

//       toast.success("Signed in successfully! Welcome back.", {
//         id: toastId,
//         duration: 3000,
//       });

//       router.push("/");
//       router.refresh();
//     } catch {
//       const message = "Something went wrong. Please try again.";
//       setError(message);
//       toast.error(message, { id: toastId });
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <section className="w-full bg-white py-10 sm:py-14">
//       <div className="mx-auto max-w-5xl px-4 sm:px-6">
//         {/* Split Card */}
//         <div className="grid overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)] lg:grid-cols-12">
//           {/* Left Side Login Image & Text */}
//           <div className="relative hidden min-h-[540px] flex-col justify-between overflow-hidden bg-[#eef5ff] lg:col-span-6 lg:flex">
//             <Image
//               src="/login-image.png"
//               alt="Welcome Back to CareSync"
//               fill
//               sizes="(max-width: 1024px) 100vw, 50vw"
//               className="object-cover object-top"
//               priority
//             />

//             <div
//               aria-hidden="true"
//               className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#eef5ff]/75 via-58% to-[#eef5ff]"
//             />

//             {/* Top spacer text  */}
//             <div className="h-24" />

//             <div className="relative z-10 flex flex-col items-center px-8 pb-20 text-center">
//               <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
//                 Welcome Back to CareSync
//               </h2>
//               <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-600 sm:text-sm">
//                 Access your health records, consult verified specialists, and
//                 book appointments instantly.
//               </p>

//               <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-2xs">
//                 <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
//                 <span>Trusted by 100K+ Patients</span>
//               </div>
//             </div>
//           </div>

//           {/* Right Side  Sign In Form */}
//           <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-6 lg:p-10">
//             {/* Top Brand  Sign Up Link */}
//             <div className="flex items-center justify-between gap-3">
//               <Link href="/" className="inline-flex items-center">
//                 <Image
//                   src="/logo.png"
//                   alt="CareSync Logo"
//                   width={140}
//                   height={38}
//                   className="h-8 w-auto object-contain"
//                   priority
//                 />
//               </Link>

//               <p className="text-xs text-slate-500">
//                 Don&apos;t have an account?{" "}
//                 <Link
//                   href="/register"
//                   className="font-semibold text-[#2563EB] hover:underline"
//                 >
//                   Sign Up
//                 </Link>
//               </p>
//             </div>

//             {/* Heading */}
//             <div className="mt-6 text-center">
//               <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
//                 Sign In to Your Account
//               </h1>
//               <p className="mt-1 text-xs text-slate-500 sm:text-sm">
//                 Enter your credentials to access your CareSync account
//               </p>
//             </div>

//             {/* Role  Doctor & Patient */}
//             <div
//               role="tablist"
//               aria-label="Account Type"
//               className="mt-5 grid grid-cols-2 rounded-lg border border-slate-200/80 bg-slate-50 p-1"
//             >
//               {(
//                 [
//                   { id: "doctor", label: "Doctor" },
//                   { id: "patient", label: "Patient" },
//                 ] as const
//               ).map((tab) => {
//                 const active = role === tab.id;
//                 return (
//                   <button
//                     key={tab.id}
//                     type="button"
//                     role="tab"
//                     aria-selected={active}
//                     onClick={() => setRole(tab.id)}
//                     className={`rounded-md px-3 py-1.5 text-xs font-semibold transition sm:text-sm cursor-pointer ${
//                       active
//                         ? "bg-[#2563EB] text-white"
//                         : "text-slate-600 hover:text-slate-900"
//                     }`}
//                   >
//                     {tab.label}
//                   </button>
//                 );
//               })}
//             </div>

//             {/* Form */}
//             <form onSubmit={handleSubmit} className="mt-5 space-y-4">
//               {error && (
//                 <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
//                   {error}
//                 </div>
//               )}

//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-700">
//                   Email or Phone Number
//                 </label>
//                 <div className="relative">
//                   <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                   <input
//                     type="text"
//                     value={identifier}
//                     onChange={(e) => setIdentifier(e.target.value)}
//                     placeholder="Enter your email or phone number"
//                     className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-700">
//                   Password
//                 </label>
//                 <div className="relative">
//                   <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     placeholder="••••••••"
//                     className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword((prev) => !prev)}
//                     aria-label="Toggle password visibility"
//                     className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
//                   >
//                     {showPassword ? (
//                       <EyeOff className="h-4 w-4" />
//                     ) : (
//                       <Eye className="h-4 w-4" />
//                     )}
//                   </button>
//                 </div>
//               </div>

//               <div className="flex items-center justify-between gap-2 text-xs">
//                 <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={rememberMe}
//                     onChange={(e) => setRememberMe(e.target.checked)}
//                     className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
//                   />
//                   <span>Remember me</span>
//                 </label>

//                 <Link
//                   href="/forgot-password"
//                   className="font-semibold text-[#2563EB] hover:underline"
//                 >
//                   Forgot Password?
//                 </Link>
//               </div>

//               <button
//                 type="submit"
//                 disabled={submitting}
//                 className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
//               >
//                 <span>{submitting ? "Signing In..." : "Sign In"}</span>
//                 <ArrowRight className="h-4 w-4" />
//               </button>
//             </form>

//             {/* Divider */}
//             <div className="my-4 flex items-center gap-3">
//               <div className="h-px flex-1 bg-slate-200" />
//               <span className="text-[11px] text-slate-400">
//                 or continue with
//               </span>
//               <div className="h-px flex-1 bg-slate-200" />
//             </div>

//             {/* Google Sign in */}
//             <button
//               type="button"
//               className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 transition hover:bg-slate-50 sm:text-sm cursor-pointer"
//             >
//               <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
//                 <path
//                   fill="#4285F4"
//                   d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-9.37z"
//                 />
//                 <path
//                   fill="#34A853"
//                   d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.11C3.23 21.3 7.31 24 12 24z"
//                 />
//                 <path
//                   fill="#FBBC05"
//                   d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.61H1.26A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.26 5.39l4.02-3.11z"
//                 />
//                 <path
//                   fill="#EA4335"
//                   d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.23 2.7 1.26 6.61l4.02 3.11c.95-2.85 3.6-4.97 6.72-4.97z"
//                 />
//               </svg>
//               <span>Google</span>
//             </button>

//             <p className="mt-4 text-center text-[11px] text-slate-400">
//               By signing in, you agree to our{" "}
//               <Link href="/terms" className="text-[#2563EB] hover:underline">
//                 Terms of Service
//               </Link>{" "}
//               and{" "}
//               <Link
//                 href="/privacy-policy"
//                 className="text-[#2563EB] hover:underline"
//               >
//                 Privacy Policy
//               </Link>
//               .
//             </p>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }






"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type RoleTab = "patient" | "doctor";

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState<RoleTab>("patient");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    const toastId = toast.loading("Redirecting to Google...");

    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/login",
      });

      if (res?.error) {
        toast.error(res.error.message || "Google sign-in failed.", {
          id: toastId,
        });
        setGoogleLoading(false);
        return;
      }

      if (res?.data?.url) {
        window.location.assign(res.data.url);
        return;
      }

      toast.dismiss(toastId);
    } catch {
      toast.error("Unable to start Google sign-in.", { id: toastId });
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedIdentifier = identifier.trim();

    if (!trimmedIdentifier || !password) {
      const msg = "Please enter your email/phone number and password.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!trimmedIdentifier.includes("@")) {
      const msg = "Please sign in using your registered email address.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading("Signing in to CareSync...");

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: trimmedIdentifier,
        password,
        rememberMe,
        callbackURL: "/",
      });

      if (signInError) {
        const message =
          signInError.message || "Invalid credentials. Please try again.";
        setError(message);
        toast.error(message, { id: toastId });
        return;
      }

      toast.success("Signed in successfully! Welcome back.", {
        id: toastId,
        duration: 3000,
      });

      router.push("/");
      router.refresh();
    } catch {
      const message = "Something went wrong. Please try again.";
      setError(message);
      toast.error(message, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Split Card */}
        <div className="grid overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)] lg:grid-cols-12">
          {/* Left Side Login Image & Text */}
          <div className="relative hidden min-h-[540px] flex-col justify-between overflow-hidden bg-[#eef5ff] lg:col-span-6 lg:flex">
            <Image
              src="/login-image.png"
              alt="Welcome Back to CareSync"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
              priority
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#eef5ff]/75 via-58% to-[#eef5ff]"
            />

            {/* Top spacer text  */}
            <div className="h-24" />

            <div className="relative z-10 flex flex-col items-center px-8 pb-20 text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Welcome Back to CareSync
              </h2>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-600 sm:text-sm">
                Access your health records, consult verified specialists, and
                book appointments instantly.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>Trusted by 100K+ Patients</span>
              </div>
            </div>
          </div>

          {/* Right Side  Sign In Form */}
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-6 lg:p-10">
            {/* Top Brand  Sign Up Link */}
            <div className="flex items-center justify-between gap-3">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/logo.png"
                  alt="CareSync Logo"
                  width={140}
                  height={38}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </Link>

              <p className="text-xs text-slate-500">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Sign Up
                </Link>
              </p>
            </div>

            {/* Heading */}
            <div className="mt-6 text-center">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Sign In to Your Account
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Enter your credentials to access your CareSync account
              </p>
            </div>

            {/* Role  Doctor & Patient */}
            <div
              role="tablist"
              aria-label="Account Type"
              className="mt-5 grid grid-cols-2 rounded-lg border border-slate-200/80 bg-slate-50 p-1"
            >
              {(
                [
                  { id: "doctor", label: "Doctor" },
                  { id: "patient", label: "Patient" },
                ] as const
              ).map((tab) => {
                const active = role === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setRole(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                      active
                        ? "bg-[#2563EB] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email or Phone Number
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter your email or phone number"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  <span>Remember me</span>
                </label>

                <Link
                  href="/forgot-password"
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                <span>{submitting ? "Signing In..." : "Sign In"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] text-slate-400">
                or continue with
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Google Sign in */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || submitting}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 sm:text-sm cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-9.37z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.11C3.23 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.61H1.26A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.26 5.39l4.02-3.11z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.23 2.7 1.26 6.61l4.02 3.11c.95-2.85 3.6-4.97 6.72-4.97z"
                />
              </svg>
              <span>{googleLoading ? "Redirecting..." : "Google"}</span>
            </button>

            <p className="mt-4 text-center text-[11px] text-slate-400">
              By signing in, you agree to our{" "}
              <Link href="/terms" className="text-[#2563EB] hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-policy"
                className="text-[#2563EB] hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}