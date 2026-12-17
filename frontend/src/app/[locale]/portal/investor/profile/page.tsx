"use client";

import { ProfilePage } from "@/components/portal/common-pages";
import { Field, Select } from "@/components/portal/ui";
import { sectors } from "@/mocks/data/sectors";

export default function Page() {
  return (
    <ProfilePage
      title="Investor profile"
      extra={
        <Field label="Sectors of interest" htmlFor="p-sec" className="sm:col-span-2">
          <Select id="p-sec" options={sectors.map((s) => s.name.en)} defaultValue={sectors[0].name.en} />
        </Field>
      }
    />
  );
}
