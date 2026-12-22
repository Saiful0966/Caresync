
// "use client";

// import React, { useMemo, useState } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import { usePathname, useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import {
//   LayoutDashboard,
//   User,
//   Users,
//   Stethoscope,
//   UserCheck,
//   CalendarCheck,
//   Building2,
//   CreditCard,
//   CalendarClock,
//   ClipboardList,
//   FileText,
//   Wallet,
//   Heart,
//   Receipt,
//   Bot,
//   LogOut,
//   ShieldCheck,
//   Menu,
//   X,
// } from "lucide-react";
// import { authClient } from "@/lib/auth-client";

// type RoleKey = "admin" | "doctor" | "patient";

// interface NavItem {
//   label: string;
//   href: string;
//   icon: React.ComponentType<{ className?: string }>;
// }

// const MENU_BY_ROLE: Record<RoleKey, NavItem[]> = {
//   admin: [
//     { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
//     { label: "My Profile", href: "/dashboard/admin-profile", icon: User },
//     { label: "All users", href: "/dashboard/users", icon: Users },
//     {
//       label: "Doctor Verification",
//       href: "/dashboard/doctor-verification",
//       icon: Stethoscope,
//     },
//     {
//       label: "Manage Patients",
//       href: "/dashboard/patients",
//       icon: UserCheck,
//     },
//     {
//       label: "All Appointments",
//       href: "/dashboard/all-appointments",
//       icon: CalendarCheck,
//     },
//     {
//       label: "Departments",
//       href: "/dashboard/departments",
//       icon: Building2,
//     },
//     {
//       label: "Transactions",
//       href: "/dashboard/transactions",
//       icon: CreditCard,
//     },
//   ],
//   doctor: [
//     { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
//     {
//       label: "My Schedule",
//       href: "/dashboard/schedule",
//       icon: CalendarClock,
//     },
//     {
//       label: "Patient Queue",
//       href: "/dashboard/queue",
//       icon: ClipboardList,
//     },
//     {
//       label: "Prescriptions",
//       href: "/dashboard/prescriptions",
//       icon: FileText,
//     },
//     { label: "Earnings", href: "/dashboard/earnings", icon: Wallet },
//     { label: "My Profile", href: "/dashboard/doctor-profile", icon: User },
//   ],
//   patient: [
//     { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
//     {
//       label: "My Appointments",
//       href: "/dashboard/appointments",
//       icon: CalendarCheck,
//     },
//     { label: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
//     {
//       label: "Payment History",
//       href: "/dashboard/payments",
//       icon: Receipt,
//     },
//     {
//       label: "AI Health Assistant",
//       href: "/dashboard/ai-assistant",
//       icon: Bot,
//     },
//     { label: "My Profile", href: "/dashboard/patient-profile", icon: User },
//   ],
// };

// const ROLE_META: Record<
//   RoleKey,
//   {
//     badge: string;
//     icon: React.ComponentType<{ className?: string }>;
//     badgeClass: string;
//     fallbackName: string;
//     fallbackEmail: string;
//   }
// > = {
//   admin: {
//     badge: "Administrator",
//     icon: ShieldCheck,
//     badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
//     fallbackName: "Saiful Islam",
//     fallbackEmail: "admin@caresync.com",
//   },
//   doctor: {
//     badge: "Doctor",
//     icon: Stethoscope,
//     badgeClass: "bg-blue-50/80 text-blue-700 border-blue-200/80",
//     fallbackName: "Dr. Mahfuz Alam",
//     fallbackEmail: "doctor@caresync.com",
//   },
//   patient: {
//     badge: "Patient",
//     icon: Heart,
//     badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
//     fallbackName: "Saiful Islam",
//     fallbackEmail: "saiful@gmail.com",
//   },
// };

// function normalizeRole(role?: string | null, pathname?: string): RoleKey {
//   const lower = (role || "").trim().toLowerCase();
//   if (lower === "admin" || lower === "administrator") return "admin";
//   if (lower === "doctor") return "doctor";
//   if (lower === "patient") return "patient";

//   if (pathname?.includes("/dashboard/admin")) return "admin";
//   if (pathname?.includes("/dashboard/doctor")) return "doctor";
//   return "patient";
// }

// function getInitial(name?: string | null, email?: string | null) {
//   return ((name || email || "U").trim()[0] || "U").toUpperCase();
// }

// export default function DashboardSidebar() {
//   const pathname = usePathname();
//   const router = useRouter();
//   const { data: session, isPending } = authClient.useSession();

//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [loggingOut, setLoggingOut] = useState(false);

//   const sessionUser = session?.user as
//     | {
//         name?: string | null;
//         email?: string | null;
//         image?: string | null;
//         role?: string | null;
//       }
//     | undefined;

//   const activeRole = useMemo(
//     () => normalizeRole(sessionUser?.role, pathname),
//     [sessionUser?.role, pathname]
//   );

//   const meta = ROLE_META[activeRole];
//   const BadgeIcon = meta.icon;
//   const navItems = MENU_BY_ROLE[activeRole];

//   const displayName = isPending
//     ? "Loading..."
//     : sessionUser?.name || meta.fallbackName;
//   const displayEmail = isPending
//     ? "..."
//     : sessionUser?.email || meta.fallbackEmail;
//   const avatarSrc = sessionUser?.image || "";

//   const handleLogout = async () => {
//     if (loggingOut) return;
//     setLoggingOut(true);
//     try {
//       await authClient.signOut();
//       toast.success("Logged out successfully.");
//       router.push("/login");
//       router.refresh();
//     } catch {
//       toast.error("Failed to log out.");
//     } finally {
//       setLoggingOut(false);
//     }
//   };

//   const sidebarBody = (
//     <aside className="flex h-full w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white">
//       <div className="flex min-h-0 flex-1 flex-col">
//         {/* Brand */}
//         <div className="flex h-16 shrink-0 items-center justify-between px-5">
//           <Link
//             href="/"
//             onClick={() => setMobileOpen(false)}
//             className="inline-flex items-center"
//           >
//             <Image
//               src="/logo.png"
//               alt="CareSync Logo"
//               width={223}
//               height={77}
//               className="h-9 w-auto object-contain mix-blend-multiply"
//               priority
//             />
//           </Link>

//           <button
//             type="button"
//             onClick={() => setMobileOpen(false)}
//             aria-label="Close sidebar"
//             className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
//           >
//             <X className="h-4 w-4" />
//           </button>
//         </div>

//         {/* User Profile Card (Centered card style) */}
//         <div className="shrink-0 px-4 pb-3">
//           <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-slate-50/40 px-3 py-4 text-center">
//             {avatarSrc ? (
//               <img
//                 src={avatarSrc}
//                 alt={displayName}
//                 className="h-16 w-16 shrink-0 rounded-full border border-slate-200 object-cover"
//               />
//             ) : (
//               <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-lg font-bold text-white">
//                 {getInitial(sessionUser?.name, sessionUser?.email)}
//               </div>
//             )}

//             <p className="mt-2.5 w-full truncate text-sm font-bold text-slate-900">
//               {displayName}
//             </p>
//             <p className="w-full truncate text-[11px] text-slate-500">
//               {displayEmail}
//             </p>

//             <span
//               className={`mt-2.5 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${meta.badgeClass}`}
//             >
//               <BadgeIcon className="h-3.5 w-3.5" />
//               {meta.badge}
//             </span>
//           </div>
//         </div>

//         {/* Menu */}
//         <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
//           {navItems.map((item) => {
//             const Icon = item.icon;
//             const isRootDashboard = item.href === `/dashboard/${activeRole}`;
//             const isActive = isRootDashboard
//               ? pathname === item.href
//               : pathname === item.href || pathname.startsWith(`${item.href}/`);

//             return (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 onClick={() => setMobileOpen(false)}
//                 className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition ${
//                   isActive
//                     ? "bg-blue-50/90 text-[#2563EB] font-semibold"
//                     : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
//                 }`}
//               >
//                 <Icon
//                   className={`h-4 w-4 shrink-0 ${
//                     isActive ? "text-[#2563EB]" : "text-slate-500"
//                   }`}
//                 />
//                 <span className="truncate">{item.label}</span>
//               </Link>
//             );
//           })}
//         </nav>
//       </div>

//       {/* Logout — লাল বক্সের ভেতরে একটু ওপরে */}
//       <div className="shrink-0 border-t border-slate-100 px-4 pt-3 pb-16">
//         <button
//           type="button"
//           onClick={handleLogout}
//           disabled={loggingOut}
//           className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-rose-600 transition hover:bg-rose-50/70 disabled:opacity-60 cursor-pointer"
//         >
//           <LogOut className="h-4 w-4 shrink-0" />
//           <span>{loggingOut ? "Logging out..." : "Logout"}</span>
//         </button>
//       </div>
//     </aside>
//   );

//   return (
//     <>
//       {/* Mobile Top Bar */}
//       <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
//         <Link
//           href="/"
//           onClick={() => setMobileOpen(false)}
//           className="inline-flex items-center"
//         >
//           <Image
//             src="/logo.png"
//             alt="CareSync Logo"
//             width={223}
//             height={77}
//             className="h-7 w-auto object-contain mix-blend-multiply"
//             priority
//           />
//         </Link>
//         <button
//           type="button"
//           onClick={() => setMobileOpen(true)}
//           aria-label="Open sidebar"
//           className="rounded-lg border border-slate-200 p-2 text-slate-700"
//         >
//           <Menu className="h-5 w-5" />
//         </button>
//       </div>

//       {/* Desktop Full-Height Sidebar */}
//       <div className="hidden lg:block lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]">
//         {sidebarBody}
//       </div>

//       {/* Mobile Drawer */}
//       {mobileOpen && (
//         <div className="fixed inset-0 z-50 flex lg:hidden">
//           <div
//             className="fixed inset-0 bg-slate-900/40"
//             onClick={() => setMobileOpen(false)}
//           />
//           <div className="relative z-10 flex h-full">{sidebarBody}</div>
//         </div>
//       )}
//     </>
//   );
// }













"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  User,
  Users,
  Stethoscope,
  UserCheck,
  CalendarCheck,
  Building2,
  CreditCard,
  CalendarClock,
  ClipboardList,
  FileText,
  Wallet,
  Heart,
  Receipt,
  Bot,
  LogOut,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type RoleKey = "admin" | "doctor" | "patient";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MENU_BY_ROLE: Record<RoleKey, NavItem[]> = {
  admin: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Profile", href: "/dashboard/admin-profile", icon: User },
    { label: "All users", href: "/dashboard/users", icon: Users },
    {
      label: "Doctor Verification",
      href: "/dashboard/doctor-verification",
      icon: Stethoscope,
    },
    {
      label: "Manage Patients",
      href: "/dashboard/manage-patients",
      icon: UserCheck,
    },
    {
      label: "All Appointments",
      href: "/dashboard/all-appointments",
      icon: CalendarCheck,
    },
    {
      label: "Departments",
      href: "/dashboard/departments",
      icon: Building2,
    },
    {
      label: "Transactions",
      href: "/dashboard/transactions",
      icon: CreditCard,
    },
  ],
  doctor: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    {
      label: "My Schedule",
      href: "/dashboard/schedule",
      icon: CalendarClock,
    },
    {
      label: "Patient Queue",
      href: "/dashboard/queue",
      icon: ClipboardList,
    },
    {
      label: "Prescriptions",
      href: "/dashboard/prescriptions",
      icon: FileText,
    },
    { label: "Earnings", href: "/dashboard/earnings", icon: Wallet },
    { label: "My Profile", href: "/dashboard/doctor-profile", icon: User },
  ],
  patient: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    {
      label: "My Appointments",
      href: "/dashboard/appointments",
      icon: CalendarCheck,
    },
    { label: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
    {
      label: "Payment History",
      href: "/dashboard/payments",
      icon: Receipt,
    },
    {
      label: "AI Health Assistant",
      href: "/dashboard/ai-assistant",
      icon: Bot,
    },
    { label: "My Profile", href: "/dashboard/patient-profile", icon: User },
  ],
};

const ROLE_META: Record<
  RoleKey,
  {
    badge: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeClass: string;
    fallbackName: string;
    fallbackEmail: string;
  }
> = {
  admin: {
    badge: "Administrator",
    icon: ShieldCheck,
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    fallbackName: "Saiful Islam",
    fallbackEmail: "admin@caresync.com",
  },
  doctor: {
    badge: "Doctor",
    icon: Stethoscope,
    badgeClass: "bg-blue-50/80 text-blue-700 border-blue-200/80",
    fallbackName: "Dr. Mahfuz Alam",
    fallbackEmail: "doctor@caresync.com",
  },
  patient: {
    badge: "Patient",
    icon: Heart,
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    fallbackName: "Saiful Islam",
    fallbackEmail: "saiful@gmail.com",
  },
};

function normalizeRole(role?: string | null, pathname?: string): RoleKey {
  const lower = (role || "").trim().toLowerCase();
  if (lower === "admin" || lower === "administrator") return "admin";
  if (lower === "doctor") return "doctor";
  if (lower === "patient") return "patient";

  if (pathname?.includes("/dashboard/admin")) return "admin";
  if (pathname?.includes("/dashboard/doctor")) return "doctor";
  return "patient";
}

function getInitial(name?: string | null, email?: string | null) {
  return ((name || email || "U").trim()[0] || "U").toUpperCase();
}

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const sessionUser = session?.user as
    | {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role?: string | null;
      }
    | undefined;

  const activeRole = useMemo(
    () => normalizeRole(sessionUser?.role, pathname),
    [sessionUser?.role, pathname]
  );

  const meta = ROLE_META[activeRole];
  const BadgeIcon = meta.icon;
  const navItems = MENU_BY_ROLE[activeRole];

  const displayName = isPending
    ? "Loading..."
    : sessionUser?.name || meta.fallbackName;
  const displayEmail = isPending
    ? "..."
    : sessionUser?.email || meta.fallbackEmail;
  const avatarSrc = sessionUser?.image || "";

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authClient.signOut();
      toast.success("Logged out successfully.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out.");
    } finally {
      setLoggingOut(false);
    }
  };

  const cleanPathname = pathname.replace(/\/+$/, "");

  const sidebarBody = (
    <aside className="flex h-full w-64 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center"
          >
            <Image
              src="/logo.png"
              alt="CareSync Logo"
              width={223}
              height={77}
              className="h-9 w-auto object-contain mix-blend-multiply"
              priority
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* User Profile Card (Centered card style) */}
        <div className="shrink-0 px-4 pb-3">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-slate-50/40 px-3 py-4 text-center">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={displayName}
                className="h-16 w-16 shrink-0 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-lg font-bold text-white">
                {getInitial(sessionUser?.name, sessionUser?.email)}
              </div>
            )}

            <p className="mt-2.5 w-full truncate text-sm font-bold text-slate-900">
              {displayName}
            </p>
            <p className="w-full truncate text-[11px] text-slate-500">
              {displayEmail}
            </p>

            <span
              className={`mt-2.5 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${meta.badgeClass}`}
            >
              <BadgeIcon className="h-3.5 w-3.5" />
              {meta.badge}
            </span>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isRootDashboard =
              item.href === "/dashboard" || item.href === `/dashboard/${activeRole}`;
            const isActive = isRootDashboard
              ? cleanPathname === item.href
              : cleanPathname === item.href ||
                cleanPathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] transition ${
                  isActive
                    ? "bg-blue-50/90 text-[#2563EB] font-semibold"
                    : "font-medium text-slate-600 hover:bg-blue-50/60 hover:text-[#2563EB]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition ${
                    isActive
                      ? "text-[#2563EB]"
                      : "text-slate-500 group-hover:text-[#2563EB]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout — লাল বক্সের ভেতরে একটু ওপরে */}
      <div className="shrink-0 border-t border-slate-100 px-4 pt-3 pb-16">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-rose-600 transition hover:bg-rose-50/70 disabled:opacity-60 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>{loggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center"
        >
          <Image
            src="/logo.png"
            alt="CareSync Logo"
            width={223}
            height={77}
            className="h-7 w-auto object-contain mix-blend-multiply"
            priority
          />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sidebar"
          className="rounded-lg border border-slate-200 p-2 text-slate-700"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Desktop Full-Height Sidebar */}
      <div className="hidden lg:block lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]">
        {sidebarBody}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}