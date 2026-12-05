"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as RadixDialog from "@radix-ui/react-dialog";
import { FileText, Inbox, LayoutGrid, Menu, Send, ShieldBan, Users, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { overlayClasses } from "@/components/ui/dialog";
import { ICON } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";
import type { AuthUser } from "@/lib/auth/require";
import type { Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { QuotaCard, type Quota } from "./quota-card";
import { ThemeToggle } from "./theme-toggle";

type NavItem = { href: string; label: string; Icon: LucideIcon };

const MAIN: NavItem[] = [
  { href: "/", label: "Overview", Icon: LayoutGrid },
  { href: "/campaigns", label: "Campaigns", Icon: Send },
  { href: "/contacts", label: "Contacts", Icon: Users },
  { href: "/templates", label: "Templates", Icon: FileText },
];
const ADMIN: NavItem[] = [
  { href: "/admin/mailboxes", label: "Mailboxes", Icon: Inbox },
  { href: "/admin/suppressions", label: "Suppressions", Icon: ShieldBan },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** True between 768 and 1023px, where the sidebar collapses to a 56px icon rail. */
function useRail() {
  const [rail, setRail] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (max-width: 1023.98px)");
    const update = () => setRail(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return rail;
}

/** Brand mark. The logo is for dark surfaces; in light theme it sits on the dark brand tile. */
function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Vigor Outreach home"
      className="focus-ring inline-flex shrink-0 rounded-md light:bg-brand-tile light:px-2 light:py-1"
    >
      <Image
        src="/brand/vigor-logo-dark.png"
        alt="Vigor Launchpad"
        width={compact ? 46 : 92}
        height={compact ? 25 : 50}
        priority
      />
    </Link>
  );
}

function NavLink({ item, pathname, rail, onNavigate }: { item: NavItem; pathname: string; rail: boolean; onNavigate?: () => void }) {
  const active = isActive(pathname, item.href);
  const link = (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "focus-ring relative flex h-9 items-center gap-3 rounded-md px-3 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-text",
        "active-nav:bg-accent-subtle active-nav:text-text",
        "active-nav:before:absolute active-nav:before:inset-y-2 active-nav:before:left-0 active-nav:before:w-0.5 active-nav:before:rounded-sm active-nav:before:bg-accent-text",
        rail && "justify-center px-0",
      )}
    >
      <item.Icon {...ICON} className={cn("shrink-0", active && "text-accent-text")} />
      <span className={cn(rail && "sr-only")}>{item.label}</span>
    </Link>
  );
  return rail ? (
    <Tooltip content={item.label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

function initials(email: string) {
  return email.slice(0, 1).toUpperCase();
}

interface SidebarProps {
  user: AuthUser;
  quota: Quota;
  theme: Theme;
}

function SidebarBody({ user, quota, theme, rail, onNavigate }: SidebarProps & { rail: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const adminId = React.useId();
  return (
    <div className="flex h-full flex-col gap-6">
      <nav aria-label="Main" className="flex flex-col gap-6">
        <ul className="flex flex-col gap-0.5">
          {MAIN.map((item) => (
            <li key={item.href}>
              <NavLink item={item} pathname={pathname} rail={rail} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
        {user.role === "admin" && (
          <div className="flex flex-col gap-1">
            <p className={cn("px-3 text-xs text-faint", rail && "sr-only")} id={adminId}>
              Admin
            </p>
            {rail && <span aria-hidden className="mx-3 h-px bg-border" />}
            <ul aria-labelledby={adminId} className="flex flex-col gap-0.5">
              {ADMIN.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} pathname={pathname} rail={rail} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        {!rail && <QuotaCard quota={quota} />}
        <div className={cn("flex items-center gap-3", rail ? "flex-col" : "px-1")}>
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-surface-3 text-xs text-text"
          >
            {initials(user.email)}
          </span>
          <div className={cn("flex min-w-0 flex-1 flex-col", rail && "sr-only")}>
            <span className="truncate text-sm text-text" title={user.email}>
              {user.email}
            </span>
            <span className="text-xs font-normal text-faint">{user.role === "admin" ? "Admin" : "Rep"}</span>
          </div>
          <ThemeToggle initial={theme} />
        </div>
      </div>
    </div>
  );
}

/** Fixed 232px sidebar ≥1024px, 56px icon rail 768–1023px, top bar + menu sheet <768px. */
export function Sidebar(props: SidebarProps) {
  const rail = useRail();
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-14 flex-col gap-8 border-r border-border bg-surface-1 px-2 py-4 md:flex lg:w-58 lg:px-4 lg:py-6">
        <div className={cn("flex", rail ? "justify-center" : "px-1")}>
          <Logo compact={rail} />
        </div>
        <SidebarBody {...props} rail={rail} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface-1 px-4 md:hidden">
        <Logo compact />
        <RadixDialog.Root open={open} onOpenChange={setOpen}>
          <RadixDialog.Trigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu {...ICON} />
            </Button>
          </RadixDialog.Trigger>
          <RadixDialog.Portal>
            <RadixDialog.Overlay className={overlayClasses} />
            <RadixDialog.Content className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-full flex-col gap-8 bg-surface-1 px-4 py-6 shadow-dialog state-open:animate-sheet-in focus:outline-none">
              <RadixDialog.Title className="sr-only">Menu</RadixDialog.Title>
              <div className="flex items-center justify-between px-1">
                <Logo />
                <RadixDialog.Close asChild>
                  <Button variant="ghost" size="icon" aria-label="Close menu">
                    <X {...ICON} />
                  </Button>
                </RadixDialog.Close>
              </div>
              <SidebarBody {...props} rail={false} onNavigate={() => setOpen(false)} />
            </RadixDialog.Content>
          </RadixDialog.Portal>
        </RadixDialog.Root>
      </header>
    </>
  );
}
