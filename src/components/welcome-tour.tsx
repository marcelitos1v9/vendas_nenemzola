"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CloseIcon } from "./icons";

const STORAGE_KEY = "zola:tour:v1";

type Step = { target?: string; title: string; text: string };

const STEPS: Step[] = [
  {
    title: "Oi! Boas-vindas à Zola",
    text: "Em poucos passos te mostro como escolher e pedir por aqui. Leva menos de um minuto.",
  },
  {
    target: '[data-tour="categorias"]',
    title: "Navegue por categoria",
    text: "Perfumes, skincare, maquiagem... Toque em uma categoria para ver só aqueles produtos.",
  },
  {
    target: '[data-tour="busca"]',
    title: "Procurando algo específico?",
    text: "Use a busca para encontrar pelo nome, pela marca ou pelo tipo de produto.",
  },
  {
    target: '[data-tour="produto"]',
    title: "Toque no produto",
    text: "Lá você vê as fotos, o preço e a descrição completa antes de decidir.",
  },
  {
    target: '[data-tour="sacola"]',
    title: "Junte tudo na sacola",
    text: "Na página do produto, toque em Adicionar à sacola. Quando terminar, abra a sacola e envie o pedido inteiro pelo WhatsApp numa mensagem só.",
  },
  {
    target: "[data-floating-wa]",
    title: "Dúvida antes de pedir?",
    text: "Este botão abre uma conversa com a gente no WhatsApp. Pagamento e entrega também são combinados por lá.",
  },
  {
    target: '[data-tour="ajuda"]',
    title: "Ficou alguma dúvida?",
    text: "Em Como comprar você encontra as perguntas frequentes e pode rever este tour quando quiser.",
  },
];

function readDone() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "done";
  } catch {
    return false;
  }
}
function saveDone() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "done");
  } catch {
    // modo privado: o tour só aparece de novo na próxima visita
  }
}

/** Elemento existe e está visível na tela (o botão de ajuda some em telas pequenas, por exemplo) */
function findTarget(selector?: string): HTMLElement | null {
  if (!selector) return null;
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null;
}

export function WelcomeTour() {
  return (
    <Suspense fallback={null}>
      <Tour />
    </Suspense>
  );
}

function Tour() {
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState<number | null>(null);
  const [steps, setSteps] = useState<Step[]>(STEPS);
  const [spot, setSpot] = useState<{ step: number; rect: DOMRect } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const start = useCallback(() => {
    // Só os passos cujo alvo existe nesta página
    setSteps(STEPS.filter((s) => !s.target || findTarget(s.target)));
    returnFocus.current = document.activeElement as HTMLElement | null;
    setStep(0);
  }, []);

  const close = useCallback(() => {
    saveDone();
    setStep(null);
    setSpot(null);
    returnFocus.current?.focus?.();
  }, []);

  // Primeira visita na página inicial, ou pedido explícito (?tour=1, vindo da página de ajuda)
  useEffect(() => {
    if (pathname !== "/") return;
    const asked = search.get("tour") === "1";
    if (!asked && readDone()) return;
    const t = window.setTimeout(() => {
      start();
      if (asked) router.replace("/", { scroll: false });
    }, asked ? 300 : 900);
    return () => window.clearTimeout(t);
  }, [pathname, search, router, start]);

  const current = step === null ? null : steps[step];

  // Posiciona o destaque sobre o alvo do passo atual
  useLayoutEffect(() => {
    if (!current || step === null) return;
    const el = findTarget(current.target);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    const update = () => setSpot({ step, rect: el.getBoundingClientRect() });
    const raf = window.requestAnimationFrame(update);
    const t = window.setTimeout(update, 400);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [current, step]);

  useEffect(() => {
    if (current) primaryRef.current?.focus();
  }, [current]);

  if (step === null || !current) return null;

  const last = step === steps.length - 1;
  const rect = current.target && spot?.step === step ? spot.rect : null;
  const next = () => (last ? close() : setStep(step + 1));

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft" && step) setStep(step - 1);
    // Mantém o foco dentro do cartão do tour
    if (e.key === "Tab" && cardRef.current) {
      const items = cardRef.current.querySelectorAll<HTMLElement>("button");
      const first = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  const pad = 8;
  const cardAtTop = rect ? rect.top + rect.height / 2 > window.innerHeight / 2 : false;

  return (
    <div className="fixed inset-0 z-50" onKeyDown={onKeyDown}>
      {/* Fundo escurecido com um "recorte" sobre o alvo */}
      {rect ? (
        <div
          aria-hidden
          onClick={close}
          className="fixed rounded-2xl transition-all duration-300"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 2px #c99aa5, 0 0 0 9999px rgba(31, 26, 23, 0.55)",
          }}
        />
      ) : (
        <div aria-hidden onClick={close} className="fixed inset-0 bg-foreground/55" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        key={step}
        className={`animate-rise fixed inset-x-4 mx-auto max-w-sm rounded-3xl bg-background p-6 shadow-2xl ${
          rect ? (cardAtTop ? "top-6" : "bottom-6") : "top-1/2 -translate-y-1/2"
        }`}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Fechar o tour"
          className="absolute right-3 top-3 rounded-full p-2 text-soft transition hover:bg-muted hover:text-foreground"
        >
          <CloseIcon />
        </button>
        <p className="text-xs font-medium uppercase tracking-[0.15em] text-accent">
          Passo {step + 1} de {steps.length}
        </p>
        <h2 id="tour-title" className="mt-2 pr-6 font-display text-2xl leading-tight">
          {current.title}
        </h2>
        <p id="tour-text" className="mt-2 text-sm leading-relaxed text-soft">
          {current.text}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden>
            {steps.map((s, i) => (
              <span key={s.title} className={`h-1.5 rounded-full transition-all ${i === step ? "w-5 bg-accent" : "w-1.5 bg-rose/50"}`} />
            ))}
          </div>
          <div className="flex gap-2">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="rounded-full px-4 py-2.5 text-sm font-medium text-soft transition hover:bg-muted hover:text-foreground"
              >
                Voltar
              </button>
            ) : (
              <button
                type="button"
                onClick={close}
                className="rounded-full px-4 py-2.5 text-sm font-medium text-soft transition hover:bg-muted hover:text-foreground"
              >
                Pular
              </button>
            )}
            <button
              ref={primaryRef}
              type="button"
              onClick={next}
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-strong active:scale-[0.97]"
            >
              {step === 0 ? "Mostrar" : last ? "Entendi" : "Próximo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
