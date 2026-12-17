"use client";

import { FeatureMap } from "@/components/demo/feature-map";
import { PageHeader } from "@/components/portal/ui";

export default function Page() {
  return (
    <div>
      <PageHeader title="All features" description="Every portal and module. Portal links sign you in with the role that uses them." />
      <FeatureMap compact />
    </div>
  );
}
