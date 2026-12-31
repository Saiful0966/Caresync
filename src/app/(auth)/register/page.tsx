
// "use client";

// import React, { useState } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import { useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//   User,
//   Phone,
//   Mail,
//   Lock,
//   Eye,
//   EyeOff,
//   ArrowRight,
//   Users,
//   Upload,
//   Link2,
// } from "lucide-react";
// import { authClient } from "@/lib/auth-client";

// type RoleTab = "patient" | "doctor";

// export default function RegisterPage() {
//   const router = useRouter();

//   const [role, setRole] = useState<RoleTab>("patient");
//   const [fullName, setFullName] = useState("");
//   const [phone, setPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [imageUrl, setImageUrl] = useState("");
//   const [uploadingImage, setUploadingImage] = useState(false);
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [agreed, setAgreed] = useState(false);
//   const [error, setError] = useState("");
//   const [submitting, setSubmitting] = useState(false);

//   const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       toast.error("Please select a valid image file.");
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("Image size must be 5MB or less.");
//       return;
//     }

//     setUploadingImage(true);
//     const toastId = toast.loading("Uploading photo...");

//     try {
//       const formData = new FormData();
//       formData.append("file", file);

//       const res = await fetch("/api/upload", {
//         method: "POST",
//         body: formData,
//       });

//       const data = await res.json();
//       if (!res.ok || !data?.url) {
//         toast.error(data?.error || "Image upload failed.", { id: toastId });
//         return;
//       }

//       setImageUrl(data.url);
//       toast.success("Photo uploaded!", { id: toastId });
//     } catch {
//       toast.error("Could not upload image.", { id: toastId });
//     } finally {
//       setUploadingImage(false);
//       e.target.value = "";
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");

//     if (!fullName.trim() || !phone.trim() || !email.trim() || !password) {
//       const msg = "Please fill in all required fields.";
//       setError(msg);
//       toast.error(msg);
//       return;
//     }

//     const hasUppercase = /[A-Z]/.test(password);
//     const hasLowercase = /[a-z]/.test(password);

//     if (password.length < 6 || !hasUppercase || !hasLowercase) {
//       const msg =
//         "Password must be at least 6 characters with 1 uppercase and 1 lowercase letter.";
//       setError(msg);
//       toast.error(msg);
//       return;
//     }

//     if (password !== confirmPassword) {
//       const msg = "Passwords do not match. Please double-check.";
//       setError(msg);
//       toast.error(msg);
//       return;
//     }

//     if (!agreed) {
//       const msg = "Please agree to the Terms of Service and Privacy Policy.";
//       setError(msg);
//       toast.error(msg);
//       return;
//     }

//     setSubmitting(true);
//     const toastId = toast.loading("Creating your CareSync account...");

//     try {
//       const trimmedImage = imageUrl.trim();

//       const payload = {
//         name: fullName.trim(),
//         email: email.trim(),
//         password,
//         phone: phone.trim(),
//         ...(trimmedImage ? { image: trimmedImage } : {}),
//         role: role === "doctor" ? "Doctor" : "Patient",
//         callbackURL: "/login",
//       };

//       const { error: signUpError } = await authClient.signUp.email(
//         payload as Parameters<typeof authClient.signUp.email>[0]
//       );

//       if (signUpError) {
//         const message =
//           signUpError.message ||
//           "Could not create account. Please check your details and try again.";
//         setError(message);
//         toast.error(message, { id: toastId });
//         return;
//       }

//       toast.success("Registration successful! Please log in.", {
//         id: toastId,
//         duration: 3500,
//       });
//       router.push("/login");
//     } catch {
//       const message = "Something went wrong. Please try again.";
//       setError(message);
//       toast.error(message, { id: toastId });
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleGoogleSignIn = async () => {
//     const toastId = toast.loading("Redirecting to Google...");
//     try {
//       const { error: socialError } = await authClient.signIn.social({
//         provider: "google",
//         callbackURL: "/",
//       });

//       if (socialError) {
//         toast.error(socialError.message || "Google sign-up failed.", {
//           id: toastId,
//         });
//       }
//     } catch {
//       toast.error("Unable to start Google sign-up.", { id: toastId });
//     }
//   };

//     const handleGooglesignIn = async () => {

//     const data = await authClient.signIn.social({
//     provider: "google",
//   });

//     }  
//   return (
//     <section className="w-full bg-white py-10 sm:py-14">
//       <div className="mx-auto max-w-5xl px-4 sm:px-6">
//         <div className="grid overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)] lg:grid-cols-12">
//           {/* Left Side Register Image & Text */}
//           <div className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-[#eef5ff] lg:col-span-6 lg:flex">
//             <Image
//               src="/register-image.png"
//               alt="Join CareSync Today"
//               fill
//               sizes="(max-width: 1024px) 100vw, 50vw"
//               className="object-cover object-top"
//               priority
//             />

//             <div
//               aria-hidden="true"
//               className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#eef5ff]/75 via-58% to-[#eef5ff]"
//             />

//             <div className="h-24" />

//             <div className="relative z-10 flex flex-col items-center px-8 pb-24 text-center">
//               <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
//                 Join CareSync Today
//               </h2>
//               <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-600 sm:text-sm">
//                 Start consulting verified specialists, booking appointments, and
//                 managing your family&apos;s health.
//               </p>

//               <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-2xs">
//                 <Users className="h-3.5 w-3.5 text-[#2563EB]" />
//                 <span>500+ Verified Specialists</span>
//                 <span className="text-slate-300">•</span>
//                 <span>24/7 AI Health Guidance</span>
//               </div>
//             </div>
//           </div>

//           {/* Right Side Form */}
//           <div className="p-6 sm:p-8 lg:col-span-6 lg:p-10">
//             {/* Top Brand & Login Link */}
//             <div className="flex items-center justify-between gap-3">
//               <Link href="/" className="inline-flex items-center">
//                 <Image
//                   src="/logo.png"
//                   alt="CareSync Logo"
//                   width={223}
//                   height={77}
//                   className="h-8 w-auto object-contain"
//                   priority
//                 />
//               </Link>

//               <p className="text-xs text-slate-500">
//                 Already have an account?{" "}
//                 <Link
//                   href="/login"
//                   className="font-semibold text-[#2563EB] hover:underline"
//                 >
//                   Log In
//                 </Link>
//               </p>
//             </div>

//             {/* Heading */}
//             <div className="mt-5">
//               <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
//                 Create Your Account
//               </h1>
//               <p className="mt-1 text-xs text-slate-500 sm:text-sm">
//                 Join CareSync and get expert medical care anytime
//               </p>
//             </div>

//             {/* Role Doctor & Patient */}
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
//             <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
//               {error && (
//                 <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
//                   {error}
//                 </div>
//               )}

//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                 <div>
//                   <label className="mb-1 block text-xs font-semibold text-slate-700">
//                     Full Name
//                   </label>
//                   <div className="relative">
//                     <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                     <input
//                       type="text"
//                       value={fullName}
//                       onChange={(e) => setFullName(e.target.value)}
//                       placeholder="Enter your full name"
//                       className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="mb-1 block text-xs font-semibold text-slate-700">
//                     Phone Number
//                   </label>
//                   <div className="relative">
//                     <Phone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                     <input
//                       type="tel"
//                       value={phone}
//                       onChange={(e) => setPhone(e.target.value)}
//                       placeholder="+880 1XXX-XXXXXX"
//                       className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                     />
//                   </div>
//                 </div>
//               </div>

//               <div>
//                 <label className="mb-1 block text-xs font-semibold text-slate-700">
//                   Email Address
//                 </label>
//                 <div className="relative">
//                   <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="name@example.com"
//                     className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                   />
//                 </div>
//               </div>

//               {/* Optional Profile Image URL + Upload */}
//               <div>
//                 <div className="mb-1 flex items-center justify-between">
//                   <label className="text-xs font-semibold text-slate-700">
//                     Profile Photo URL or Upload{" "}
//                     <span className="font-normal text-slate-400">(Optional)</span>
//                   </label>
//                   {imageUrl.trim() && (
//                     <button
//                       type="button"
//                       onClick={() => setImageUrl("")}
//                       className="text-[11px] font-medium text-rose-600 hover:underline cursor-pointer"
//                     >
//                       Clear
//                     </button>
//                   )}
//                 </div>

//                 <div className="flex items-center gap-2">
//                   <div className="relative flex-1">
//                     <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                     <input
//                       type="text"
//                       inputMode="url"
//                       value={imageUrl}
//                       onChange={(e) => setImageUrl(e.target.value)}
//                       placeholder="https://example.com/photo.jpg or /uploads/... (optional)"
//                       className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                     />
//                   </div>

//                   <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
//                     <Upload className="h-4 w-4 text-[#2563EB]" />
//                     <span>{uploadingImage ? "..." : "Upload"}</span>
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={handleImageUpload}
//                       disabled={uploadingImage}
//                       className="hidden"
//                     />
//                   </label>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                 <div>
//                   <label className="mb-1 block text-xs font-semibold text-slate-700">
//                     Password
//                   </label>
//                   <div className="relative">
//                     <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                     <input
//                       type={showPassword ? "text" : "password"}
//                       value={password}
//                       onChange={(e) => setPassword(e.target.value)}
//                       placeholder="••••••••"
//                       className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowPassword((prev) => !prev)}
//                       aria-label="Toggle password visibility"
//                       className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
//                     >
//                       {showPassword ? (
//                         <EyeOff className="h-4 w-4" />
//                       ) : (
//                         <Eye className="h-4 w-4" />
//                       )}
//                     </button>
//                   </div>
//                   <p className="mt-1 text-[11px] text-slate-400">
//                     Min 6 chars, 1 uppercase &amp; 1 lowercase
//                   </p>
//                 </div>

//                 <div>
//                   <label className="mb-1 block text-xs font-semibold text-slate-700">
//                     Confirm Password
//                   </label>
//                   <div className="relative">
//                     <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
//                     <input
//                       type={showConfirmPassword ? "text" : "password"}
//                       value={confirmPassword}
//                       onChange={(e) => setConfirmPassword(e.target.value)}
//                       placeholder="••••••••"
//                       className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => setShowConfirmPassword((prev) => !prev)}
//                       aria-label="Toggle confirm password visibility"
//                       className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
//                     >
//                       {showConfirmPassword ? (
//                         <EyeOff className="h-4 w-4" />
//                       ) : (
//                         <Eye className="h-4 w-4" />
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               </div>

//               <label className="flex items-center gap-2 pt-0.5 text-xs text-slate-600 cursor-pointer">
//                 <input
//                   type="checkbox"
//                   checked={agreed}
//                   onChange={(e) => setAgreed(e.target.checked)}
//                   className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
//                 />
//                 <span>
//                   I agree to the{" "}
//                   <Link
//                     href="/terms"
//                     className="font-medium text-[#2563EB] hover:underline"
//                   >
//                     Terms of Service
//                   </Link>{" "}
//                   and{" "}
//                   <Link
//                     href="/privacy-policy"
//                     className="font-medium text-[#2563EB] hover:underline"
//                   >
//                     Privacy Policy
//                   </Link>
//                 </span>
//               </label>

//               <button
//                 type="submit"
//                 disabled={submitting || uploadingImage}
//                 className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
//               >
//                 <span>{submitting ? "Creating Account..." : "Create Account"}</span>
//                 <ArrowRight className="h-4 w-4" />
//               </button>
//             </form>

//             {/* Divider */}
//             <div className="my-4 flex items-center gap-3">
//               <div className="h-px flex-1 bg-slate-200" />
//               <span className="text-[11px] text-slate-400">or sign up with</span>
//               <div className="h-px flex-1 bg-slate-200" />
//             </div>

//             {/* Google */}
//             <button  
//               type="button"
//               onClick={handleGoogleSignIn}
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
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Users,
  Upload,
  Link2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type RoleTab = "patient" | "doctor";

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<RoleTab>("patient");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be 5MB or less.");
      return;
    }

    setUploadingImage(true);
    const toastId = toast.loading("Uploading photo...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data?.url) {
        toast.error(data?.error || "Image upload failed.", { id: toastId });
        return;
      }

      setImageUrl(data.url);
      toast.success("Photo uploaded!", { id: toastId });
    } catch {
      toast.error("Could not upload image.", { id: toastId });
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !phone.trim() || !email.trim() || !password) {
      const msg = "Please fill in all required fields.";
      setError(msg);
      toast.error(msg);
      return;
    }

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);

    if (password.length < 6 || !hasUppercase || !hasLowercase) {
      const msg =
        "Password must be at least 6 characters with 1 uppercase and 1 lowercase letter.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (password !== confirmPassword) {
      const msg = "Passwords do not match. Please double-check.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!agreed) {
      const msg = "Please agree to the Terms of Service and Privacy Policy.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading("Creating your CareSync account...");

    try {
      const trimmedImage = imageUrl.trim();

      const payload = {
        name: fullName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        ...(trimmedImage ? { image: trimmedImage } : {}),
        role: role === "doctor" ? "Doctor" : "Patient",
        callbackURL: "/login",
      };

      const { error: signUpError } = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0]
      );

      if (signUpError) {
        const message =
          signUpError.message ||
          "Could not create account. Please check your details and try again.";
        setError(message);
        toast.error(message, { id: toastId });
        return;
      }

      toast.success("Registration successful! Please log in.", {
        id: toastId,
        duration: 3500,
      });
      router.push("/login");
    } catch {
      const message = "Something went wrong. Please try again.";
      setError(message);
      toast.error(message, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    const toastId = toast.loading("Redirecting to Google...");

    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/register",
      });

      if (res?.error) {
        toast.error(res.error.message || "Google sign-up failed.", {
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
      toast.error("Unable to start Google sign-up.", { id: toastId });
      setGoogleLoading(false);
    }
  };

  return (
    <section className="w-full bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)] lg:grid-cols-12">
          {/* Left Side Register Image & Text */}
          <div className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-[#eef5ff] lg:col-span-6 lg:flex">
            <Image
              src="/register-image.png"
              alt="Join CareSync Today"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
              priority
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#eef5ff]/75 via-58% to-[#eef5ff]"
            />

            <div className="h-24" />

            <div className="relative z-10 flex flex-col items-center px-8 pb-24 text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Join CareSync Today
              </h2>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-600 sm:text-sm">
                Start consulting verified specialists, booking appointments, and
                managing your family&apos;s health.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-2xs">
                <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>500+ Verified Specialists</span>
                <span className="text-slate-300">•</span>
                <span>24/7 AI Health Guidance</span>
              </div>
            </div>
          </div>

          {/* Right Side Form */}
          <div className="p-6 sm:p-8 lg:col-span-6 lg:p-10">
            {/* Top Brand & Login Link */}
            <div className="flex items-center justify-between gap-3">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/logo.png"
                  alt="CareSync Logo"
                  width={223}
                  height={77}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </Link>

              <p className="text-xs text-slate-500">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Log In
                </Link>
              </p>
            </div>

            {/* Heading */}
            <div className="mt-5">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Create Your Account
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Join CareSync and get expert medical care anytime
              </p>
            </div>

            {/* Role Doctor & Patient */}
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
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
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
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              {/* Optional Profile Image URL + Upload */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Profile Photo URL or Upload{" "}
                    <span className="font-normal text-slate-400">
                      (Optional)
                    </span>
                  </label>
                  {imageUrl.trim() && (
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="cursor-pointer text-[11px] font-medium text-rose-600 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      inputMode="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/photo.jpg or /uploads/... (optional)"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
                    />
                  </div>

                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
                    <Upload className="h-4 w-4 text-[#2563EB]" />
                    <span>{uploadingImage ? "..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Min 6 chars, 1 uppercase &amp; 1 lowercase
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 focus:outline-none sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label="Toggle confirm password visibility"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-medium text-[#2563EB] hover:underline"
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-medium text-[#2563EB] hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <span>
                  {submitting ? "Creating Account..." : "Create Account"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] text-slate-400">or sign up with</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Google */}
            <button
              type="button"
              disabled={googleLoading || submitting || uploadingImage}
              onClick={handleGoogleSignUp}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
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
          </div>
        </div>
      </div>
    </section>
  );
}