"use client";

import { ProfilePage } from "@/components/portal/common-pages";
import { Field, Select } from "@/components/portal/ui";

export default function Page() {
  return (
    <ProfilePage
      title="Manufacturer / supplier profile"
      extra={
        <>
          <Field label="Business type" htmlFor="p-bt">
            <Select id="p-bt" options={["Manufacturer", "Supplier", "Manufacturer and supplier", "Buyer"]} defaultValue="Manufacturer" />
          </Field>
          <Field label="Export markets" htmlFor="p-ex">
            <Select id="p-ex" options={["None yet", "East Africa", "Europe", "Middle East", "Asia", "Multiple"]} defaultValue="Europe" />
          </Field>
        </>
      }
    />
  );
}
