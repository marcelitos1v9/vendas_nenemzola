import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-10 text-sm text-soft sm:flex-row sm:justify-between">
        <p className="font-display text-lg text-foreground">{siteConfig.name}</p>
        <p>Pedidos e dúvidas pelo WhatsApp.</p>
        {siteConfig.instagram && (
          <a href={`https://instagram.com/${siteConfig.instagram}`} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
            @{siteConfig.instagram}
          </a>
        )}
      </div>
    </footer>
  );
}
