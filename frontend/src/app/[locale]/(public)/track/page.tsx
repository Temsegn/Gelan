import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/site/page-template";
import { TrackLookup } from "@/components/site/track-lookup";

export const metadata = { title: "Track an inquiry or request" };

export default async function TrackPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero
        crumbs={[{ label: "Services", href: "/services" }, { label: "Track" }]}
        eyebrow="Track progress"
        title="Track an inquiry, application or ticket"
        lead="Enter the reference number you received and the email address you used. Registered users can see full details in their portal."
      />
      <section className="container-gg py-14 lg:py-20">
        <Suspense>
          <TrackLookup />
        </Suspense>
      </section>
    </>
  );
}
