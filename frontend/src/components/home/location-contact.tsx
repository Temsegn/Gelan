import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/shared/contact-form";
import { ParkMap } from "@/components/shared/park-map";
import { Eyebrow } from "@/components/shared/section-header";
import { loc } from "@/lib/utils";
import { contact, departments } from "@/mocks/data/park";

/** Map fills the left seven columns; address, departments and a compact form on the right. */
export async function LocationContact({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const ct = await getTranslations("contact");

  return (
    <section className="border-t border-rule bg-paper">
      <div className="grid lg:grid-cols-12">
        <div className="relative min-h-[380px] lg:col-span-7 lg:min-h-full">
          <ParkMap lat={contact.coordinates.lat} lng={contact.coordinates.lng} label={loc(contact.address, locale)} className="absolute inset-0" />
          {!contact.coordinates.verified && (
            <p className="absolute bottom-3 left-3 z-10 bg-white/95 px-3 py-1.5 text-[12px] text-muted">{ct("mapNote")}</p>
          )}
        </div>
        <div className="px-6 py-16 md:px-10 lg:col-span-5 lg:py-20 lg:pl-14 xl:pr-[max(40px,calc((100vw-1320px)/2+40px))]">
          <Eyebrow index="09">{t("contactEyebrow")}</Eyebrow>
          <h2 className="mt-5 text-[32px] md:text-[38px]">{t("contactTitle")}</h2>

          <dl className="mt-8 grid gap-x-8 gap-y-5 text-[15px] sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-[12px] uppercase tracking-[0.12em] text-subtle">{ct("address")}</dt>
              <dd className="mt-1">{loc(contact.address, locale)}</dd>
            </div>
            <div>
              <dt className="text-[12px] uppercase tracking-[0.12em] text-subtle">{ct("phone")}</dt>
              <dd className="mt-1 tabular"><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link-draw">{contact.phone}</a></dd>
            </div>
            <div>
              <dt className="text-[12px] uppercase tracking-[0.12em] text-subtle">{ct("email")}</dt>
              <dd className="mt-1"><a href={`mailto:${contact.email}`} className="link-draw">{contact.email}</a></dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[12px] uppercase tracking-[0.12em] text-subtle">{ct("hours")}</dt>
              <dd className="mt-1">{loc(contact.hours, locale)}</dd>
            </div>
          </dl>

          <div className="mt-10 border-t border-ink pt-8">
            <ContactForm compact departments={departments.map((d) => ({ id: d.id, name: loc(d.name, locale) }))} />
          </div>
        </div>
      </div>
    </section>
  );
}
