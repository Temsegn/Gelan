"use client";

import { InquiryForm } from "@/components/forms/inquiry-form";
import { useSession } from "@/components/portal/session";
import { PageHeader } from "@/components/portal/ui";

export default function Page() {
  const user = useSession();
  return (
    <div>
      <PageHeader back={{ href: "/portal/investor/inquiries", label: "Inquiries" }} title="New investment inquiry" description="Tell the investment office about your project. You will receive a reference number to track the response." />
      <InquiryForm owner={{ id: user.id, name: user.name, email: user.email, org: user.org }} onDoneHref={(ref) => `/portal/investor/inquiries/${ref}`} />
    </div>
  );
}
