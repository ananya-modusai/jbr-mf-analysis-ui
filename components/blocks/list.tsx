import type { ReactNode } from "react";
import Link from "next/link";

/** A list inside a Card, divided by hairlines. */
export function List({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-gray-200">{children}</ul>;
}

/**
 * One record per row, always 56px: title, one subline, and a fixed-width aside so asides line up down the
 * list. The whole row is the link.
 */
export function ListRow({ href, title, sub, aside }: { href: string; title: string; sub: ReactNode; aside?: ReactNode }) {
  return (
    <li>
      <Link href={href} className="flex h-14 items-center gap-3 px-5 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body font-medium" title={title}>
            {title}
          </span>
          <span className="block truncate text-xs text-gray-500">{sub}</span>
        </span>
        {aside}
      </Link>
    </li>
  );
}
