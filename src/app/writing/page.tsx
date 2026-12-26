"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useApp } from "@/components/Shell";
import { TodaySkeleton } from "@/components/TodaySkeleton";
import { PageTitle } from "@/components/ui";
import { loadBank } from "@/lib/store";
import { Editor } from "./Editor";

function Writing() {
  const { t } = useApp();
  const router = useRouter();
  const task = useSearchParams().get("task") === "1" ? 1 : 2;
  const bank = useLiveQuery(loadBank, []);
  const [picked, setPicked] = useState<string>();
  if (!bank) return <TodaySkeleton />;
  const list = bank.questions.filter((q) => q.type === "essay" && q.task === task);
  const q = list.find((x) => x.id === picked) ?? list[0];
  return (
    <div className="space-y-6">
      <PageTitle title={t("writing")} face="(づ ᴗ _ᴗ)づ" />
      <div className="flex flex-wrap gap-3">
        {([1, 2] as const).map((n) => <button key={n} className={n === task ? "btn" : "btn-secondary"} aria-pressed={n === task} onClick={() => { setPicked(undefined); router.replace(`/writing?task=${n}`); }}>{t(n === 1 ? "task1" : "task2")}</button>)}
      </div>
      <select className="field" aria-label={t("writing")} value={q.id} onChange={(e) => setPicked(e.target.value)}>
        {list.map((x, i) => <option key={x.id} value={x.id}>{i + 1}. {x.topic}</option>)}
      </select>
      <Editor key={q.id} question={q} passage={q.passageId ? bank.passages[q.passageId] : undefined} />
    </div>
  );
}

export default function Page() {
  return <Suspense><Writing /></Suspense>;
}
