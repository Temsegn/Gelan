import { setRequestLocale } from "next-intl/server";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { PageHero } from "@/components/site/page-template";

export const metadata = { title: "Investment inquiry" };

export default async function InquiryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero
        crumbs={[{ label: "Invest", href: "/investment" }, { label: "Investment inquiry" }]}
        eyebrow="Investment inquiry"
        title="Tell us about your investment"
        lead="Four short steps. You will receive a reference number to track the response. Registered investors can also submit inquiries from the Investor Portal."
      />
      <section className="container-gg py-14 lg:py-20">
        <div className="mx-auto max-w-[760px]">
          <InquiryForm />
        </div>
      </section>
    </>
  );
}
