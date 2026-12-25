"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Key } from "@/i18n";

const NAV: [string, Key, string][] = [
  ["/", "today", "M4 11l8-7 8 7v9h-5v-6H9v6H4z"],
  ["/practice", "practice", "M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8z"],
  ["/writing", "writing", "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"],
  ["/mistakes", "mistakes", "M5 12a7 7 0 112 5M5 12V7m0 5h5"],
  ["/settings", "settings", "M4 7h10m4 0h2M4 17h4m4 0h8M16 5v4M10 15v4"],
];

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

/** Pill navigation: in the header on wide screens, a bottom tab bar on phones. */
export function TabBar({ t, placement }: { t: (k: Key) => string; placement: "header" | "bottom" }) {
  const path = usePathname();
  const bottom = placement === "bottom";
  return (
    <nav aria-label={bottom ? "Tabs" : "Main"}
      className={bottom ? "fixed inset-x-0 bottom-0 z-10 border-t-[2.5px] border-edge bg-bg px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] md:hidden" : "hidden md:block"}>
      <ul className={bottom ? "mx-auto grid max-w-lg grid-cols-5 gap-1.5" : "flex gap-2"}>
        {NAV.map(([href, key, d]) => (
          <li key={href} className="min-w-0">
            <Link href={href} aria-current={path === href ? "page" : undefined}
              className={`nb-press flex items-center justify-center border-2 border-edge bg-surface font-mono font-semibold shadow-small aria-[current=page]:bg-yellow aria-[current=page]:text-on-tint ${bottom ? "min-h-14 flex-col gap-0.5 rounded-2xl text-[11px]" : "min-h-11 gap-1.5 rounded-2xl px-3 text-[13px]"}`}>
              <Icon d={d} />
              <span className="max-w-full truncate">{t(key)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
