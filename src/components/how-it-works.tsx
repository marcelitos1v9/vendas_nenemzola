import { describePaymentMethods, siteConfig } from "@/config/site";

const steps = [
  {
    title: "Escolha no catálogo",
    text: "Navegue pelas categorias ou busque pelo nome. Toque no produto para ver fotos, preço e detalhes.",
  },
  {
    title: "Monte sua sacola e envie",
    text: "Adicione os produtos à sacola e toque em Enviar pedido pelo WhatsApp. A mensagem vai pronta, sem cadastro e sem pagar nada no site.",
  },
  {
    title: "Combine com a gente",
    text: `Confirmamos o estoque, combinamos o pagamento (${describePaymentMethods(siteConfig.paymentMethods)}) e vemos se você prefere retirar ou receber em casa.`,
  },
];

export function HowItWorks({ heading = "h2" }: { heading?: "h2" | "h3" }) {
  const H = heading;
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
          <span
            aria-hidden
            className="flex h-12 w-10 shrink-0 items-center justify-center rounded-t-full bg-accent-soft font-display text-xl text-accent"
          >
            {i + 1}
          </span>
          <div>
            <H className="font-medium">{s.title}</H>
            <p className="mt-1 text-sm leading-relaxed text-soft">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
