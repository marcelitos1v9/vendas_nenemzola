import type { Metadata } from "next";
import Link from "next/link";
import { describePaymentMethods, siteConfig } from "@/config/site";
import { HowItWorks } from "@/components/how-it-works";
import { ChevronIcon } from "@/components/icons";
import { WhatsappIcon } from "@/components/whatsapp-button";

export const metadata: Metadata = {
  title: "Como comprar",
  description: `Como escolher no catálogo da ${siteConfig.name} e fazer seu pedido pelo WhatsApp, com respostas para as dúvidas mais comuns.`,
};

const faq: { q: string; a: React.ReactNode }[] = [
  {
    q: "Preciso criar conta ou pagar alguma coisa no site?",
    a: "Não. O site é um catálogo: você escolhe o produto e toca em Comprar pelo WhatsApp. Nada é cobrado aqui e não pedimos seus dados.",
  },
  {
    q: "O que acontece quando toco em Comprar pelo WhatsApp?",
    a: "O WhatsApp abre com uma mensagem pronta, com o nome, o preço e o link do produto. É só enviar. Se preferir, mude a mensagem antes.",
  },
  {
    q: "Quero mais de um produto. Como faço?",
    a: "Use a sacola: em cada produto, escolha a quantidade e toque em Adicionar à sacola. Depois abra a Sacola, no topo da página, e toque em Enviar pedido pelo WhatsApp. Vai tudo numa mensagem só, com as quantidades e o total.",
  },
  {
    q: "A sacola fica salva?",
    a: "Fica guardada só neste aparelho e neste navegador, sem cadastro. Se trocar de celular ou limpar os dados do navegador, ela começa vazia.",
  },
  {
    q: "Como é o pagamento?",
    a:
      siteConfig.paymentMethods.length === 1 && siteConfig.paymentMethods[0] === "pix"
        ? "Por enquanto o pagamento é só por Pix. Na conversa a gente confirma o pedido e te passa a chave Pix. Nada é pago no site."
        : `Aceitamos ${describePaymentMethods(siteConfig.paymentMethods)}. Na conversa a gente confirma o pedido e combina o pagamento.`,
  },
  {
    q: "Vocês entregam? Posso retirar?",
    a: "Na conversa você escolhe se prefere retirar ou receber. A gente informa o prazo e o valor da entrega para o seu endereço antes de fechar.",
  },
  {
    q: "O preço do site é o final?",
    a: "O preço mostrado é o do produto. Se tiver entrega, o valor é combinado à parte e você confirma tudo antes de pagar.",
  },
  {
    q: "O produto está esgotado. E agora?",
    a: "Toque em Avise-me quando chegar na página do produto. A conversa abre já pedindo o aviso e a gente te chama quando repor.",
  },
  {
    q: "O WhatsApp não abriu. O que faço?",
    a: "Confira se o app está instalado. No computador, o link abre o WhatsApp Web. Se ainda assim não funcionar, use o botão Fale com a gente desta página.",
  },
  {
    q: "É seguro?",
    a: "Sim. O site não coleta senha, cartão nem endereço. Toda a negociação acontece na conversa, com uma pessoa de verdade. Nunca pedimos senhas ou códigos recebidos por SMS.",
  },
];

export default function HelpPage() {
  return (
    <div className="py-10">
      <header className="max-w-2xl">
        <p className="font-display text-lg italic text-accent">Ajuda</p>
        <h1 className="mt-1 font-display text-4xl leading-tight sm:text-5xl">Como comprar na Zola</h1>
        <p className="mt-4 leading-relaxed text-soft">
          Você escolhe aqui e conversa com a gente pelo WhatsApp. Sem cadastro, sem robô e sem pressa.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/?tour=1"
            className="inline-flex items-center rounded-full bg-accent px-5 py-3 text-sm font-medium text-white transition hover:bg-accent-strong active:scale-[0.98]"
          >
            Ver o tour do catálogo
          </Link>
          <a
            href="/api/whatsapp"
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-sm font-medium transition hover:border-whatsapp hover:text-whatsapp-strong active:scale-[0.98]"
          >
            <WhatsappIcon className="h-4 w-4" />
            Fale com a gente
            <span className="sr-only">(abre o WhatsApp em nova aba)</span>
          </a>
        </div>
      </header>

      <section aria-labelledby="passos" className="mt-12">
        <h2 id="passos" className="mb-5 font-display text-2xl">Em 3 passos</h2>
        <HowItWorks heading="h3" />
      </section>

      <section id="duvidas" aria-labelledby="duvidas-titulo" className="mt-14 max-w-3xl scroll-mt-32">
        <h2 id="duvidas-titulo" className="mb-5 font-display text-2xl">Dúvidas frequentes</h2>
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {faq.map((item, i) => (
            <details key={item.q} name="faq" open={i === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium transition hover:bg-muted/60 [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronIcon className="h-5 w-5 shrink-0 text-soft transition group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-soft">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-soft">
          Não achou sua dúvida?{" "}
          <a href="/api/whatsapp" target="_blank" rel="nofollow noopener noreferrer" className="font-medium text-accent underline-offset-4 hover:underline">
            Chame a gente no WhatsApp
          </a>
          , respondemos rapidinho.
        </p>
      </section>
    </div>
  );
}
