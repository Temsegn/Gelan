"use client";

import { Link } from "@/i18n/navigation";
import { useSession } from "@/components/portal/session";
import { DL, PageHeader, Panel } from "@/components/portal/ui";

export default function Page() {
  const user = useSession();
  return (
    <div>
      <PageHeader title="HR information" description="Your employment record and HR policies. Contact HR to correct any information." />
      <p className="mb-6 border-l-2 border-info bg-info/5 px-5 py-3 text-[14px]">Payroll and full HR records will be available when the HR management system is integrated, subject to approved scope.</p>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Employment">
          <DL items={[{ label: "Name", value: user.name }, { label: "Employee ID", value: `GGIP-${user.id.slice(2).toUpperCase()}` }, { label: "Position", value: user.title }, { label: "Department", value: user.department }, { label: "Employment type", value: "Permanent" }, { label: "Start date", value: "1 September 2022" }, { label: "Line manager", value: "Mekdes Tadesse" }, { label: "Work location", value: "Administration Building" }]} />
        </Panel>
        <Panel title="Policies and guidance">
          <ul className="divide-y divide-rule text-[14px]">
            {["Code of conduct", "Leave policy 2027", "Working hours and overtime", "Travel and per diem", "Health and safety", "Grievance procedure"].map((p) => (
              <li key={p} className="flex justify-between py-3">
                <span>{p}</span>
                <Link href="/portal/employee/documents" className="text-primary hover:underline">View →</Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="HR contacts" className="xl:col-span-2">
          <DL cols={3} items={[{ label: "HR Officer", value: "Rahel Assefa" }, { label: "Email", value: "rahel.a@gelangura.example" }, { label: "Telephone", value: "+251 11 000 0118" }]} />
        </Panel>
      </div>
    </div>
  );
}
