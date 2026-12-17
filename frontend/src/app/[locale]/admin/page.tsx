"use client";

import { RoleDashboard } from "@/components/dashboard/role-dashboards";

/** Management dashboard — the composition depends on the signed-in role. */
export default function ManagementDashboard() {
  return <RoleDashboard />;
}
