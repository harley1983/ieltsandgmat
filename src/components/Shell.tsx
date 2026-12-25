"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { createContext, useContext, useEffect } from "react";
import { en, vi, type Key } from "@/i18n";
import { loadSettings, saveSettings } from "@/lib/store";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/plan";
import { TabBar } from "./TabBar";
import { TodaySkeleton } from "./TodaySkeleton";

const Ctx = createContext<{ t: (k: Key) => string; settings: Settings }>({ t: (k) => en[k], settings: DEFAULT_SETTINGS });
export const useApp = () => useContext(Ctx);

export function Shell({ children }: { children: React.ReactNode }) {
  const settings = useLiveQuery(loadSettings, []);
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
  if (!settings) return <main className="mx-auto w-full max-w-4xl px-4 pt-20"><TodaySkeleton /></main>;
  return (
    <Ctx.Provider value={{ t, settings }}>
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-[calc(16px+env(safe-area-inset-top))] pb-4">
        <Link href="/" aria-label={t("app")} className="nb-display flex min-w-0 items-center gap-2 text-2xl">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl border-[2.5px] border-edge bg-yellow shadow-small"><svg viewBox="0 0 24 24" className="size-6 text-on-tint" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h4l3-7 4 14 3-7h4" /></svg></span>
          <span className="truncate md:hidden xl:inline">{t("app")}</span>
        </Link>
        <TabBar t={t} placement="header" />
        <button className="nb-btn nb-press shrink-0 whitespace-nowrap bg-surface text-sm" onClick={() => saveSettings({ lang: lang === "en" ? "vi" : "en" })} lang={lang === "en" ? "vi" : "en"}>
          {lang === "en" ? "Tiếng Việt" : "English"}
        </button>
      </header>
      <main className="mx-auto w-full max-w-4xl px-4 pt-2 pb-32 md:pb-16">{children}</main>
      <TabBar t={t} placement="bottom" />
    </Ctx.Provider>
  );
}
