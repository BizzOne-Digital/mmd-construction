"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Building2,
  ClipboardList,
  FileText,
  FolderKanban,
  Globe,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  UserCircle,
  Users,
  Wrench,
  X,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/Logo";
import { ConfirmProvider, SkeletonRows } from "@/components/ui/kit";
import { api } from "@/lib/client-api";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const ADMIN_NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }] },
  {
    group: "Website",
    items: [
      { href: "/admin/pages", label: "Pages", icon: Globe },
      { href: "/admin/services", label: "Services", icon: Wrench },
      { href: "/admin/projects", label: "Portfolio", icon: Building2 },
      { href: "/admin/media", label: "Media Library", icon: Images },
    ],
  },
  { group: "Leads", items: [{ href: "/admin/inquiries", label: "Inquiries", icon: Inbox }] },
  {
    group: "Trade Portal",
    items: [
      { href: "/admin/customers", label: "Trades", icon: Users },
      { href: "/admin/customer-projects", label: "Tenders & Bids", icon: FolderKanban },
      { href: "/admin/documents", label: "Tender Documents", icon: FileText },
      { href: "/admin/messages", label: "Tender Q&A", icon: MessageSquare },
    ],
  },
  {
    group: "Account",
    items: [
      { href: "/admin/settings", label: "Settings", icon: Settings },
      { href: "/admin/profile", label: "My Profile", icon: UserCircle },
    ],
  },
];

const PORTAL_NAV: { group: string; items: NavItem[] }[] = [
  {
    group: "My Portal",
    items: [
      { href: "/portal", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/portal/projects", label: "Tenders", icon: ClipboardList },
      { href: "/portal/documents", label: "Tender Documents", icon: FileText },
      { href: "/portal/messages", label: "Tender Q&A", icon: MessageSquare },
      { href: "/portal/profile", label: "My Profile", icon: UserCircle },
    ],
  },
];

const UserCtx = createContext<SessionUser | null>(null);
export const useSessionUser = () => useContext(UserCtx)!;

export function DashboardShell({ portal, children }: { portal: "admin" | "customer"; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [mobile, setMobile] = useState(false);
  const nav = portal === "admin" ? ADMIN_NAV : PORTAL_NAV;
  const login = portal === "admin" ? "/admin/login" : "/portal/login";

  useEffect(() => {
    let cancelled = false;
    api<{ user: SessionUser | null }>("/api/auth/session")
      .then(({ user }) => {
        if (cancelled) return;
        if (!user || user.role !== portal) router.replace(`${login}?next=${encodeURIComponent(pathname)}`);
        else setUser(user);
      })
      .catch(() => router.replace(login));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile sidebar after navigation
  useEffect(() => setMobile(false), [pathname]);

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      toast.success("Signed out");
      router.replace(login);
    }
  }

  const isActive = (i: NavItem) => (i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(i.href + "/"));

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-deep text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href={portal === "admin" ? "/admin" : "/portal"}>
          <Logo variant="light" className="h-10 w-[150px]" />
        </Link>
        <button type="button" onClick={() => setMobile(false)} className="rounded p-1.5 text-slate-300 hover:bg-white/10 lg:hidden" aria-label="Close navigation">
          <X className="size-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label={portal === "admin" ? "Admin" : "Portal"}>
        {nav.map((g) => (
          <div key={g.group}>
            <p className="px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">{g.group}</p>
            <ul className="mt-2 space-y-0.5">
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={isActive(i) ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition",
                      isActive(i) ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white",
                    )}
                  >
                    {isActive(i) && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-brand-red" />}
                    <i.icon className="size-[18px]" />
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-4" /> View website
        </Link>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-white/5 hover:text-white">
          <LogOut className="size-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <ConfirmProvider>
      <div className="min-h-dvh bg-mist">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>
        <AnimatePresence>
          {mobile && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-navy-dark/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />
              <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 lg:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.25 }}>
                {sidebar}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
        <div className="lg:pl-64">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
            <button type="button" onClick={() => setMobile(true)} className="rounded-md p-2 text-navy hover:bg-mist lg:hidden" aria-label="Open navigation">
              <Menu className="size-5" />
            </button>
            <p className="hidden text-sm text-muted sm:block">{portal === "admin" ? "MMD Construction · Administration" : "MMD Construction · Trade Portal"}</p>
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">{user.name}</p>
                    <p className="text-xs text-muted">{portal === "admin" ? "Administrator" : user.companyName || "Trade"}</p>
                  </div>
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white">
                    {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                  </span>
                </>
              ) : (
                <div className="skeleton h-9 w-40" />
              )}
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
            {user ? <UserCtx.Provider value={user}>{children}</UserCtx.Provider> : <SkeletonRows rows={6} />}
          </main>
        </div>
      </div>
    </ConfirmProvider>
  );
}
