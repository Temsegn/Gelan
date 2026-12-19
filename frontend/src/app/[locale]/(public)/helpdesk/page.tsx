import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/site/page-template";
import { PublicTicketForm } from "@/components/site/public-ticket";
import { TrackLookup } from "@/components/site/track-lookup";
import { FaqList } from "@/components/site/content-page";
import { contact, departments } from "@/mocks/data/park";
import { faqs } from "@/mocks/data/content";
import { loc } from "@/lib/utils";

export const metadata = { title: "Helpdesk" };

export default async function HelpdeskPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ type?: string }> }) {
  const { locale } = await params;
  const { type } = await searchParams;
  setRequestLocale(locale);
  return (
    <>
      <PageHero crumbs={[{ label: "Helpdesk" }]} eyebrow="Helpdesk" title="How can we help?" lead="Submit a support request, complaint or feedback, and track it with your reference number. Registered resident companies and investors can also use their portal." />
      <section className="container-gg grid gap-10 py-14 lg:grid-cols-12 lg:gap-6 lg:py-14">
        <div className="lg:col-span-7 lg:pr-12">
          <h2 className="text-[clamp(22px,2.2vw,28px)]">Submit a ticket</h2>
          <div className="mt-8">
            <PublicTicketForm defaultKind={type === "complaint" ? "complaint" : "ticket"} />
          </div>
        </div>
        <aside className="space-y-12 lg:col-span-5">
          <div>
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Track a ticket</h2>
            <div className="mt-6">
              <Suspense>
                <TrackLookup compact />
              </Suspense>
            </div>
          </div>
          <div>
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Contact a department</h2>
            <ul className="mt-5 border-t border-ink">
              {departments.map((d) => (
                <li key={d.id} className="border-b border-rule py-3.5">
                  <p className="text-[15px] font-medium">{loc(d.name, locale)}</p>
                  <p className="mt-1 text-[13px] text-muted">
                    <a href={`mailto:${d.email}`} className="hover:text-primary">{d.email}</a> · <a href={`tel:${d.phone.replace(/\s/g, "")}`} className="tabular hover:text-primary">{d.phone}</a>
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13px] text-muted">{loc(contact.hours, locale)} · <Link href="/contact" className="text-primary underline">All contact details</Link></p>
          </div>
          <div>
            <h2 className="text-[clamp(19px,1.8vw,24px)]">Common questions</h2>
            <div className="mt-5">
              <FaqList items={faqs.map((f) => ({ q: loc(f.q, locale), a: loc(f.a, locale) }))} />
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
