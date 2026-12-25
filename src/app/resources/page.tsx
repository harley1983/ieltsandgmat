"use client";
import { useApp } from "@/components/Shell";

const LINKS: [string, [string, string][]][] = [
  ["GMAT", [
    ["GMAT Official Starter Kit and Practice Exams 1 & 2 (mba.com)", "https://www.mba.com/exam-prep/gmat-official-starter-kit-practice-exams-1-and-2-free"],
    ["Prep for the GMAT exam (mba.com)", "https://www.mba.com/exams/gmat-exam/prep-for-the-exam"],
  ]],
  ["IELTS Academic", [
    ["Official sample test questions (ielts.org)", "https://ielts.org/take-a-test/preparation-resources/sample-test-questions"],
    ["Writing band descriptors (ielts.org)", "https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf"],
    ["How IELTS is assessed (British Council)", "https://takeielts.britishcouncil.org/results/how-is-ielts-assessed"],
    ["Free practice tests (IDP)", "https://ielts.idp.com/prepare/article-free-practice-tests"],
  ]],
];

export default function Resources() {
  const { t } = useApp();
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold">{t("resources")}</h1><p className="text-muted">{t("resourcesIntro")}</p></div>
      {LINKS.map(([exam, links]) => (
        <section key={exam}><h2 className="font-semibold">{exam}</h2>
          <ul className="divide-y divide-line">{links.map(([label, href]) => <li key={href}><a className="block py-3 text-accent underline" href={href} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
        </section>
      ))}
    </div>
  );
}
