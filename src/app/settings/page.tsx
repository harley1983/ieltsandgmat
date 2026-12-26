"use client";
import Link from "next/link";
import { useState } from "react";
import { Backup } from "./Backup";
import { useApp } from "@/components/Shell";
import { PageTitle, Win } from "@/components/ui";
import { Kao } from "@/components/Pixel";
import { importBank } from "@/lib/importer";
import type { Settings } from "@/lib/plan";
import { saveImport, saveSettings } from "@/lib/store";

export default function SettingsPage() {
  const { t, settings } = useApp();
  const [report, setReport] = useState<{ count: number; errors: string[] }>();
  const num = (label: string, value: number, min: number, max: number, step: number, apply: (n: number) => Partial<Settings>) => (
    <label key={label} className="block">{label}
      <input type="number" className="field mt-1" min={min} max={max} step={step} defaultValue={value}
        onBlur={(e) => { const n = Number(e.target.value); if (e.target.value && n >= min && n <= max) void saveSettings(apply(n)); else e.target.value = String(value); }} />
    </label>
  );
  const onFile = async (file?: File) => {
    if (!file) return;
    const { bank, errors } = importBank(await file.text(), file.name);
    await saveImport(bank);
    setReport({ count: bank.questions.length, errors });
  };
  return (
    <div className="space-y-8">
      <PageTitle title={t("settings")} face="(｡•ᴗ•｡)" />
      <Win file="plan.cfg"><section className="grid gap-3 sm:grid-cols-2">
        <h2 className="nb-display mt-2 text-2xl sm:col-span-2">{t("examDates")}</h2>
        {(["ielts", "gmat"] as const).map((exam) => (
          <label key={exam}>{exam.toUpperCase()}
            <input type="date" className="field mt-1" value={settings.examDates[exam]} onChange={(e) => e.target.value && void saveSettings({ examDates: { ...settings.examDates, [exam]: e.target.value } })} />
          </label>
        ))}
        <h2 className="nb-display mt-2 text-2xl sm:col-span-2">{t("targets")}</h2>
        {num("IELTS", settings.targets.ielts, 1, 9, 0.5, (n) => ({ targets: { ...settings.targets, ielts: n } }))}
        {num("GMAT", settings.targets.gmat, 205, 805, 10, (n) => ({ targets: { ...settings.targets, gmat: n } }))}
        <h2 className="nb-display mt-2 text-2xl sm:col-span-2">{t("minutesDay")}</h2>
        {num(t("weekday"), settings.minutes.weekday, 30, 600, 5, (n) => ({ minutes: { ...settings.minutes, weekday: n } }))}
        {num(t("weekend"), settings.minutes.weekend, 30, 600, 5, (n) => ({ minutes: { ...settings.minutes, weekend: n } }))}
        <h2 className="nb-display mt-2 text-2xl sm:col-span-2">{t("lastBands")}</h2>
        {(["listening", "reading", "writing", "speaking"] as const).map((s) => num(t(s), settings.last[s], 0, 9, 0.5, (n) => ({ last: { ...settings.last, [s]: n } })))}
      </section></Win>
      <Win file="display.cfg"><section className="grid gap-3 sm:grid-cols-2">
        <label>{t("language")}
          <select className="field mt-1" value={settings.lang} onChange={(e) => void saveSettings({ lang: e.target.value as Settings["lang"] })}>
            <option value="en">English</option><option value="vi">Tiếng Việt</option>
          </select></label>
        <label>{t("theme")}
          <select className="field mt-1" value={settings.theme} onChange={(e) => void saveSettings({ theme: e.target.value as Settings["theme"] })}>
            <option value="system">{t("system")}</option><option value="light">{t("light")}</option><option value="dark">{t("dark")}</option>
          </select></label>
      </section></Win>
      <Backup />
      <Win file="import.csv"><section className="space-y-3">
        <h2 className="nb-display text-2xl">{t("importTitle")}</h2>
        <p className="text-muted">{t("importText")}</p>
        <input type="file" accept=".csv,.json" className="field" aria-label={t("importTitle")} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
        {report && (
          <div role="status">
            <p>{report.count} {t("imported")} <Kao>(ﾉ◕ヮ◕)ﾉ</Kao></p>
            {report.errors.length > 0 && <><p className="font-semibold text-bad">{t("skipped")}</p><ul className="list-disc pl-5">{report.errors.slice(0, 10).map((e) => <li key={e}>{e}</li>)}</ul></>}
          </div>
        )}
      </section></Win>
      <Link className="btn-secondary" href="/resources">{t("resources")}</Link>
    </div>
  );
}
