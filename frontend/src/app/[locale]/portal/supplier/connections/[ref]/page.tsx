"use client";

import { useParams } from "next/navigation";
import { CaseDetail } from "@/components/portal/cases";

export default function Page() {
  const { ref } = useParams<{ ref: string }>();
  return <CaseDetail refId={ref} viewer="counterpart" back={{ href: "/portal/supplier/connections", label: "Business connection requests" }} />;
}
