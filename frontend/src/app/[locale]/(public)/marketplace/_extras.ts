import "server-only";
import { photoAvailable } from "@/lib/photos.server";
import { products, tenants } from "@/mocks/data/content";
import { loc } from "@/lib/utils";
import type { ProductExtra } from "@/components/site/marketplace";

/** Server-side enrichments (images, specs, tenant link) for store-backed marketplace products. */
export function productExtras(locale: string): Record<string, ProductExtra> {
  return Object.fromEntries(
    products.map((p) => [
      p.slug,
      {
        image: { src: p.image.src, brief: p.image.brief || loc(p.image.alt, locale), available: photoAvailable(p.image.src) },
        specs: p.specs,
        tenantSlug: tenants.find((t) => t.id === p.tenantId)?.slug,
      },
    ]),
  );
}
