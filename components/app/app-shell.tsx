"use client";

import { useState, type ReactNode } from "react";
import { Montserrat } from "next/font/google";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, PanelLeft, UserRound } from "lucide-react";
import { Dialog } from "radix-ui";
import { CURRENT_USER, NAV } from "@/components/app/nav";
import { ToastProvider } from "@/components/blocks/feedback";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const wordmark = Montserrat({ subsets: ["latin"], weight: "800", display: "swap" });

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

function SidebarContent({ collapsed, onToggle, onNavigate }: { collapsed: boolean; onToggle?: () => void; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col bg-gray-50">
      <div className={cn("flex h-14 shrink-0 items-center border-b border-gray-200", collapsed ? "justify-center" : "justify-between pr-3 pl-5")}>
        {!collapsed && <span className={cn("text-lg leading-none text-blue-700", wordmark.className)}>modus ai</span>}
        {onToggle && (
          <Button variant="ghost" size="icon" onClick={onToggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <PanelLeft />
          </Button>
        )}
      </div>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
        {NAV.map(({ group, items }) => (
          <div key={group} className="flex flex-col gap-0.5">
            {!collapsed && <p className="flex h-8 items-center px-2 text-xs font-medium text-gray-500">{group}</p>}
            {items.map(({ label, href, icon: Icon }) => {
              const active = isActive(pathname, href);
              const link = (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? label : undefined}
                  className={cn(
                    "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors",
                    collapsed && "justify-center",
                    active ? "bg-gray-100 font-medium text-gray-900 inset-ring inset-ring-gray-200" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
              return collapsed ? (
                <Tooltip key={href} content={label} side="right">
                  {link}
                </Tooltip>
              ) : (
                link
              );
            })}
          </div>
        ))}
      </nav>
      <div className={cn("flex h-16 shrink-0 items-center gap-3 border-t border-gray-200", collapsed ? "justify-center" : "px-5")}>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-600">
          <UserRound className="size-4" />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{CURRENT_USER.name}</span>
            <span className="block truncate text-xs text-gray-500">{CURRENT_USER.role}</span>
          </span>
        )}
      </div>
    </div>
  );
}

function Breadcrumb() {
  const pathname = usePathname();
  for (const { group, items } of NAV) {
    const item = items.find((i) => isActive(pathname, i.href));
    if (item) {
      return (
        <div className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
          <span className="truncate text-gray-500">{group}</span>
          <ChevronRight aria-hidden className="size-4 shrink-0 text-gray-400" />
          {/* On a record's own page, this is the way back to its list. */}
          {pathname === item.href ? (
            <span className="truncate">{item.label}</span>
          ) : (
            <Link href={item.href} className="truncate rounded-xs transition-colors hover:text-blue-700 hover:underline">
              {item.label}
            </Link>
          )}
        </div>
      );
    }
  }
  return null;
}

/** Sidebar, top bar and the grey frame. Pages render a <Page> inside it. */
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <ToastProvider>
      <div className="flex h-dvh">
        <aside className={cn("hidden shrink-0 border-r border-gray-200 transition-[width] duration-200 md:block", collapsed ? "w-14" : "w-64")}>
          <SidebarContent collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-gray-200 px-4 md:px-6">
            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
              <Dialog.Trigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden">
                  <Menu />
                </Button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 md:hidden" />
                <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-gray-200 shadow-panel md:hidden">
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <SidebarContent collapsed={false} onNavigate={() => setMenuOpen(false)} />
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
            <Breadcrumb />
          </div>
          <main className="flex min-h-0 flex-1 flex-col bg-gray-50 p-2 md:p-4">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
