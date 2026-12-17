import { Suspense } from "react";
import { MfaForm } from "@/components/auth/mfa-form";

export const metadata = { title: "Verification" };

export default function Page() {
  return (
    <Suspense>
      <MfaForm />
    </Suspense>
  );
}
