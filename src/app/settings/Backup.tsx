"use client";
import { useState } from "react";
import { Kao } from "@/components/Pixel";
import { useApp } from "@/components/Shell";
import { Win } from "@/components/ui";
import { exportBackup, restoreBackup } from "@/lib/backup";
import { dayKey } from "@/lib/plan";

export function Backup() {
  const { t } = useApp();
  const [result, setResult] = useState<{ answers: number; essays: number } | "bad">();

  const download = async () => {
    const file = new File([await exportBackup()], `exam-practice-backup-${dayKey(new Date())}.json`, { type: "application/json" });
    // an iPhone web app saves files through the share sheet
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => {});
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  const restore = async (file?: File) => {
    if (file) setResult((await restoreBackup(await file.text())) ?? "bad");
  };

  return (
    <Win file="backup.json" className="space-y-4">
      <h2 className="nb-display text-2xl">{t("backupTitle")}</h2>
      <p className="text-muted">{t("backupText")}</p>
      <button className="btn" onClick={() => void download()}>{t("backupSave")}</button>
      <label className="block">{t("backupRestore")}
        <input type="file" accept=".json,application/json" className="field mt-1" onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {result === "bad" && <p role="alert" className="text-bad">{t("backupBad")}</p>}
      {result && result !== "bad" && <p role="status">{t("backupDone").replace("{a}", String(result.answers)).replace("{e}", String(result.essays))} <Kao>(ﾉ◕ヮ◕)ﾉ</Kao></p>}
    </Win>
  );
}
