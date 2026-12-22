"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { createContext, useContext, useEffect } from "react";
import { en, vi, type Key } from "@/i18n";
import { loadSettings, saveSettings } from "@/lib/store";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/plan";

const Ctx = createContext<{ t: (k: Key) => string; settings: Settings }>({ t: (k) => en[k], settings: DEFAULT_SETTINGS });
export const useApp = () => useContext(Ctx);

const NAV: [string, Key][] = [["/", "today"], ["/practice", "practice"], ["/writing", "writing"], ["/mistakes", "mistakes"], ["/settings", "settings"]];

export function Shell({ children }: { children: React.ReactNode }) {
  const settings = useLiveQuery(loadSettings, []);
  const path = usePathname();
  const lang = settings?.lang ?? "en";
  const theme = settings?.theme;
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (!theme) return;
    if (theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  const t = (k: Key) => (lang === "vi" ? vi : en)[k];
  if (!settings) return <p className="p-6 text-muted">…</p>;
  return (
    <Ctx.Provider value={{ t, settings }}>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2">
          <Link href="/" className="font-semibold">{t("app")}</Link>
          <button className="btn-quiet" onClick={() => saveSettings({ lang: lang === "en" ? "vi" : "en" })} lang={lang === "en" ? "vi" : "en"}>
            {lang === "en" ? "Tiếng Việt" : "English"}
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 pt-5 pb-28">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {NAV.map(([href, key]) => (
            <li key={href}>
              <Link href={href} aria-current={path === href ? "page" : undefined}
                className="flex min-h-14 items-center justify-center px-1 text-center text-[13px] text-muted aria-[current=page]:font-semibold aria-[current=page]:text-accent">
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Ctx.Provider>
  );
}
