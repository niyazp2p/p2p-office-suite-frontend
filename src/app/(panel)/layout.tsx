"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Network,
  CheckSquare,
  CalendarDays,
  UserCheck,
  Coins,
  Search,
  Bell,
  ChevronDown,
  ShieldCheck,
  Layers,
  Kanban,
  GanttChartSquare,
  Clock,
  Briefcase,
  Target,
  FileCheck2,
  FileSpreadsheet,
  Activity,
  History,
  Sparkles,
  User,
  LogOut,
  KeyRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UserService } from "@/lib/user-service";
import { UserResponse } from "@/types/user";
import { ChangePasswordModal } from "@/components/auth/ChangePasswordModal";
import { RevokeSessionModal } from "@/components/auth/RevokeSessionModal";

// =============================================================================
// NAVIGATION STRUCTURE MAPPED DIRECTLY TO BACKEND SWAGGER APIS
// =============================================================================
interface SubNavItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  id: string;
  title: string;
  rootHref: string;
  icon: React.ComponentType<{ className?: string }>;
  subItems: SubNavItem[];
}

const PANEL_NAVIGATION: NavSection[] = [
  {
    id: "dashboards",
    title: "Cockpit",
    rootHref: "/dashboards",
    icon: LayoutDashboard,
    subItems: [
      {
        title: "Master Cockpit",
        href: "/dashboards",
        description: "Adaptive Executive, Supervisor & Contributor KPIs",
        icon: LayoutDashboard,
      },
      {
        title: "System Probes",
        href: "/dashboards/health",
        description: "API Liveness & Database Readiness Health Probes",
        badge: "Live",
        icon: Activity,
      },
    ],
  },
  {
    id: "hierarchy",
    title: "Organization",
    rootHref: "/hierarchy",
    icon: Network,
    subItems: [
      {
        title: "Org Tree DAG",
        href: "/hierarchy/tree",
        description: "Interactive hierarchical React Flow organization tree",
        icon: Network,
      },
      {
        title: "Employee Directory",
        href: "/hierarchy/directory",
        description: "Searchable personnel registry, contacts & roles",
        icon: Briefcase,
      },
      {
        title: "Subtree Delegation",
        href: "/hierarchy/subordinates",
        description: "Direct reports and downward assignment scope",
        icon: Layers,
      },
      {
        title: "Role Governance",
        href: "/hierarchy/roles",
        description: "Permitted role provisioning matrix inspection",
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: "tasks",
    title: "Task Engine",
    rootHref: "/tasks",
    icon: CheckSquare,
    subItems: [
      {
        title: "Tabular List",
        href: "/tasks/list",
        description: "Dense spreadsheet view with multi-column filtering",
        icon: CheckSquare,
      },
      {
        title: "Kanban Board",
        href: "/tasks/kanban",
        description: "Real-time state workflow (TODO to DONE)",
        icon: Kanban,
      },
      {
        title: "Gantt Timeline",
        href: "/tasks/gantt",
        description: "Finish-to-Start dependency chains & schedules",
        icon: GanttChartSquare,
      },
      {
        title: "Workload Capacity",
        href: "/tasks/workload",
        description: "7/14/30-day capacity & overallocation analyzer",
        badge: "Capacity",
        icon: Activity,
      },
    ],
  },
  {
    id: "schedule",
    title: "Schedules",
    rootHref: "/schedule",
    icon: CalendarDays,
    subItems: [
      {
        title: "Aggregated Calendar",
        href: "/schedule/calendar",
        description: "Unified view of deadlines, tasks & company events",
        icon: CalendarDays,
      },
      {
        title: "Daily Timesheets",
        href: "/schedule/timesheets",
        description: "Log billable and project-linked working hours",
        icon: Clock,
      },
      {
        title: "Timesheet Approvals",
        href: "/schedule/approvals",
        description: "Manager approval loop & lock mechanism",
        badge: "Manager",
        icon: FileCheck2,
      },
    ],
  },
  {
    id: "hr",
    title: "HR Portal",
    rootHref: "/hr",
    icon: UserCheck,
    subItems: [
      {
        title: "Onboarding Checklists",
        href: "/hr/checklists",
        description: "Step-by-step milestone tracking for employees",
        icon: FileCheck2,
      },
      {
        title: "OKR Tracking",
        href: "/hr/okrs",
        description: "Quarterly objectives and measurable key results",
        icon: Target,
      },
      {
        title: "Performance Reviews",
        href: "/hr/reviews",
        description: "Self-appraisals and manager score appraisals",
        icon: Sparkles,
      },
    ],
  },
  {
    id: "financials",
    title: "Financials",
    rootHref: "/financials",
    icon: Coins,
    subItems: [
      {
        title: "Payroll Batches",
        href: "/financials/payroll",
        description: "Gross-to-net salary calculator & timesheet sync",
        icon: Coins,
      },
      {
        title: "Loans & Advances",
        href: "/financials/loans",
        description: "Staff loan applications & custom EMI tracking",
        icon: FileSpreadsheet,
      },
      {
        title: "Audit Log Trail",
        href: "/financials/audit",
        description: "Immutable enterprise record changes & logs",
        badge: "Admin",
        icon: History,
      },
    ],
  },
];

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [activeSectionId, setActiveSectionId] = useState<string>(() => {
    const found = PANEL_NAVIGATION.find((item) => pathname.startsWith(item.rootHref));
    return found ? found.id : "dashboards";
  });
  const [activeSubMenuOpen, setActiveSubMenuOpen] = useState<boolean>(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState<boolean>(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState<boolean>(false);
  const [isRevoking, setIsRevoking] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserResponse | null>(null);

  const profileRef = useRef<HTMLDivElement>(null);

  // Sync profile details using current user ID
  useEffect(() => {
    if (user?.id) {
      UserService.getUserById(user.id)
        .then(setUserProfile)
        .catch(() => {});
    }
  }, [user?.id]);

  // Click outside listener for profile popover
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConfirmRevoke = async () => {
    setIsRevoking(true);
    try {
      await logout();
    } finally {
      setIsRevoking(false);
      setIsRevokeModalOpen(false);
    }
  };

  const currentSection =
    PANEL_NAVIGATION.find((item) => item.id === activeSectionId) ||
    PANEL_NAVIGATION[0];

  const initials = userProfile
    ? `${userProfile.first_name?.[0] || ""}${userProfile.last_name?.[0] || ""}`.toUpperCase()
    : "P2P";

  return (
    <div className="relative min-h-screen bg-p2p-frost text-p2p-ink-primary flex flex-col selection:bg-p2p-electric/25 selection:text-p2p-navy">
      
      {/* =================================================================== */}
      {/* 1. ZONE 1: FLOATING TRANSLUCENT TOP COMMAND DECK                   */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-40 p2p-glass-top h-16 w-full px-4 sm:px-8 flex items-center justify-between border-b border-p2p-slate/70">
        
        {/* Brand Core Unit: Hex Logo + Live Pulse */}
        <div className="flex items-center gap-4">
          <Link href="/dashboards" className="flex items-center gap-3 group">
            <div className="relative w-8 h-8 transition-transform group-hover:scale-105 duration-200">
              <Image
                src="/p2plogo.png"
                alt="P2P Softwares Logo"
                fill
                priority
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-p2p-navy text-sm uppercase leading-none font-display">
                P2P Softwares
              </span>
              <span className="text-[10px] text-p2p-ink-muted tracking-wider font-mono uppercase mt-0.5">
                Office Suite
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1.5 ml-2 px-2.5 py-0.5 rounded-full bg-blue-50/80 border border-p2p-electric/30">
            <span className="w-1.5 h-1.5 rounded-full bg-p2p-electric animate-pulse" />
            <span className="text-[10px] font-mono font-medium text-p2p-cobalt">
              P2P - PROD
            </span>
          </div>
        </div>

        {/* Global Command Center Search (Spotlight) */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-p2p-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tasks, staff codes (P2P-2026-XXXX), or nodes..."
              className="w-full pl-9 pr-12 py-1.5 rounded-xl bg-white/80 border border-p2p-slate focus:border-p2p-electric focus:ring-1 focus:ring-p2p-electric outline-none text-xs text-p2p-ink-primary transition-all shadow-card-modern placeholder:text-p2p-ink-muted/80 font-sans"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-p2p-ink-muted bg-p2p-frost rounded border border-p2p-slate">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* User Context & Role Pills */}
        <div className="flex items-center gap-3">
          {/* Security Clearance Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-p2p-slate shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-p2p-cobalt" />
            <span className="text-[11px] font-mono font-semibold text-p2p-navy">
              {user?.role || "GUEST"}
            </span>
          </div>

          {/* Notifications Beacon */}
          <button
            aria-label="Notifications"
            className="relative p-2 rounded-xl text-p2p-ink-muted hover:text-p2p-navy hover:bg-white border border-transparent hover:border-p2p-slate transition-all shadow-xs cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-p2p-electric ring-2 ring-white" />
          </button>

          {/* =============================================================== */}
          {/* INTERACTIVE PROFILE CAPSULE & LOGOUT DROPDOWN HUB               */}
          {/* =============================================================== */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileDropdownOpen((prev) => !prev)}
              aria-expanded={profileDropdownOpen}
              className="flex items-center gap-2 pl-2 border-l border-p2p-slate group cursor-pointer focus:outline-none"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-p2p-navy to-p2p-cobalt text-white flex items-center justify-center font-bold text-xs shadow-cobalt-glow border border-p2p-electric/40 group-hover:scale-105 transition-transform">
                {initials}
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-p2p-ink-muted group-hover:text-p2p-navy transition-transform duration-200 ${
                  profileDropdownOpen ? "rotate-180 text-p2p-electric" : ""
                }`}
              />
            </button>

            {/* Profile Dropdown Popover */}
            <AnimatePresence>
              {profileDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute right-0 mt-3 w-72 bg-white rounded-2xl border border-p2p-slate p-3 shadow-dock-elevated z-50 divide-y divide-p2p-slate"
                >
                  {/* Identity Summary Card */}
                  <div className="pb-3 px-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-p2p-frost text-p2p-cobalt border border-p2p-slate font-bold">
                        {userProfile?.employee_code || "P2P-EMPLOYEE"}
                      </span>
                      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Active Node
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-p2p-navy font-display mt-2 line-clamp-1">
                      {userProfile ? `${userProfile.first_name} ${userProfile.last_name}` : "Team Member"}
                    </h4>
                    <p className="text-xs text-p2p-ink-muted font-mono truncate">
                      {userProfile?.email || "employee@p2psoftwares.com"}
                    </p>
                  </div>

                  {/* Actions & Navigation Links */}
                  <div className="py-2 space-y-1">
                    <Link
                      href="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-p2p-ink-primary hover:text-p2p-cobalt hover:bg-p2p-frost transition-colors"
                    >
                      <User className="w-4 h-4 text-p2p-cobalt" />
                      <span>My Profile & Settings</span>
                    </Link>

                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        setIsPasswordModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-p2p-ink-primary hover:text-p2p-cobalt hover:bg-p2p-frost transition-colors text-left cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 text-p2p-cobalt" />
                      <span>Change Password</span>
                    </button>
                  </div>

                  {/* Revoke Session Trigger Button */}
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        setIsRevokeModalOpen(true);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 hover:border-red-200 border border-transparent transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <LogOut className="w-4 h-4" />
                        <span>Revoke Session (Sign Out)</span>
                      </span>
                      <span className="text-[10px] font-mono text-red-400">JTI</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* 2. ZONE 2: CONTEXTUAL SUB-NAV ISLAND (FLUID HEADER CHIPS)          */}
      {/* =================================================================== */}
      <section className="w-full bg-white/70 backdrop-blur-md border-b border-p2p-slate/60 px-4 sm:px-8 py-2.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          
          <div className="flex items-center gap-2 sm:gap-3 flex-nowrap">
            <span className="text-xs font-bold uppercase tracking-wider text-p2p-ink-muted font-mono hidden md:inline-block">
              {currentSection.title}:
            </span>
            
            <div className="flex items-center gap-1.5">
              {currentSection.subItems.map((sub) => {
                const isActive = pathname === sub.href;
                const SubIcon = sub.icon;
                return (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                      isActive
                        ? "bg-p2p-cobalt text-white shadow-sm font-semibold"
                        : "text-p2p-ink-muted hover:text-p2p-navy hover:bg-p2p-frost border border-transparent hover:border-p2p-slate"
                    }`}
                  >
                    <SubIcon
                      className={`w-3.5 h-3.5 ${
                        isActive ? "text-p2p-electric" : "text-p2p-ink-muted"
                      }`}
                    />
                    <span>{sub.title}</span>
                    {sub.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono uppercase ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-p2p-electric/15 text-p2p-navy"
                        }`}
                      >
                        {sub.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-p2p-ink-muted font-mono bg-p2p-frost px-3 py-1 rounded-md border border-p2p-slate/60">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="truncate max-w-[220px]">
              Path: {userProfile?.path || "/root/"}
            </span>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. MAIN PURE WHITE CANVAS (CONTENT PANORAMA)                       */}
      {/* =================================================================== */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-32">
        <div className="w-full bg-white rounded-2xl border border-p2p-slate/80 shadow-card-modern p-6 min-h-[calc(100vh-14rem)]">
          {children}
        </div>
      </main>

      {/* =================================================================== */}
      {/* 4. ZONE 3: ORBITAL FLOATING BOTTOM DOCK WITH POPUP SUB-MENU        */}
      {/* =================================================================== */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center">
        
        {/* Animated Sub-Menu Popover Tray */}
        <AnimatePresence>
          {activeSubMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="mb-3 w-80 sm:w-96 p2p-dock-glass rounded-2xl p-3 shadow-dock-elevated border border-p2p-electric/40 backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 px-2">
                <span className="text-[11px] font-mono tracking-wider uppercase text-p2p-electric font-semibold">
                  {currentSection.title} Navigation
                </span>
                <button
                  onClick={() => setActiveSubMenuOpen(false)}
                  className="text-slate-400 hover:text-white text-xs px-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 gap-1">
                {currentSection.subItems.map((sub) => {
                  const SubIcon = sub.icon;
                  const isCurrent = pathname === sub.href;
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setActiveSubMenuOpen(false)}
                      className={`flex items-start gap-3 p-2 rounded-xl transition-colors ${
                        isCurrent
                          ? "bg-white/15 text-white"
                          : "hover:bg-white/10 text-slate-300 hover:text-white"
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-p2p-navy-surface border border-white/10 text-p2p-electric mt-0.5">
                        <SubIcon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">{sub.title}</span>
                          {sub.badge && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full font-mono uppercase bg-p2p-electric/20 text-p2p-electric">
                              {sub.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 font-light line-clamp-1">
                          {sub.description}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The Main Orbital Pill Dock */}
        <nav
          aria-label="P2P Suite Orbital Dock"
          className="p2p-dock-glass rounded-2xl px-2.5 py-1.5 shadow-dock-elevated flex items-center gap-1 sm:gap-2 transition-all border border-p2p-electric/30"
        >
          {PANEL_NAVIGATION.map((section) => {
            const Icon = section.icon;
            const isSectionActive = activeSectionId === section.id;

            return (
              <button
                key={section.id}
                onClick={() => {
                  if (activeSectionId === section.id) {
                    setActiveSubMenuOpen((prev) => !prev);
                  } else {
                    setActiveSectionId(section.id);
                    setActiveSubMenuOpen(true);
                  }
                }}
                className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group cursor-pointer ${
                  isSectionActive
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isSectionActive ? "text-p2p-electric" : "text-slate-400 group-hover:text-slate-200"
                  }`}
                />
                <span className="hidden sm:inline-block">{section.title}</span>
                
                {/* Active Indicator Underline Dot */}
                {isSectionActive && (
                  <motion.span
                    layoutId="activeDockIndicator"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-p2p-electric shadow-electric-glow"
                  />
                )}
              </button>
            );
          })}

          <div className="w-[1px] h-5 bg-white/20 mx-1 hidden sm:block" />

          {/* Quick Sub-menu Expander Toggle */}
          <button
            onClick={() => setActiveSubMenuOpen((prev) => !prev)}
            aria-label="Toggle Sub-menu"
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                activeSubMenuOpen ? "rotate-180 text-p2p-electric" : ""
              }`}
            />
          </button>
        </nav>
      </div>

      {/* Global Change Password Modal Dialog */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />

      {/* Custom Designed Session Revocation Dialog */}
      <RevokeSessionModal
        isOpen={isRevokeModalOpen}
        isSubmitting={isRevoking}
        onClose={() => setIsRevokeModalOpen(false)}
        onConfirm={handleConfirmRevoke}
      />

    </div>
  );
}