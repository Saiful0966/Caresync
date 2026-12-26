

// // "use client";

// // import React, { useState, useRef, useEffect } from "react";
// // import Link from "next/link";
// // import Image from "next/image";
// // import { usePathname, useRouter } from "next/navigation";
// // import toast from "react-hot-toast";
// // import {
// //   Menu,
// //   X,
// //   ChevronDown,
// //   ChevronUp,
// //   LayoutGrid,
// //   Calendar,
// //   Settings,
// //   LogOut,
// //   Sparkles,
// //   UserCheck,
// // } from "lucide-react";
// // import { authClient } from "@/lib/auth-client";

// // interface AuthUser {
// //   name?: string | null;
// //   email?: string | null;
// //   role?: string | null;
// //   image?: string | null;
// //   avatar?: string | null;
// // }

// // interface NavbarProps {
// //   user?: AuthUser | null;
// //   onLogout?: () => void;
// // }

// // const NAV_LINKS = [
// //   { label: "Home", href: "/" },
// //   { label: "Find Specialists", href: "/specialists" },
// //   { label: "Clinics & Departments", href: "/departments" },
// //   { label: "How It Works", href: "/how-it-works" },
// //   { label: "AI Health Assistant", href: "/ai-assistant", isAi: true },
// // ];

// // function getDashboardPath(role?: string | null) {
// //   const normalized = (role || "patient").toLowerCase();
// //   if (normalized === "admin") return "/dashboard/admin";
// //   if (normalized === "doctor" || normalized === "operator") {
// //     return "/dashboard/doctor";
// //   }
// //   return "/dashboard/patient";
// // }

// // function getInitial(name?: string | null, email?: string | null) {
// //   const source = (name || email || "U").trim();
// //   return source.charAt(0).toUpperCase() || "U";
// // }

// // function UserAvatar({
// //   src,
// //   name,
// //   email,
// //   size = "sm",
// // }: {
// //   src?: string | null;
// //   name?: string | null;
// //   email?: string | null;
// //   size?: "sm" | "md";
// // }) {
// //   const [imgError, setImgError] = useState(false);
// //   const initial = getInitial(name, email);
// //   const dimClass =
// //     size === "md" ? "h-12 w-12 text-base" : "h-9 w-9 text-sm";

// //   if (src && !imgError) {
// //     return (
// //       <img
// //         src={src}
// //         alt={name || "User avatar"}
// //         onError={() => setImgError(true)}
// //         className={`${dimClass} rounded-full object-cover border border-blue-200/80 shrink-0`}
// //       />
// //     );
// //   }

// //   return (
// //     <div
// //       aria-label={name || "User avatar"}
// //       className={`${dimClass} flex items-center justify-center rounded-full bg-[#2563EB] font-bold text-white border border-blue-200 shrink-0 select-none`}
// //     >
// //       {initial}
// //     </div>
// //   );
// // }

// // export default function Navbar({ user: propUser, onLogout }: NavbarProps) {
// //   const pathname = usePathname();
// //   const router = useRouter();

// //   const { data: session, isPending } = authClient.useSession();
// //   const sessionUser = session?.user as AuthUser | undefined;
// //   const activeUser = propUser !== undefined ? propUser : sessionUser || null;

// //   const [mobileOpen, setMobileOpen] = useState(false);
// //   const [dropdownOpen, setDropdownOpen] = useState(false);
// //   const [loggingOut, setLoggingOut] = useState(false);
// //   const dropdownRef = useRef<HTMLDivElement>(null);

// //   useEffect(() => {
// //     function handleClickOutside(e: MouseEvent) {
// //       if (
// //         dropdownRef.current &&
// //         !dropdownRef.current.contains(e.target as Node)
// //       ) {
// //         setDropdownOpen(false);
// //       }
// //     }
// //     document.addEventListener("mousedown", handleClickOutside);
// //     return () => document.removeEventListener("mousedown", handleClickOutside);
// //   }, []);

// //   const handleLogoutClick = async () => {
// //     if (loggingOut) return;
// //     setLoggingOut(true);
// //     setDropdownOpen(false);
// //     setMobileOpen(false);

// //     try {
// //       if (onLogout) {
// //         onLogout();
// //       } else {
// //         await authClient.signOut();
// //         toast.success("Logged out successfully.");
// //         router.push("/login");
// //         router.refresh();
// //       }
// //     } catch {
// //       toast.error("Failed to log out. Please try again.");
// //     } finally {
// //       setLoggingOut(false);
// //     }
// //   };

// //   const avatarSrc = activeUser?.image || activeUser?.avatar || null;
// //   const displayName = activeUser?.name || activeUser?.email || "User";
// //   const displayEmail = activeUser?.email || "";
// //   const displayRole = activeUser?.role || "Patient";

// //   return (
// //     <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur">
// //       <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
// //         {/*  Logo */}
// //         <Link href="/" className="flex items-center shrink-0">
// //           <Image
// //             src="/logo.png"
// //             alt="CareSync Logo"
// //             width={220}
// //             height={68}
// //             className="h-14 sm:h-16 w-auto object-contain"
// //             priority
// //           />
// //         </Link>

// //         {/*  Nav Links */}
// //         <nav className="hidden lg:flex items-center gap-7">
// //           {NAV_LINKS.map((item) => {
// //             const isActive =
// //               item.href === "/"
// //                 ? pathname === "/"
// //                 : pathname?.startsWith(item.href);

// //             return (
// //               <Link
// //                 key={item.href}
// //                 href={item.href}
// //                 className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-medium transition-colors ${
// //                   isActive
// //                     ? "text-[#2563EB]"
// //                     : "text-slate-700 hover:text-[#2563EB]"
// //                 }`}
// //               >
// //                 {item.isAi && (
// //                   <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
// //                 )}
// //                 <span>{item.label}</span>
// //                 {isActive && (
// //                   <span className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[#2563EB]" />
// //                 )}
// //               </Link>
// //             );
// //           })}
// //         </nav>

// //         {/* Desktop  Actions */}
// //         <div className="hidden lg:flex items-center gap-3">
// //           {isPending && propUser === undefined ? (
// //             <div className="h-11 w-40 animate-pulse rounded-full bg-slate-100" />
// //           ) : !activeUser ? (
// //             <>
// //               <Link
// //                 href="/login"
// //                 className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#2563EB] transition hover:bg-blue-50"
// //               >
// //                 Login
// //               </Link>
// //               <Link
// //                 href="/register"
// //                 className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
// //               >
// //                 Register
// //               </Link>
// //             </>
// //           ) : (
// //             <div className="relative" ref={dropdownRef}>
// //               {/* Pill Trigger Avatar/Initial  Side Name  Chevron */}
// //               <button
// //                 type="button"
// //                 onClick={() => setDropdownOpen((prev) => !prev)}
// //                 className="flex items-center gap-3 rounded-full border border-blue-200/80 bg-gradient-to-r from-[#eef5ff] to-[#e4efff] py-1.5 pl-1.5 pr-4 shadow-[0_6px_18px_rgba(37,99,235,0.08)] transition hover:border-blue-300 hover:from-[#e6f0ff] hover:to-[#dbeafe] cursor-pointer"
// //               >
// //                 <UserAvatar
// //                   src={avatarSrc}
// //                   name={activeUser.name}
// //                   email={activeUser.email}
// //                   size="sm"
// //                 />
// //                 <span className="max-w-[150px] truncate text-sm font-semibold text-[#172554]">
// //                   {displayName}
// //                 </span>
// //                 {dropdownOpen ? (
// //                   <ChevronUp className="h-4 w-4 text-[#172554]" />
// //                 ) : (
// //                   <ChevronDown className="h-4 w-4 text-[#172554]" />
// //                 )}
// //               </button>

// //               {/* Dropdown Card */}
// //               {dropdownOpen && (
// //                 <div className="absolute right-0 mt-2.5 w-64 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_16px_36px_rgba(15,23,42,0.12)]">
// //                   {/* Profile Header */}
// //                   <div className="flex items-center gap-3 px-2.5 py-2.5">
// //                     <UserAvatar
// //                       src={avatarSrc}
// //                       name={activeUser.name}
// //                       email={activeUser.email}
// //                       size="md"
// //                     />
// //                     <div className="min-w-0 flex-1">
// //                       <p className="truncate text-sm font-bold text-slate-900">
// //                         {displayName}
// //                       </p>
// //                       {displayEmail && (
// //                         <p className="truncate text-xs text-slate-500">
// //                           {displayEmail}
// //                         </p>
// //                       )}
// //                       <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
// //                         <UserCheck className="h-3 w-3" />
// //                         {displayRole}
// //                       </span>
// //                     </div>
// //                   </div>

// //                   <div className="my-1.5 border-t border-slate-100" />

// //                   {/* Menu Items */}
// //                   <div className="space-y-0.5">
// //                     <Link
// //                       href="/dashboard"
// //                       onClick={() => setDropdownOpen(false)}
// //                       className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
// //                     >
// //                       <LayoutGrid className="h-4 w-4 text-slate-700" />
// //                       <span>My Dashboard</span>
// //                     </Link>

// //                     <Link
// //                       href="/my-appointments"
// //                       onClick={() => setDropdownOpen(false)}
// //                       className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
// //                     >
// //                       <Calendar className="h-4 w-4 text-slate-700" />
// //                       <span>My Appointments</span>
// //                     </Link>

// //                     <Link
// //                       href="/profile"
// //                       onClick={() => setDropdownOpen(false)}
// //                       className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
// //                     >
// //                       <Settings className="h-4 w-4 text-slate-700" />
// //                       <span>Profile Settings</span>
// //                     </Link>
// //                   </div>

// //                   <div className="my-1.5 border-t border-slate-100" />

// //                   <button
// //                     type="button"
// //                     disabled={loggingOut}
// //                     onClick={handleLogoutClick}
// //                     className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60 cursor-pointer"
// //                   >
// //                     <LogOut className="h-4 w-4" />
// //                     <span>{loggingOut ? "Logging out..." : "Logout"}</span>
// //                   </button>
// //                 </div>
// //               )}
// //             </div>
// //           )}
// //         </div>

// //         {/* Mobile Menu Button */}
// //         <button
// //           type="button"
// //           onClick={() => setMobileOpen((prev) => !prev)}
// //           className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
// //           aria-label="Toggle Menu"
// //         >
// //           {mobileOpen ? (
// //             <X className="h-6 w-6" />
// //           ) : (
// //             <Menu className="h-6 w-6" />
// //           )}
// //         </button>
// //       </div>

// //       {/* Mobile Drawer */}
// //       {mobileOpen && (
// //         <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
// //           <div className="flex flex-col space-y-1">
// //             {NAV_LINKS.map((item) => {
// //               const isActive =
// //                 item.href === "/"
// //                   ? pathname === "/"
// //                   : pathname?.startsWith(item.href);

// //               return (
// //                 <Link
// //                   key={item.href}
// //                   href={item.href}
// //                   onClick={() => setMobileOpen(false)}
// //                   className={`rounded-lg px-3 py-2 text-sm font-medium ${
// //                     isActive
// //                       ? "bg-blue-50 text-[#2563EB]"
// //                       : "text-slate-700 hover:bg-slate-50"
// //                   }`}
// //                 >
// //                   {item.label}
// //                 </Link>
// //               );
// //             })}
// //           </div>

// //           <div className="mt-4 border-t border-slate-100 pt-4">
// //             {!activeUser ? (
// //               <div className="flex items-center gap-3">
// //                 <Link
// //                   href="/login"
// //                   onClick={() => setMobileOpen(false)}
// //                   className="flex-1 rounded-lg border border-blue-200 py-2 text-center text-sm font-semibold text-[#2563EB]"
// //                 >
// //                   Login
// //                 </Link>
// //                 <Link
// //                   href="/register"
// //                   onClick={() => setMobileOpen(false)}
// //                   className="flex-1 rounded-lg bg-[#2563EB] py-2 text-center text-sm font-semibold text-white"
// //                 >
// //                   Register
// //                 </Link>
// //               </div>
// //             ) : (
// //               <div className="space-y-1.5">
// //                 <div className="flex items-center gap-3 px-2 py-2">
// //                   <UserAvatar
// //                     src={avatarSrc}
// //                     name={activeUser.name}
// //                     email={activeUser.email}
// //                     size="md"
// //                   />
// //                   <div className="min-w-0">
// //                     <p className="truncate text-sm font-bold text-slate-900">
// //                       {displayName}
// //                     </p>
// //                     {displayEmail && (
// //                       <p className="truncate text-xs text-slate-500">
// //                         {displayEmail}
// //                       </p>
// //                     )}
// //                     <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
// //                       <UserCheck className="h-3 w-3" />
// //                       {displayRole}
// //                     </span>
// //                   </div>
// //                 </div>

// //                 <Link
// //                   href="/dashboard"
// //                   onClick={() => setMobileOpen(false)}
// //                   className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
// //                 >
// //                   <LayoutGrid className="h-4 w-4 text-slate-700" />
// //                   <span>My Dashboard</span>
// //                 </Link>

// //                 <Link
// //                   href="/my-appointments"
// //                   onClick={() => setMobileOpen(false)}
// //                   className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
// //                 >
// //                   <Calendar className="h-4 w-4 text-slate-700" />
// //                   <span>My Appointments</span>
// //                 </Link>

// //                 <Link
// //                   href="/profile"
// //                   onClick={() => setMobileOpen(false)}
// //                   className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
// //                 >
// //                   <Settings className="h-4 w-4 text-slate-700" />
// //                   <span>Profile Settings</span>
// //                 </Link>

// //                 <button
// //                   type="button"
// //                   disabled={loggingOut}
// //                   onClick={handleLogoutClick}
// //                   className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
// //                 >
// //                   <LogOut className="h-4 w-4" />
// //                   <span>{loggingOut ? "Logging out..." : "Logout"}</span>
// //                 </button>
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       )}
// //     </header>
// //   );
// // }















// "use client";

// import React, { useState, useRef, useEffect } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import { usePathname, useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//   Menu,
//   X,
//   ChevronDown,
//   ChevronUp,
//   LayoutGrid,
//   Calendar,
//   Settings,
//   LogOut,
//   Sparkles,
//   UserCheck,
// } from "lucide-react";
// import { authClient } from "@/lib/auth-client";

// interface AuthUser {
//   name?: string | null;
//   email?: string | null;
//   role?: string | null;
//   image?: string | null;
//   avatar?: string | null;
// }

// interface NavbarProps {
//   user?: AuthUser | null;
//   onLogout?: () => void;
// }

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
// ).replace(/\/+$/, "");

// const NAV_LINKS = [
//   { label: "Home", href: "/" },
//   { label: "Find Specialists", href: "/specialists" },
//   { label: "Clinics & Departments", href: "/departments" },
//   { label: "How It Works", href: "/how-it-works" },
//   { label: "AI Health Assistant", href: "/ai-assistant", isAi: true },
// ];

// function getInitial(name?: string | null, email?: string | null) {
//   const source = (name || email || "U").trim();
//   return source.charAt(0).toUpperCase() || "U";
// }

// function normalizeImageSrc(raw?: string | null): string | null {
//   if (!raw || typeof raw !== "string") return null;
//   const trimmed = raw.trim();
//   if (!trimmed) return null;
//   if (trimmed.startsWith("data:image/") || trimmed.startsWith("/")) {
//     return trimmed;
//   }
//   try {
//     const parsed = new URL(trimmed);
//     if (parsed.protocol === "http:" || parsed.protocol === "https:") {
//       return parsed.toString();
//     }
//   } catch {
//     return null;
//   }
//   return null;
// }

// function UserAvatar({
//   src,
//   name,
//   email,
//   size = "sm",
// }: {
//   src?: string | null;
//   name?: string | null;
//   email?: string | null;
//   size?: "sm" | "md";
// }) {
//   const [imgError, setImgError] = useState(false);
//   const initial = getInitial(name, email);
//   const dimClass = size === "md" ? "h-12 w-12 text-base" : "h-9 w-9 text-sm";

//   if (src && !imgError) {
//     return (
//       // eslint-disable-next-line @next/next/no-img-element
//       <img
//         src={src}
//         alt={name || "User avatar"}
//         onError={() => setImgError(true)}
//         className={`${dimClass} rounded-full object-cover border border-blue-200/80 shrink-0`}
//       />
//     );
//   }

//   return (
//     <div
//       aria-label={name || "User avatar"}
//       className={`${dimClass} flex items-center justify-center rounded-full bg-[#2563EB] font-bold text-white border border-blue-200 shrink-0 select-none`}
//     >
//       {initial}
//     </div>
//   );
// }

// export default function Navbar({ user: propUser, onLogout }: NavbarProps) {
//   const pathname = usePathname();
//   const router = useRouter();

//   const { data: session, isPending } = authClient.useSession();
//   const sessionUser = session?.user as AuthUser | undefined;
//   const activeUser = propUser !== undefined ? propUser : sessionUser || null;

//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [dropdownOpen, setDropdownOpen] = useState(false);
//   const [loggingOut, setLoggingOut] = useState(false);
//   const [profileOverride, setProfileOverride] = useState<{
//     email?: string;
//     name?: string;
//     image?: string;
//   } | null>(null);
//   const [syncedImage, setSyncedImage] = useState<string | null>(null);
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     function handleClickOutside(e: MouseEvent) {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(e.target as Node)
//       ) {
//         setDropdownOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   useEffect(() => {
//     const onProfileUpdated = (event: Event) => {
//       const customEvent = event as CustomEvent<{
//         email?: string;
//         name?: string;
//         image?: string;
//       }>;
//       const detail = customEvent.detail;
//       if (!detail?.email) return;

//       const currentEmail = (activeUser?.email || "").toLowerCase();
//       if (currentEmail && detail.email.toLowerCase() !== currentEmail) {
//         return;
//       }

//       setProfileOverride({
//         email: detail.email.toLowerCase(),
//         name: detail.name,
//         image: detail.image,
//       });
//       setSyncedImage(normalizeImageSrc(detail.image));
//     };

//     window.addEventListener("caresync:profile-updated", onProfileUpdated);
//     return () => {
//       window.removeEventListener("caresync:profile-updated", onProfileUpdated);
//     };
//   }, [activeUser?.email]);

//   useEffect(() => {
//     const email = (activeUser?.email || "").trim().toLowerCase();
//     if (!email) return;

//     const controller = new AbortController();
//     let active = true;

//     async function loadDoctorImage() {
//       try {
//         const res = await fetch(
//           `${API_URL}/doctors/profile?email=${encodeURIComponent(email)}`,
//           { cache: "no-store", signal: controller.signal }
//         );
//         if (!res.ok || !active) return;

//         const raw = (await res.json()) as {
//           data?: { avatarUrl?: string; image?: string };
//         };
//         const nextImg = normalizeImageSrc(
//           raw?.data?.avatarUrl || raw?.data?.image || null
//         );
//         if (active && nextImg) {
//           setSyncedImage(nextImg);
//         }
//       } catch {
//         // Ignore network/abort errors
//       }
//     }

//     void loadDoctorImage();
//     return () => {
//       active = false;
//       controller.abort();
//     };
//   }, [activeUser?.email, pathname]);

//   const handleLogoutClick = async () => {
//     if (loggingOut) return;
//     setLoggingOut(true);
//     setDropdownOpen(false);
//     setMobileOpen(false);

//     try {
//       if (onLogout) {
//         onLogout();
//       } else {
//         await authClient.signOut();
//         setProfileOverride(null);
//         setSyncedImage(null);
//         toast.success("Logged out successfully.");
//         router.push("/login");
//         router.refresh();
//       }
//     } catch {
//       toast.error("Failed to log out. Please try again.");
//     } finally {
//       setLoggingOut(false);
//     }
//   };

//   const overrideMatchesUser =
//     profileOverride?.email &&
//     activeUser?.email &&
//     profileOverride.email.toLowerCase() === activeUser.email.toLowerCase();

//   const avatarSrc =
//     (overrideMatchesUser ? normalizeImageSrc(profileOverride?.image) : null) ||
//     syncedImage ||
//     normalizeImageSrc(activeUser?.image || activeUser?.avatar || null);

//   const displayName =
//     (overrideMatchesUser && profileOverride?.name?.trim()) ||
//     activeUser?.name ||
//     activeUser?.email ||
//     "User";
//   const displayEmail = activeUser?.email || "";
//   const displayRole = activeUser?.role || "Patient";

//   return (
//     <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur">
//       <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
//         {/* Logo */}
//         <Link href="/" className="flex items-center shrink-0">
//           <Image
//             src="/logo.png"
//             alt="CareSync Logo"
//             width={220}
//             height={68}
//             className="h-14 sm:h-16 w-auto object-contain"
//             priority
//           />
//         </Link>

//         {/* Nav Links */}
//         <nav className="hidden lg:flex items-center gap-7">
//           {NAV_LINKS.map((item) => {
//             const isActive =
//               item.href === "/"
//                 ? pathname === "/"
//                 : pathname?.startsWith(item.href);

//             return (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-medium transition-colors ${
//                   isActive
//                     ? "text-[#2563EB]"
//                     : "text-slate-700 hover:text-[#2563EB]"
//                 }`}
//               >
//                 {item.isAi && (
//                   <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
//                 )}
//                 <span>{item.label}</span>
//                 {isActive && (
//                   <span className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[#2563EB]" />
//                 )}
//               </Link>
//             );
//           })}
//         </nav>

//         {/* Desktop Actions */}
//         <div className="hidden lg:flex items-center gap-3">
//           {isPending && propUser === undefined ? (
//             <div className="h-11 w-40 animate-pulse rounded-full bg-slate-100" />
//           ) : !activeUser ? (
//             <>
//               <Link
//                 href="/login"
//                 className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#2563EB] transition hover:bg-blue-50"
//               >
//                 Login
//               </Link>
//               <Link
//                 href="/register"
//                 className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
//               >
//                 Register
//               </Link>
//             </>
//           ) : (
//             <div className="relative" ref={dropdownRef}>
//               <button
//                 type="button"
//                 onClick={() => setDropdownOpen((prev) => !prev)}
//                 className="flex items-center gap-3 rounded-full border border-blue-200/80 bg-gradient-to-r from-[#eef5ff] to-[#e4efff] py-1.5 pl-1.5 pr-4 shadow-[0_6px_18px_rgba(37,99,235,0.08)] transition hover:border-blue-300 hover:from-[#e6f0ff] hover:to-[#dbeafe] cursor-pointer"
//               >
//                 <UserAvatar
//                   key={avatarSrc || "initial"}
//                   src={avatarSrc}
//                   name={displayName}
//                   email={activeUser.email}
//                   size="sm"
//                 />
//                 <span className="max-w-[150px] truncate text-sm font-semibold text-[#172554]">
//                   {displayName}
//                 </span>
//                 {dropdownOpen ? (
//                   <ChevronUp className="h-4 w-4 text-[#172554]" />
//                 ) : (
//                   <ChevronDown className="h-4 w-4 text-[#172554]" />
//                 )}
//               </button>

//               {dropdownOpen && (
//                 <div className="absolute right-0 mt-2.5 w-64 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_16px_36px_rgba(15,23,42,0.12)]">
//                   <div className="flex items-center gap-3 px-2.5 py-2.5">
//                     <UserAvatar
//                       key={`dd-${avatarSrc || "initial"}`}
//                       src={avatarSrc}
//                       name={displayName}
//                       email={activeUser.email}
//                       size="md"
//                     />
//                     <div className="min-w-0 flex-1">
//                       <p className="truncate text-sm font-bold text-slate-900">
//                         {displayName}
//                       </p>
//                       {displayEmail && (
//                         <p className="truncate text-xs text-slate-500">
//                           {displayEmail}
//                         </p>
//                       )}
//                       <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
//                         <UserCheck className="h-3 w-3" />
//                         {displayRole}
//                       </span>
//                     </div>
//                   </div>

//                   <div className="my-1.5 border-t border-slate-100" />

//                   <div className="space-y-0.5">
//                     <Link
//                       href="/dashboard"
//                       onClick={() => setDropdownOpen(false)}
//                       className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
//                     >
//                       <LayoutGrid className="h-4 w-4 text-slate-700" />
//                       <span>My Dashboard</span>
//                     </Link>

//                     <Link
//                       href="/my-appointments"
//                       onClick={() => setDropdownOpen(false)}
//                       className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
//                     >
//                       <Calendar className="h-4 w-4 text-slate-700" />
//                       <span>My Appointments</span>
//                     </Link>

//                     <Link
//                       href="/profile"
//                       onClick={() => setDropdownOpen(false)}
//                       className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
//                     >
//                       <Settings className="h-4 w-4 text-slate-700" />
//                       <span>Profile Settings</span>
//                     </Link>
//                   </div>

//                   <div className="my-1.5 border-t border-slate-100" />

//                   <button
//                     type="button"
//                     disabled={loggingOut}
//                     onClick={handleLogoutClick}
//                     className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60 cursor-pointer"
//                   >
//                     <LogOut className="h-4 w-4" />
//                     <span>{loggingOut ? "Logging out..." : "Logout"}</span>
//                   </button>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>

//         {/* Mobile Menu Button */}
//         <button
//           type="button"
//           onClick={() => setMobileOpen((prev) => !prev)}
//           className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
//           aria-label="Toggle Menu"
//         >
//           {mobileOpen ? (
//             <X className="h-6 w-6" />
//           ) : (
//             <Menu className="h-6 w-6" />
//           )}
//         </button>
//       </div>

//       {/* Mobile Drawer */}
//       {mobileOpen && (
//         <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
//           <div className="flex flex-col space-y-1">
//             {NAV_LINKS.map((item) => {
//               const isActive =
//                 item.href === "/"
//                   ? pathname === "/"
//                   : pathname?.startsWith(item.href);

//               return (
//                 <Link
//                   key={item.href}
//                   href={item.href}
//                   onClick={() => setMobileOpen(false)}
//                   className={`rounded-lg px-3 py-2 text-sm font-medium ${
//                     isActive
//                       ? "bg-blue-50 text-[#2563EB]"
//                       : "text-slate-700 hover:bg-slate-50"
//                   }`}
//                 >
//                   {item.label}
//                 </Link>
//               );
//             })}
//           </div>

//           <div className="mt-4 border-t border-slate-100 pt-4">
//             {!activeUser ? (
//               <div className="flex items-center gap-3">
//                 <Link
//                   href="/login"
//                   onClick={() => setMobileOpen(false)}
//                   className="flex-1 rounded-lg border border-blue-200 py-2 text-center text-sm font-semibold text-[#2563EB]"
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   href="/register"
//                   onClick={() => setMobileOpen(false)}
//                   className="flex-1 rounded-lg bg-[#2563EB] py-2 text-center text-sm font-semibold text-white"
//                 >
//                   Register
//                 </Link>
//               </div>
//             ) : (
//               <div className="space-y-1.5">
//                 <div className="flex items-center gap-3 px-2 py-2">
//                   <UserAvatar
//                     key={`mob-${avatarSrc || "initial"}`}
//                     src={avatarSrc}
//                     name={displayName}
//                     email={activeUser.email}
//                     size="md"
//                   />
//                   <div className="min-w-0">
//                     <p className="truncate text-sm font-bold text-slate-900">
//                       {displayName}
//                     </p>
//                     {displayEmail && (
//                       <p className="truncate text-xs text-slate-500">
//                         {displayEmail}
//                       </p>
//                     )}
//                     <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
//                       <UserCheck className="h-3 w-3" />
//                       {displayRole}
//                     </span>
//                   </div>
//                 </div>

//                 <Link
//                   href="/dashboard"
//                   onClick={() => setMobileOpen(false)}
//                   className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
//                 >
//                   <LayoutGrid className="h-4 w-4 text-slate-700" />
//                   <span>My Dashboard</span>
//                 </Link>

//                 <Link
//                   href="/my-appointments"
//                   onClick={() => setMobileOpen(false)}
//                   className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
//                 >
//                   <Calendar className="h-4 w-4 text-slate-700" />
//                   <span>My Appointments</span>
//                 </Link>

//                 <Link
//                   href="/profile"
//                   onClick={() => setMobileOpen(false)}
//                   className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
//                 >
//                   <Settings className="h-4 w-4 text-slate-700" />
//                   <span>Profile Settings</span>
//                 </Link>

//                 <button
//                   type="button"
//                   disabled={loggingOut}
//                   onClick={handleLogoutClick}
//                   className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
//                 >
//                   <LogOut className="h-4 w-4" />
//                   <span>{loggingOut ? "Logging out..." : "Logout"}</span>
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </header>
//   );
// }



















"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Menu,
  X,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Calendar,
  Settings,
  LogOut,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface AuthUser {
  name?: string | null;
  email?: string | null;
  role?: string | null;
  image?: string | null;
  avatar?: string | null;
}

interface NavbarProps {
  user?: AuthUser | null;
  onLogout?: () => void | Promise<void>;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/specialists" },
  { label: "Clinics & Departments", href: "/departments" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant", isAi: true },
];

function getInitial(name?: string | null, email?: string | null) {
  const source = (name || email || "U").trim();
  return source.charAt(0).toUpperCase() || "U";
}

function normalizeImageSrc(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("data:image/") || trimmed.startsWith("/")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function UserAvatar({
  src,
  name,
  email,
  size = "sm",
}: {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  size?: "sm" | "md";
}) {
  const [imgError, setImgError] = useState(false);
  const initial = getInitial(name, email);
  const dimClass = size === "md" ? "h-12 w-12 text-base" : "h-9 w-9 text-sm";

  if (src && !imgError) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name || "User avatar"}
        onError={() => setImgError(true)}
        className={`${dimClass} shrink-0 rounded-full border border-blue-200/80 object-cover`}
      />
    );
  }

  return (
    <div
      aria-label={name || "User avatar"}
      className={`${dimClass} flex shrink-0 items-center justify-center rounded-full border border-blue-200 bg-[#2563EB] font-bold text-white select-none`}
    >
      {initial}
    </div>
  );
}

export default function Navbar({ user: propUser, onLogout }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const sessionUser = session?.user as AuthUser | undefined;
  const activeUser = propUser !== undefined ? propUser : sessionUser || null;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileOverride, setProfileOverride] = useState<{
    email?: string;
    name?: string;
    image?: string;
  } | null>(null);
  const [syncedImage, setSyncedImage] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const onProfileUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{
        email?: string;
        name?: string;
        image?: string;
      }>;
      const detail = customEvent.detail;
      if (!detail?.email) return;

      const currentEmail = (activeUser?.email || "").toLowerCase();
      if (currentEmail && detail.email.toLowerCase() !== currentEmail) {
        return;
      }

      setProfileOverride({
        email: detail.email.toLowerCase(),
        name: detail.name,
        image: detail.image,
      });
      setSyncedImage(normalizeImageSrc(detail.image));
    };

    window.addEventListener("caresync:profile-updated", onProfileUpdated);
    return () => {
      window.removeEventListener("caresync:profile-updated", onProfileUpdated);
    };
  }, [activeUser?.email]);

  useEffect(() => {
    const email = (activeUser?.email || "").trim().toLowerCase();
    const role = (activeUser?.role || "").trim().toLowerCase();
    if (!email || (role && role !== "doctor")) return;

    const controller = new AbortController();
    let active = true;

    async function loadDoctorImage() {
      try {
        const res = await fetch(
          `${API_URL}/doctors/profile?email=${encodeURIComponent(email)}`,
          { cache: "no-store", signal: controller.signal }
        );
        if (!res.ok || !active) return;

        const raw = (await res.json()) as {
          data?: { avatarUrl?: string; image?: string };
        };
        const nextImg = normalizeImageSrc(
          raw?.data?.avatarUrl || raw?.data?.image || null
        );
        if (active && nextImg) {
          setSyncedImage(nextImg);
        }
      } catch {
        // Ignore network/abort errors
      }
    }

    void loadDoctorImage();
    return () => {
      active = false;
      controller.abort();
    };
  }, [activeUser?.email, activeUser?.role, pathname]);

  const handleLogoutClick = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setDropdownOpen(false);
    setMobileOpen(false);

    try {
      if (onLogout) {
        await onLogout();
      } else {
        await authClient.signOut();
        setProfileOverride(null);
        setSyncedImage(null);
        toast.success("Logged out successfully.");
        router.push("/login");
        router.refresh();
      }
    } catch {
      toast.error("Failed to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const overrideMatchesUser =
    profileOverride?.email &&
    activeUser?.email &&
    profileOverride.email.toLowerCase() === activeUser.email.toLowerCase();

  const avatarSrc =
    (overrideMatchesUser ? normalizeImageSrc(profileOverride?.image) : null) ||
    syncedImage ||
    normalizeImageSrc(activeUser?.image || activeUser?.avatar || null);

  const displayName =
    (overrideMatchesUser && profileOverride?.name?.trim()) ||
    activeUser?.name ||
    activeUser?.email ||
    "User";
  const displayEmail = activeUser?.email || "";
  const displayRole = activeUser?.role || "Patient";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/logo.png"
            alt="CareSync Logo"
            width={220}
            height={68}
            className="h-14 w-auto object-contain sm:h-16"
            priority
          />
        </Link>

        {/* Nav Links */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#2563EB]"
                    : "text-slate-700 hover:text-[#2563EB]"
                }`}
              >
                {item.isAi && (
                  <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
                )}
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[#2563EB]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isPending && propUser === undefined ? (
            <div className="h-11 w-40 animate-pulse rounded-full bg-slate-100" />
          ) : !activeUser ? (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#2563EB] transition hover:bg-blue-50"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex cursor-pointer items-center gap-3 rounded-full border border-blue-200/80 bg-gradient-to-r from-[#eef5ff] to-[#e4efff] py-1.5 pr-4 pl-1.5 shadow-[0_6px_18px_rgba(37,99,235,0.08)] transition hover:border-blue-300 hover:from-[#e6f0ff] hover:to-[#dbeafe]"
              >
                <UserAvatar
                  key={avatarSrc || "initial"}
                  src={avatarSrc}
                  name={displayName}
                  email={activeUser.email}
                  size="sm"
                />
                <span className="max-w-[150px] truncate text-sm font-semibold text-[#172554]">
                  {displayName}
                </span>
                {dropdownOpen ? (
                  <ChevronUp className="h-4 w-4 text-[#172554]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#172554]" />
                )}
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-64 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_16px_36px_rgba(15,23,42,0.12)]">
                  <div className="flex items-center gap-3 px-2.5 py-2.5">
                    <UserAvatar
                      key={`dd-${avatarSrc || "initial"}`}
                      src={avatarSrc}
                      name={displayName}
                      email={activeUser.email}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {displayName}
                      </p>
                      {displayEmail && (
                        <p className="truncate text-xs text-slate-500">
                          {displayEmail}
                        </p>
                      )}
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                        <UserCheck className="h-3 w-3" />
                        {displayRole}
                      </span>
                    </div>
                  </div>

                  <div className="my-1.5 border-t border-slate-100" />

                  <div className="space-y-0.5">
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                      <LayoutGrid className="h-4 w-4 text-slate-700" />
                      <span>My Dashboard</span>
                    </Link>

                    <Link
                      href="/my-appointments"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Calendar className="h-4 w-4 text-slate-700" />
                      <span>My Appointments</span>
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Settings className="h-4 w-4 text-slate-700" />
                      <span>Profile Settings</span>
                    </Link>
                  </div>

                  <div className="my-1.5 border-t border-slate-100" />

                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogoutClick}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-blue-50 text-[#2563EB]"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {!activeUser ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-blue-200 py-2 text-center text-sm font-semibold text-[#2563EB]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-[#2563EB] py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 px-2 py-2">
                  <UserAvatar
                    key={`mob-${avatarSrc || "initial"}`}
                    src={avatarSrc}
                    name={displayName}
                    email={activeUser.email}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {displayName}
                    </p>
                    {displayEmail && (
                      <p className="truncate text-xs text-slate-500">
                        {displayEmail}
                      </p>
                    )}
                    <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                      <UserCheck className="h-3 w-3" />
                      {displayRole}
                    </span>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <LayoutGrid className="h-4 w-4 text-slate-700" />
                  <span>My Dashboard</span>
                </Link>

                <Link
                  href="/my-appointments"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Calendar className="h-4 w-4 text-slate-700" />
                  <span>My Appointments</span>
                </Link>

                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="h-4 w-4 text-slate-700" />
                  <span>Profile Settings</span>
                </Link>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogoutClick}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}