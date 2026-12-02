import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FloatingWhatsapp } from "@/components/whatsapp-button";
import { WelcomeTour } from "@/components/welcome-tour";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-full bg-accent px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="mx-auto max-w-6xl px-4 outline-none">
        {children}
      </main>
      <Footer />
      <FloatingWhatsapp />
      <WelcomeTour />
    </>
  );
}
