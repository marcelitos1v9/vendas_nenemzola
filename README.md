# Zola Beauty: catálogo de vendas

Catálogo online minimalista para loja de beleza. Cada produto tem o botão
**Comprar pelo WhatsApp**, que abre a conversa já com o nome, o preço e o link
do produto. Há um painel administrativo para cadastrar produtos, registrar
vendas e ver relatórios.

**Stack:** Next.js 16 (App Router, TypeScript, Tailwind) com backend no próprio
Next (Server Actions e Route Handlers em Node) e Supabase (Postgres, Auth e
Storage).

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # preencha os valores NO .env.local (o Next não lê o .env.example)
npm run dev
```

Sem as variáveis do Supabase, o site abre com **produtos de demonstração**,
útil para ver o visual. O painel precisa do Supabase.

## Configurar o Supabase

> Já existe o projeto **vendas-nenemzola** (São Paulo) com a migração aplicada e as
> categorias de exemplo. Falta só os passos 3 a 6 abaixo.
> `NEXT_PUBLIC_SUPABASE_URL="https://lxwoqpuneklsctsuhtmf.supabase.co"`
> `NEXT_PUBLIC_SUPABASE_ANON_KEY="sb_publishable_FV4zNgvOODOCDQebcwI7eQ_ONVhqykj"` (chave pública por design; a proteção vem do RLS)

1. Crie um projeto em <https://supabase.com> (o plano gratuito serve).
2. Em **SQL Editor**, rode os arquivos de `supabase/migrations/` em ordem
   (e, se quiser categorias de exemplo, `supabase/seed.sql`).
3. Em **Authentication > Sign In / Providers**, **desative "Allow new users to sign up"**.
   Só quem você criar entra.
4. Em **Authentication > Users**, crie o usuário da administradora (e-mail e senha forte).
5. No SQL Editor, dê acesso de admin a esse usuário:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-dela@exemplo.com';
   ```
6. Copie a URL e a chave anon/publishable (Project Settings > API) para o `.env.local`.

## Como funciona

| Área | Caminho |
| --- | --- |
| Loja | `/`, `/categoria/[slug]`, `/produto/[slug]`, `/busca` |
| WhatsApp | `/api/whatsapp?produto=slug` registra o clique e redireciona para o `wa.me` |
| Sacola | `/sacola` junta vários produtos; `/api/whatsapp?sacola=slug:2,outro:1` envia tudo numa mensagem |
| Ajuda | `/ajuda` (como comprar, dúvidas frequentes e botão para rever o tour) |
| Painel | `/admin` (relatórios), `/admin/produtos`, `/admin/pedidos`, `/admin/entradas` |

**Marca:** logo, monograma e favicon vêm do manual de marca (`public/brand/`,
`src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/opengraph-image.png`).
Cores e fontes estão em `src/app/globals.css` e `src/app/layout.tsx`.

**Sacola:** fica só no navegador da cliente (`localStorage`, chave `zola:sacola:v1`),
guardando apenas produto e quantidade (máx. 20 produtos, 20 unidades cada). Nome,
preço, disponibilidade e total são sempre recalculados no servidor
(`src/lib/cart-server.ts`), e itens esgotados não entram na mensagem. Na fase 2 o
checkout usa a mesma `priceCart` antes de chamar o banco com canal `site`.

**Tour de boas-vindas:** aparece na primeira visita à página inicial (fica salvo no
navegador) e pode ser aberto de novo em `/?tour=1`. Os alvos são marcados com
`data-tour="..."` nos componentes.

**Relatórios:** faturamento, lucro estimado (usando o custo cadastrado), número
de vendas, ticket médio, cliques no WhatsApp, vendas por dia e produtos mais
vendidos. Na fase 1 as vendas fechadas no WhatsApp são registradas em
**Vendas > Registrar venda**, o que também baixa o estoque.

**Entradas de mercadoria:** em **Entradas > Nova entrada** registra-se cada compra
num fornecedor (nome, site, nº do pedido, frete, desconto, taxas e itens como estão
na nota). Kits do mesmo produto usam "unidades por item"; caixas com cores diferentes
viram uma linha por cor. Um item pode criar um produto novo na hora (ele nasce oculto
e sem preço, para completar foto e descrição). Ao tocar em **Chegou**, a função
`receive_purchase` soma o estoque, divide frete, desconto e taxas entre os itens
pelo valor de cada um e grava o custo por unidade (média ponderada com o estoque
anterior). A tela mostra o preço sugerido (`src/lib/pricing.ts`, mesma regra da
planilha) e pode aplicá-lo aos produtos ainda sem preço.
Os dois primeiros pedidos entram como histórico com `supabase/entradas-pedidos-76740-21484.sql`
(não mexe no estoque).

## Segurança

- **RLS em todas as tabelas.** O público só lê produtos e categorias ativos, por
  uma visão que esconde o custo. Todo o resto é só para admins (`public.admins`).
- **Admin verificado em três camadas:** o proxy (`src/proxy.ts`) barra quem não
  está logado, cada página e Server Action chama `requireAdmin()` (que valida o
  token no Supabase e confere se é admin), e o banco recusa via RLS.
- **Preço calculado no banco.** A função `create_order` busca o preço atual do
  produto; o navegador nunca define valores.
- **Validação com Zod** em todas as entradas; upload de fotos confere o tipo real
  do arquivo pelos bytes e limita a 5 MB.
- **Cabeçalhos de segurança:** CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy`. Painel marcado como `noindex`.
- **Sem segredos no navegador:** só a URL e a chave anon (públicas por natureza)
  usam `NEXT_PUBLIC_`. Login com mensagem genérica de erro.

## Fase 2: venda direta no site

O esquema já tem `customers`, `orders`, `order_items` e `payments`, e o código
tem a interface `PaymentProvider` em `src/lib/payments/`. Para ativar:

1. Implementar um provedor (Mercado Pago, Stripe, Pagar.me) em `src/lib/payments/`.
2. A sacola já existe (`/sacola`): trocar o botão "Enviar pedido pelo WhatsApp" por
   "Finalizar compra" quando `checkoutMode` for `direct`, reaproveitando `priceCart`
   e uma função do banco com canal `site`.
3. Criar a rota de webhook que valida a assinatura e atualiza `payments`/`orders`.
4. Trocar `NEXT_PUBLIC_CHECKOUT_MODE` para `direct`.
5. Ajustar `NEXT_PUBLIC_PAYMENT_METHODS` (hoje `pix`; ex.: `pix,cartao`). Os textos
   da ajuda e o tipo `CreatePaymentInput.method` já leem essa lista.

Hoje (fase 1) o pagamento é **só Pix**, combinado na conversa do WhatsApp. Ao
registrar uma venda no painel, a forma de pagamento fica salva em `payments.method`.

## Publicar

Recomendado: **Vercel** (importe o repositório e cadastre as variáveis do
`.env.example`). Ajuste `NEXT_PUBLIC_SITE_URL` para o domínio final.
