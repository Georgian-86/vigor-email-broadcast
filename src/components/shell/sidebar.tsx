"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as RadixDialog from "@radix-ui/react-dialog";
import { FileText, House, Inbox, LogOut, Menu, Send, ShieldBan, Users, X, type LucideIcon } from "lucide-react";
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
  { href: "/", label: "Home", Icon: House },
  { href: "/campaigns", label: "Campaigns", Icon: Send },
  { href: "/contacts", label: "Contacts", Icon: Users },
  { href: "/templates", label: "Templates", Icon: FileText },
];
const ADMIN: NavItem[] = [
  { href: "/admin/mailboxes", label: "Mailboxes", Icon: Inbox },
  { href: "/admin/suppressions", label: "Do-not-email list", Icon: ShieldBan },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

const LOGO_SIZE = { full: [92, 50], bar: [46, 25], rail: [35, 19] } as const;

/**
 * Brand mark. The logo is for dark surfaces; in light theme it sits on the dark brand tile.
 * The rail size plus its tile padding stays inside the rail's 40px content box.
 */
function Logo({ size = "full", className }: { size?: keyof typeof LOGO_SIZE; className?: string }) {
  const [width, height] = LOGO_SIZE[size];
  return (
    <Link
      href="/"
      aria-label="Vigor Outreach home"
      // The phone bar's logo is a 44px touch target; the tile keeps its size inside it.
      className={cn("focus-ring inline-flex shrink-0 items-center rounded-md", size === "bar" && "min-h-11 min-w-11", className)}
    >
      <span
        className={cn("inline-flex rounded-md light:bg-brand-tile", size === "rail" ? "light:p-0.5" : "light:px-2 light:py-1")}
      >
        <Image src="/brand/vigor-logo-dark.png" alt="Vigor Launchpad" width={width} height={height} priority />
      </span>
    </Link>
  );
}

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate?: () => void }) {
  const active = isActive(pathname, item.href);
  // Collapse to the icon rail is CSS-only (md:max-lg:), so server HTML and first paint are right.
  // The tooltip names the item where only the icon shows; elsewhere its content is display:none.
  // max-md (not max-sm) on purpose: below md these links live in the phone/tablet menu sheet, so
  // they are touch targets there (44px, simple UI Task 5); from md up the sidebar keeps 36px.
  return (
    <Tooltip content={item.label} side="right" contentClassName="max-md:hidden lg:hidden">
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={cn(
          "focus-ring relative flex h-9 max-md:h-11 items-center gap-3 rounded-md px-3 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-text md:max-lg:justify-center md:max-lg:px-0",
          "active-nav:bg-accent-subtle active-nav:text-text",
          "active-nav:before:absolute active-nav:before:inset-y-2 active-nav:before:left-0 active-nav:before:w-0.5 active-nav:before:rounded-sm active-nav:before:bg-accent-text",
        )}
      >
        <item.Icon {...ICON} className={cn("shrink-0", active && "text-accent-text")} />
        <span className="md:max-lg:sr-only">{item.label}</span>
      </Link>
    </Tooltip>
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

function SidebarBody({ user, quota, theme, onNavigate }: SidebarProps & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const adminId = React.useId();
  return (
    <div className="flex h-full flex-col gap-6">
      <nav aria-label="Main" className="flex flex-col gap-6">
        <ul className="flex flex-col gap-0.5">
          {MAIN.map((item) => (
            <li key={item.href}>
              <NavLink item={item} pathname={pathname} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
        {user.role === "admin" && (
          <div className="flex flex-col gap-1">
            <p className="px-3 text-xs text-faint md:max-lg:sr-only" id={adminId}>
              Admin
            </p>
            <span aria-hidden className="mx-3 hidden h-px bg-border md:max-lg:block" />
            <ul aria-labelledby={adminId} className="flex flex-col gap-0.5">
              {ADMIN.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} pathname={pathname} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="md:max-lg:hidden">
          <QuotaCard quota={quota} />
        </div>
        <div className="flex items-center gap-3 px-1 md:max-lg:flex-col md:max-lg:px-0">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-surface-3 text-xs text-text"
          >
            {initials(user.email)}
          </span>
          <div className="flex min-w-0 flex-1 flex-col md:max-lg:sr-only">
            <span className="truncate text-sm text-text" title={user.email}>
              {user.email}
            </span>
            <span className="text-xs font-normal text-faint">{user.role === "admin" ? "Admin" : "Rep"}</span>
          </div>
          <ThemeToggle initial={theme} />
          <form action="/auth/signout" method="post">
            <Tooltip content="Sign out">
              <Button type="submit" variant="ghost" size="icon-sm" aria-label="Sign out">
                <LogOut {...ICON} />
              </Button>
            </Tooltip>
          </form>
        </div>
      </div>
    </div>
  );
}

/** Fixed 232px sidebar ≥1024px, 56px icon rail 768–1023px, top bar + menu sheet <768px. */
export function Sidebar(props: SidebarProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-14 flex-col gap-8 border-r border-border bg-surface-1 px-2 py-4 md:flex lg:w-58 lg:px-4 lg:py-6">
        <div className="flex px-1 md:max-lg:justify-center md:max-lg:px-0">
          <Logo size="rail" className="lg:hidden" />
          <Logo className="max-lg:hidden" />
        </div>
        <SidebarBody {...props} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface-1 px-4 md:hidden">
        <Logo size="bar" />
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
              <SidebarBody {...props} onNavigate={() => setOpen(false)} />
            </RadixDialog.Content>
          </RadixDialog.Portal>
        </RadixDialog.Root>
      </header>
    </>
  );
}
