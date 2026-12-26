"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Key } from "@/i18n";
import { PixelIcon, type IconName } from "./Pixel";

const NAV: [string, Key, IconName][] = [
  ["/", "today", "home"],
  ["/practice", "practice", "target"],
  ["/writing", "writing", "pencil"],
  ["/mistakes", "mistakes", "loop"],
  ["/settings", "settings", "sliders"],
];

/** Block navigation: in the header on wide screens, a bottom tab bar on phones. */
export function TabBar({ t, placement }: { t: (k: Key) => string; placement: "header" | "bottom" }) {
  const path = usePathname();
  const bottom = placement === "bottom";
  return (
    <nav aria-label={bottom ? "Tabs" : "Main"}
      className={bottom ? "fixed inset-x-0 bottom-0 z-10 border-t-[3px] border-edge bg-bg px-2 pt-3 pb-[calc(8px+env(safe-area-inset-bottom))] md:hidden" : "hidden md:block"}>
      <ul className={bottom ? "mx-auto grid max-w-lg grid-cols-5 gap-2" : "flex gap-3"}>
        {NAV.map(([href, key, icon]) => (
          <li key={href} className="min-w-0">
            <Link href={href} aria-current={path === href ? "page" : undefined}
              className={`nb-press flex items-center justify-center border-[3px] border-edge bg-surface font-display shadow-small aria-[current=page]:bg-yellow aria-[current=page]:text-on-tint ${bottom ? "min-h-14 flex-col gap-0.5 text-base leading-none aria-[current=page]:-translate-y-1.5 aria-[current=page]:shadow-hard" : "min-h-11 gap-2 px-3 text-lg"}`}>
              <PixelIcon name={icon} />
              <span className="max-w-full truncate">{t(key)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
