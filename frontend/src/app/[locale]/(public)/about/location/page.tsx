import { setRequestLocale } from "next-intl/server";
import { ParkMap } from "@/components/shared/park-map";
import { SampleMark } from "@/components/shared/sample-mark";
import { PageHero, RailCta, RailNav, WithRail, sectionLinks } from "@/components/site/page-template";
import { contact } from "@/mocks/data/park";
import { loc } from "@/lib/utils";

export const metadata = { title: "Location and accessibility" };

const access = [
  ["Addis Ababa city centre", "By road via the Addis–Adama expressway"],
  ["Bole International Airport", "Air cargo and passenger connections"],
  ["Modjo dry port", "Customs clearance and container handling"],
  ["Addis–Djibouti railway", "Rail freight to the Port of Djibouti"],
];

export default async function LocationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const nav = sectionLinks("/about/location", locale);
  return (
    <>
      <PageHero crumbs={[{ label: "About", href: "/about" }, { label: "Location" }]} eyebrow="About the park" title="Location and accessibility" lead="The park is located at Gelan, on the Addis Ababa–Adama industrial corridor in Oromia, with road and rail connections toward the Port of Djibouti." />
      <WithRail rail={<>{nav && <RailNav title={nav.title} links={nav.links} current="/about/location" />}<RailCta /></>}>
        <div className="relative h-[420px] border border-rule">
          <ParkMap lat={contact.coordinates.lat} lng={contact.coordinates.lng} label={loc(contact.address, locale)} className="absolute inset-0" />
        </div>
        <p className="mt-3 text-[12px] text-muted">Approximate location — surveyed coordinates pending.</p>
        <section className="mt-14">
          <div className="flex items-center justify-between"><h2 className="text-[28px]">Connections</h2><SampleMark label="Distances to be confirmed" /></div>
          <table className="mt-6 w-full text-left text-[15px]">
            <tbody className="border-t border-ink">
              {access.map(([k, v]) => (
                <tr key={k} className="border-b border-rule">
                  <th scope="row" className="py-4 pr-6 font-medium">{k}</th>
                  <td className="py-4 text-ink-soft">{v}</td>
                  <td className="py-4 text-right text-muted tabular">— km</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </WithRail>
    </>
  );
}
