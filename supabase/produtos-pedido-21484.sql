-- Produtos do pedido 21484 (Empreender Make, 02/12/2026).
-- Fotos em public/produtos/<slug>/. Rodar uma vez no SQL Editor do Supabase
-- (ou via MCP). Idempotente: não sobrescreve produtos já cadastrados com o mesmo slug.
-- price_cents = 0 = "Consulte no WhatsApp" (primeira versão, só vitrine).
-- cost_cents = custo unitário pago ao distribuidor (só a admin vê).
-- Para colocar preço depois: update public.products set price_cents = 2890 where slug = '...';

insert into public.categories (name, slug, position) values
  ('Perfumes', 'perfumes', 1),
  ('Skincare', 'skincare', 2),
  ('Maquiagem', 'maquiagem', 3),
  ('Corpo e banho', 'corpo-e-banho', 4)
on conflict (slug) do nothing;

insert into public.products (name, slug, description, brand, category_id, price_cents, cost_cents, stock, featured, images)
select v.name, v.slug, v.description, v.brand, c.id, v.price_cents, v.cost_cents, v.stock, v.featured, v.images
from (values
  -- sugestão de venda: R$ 25.90
  ('Sabonete Mousse de Banho Algodão Doce', 'sabonete-mousse-banho-algodao-doce-forever-you', 'Sabonete em mousse para o banho, com fragrância doce de algodão doce. A espuma cremosa sai pronta da embalagem.

Conteúdo: 150 ml.
Validade: 09/2029.', 'Forever You', 'corpo-e-banho', 0, 1198, 1, false, array['/produtos/sabonete-mousse-banho-algodao-doce-forever-you/1.webp']::text[]),
  -- sugestão de venda: R$ 13.90
  ('Esfoliante Facial Sweet Fruits Morango', 'esfoliante-facial-sweet-fruits-morango', 'Esfoliante facial da linha Sweet Fruits, com perfume de morango, para limpar e renovar a pele do rosto.

Conteúdo: 100 g.
Validade: 04/2029.', 'Bella Bem Me Quero', 'skincare', 0, 599, 1, false, array['/produtos/esfoliante-facial-sweet-fruits-morango/1.webp']::text[]),
  -- sugestão de venda: R$ 45.90
  ('Perfume Árabe Noiran com Chaveiro', 'perfume-arabe-noiran-love-rain', 'Eau de parfum de inspiração árabe em frasco preto e dourado de 15 ml, que acompanha um chaveiro. Pequeno para levar na bolsa.

Conteúdo: 15 ml.
Validade: 10/2030.', 'Lové Rain', 'perfumes', 0, 2053, 1, false, array['/produtos/perfume-arabe-noiran-love-rain/1.webp']::text[]),
  -- sugestão de venda: R$ 45.90
  ('Perfume Árabe Velis com Chaveiro', 'perfume-arabe-velis-love-rain', 'Eau de parfum de inspiração árabe em frasco rosé de 15 ml, que acompanha um chaveiro de borboleta. Pequeno para levar na bolsa.

Conteúdo: 15 ml.
Validade: 10/2030.', 'Lové Rain', 'perfumes', 0, 2053, 1, false, array['/produtos/perfume-arabe-velis-love-rain/1.webp']::text[]),
  -- sugestão de venda: R$ 17.90
  ('Perfume Capilar Scandallo', 'perfume-capilar-scandallo-lady-care', 'Perfume capilar para borrifar nos fios e deixar o cabelo perfumado ao longo do dia.

Conteúdo: 100 ml.
Validade: 05/2029.', 'Lady Care', 'perfumes', 0, 750, 1, false, array['/produtos/perfume-capilar-scandallo-lady-care/1.webp']::text[]),
  -- sugestão de venda: R$ 17.90
  ('Body Splash Todo Dia Lady Chocolatudo', 'body-splash-todo-dia-lady-chocolatudo', 'Body splash da linha Todo Dia Lady, com fragrância gourmand de chocolate, para usar no dia a dia.

Conteúdo: 100 ml.
Validade: 05/2029.', 'Lady Care', 'perfumes', 0, 795, 1, false, array['/produtos/body-splash-todo-dia-lady-chocolatudo/1.webp']::text[]),
  -- sugestão de venda: R$ 15.90
  ('Body Splash Vanilla Victoria', 'body-splash-vanilla-victoria-lady-care', 'Body splash com fragrância de baunilha, doce e aconchegante, para borrifar no corpo todo.

Conteúdo: 100 ml.
Validade: 05/2029.', 'Lady Care', 'perfumes', 0, 699, 1, false, array['/produtos/body-splash-vanilla-victoria-lady-care/1.webp']::text[]),
  -- sugestão de venda: R$ 19.90
  ('Hidratante Corporal Vanilla Moo', 'hidratante-corporal-vanilla-moo-forever-you', 'Hidratante corporal com fragrância de baunilha, em embalagem com válvula pump.

Conteúdo: 160 ml.
Validade: 09/2029.', 'Forever You', 'corpo-e-banho', 0, 895, 1, false, array['/produtos/hidratante-corporal-vanilla-moo-forever-you/1.webp']::text[]),
  -- sugestão de venda: R$ 17.90
  ('Creme Hidratante para as Mãos Vanillove', 'creme-maos-vanillove-melu', 'Creme hidratante para as mãos da linha Vanillove, com perfume de baunilha. Tamanho ideal para a bolsa.

Conteúdo: 50 g.
Validade: 04/2029.', 'Melu by Ruby Rose', 'corpo-e-banho', 0, 792, 3, false, array['/produtos/creme-maos-vanillove-melu/1.webp']::text[]),
  -- sugestão de venda: R$ 14.90
  ('Hidratante Labial Beautyloo Morango', 'hidratante-labial-beautyloo-morango', 'Hidratante labial com sabor de morango, que deixa os lábios macios e hidratados. Ideal para o dia a dia.

Validade: 01/2029.', 'Face Beautiful', 'skincare', 0, 649, 6, false, array['/produtos/hidratante-labial-beautyloo-morango/1.webp','/produtos/hidratante-labial-beautyloo-morango/2.webp']::text[])
) as v(name, slug, description, brand, category_slug, price_cents, cost_cents, stock, featured, images)
left join public.categories c on c.slug = v.category_slug
on conflict (slug) do nothing;
