"use client";

import { ServiceRequestForm } from "@/components/forms/service-request-form";
import { PageHeader } from "@/components/portal/ui";

export default function Page() {
  return (
    <div>
      <PageHeader back={{ href: "/portal/investor/requests", label: "Service requests" }} title="New service request" />
      <ServiceRequestForm allowed={["service-request", "complaint"]} />
    </div>
  );
}
