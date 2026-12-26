"use client";
import Link from "next/link";
import { useApp } from "@/components/Shell";
import { PageTitle, Win } from "@/components/ui";

export default function Practice() {
  const { t } = useApp();
  const link = (href: string, label: string) => (
    <li key={href}><Link href={href} className="row-link"><span>{label}</span><span aria-hidden className="nb-display text-2xl">&gt;</span></Link></li>
  );
  return (
    <div className="space-y-8">
      <PageTitle title={t("drill")} face="(ง •̀_•́)ง">{t("drillText")}</PageTitle>
      <section><Win file="gmat.exe" className="p-0!"><h2 className="sr-only">GMAT</h2>
        <ul className="row-list">
          {(["quant", "verbal", "data"] as const).map((s) => link(`/session?exam=gmat&section=${s}`, t(s)))}
          {link("/session?exam=gmat&mode=diagnostic", t("diagnostic"))}
          {link("/learn", t("learn"))}
        </ul></Win></section>
      <section><Win file="ielts.exe" className="p-0!"><h2 className="sr-only">IELTS Academic</h2>
        <ul className="row-list">
          {(["listening", "reading"] as const).map((s) => link(`/session?exam=ielts&section=${s}`, t(s)))}
          {link("/writing", t("writing"))}
        </ul></Win></section>
      <Link className="btn-secondary" href="/resources">{t("resources")}</Link>
    </div>
  );
}
