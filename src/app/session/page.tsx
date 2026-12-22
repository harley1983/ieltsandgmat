"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { Runner, type SessionParams } from "./Runner";

function FromQuery() {
  const query = useSearchParams();
  const exam = query.get("exam") === "ielts" ? "ielts" : "gmat";
  const mode = query.get("mode") === "diagnostic" ? "diagnostic" : query.get("mode") === "review" ? "review" : "drill";
  const section = (query.get("section") ?? "quant") as SessionParams["section"];
  const params = useMemo<SessionParams>(() => ({ exam, mode, section }), [exam, mode, section]);
  return <Runner key={`${exam}-${mode}-${section}`} params={params} />;
}

export default function Page() {
  return <Suspense><FromQuery /></Suspense>;
}
