"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Btn, DocList, Field, FileDrop, PageHeader, Panel, Select } from "@/components/portal/ui";

const initial = [
  { name: "Lease agreement — Shed A-01.pdf", sizeKb: 2140, uploadedAt: "2023-03-01T09:00:00Z", by: "Tenant Services" },
  { name: "Environmental compliance certificate 2026.pdf", sizeKb: 640, uploadedAt: "2026-02-11T09:00:00Z", by: "Bethlehem Tadesse" },
  { name: "Fire safety inspection report.pdf", sizeKb: 880, uploadedAt: "2026-09-20T09:00:00Z", by: "Park Safety Office" },
  { name: "Trade licence (renewed).pdf", sizeKb: 310, uploadedAt: "2026-07-05T09:00:00Z", by: "Bethlehem Tadesse" },
];

export default function Page() {
  const [docs, setDocs] = useState(initial);
  const [files, setFiles] = useState<{ name: string; sizeKb: number }[]>([]);
  const [type, setType] = useState("Compliance");
  return (
    <div>
      <PageHeader title="Documents" description="Lease, compliance and inspection documents exchanged with the park." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title={`Documents on file (${docs.length})`}>
          <DocList docs={docs} />
        </Panel>
        <Panel title="Submit a document">
          <div className="space-y-4">
            <Field label="Document type" htmlFor="dt">
              <Select id="dt" value={type} onChange={(e) => setType(e.target.value)} options={["Compliance", "Licence / permit", "Insurance", "Inspection", "Other"]} />
            </Field>
            <FileDrop files={files} onChange={setFiles} />
            <Btn
              variant="ink"
              disabled={!files.length}
              onClick={() => {
                setDocs([...files.map((f) => ({ ...f, uploadedAt: new Date().toISOString(), by: "You" })), ...docs]);
                setFiles([]);
                toast.success(`${type} document submitted`);
              }}
            >
              Submit
            </Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}
