"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ServiceRequestForm } from "@/components/forms/service-request-form";
import { useSession } from "@/components/portal/session";
import { PageHeader } from "@/components/portal/ui";
import type { CaseKind } from "@/lib/cases";
import { tenants } from "@/mocks/data/content";

function Inner() {
  const kind = (useSearchParams().get("kind") as CaseKind | null) ?? undefined;
  const user = useSession();
  const shed = tenants.find((t) => t.id === user.tenantId)?.shedCode;
  return <ServiceRequestForm key={kind} defaultKind={kind} facility={shed ? `Shed ${shed}` : undefined} />;
}

export default function Page() {
  return (
    <div>
      <PageHeader back={{ href: "/portal/tenant/requests", label: "Service requests" }} title="New request" description="Your request is routed to the responsible department and you can follow it in real time." />
      <Suspense>
        <Inner />
      </Suspense>
    </div>
  );
}
