"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { createContext, useContext, useEffect } from "react";
import { en, vi, type Key } from "@/i18n";
import { loadSettings, saveSettings } from "@/lib/store";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/plan";
import { Mascot } from "./Mascot";
import { TabBar } from "./TabBar";
import { TodaySkeleton } from "./TodaySkeleton";

const Ctx = createContext<{ t: (k: Key) => string; settings: Settings }>({ t: (k) => en[k], settings: DEFAULT_SETTINGS });
export const useApp = () => useContext(Ctx);

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const settings = useLiveQuery(loadSettings, []);
  const lang = settings?.lang ?? "en";
  const theme = settings?.theme;
  // ask the browser not to clear saved practice when space runs low
  useEffect(() => { void navigator.storage?.persist?.(); }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (!theme) return;
    if (theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  const t = (k: Key) => (lang === "vi" ? vi : en)[k];
  if (!settings) return <main className="mx-auto w-full max-w-4xl px-4 pt-20"><TodaySkeleton /></main>;
  return (
    <Ctx.Provider value={{ t, settings }}>
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-[calc(16px+env(safe-area-inset-top))] pb-4">
        <Link href="/" aria-label={t("app")} className="nb-display flex min-h-11 min-w-11 items-center gap-2 text-2xl">
          <Mascot mood="ready" className="w-12 shrink-0" />
          <span className="truncate md:hidden xl:inline">{t("app")}</span>
        </Link>
        <TabBar t={t} placement="header" />
        <button className="nb-btn nb-press shrink-0 whitespace-nowrap bg-surface text-sm" onClick={() => saveSettings({ lang: lang === "en" ? "vi" : "en" })} lang={lang === "en" ? "vi" : "en"}>
          {lang === "en" ? "Tiếng Việt" : "English"}
        </button>
      </header>
      <main className="mx-auto w-full max-w-4xl px-4 pt-2 pb-36 md:pb-16"><div key={path} className="page-in">{children}</div></main>
      <TabBar t={t} placement="bottom" />
    </Ctx.Provider>
  );
}
