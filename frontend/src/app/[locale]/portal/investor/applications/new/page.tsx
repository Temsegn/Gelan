"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ApplicationWizard } from "@/components/forms/application-wizard";
import { PageHeader, Skeleton } from "@/components/portal/ui";
import { useDB } from "@/lib/db/store";

function Inner() {
  const draft = useSearchParams().get("draft") ?? undefined;
  const db = useDB();
  if (!db) return <Skeleton />;
  return <ApplicationWizard key={draft} draftRef={draft} />;
}

export default function Page() {
  return (
    <div>
      <PageHeader back={{ href: "/portal/investor/applications", label: "Applications" }} title="Investment application" description="Complete each step. You can save a draft at any time and return later." />
      <Suspense>
        <Inner />
      </Suspense>
    </div>
  );
}
