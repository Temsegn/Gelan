import { setRequestLocale } from "next-intl/server";
import { FeatureMap } from "@/components/demo/feature-map";
import { Eyebrow } from "@/components/shared/section-header";

export const metadata = { title: "Platform feature map", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <section className="section bg-paper">
      <div className="container-gg">
        <Eyebrow>Demonstration</Eyebrow>
        <h1 className="mt-5 text-[40px] md:text-[52px]">Platform feature map</h1>
        <p className="lead mt-5">Every portal and feature in the platform. Selecting a portal feature signs you in with the matching demo role. Switch roles any time from the dark bar at the top of each portal.</p>
        <div className="mt-12">
          <FeatureMap />
        </div>
      </div>
    </section>
  );
}
