import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/site/page-template";
import { photoCredits } from "@/lib/photo-credits";

export const metadata = { title: "Photo credits" };

export default async function CreditsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const seen = new Set<string>();
  const list = Object.values(photoCredits).filter((c) => c.source && (seen.has(c.source) ? false : (seen.add(c.source), true)));
  return (
    <>
      <PageHero crumbs={[{ label: "Photo credits" }]} eyebrow="Legal" title="Photo credits" lead="Photographs of Ethiopia used on this demonstration site are licensed from Wikimedia Commons. They illustrate the country and region; they are not photographs of Gelan Gura Industrial Park. Drawings of facilities and products are original illustrations made for this demo." />
      <section className="container-gg py-14">
        <table className="w-full max-w-[960px] text-left text-[15px]">
          <thead>
            <tr className="border-b border-ink text-[12px] uppercase tracking-[0.08em] text-muted">
              <th className="py-3 font-medium">Photograph</th>
              <th className="py-3 font-medium">Author</th>
              <th className="py-3 font-medium">Licence</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.source} className="border-b border-rule">
                <td className="py-4 pr-4"><a href={c.source} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{c.caption}</a></td>
                <td className="py-4 pr-4">{c.author}</td>
                <td className="py-4">{c.license}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
