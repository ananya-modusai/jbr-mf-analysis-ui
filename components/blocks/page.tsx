import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The white sheet every page sits on. Pass `tabs` (a Tabs element) to pin a tab strip above the scrolling
 * content. The sheet scrolls, the frame around it does not.
 */
export function Page({ tabs, children }: { tabs?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      {tabs && (
        <div className="shrink-0 border-b border-gray-200">
          <div className="mx-auto w-full max-w-[1440px] px-4 md:px-6">{tabs}</div>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 pt-6 pb-8 md:px-6">{children}</div>
      </div>
    </div>
  );
}

/** Page title on a hairline, with at most one primary action on the right. */
export function PageHeader({ title, meta, actions }: { title: string; meta?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-gray-200 pb-3">
      <h1 className="text-2xl font-medium">{title}</h1>
      <div className="flex flex-wrap items-center gap-3">
        {meta && <div className="text-xs whitespace-nowrap text-gray-500">{meta}</div>}
        {actions}
      </div>
    </header>
  );
}

/** A titled card. Content supplies its own padding, so tables and lists can run edge to edge. */
export function Card({
  title,
  sub,
  action,
  children,
  className,
}: {
  title: string;
  sub?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white", className)}>
      <div className="flex min-h-12 items-center justify-between gap-3 px-5 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-medium">{title}</h2>
          {sub && <p className="mt-0.5 text-xs text-gray-500">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="flex flex-1 flex-col border-t border-gray-200">{children}</div>
    </section>
  );
}
