export function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.44 9.44m8.04-17.48A11.3 11.3 0 0 0 12.04.7C5.77.7.67 5.8.67 12.06c0 2 .52 3.96 1.52 5.68L.57 23.65l6.04-1.58a11.33 11.33 0 0 0 5.43 1.38h.01c6.26 0 11.36-5.1 11.37-11.37 0-3.03-1.18-5.89-3.33-8.03" />
    </svg>
  );
}

const waHref = (slug?: string) =>
  slug ? `/api/whatsapp?produto=${encodeURIComponent(slug)}` : "/api/whatsapp";

/**
 * Passa pelo servidor (/api/whatsapp) para registrar o interesse no relatório.
 * Abre em nova aba para a cliente não perder o catálogo.
 */
export function WhatsappButton({
  slug,
  inStock = true,
  compact,
}: {
  slug: string;
  inStock?: boolean;
  compact?: boolean;
}) {
  const size = compact ? "px-5 py-3 text-sm" : "px-6 py-4";
  if (!inStock) {
    return (
      <a
        href={waHref(slug)}
        target="_blank"
        rel="nofollow noopener noreferrer"
        data-tour="whatsapp"
        className={`flex w-full items-center justify-center gap-2 rounded-full border-2 border-whatsapp bg-surface font-medium text-whatsapp-strong transition hover:bg-whatsapp/5 active:scale-[0.98] ${size}`}
      >
        <WhatsappIcon className="h-5 w-5" />
        Avise-me quando chegar
        <span className="sr-only">(abre o WhatsApp em nova aba)</span>
      </a>
    );
  }
  return (
    <a
      href={waHref(slug)}
      target="_blank"
      rel="nofollow noopener noreferrer"
      data-tour="whatsapp"
      className={`flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp font-medium text-white shadow-sm shadow-whatsapp/30 transition hover:bg-whatsapp-strong hover:shadow-md active:scale-[0.98] ${size}`}
    >
      <WhatsappIcon className="h-5 w-5" />
      Comprar pelo WhatsApp
      <span className="sr-only">(abre o WhatsApp em nova aba)</span>
    </a>
  );
}

export function FloatingWhatsapp() {
  return (
    <a
      href={waHref()}
      target="_blank"
      rel="nofollow noopener noreferrer"
      data-floating-wa
      className="group fixed right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-whatsapp pl-4 pr-4 text-white shadow-lg shadow-foreground/15 transition hover:bg-whatsapp-strong active:scale-95 sm:right-6 sm:pr-5"
      style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
    >
      <WhatsappIcon className="h-6 w-6" />
      <span className="hidden text-sm font-medium sm:inline">Fale com a gente</span>
      <span className="sr-only sm:hidden">Fale com a gente no WhatsApp</span>
    </a>
  );
}
