import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Monogram } from "./logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-muted/50 pb-24 sm:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm text-soft sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <Monogram className="h-12 w-auto" />
          <div>
            <p className="font-display text-xl text-foreground">{siteConfig.name}</p>
            <p className="font-display italic">{siteConfig.signature}</p>
          </div>
        </div>
        <nav aria-label="Ajuda" className="flex flex-col gap-2">
          <p className="font-medium text-foreground">Ajuda</p>
          <Link href="/ajuda" className="w-fit hover:text-accent hover:underline">Como comprar</Link>
          <Link href="/ajuda#duvidas" className="w-fit hover:text-accent hover:underline">Dúvidas frequentes</Link>
          <Link href="/busca" className="w-fit hover:text-accent hover:underline">Buscar produtos</Link>
        </nav>
        <div className="flex flex-col gap-2">
          <p className="font-medium text-foreground">Atendimento</p>
          <p>Pedidos e dúvidas pelo WhatsApp, com gente de verdade do outro lado.</p>
          {siteConfig.instagram && (
            <a
              href={`https://instagram.com/${siteConfig.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit hover:text-accent hover:underline"
            >
              @{siteConfig.instagram} no Instagram
            </a>
          )}
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-8 text-xs text-soft">
        © {siteConfig.name}. Preços e disponibilidade podem mudar; confirmamos tudo na conversa.
      </p>
    </footer>
  );
}
