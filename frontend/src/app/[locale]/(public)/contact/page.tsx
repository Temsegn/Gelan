import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContactForm } from "@/components/shared/contact-form";
import { ParkMap } from "@/components/shared/park-map";
import { PageHero } from "@/components/site/page-template";
import { contact, departments } from "@/mocks/data/park";
import { loc } from "@/lib/utils";

export const metadata = { title: "Contact us" };

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero crumbs={[{ label: "Contact" }]} eyebrow="Contact" title="Contact Gelan Gura Industrial Park" lead="Reach the right department directly, visit the park office, or send a message using the form." />
      <section className="container-gg grid gap-14 py-14 lg:grid-cols-12 lg:gap-6 lg:py-20">
        <div className="lg:col-span-5 lg:pr-12">
          <dl className="grid gap-6 border-t border-ink pt-6 text-[16px]">
            <div><dt className="eyebrow">Address</dt><dd className="mt-2">{loc(contact.address, locale)}<br /><span className="text-muted">{contact.poBox}</span></dd></div>
            <div><dt className="eyebrow">Telephone</dt><dd className="mt-2 tabular"><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link-draw">{contact.phone}</a></dd></div>
            <div><dt className="eyebrow">Email</dt><dd className="mt-2"><a href={`mailto:${contact.email}`} className="link-draw">{contact.email}</a></dd></div>
            <div><dt className="eyebrow">Office hours</dt><dd className="mt-2">{loc(contact.hours, locale)}</dd></div>
          </dl>
          <div className="mt-10 border-l-2 border-accent bg-paper px-5 py-4 text-[14px]">
            Support request, complaint or feedback? Use the <Link href="/helpdesk" className="font-medium text-primary underline">helpdesk</Link> to get a reference number you can track, or <Link href="/helpdesk?type=complaint" className="font-medium text-primary underline">file a complaint</Link>.
          </div>
        </div>
        <div className="lg:col-span-7">
          <h2 className="text-[28px]">Send a message</h2>
          <div className="mt-8">
            <ContactForm departments={departments.map((d) => ({ id: d.id, name: loc(d.name, locale) }))} />
          </div>
        </div>
      </section>
      <section id="departments" className="scroll-mt-28 border-t border-rule bg-paper py-16 lg:py-20">
        <div className="container-gg">
          <h2 className="text-[30px]">Department contacts</h2>
          <table className="mt-8 w-full text-left text-[15px]">
            <thead>
              <tr className="border-b border-ink text-[12px] uppercase tracking-[0.08em] text-muted">
                <th className="py-3 font-medium">Department</th>
                <th className="py-3 font-medium">Email</th>
                <th className="hidden py-3 font-medium sm:table-cell">Telephone</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d.id} className="border-b border-rule-strong">
                  <td className="py-4 pr-4 font-medium">{loc(d.name, locale)}</td>
                  <td className="py-4 pr-4"><a href={`mailto:${d.email}`} className="text-primary hover:underline">{d.email}</a></td>
                  <td className="hidden py-4 tabular sm:table-cell">{d.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="relative h-[460px] border-t border-rule">
        <ParkMap lat={contact.coordinates.lat} lng={contact.coordinates.lng} label={loc(contact.address, locale)} className="absolute inset-0" />
        {!contact.coordinates.verified && <p className="absolute bottom-3 left-3 z-10 bg-white/95 px-3 py-1.5 text-[12px] text-muted">Approximate location — surveyed coordinates pending</p>}
      </section>
    </>
  );
}
