import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { ImageZoom } from "@/components/shared/image-zoom";
import { SmoothScroll } from "@/components/shared/smooth-scroll";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <ImageZoom />
    </>
  );
}
