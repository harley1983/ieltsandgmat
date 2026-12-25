"use client";
import Link from "next/link";
import { useApp } from "@/components/Shell";

export default function Practice() {
  const { t } = useApp();
  const link = (href: string, label: string) => (
    <li key={href}><Link href={href} className="flex min-h-14 items-center justify-between py-2 hover:bg-surface"><span>{label}</span><span aria-hidden className="text-muted">→</span></Link></li>
  );
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold">{t("drill")}</h1><p className="text-muted">{t("drillText")}</p></div>
      <section><h2 className="font-semibold">GMAT</h2>
        <ul className="divide-y divide-line">
          {(["quant", "verbal", "data"] as const).map((s) => link(`/session?exam=gmat&section=${s}`, t(s)))}
          {link("/session?exam=gmat&mode=diagnostic", t("diagnostic"))}
          {link("/learn", t("learn"))}
        </ul></section>
      <section><h2 className="font-semibold">IELTS Academic</h2>
        <ul className="divide-y divide-line">
          {(["listening", "reading"] as const).map((s) => link(`/session?exam=ielts&section=${s}`, t(s)))}
          {link("/writing", t("writing"))}
        </ul></section>
      <Link className="inline-block py-2 text-accent underline" href="/resources">{t("resources")}</Link>
    </div>
  );
}
