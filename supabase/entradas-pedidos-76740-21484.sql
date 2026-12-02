-- Registra como entradas já recebidas os dois primeiros pedidos (feitos antes do controle de entradas).
-- NÃO mexe no estoque (os produtos já foram cadastrados com o estoque certo); só grava o histórico
-- e atualiza o custo dos produtos para o custo com frete diluído. Idempotente.
-- Rodar depois da migração 20261202020000_purchases.sql.
begin;

-- Distribuidora JCF · pedido 76740: itens 245.77 + frete 20.88 - desconto 17.20
insert into public.suppliers (name, website) select 'Distribuidora JCF', 'distribuidorajcf.com.br' where not exists (select 1 from public.suppliers where lower(name) = lower('Distribuidora JCF'));
insert into public.purchases (supplier_id, supplier_order_ref, ordered_at, received_at, status, items_cents, shipping_cents, discount_cents, notes)
select s.id, '76740', '2026-11-27', '2026-11-27 12:00-03', 'received', 24577, 2088, 1720, 'Pix com 7% de desconto; envio modo econômico'
from public.suppliers s where lower(s.name) = lower('Distribuidora JCF')
  and not exists (select 1 from public.purchases p where p.supplier_id = s.id and p.supplier_order_ref = '76740');
with v(slug, description, quantity, unit_price_cents, units_per_pack, landed, position) as (values
  ('lenco-demaquilante-jasmim-fenzza', 'Fenzza Lenço Demaquilante Jasmim', 1, 850, 1, 863, 0),
  ('sabonete-de-banho-melancia-body-juice', 'Dermachem Sabonete de Banho Melancia', 1, 990, 1, 1005, 1),
  ('body-splash-glow-belle-essence', 'Dermachem Body Splash Colônial Doce Floral Glow', 1, 1380, 1, 1401, 2),
  ('body-splash-glow-blue-velvet', 'Dermachem Body Splash Blue Floral Adocicada Glow', 1, 1570, 1, 1594, 3),
  ('body-splash-glow-aura-livre', 'Dermachem Body Splash Floral Aromática Glow', 1, 1570, 1, 1594, 4),
  ('body-splash-morango-body-juice', 'Dermachem Body Splash Corporal Morango', 2, 1280, 1, 1299, 5),
  ('perfume-be-wild-moranguinho-love-rain', 'Love Rain Perfume Be Wild Moranguinho', 1, 1380, 1, 1401, 6),
  ('gel-peel-off-argila-negra', 'Dermachem Gel Facial Anti Cravos Argila Negra', 1, 1180, 1, 1198, 7),
  ('sabonete-facial-rosa-mosqueta', 'Dermachem Sabonete Facial Rosa Mosqueta', 1, 890, 1, 903, 8),
  ('sabonete-facial-mousse-feels-mood', 'Ruby Rose Sabonete Facial Mousse Feels Mood', 1, 590, 1, 599, 9),
  ('esfoliante-corporal-maracuja-body-juice', 'Dermachem Esfoliante Corporal Maracujá', 2, 1050, 1, 1066, 10),
  ('mascara-de-cilios-definicao-luisance', 'Luisance Máscara de Cílios Definição', 1, 1147, 1, 1164, 11),
  ('sombra-sobrancelha-brow-me-ruby-rose', 'Ruby Rose Sombra Sobrancelha Brow Me', 1, 1310, 1, 1330, 12),
  ('gloss-magical-melu-bat-wing', 'Ruby Rose Gloss Magical Melu Bat Wing', 1, 590, 1, 599, 13),
  ('trio-hello-febella', 'Febella Trio Hello', 1, 1480, 1, 1502, 14),
  ('lip-gloss-last-touch-rose-pink-21', 'Pink 21 Lip Gloss Last Touch (1/6 da caixa de R$ 49,90)', 1, 832, 1, 844, 15),
  ('lip-gloss-last-touch-pessego-pink-21', 'Pink 21 Lip Gloss Last Touch (1/6 da caixa de R$ 49,90)', 1, 832, 1, 844, 16),
  ('lip-gloss-last-touch-glitter-rose-pink-21', 'Pink 21 Lip Gloss Last Touch (1/6 da caixa de R$ 49,90)', 1, 832, 1, 844, 17),
  ('lip-gloss-last-touch-rosa-pink-21', 'Pink 21 Lip Gloss Last Touch (1/6 da caixa de R$ 49,90)', 1, 832, 1, 844, 18),
  ('lip-gloss-last-touch-dourado-pink-21', 'Pink 21 Lip Gloss Last Touch (1/6 da caixa de R$ 49,90)', 1, 831, 1, 843, 19),
  ('lip-gloss-last-touch-cristal-pink-21', 'Pink 21 Lip Gloss Last Touch (1/6 da caixa de R$ 49,90)', 1, 831, 1, 843, 20)
), pur as (
  select p.id from public.purchases p join public.suppliers s on s.id = p.supplier_id
  where lower(s.name) = lower('Distribuidora JCF') and p.supplier_order_ref = '76740'
), ins as (
  insert into public.purchase_items (purchase_id, product_id, description, quantity, unit_price_cents, units_per_pack, landed_unit_cost_cents, position)
  select pur.id, pr.id, v.description, v.quantity, v.unit_price_cents, v.units_per_pack, v.landed, v.position
  from v join public.products pr on pr.slug = v.slug cross join pur
  where not exists (select 1 from public.purchase_items pi where pi.purchase_id = pur.id)
  returning product_id, landed_unit_cost_cents
)
update public.products pr set cost_cents = ins.landed_unit_cost_cents from ins where pr.id = ins.product_id;

-- Empreender Make · pedido 21484: itens 153.12 + frete 26.46 - desconto 0.00
insert into public.suppliers (name, website) select 'Empreender Make', 'empreendermake.com.br' where not exists (select 1 from public.suppliers where lower(name) = lower('Empreender Make'));
insert into public.purchases (supplier_id, supplier_order_ref, ordered_at, received_at, status, items_cents, shipping_cents, discount_cents, notes)
select s.id, '21484', '2026-12-02', '2026-12-02 12:00-03', 'received', 15312, 2646, 0, 'SEDEX via Melhor Envio'
from public.suppliers s where lower(s.name) = lower('Empreender Make')
  and not exists (select 1 from public.purchases p where p.supplier_id = s.id and p.supplier_order_ref = '21484');
with v(slug, description, quantity, unit_price_cents, units_per_pack, landed, position) as (values
  ('sabonete-mousse-banho-algodao-doce-forever-you', 'Forever You Sabonete Mousse Algodão Doce', 1, 1198, 1, 1405, 0),
  ('esfoliante-facial-sweet-fruits-morango', 'Bella Bem Me Quero Esfoliante Sweet Fruits', 1, 599, 1, 703, 1),
  ('perfume-arabe-noiran-love-rain', 'Love Rain Perfume Árabe Noiran c/ Chaveiro', 1, 2053, 1, 2408, 2),
  ('perfume-arabe-velis-love-rain', 'Love Rain Perfume Árabe Velis c/ Chaveiro', 1, 2053, 1, 2408, 3),
  ('perfume-capilar-scandallo-lady-care', 'Lady Care Perfume Capilar Scandallo', 1, 750, 1, 880, 4),
  ('hidratante-corporal-vanilla-moo-forever-you', 'Forever You Hidratante Vanilla Moo', 1, 895, 1, 1050, 5),
  ('creme-maos-vanillove-melu', 'Melu Creme para as Mãos Vanillove', 3, 792, 1, 929, 6),
  ('body-splash-todo-dia-lady-chocolatudo', 'Lady Care Body Splash Chocolatudo', 1, 795, 1, 932, 7),
  ('body-splash-vanilla-victoria-lady-care', 'Lady Care Body Splash Vanilla Victoria', 1, 699, 1, 820, 8),
  ('hidratante-labial-beautyloo-morango', 'Face Beautiful Kit Hidratante Labial Beautyloo (c/ 6)', 1, 3894, 6, 761, 9)
), pur as (
  select p.id from public.purchases p join public.suppliers s on s.id = p.supplier_id
  where lower(s.name) = lower('Empreender Make') and p.supplier_order_ref = '21484'
), ins as (
  insert into public.purchase_items (purchase_id, product_id, description, quantity, unit_price_cents, units_per_pack, landed_unit_cost_cents, position)
  select pur.id, pr.id, v.description, v.quantity, v.unit_price_cents, v.units_per_pack, v.landed, v.position
  from v join public.products pr on pr.slug = v.slug cross join pur
  where not exists (select 1 from public.purchase_items pi where pi.purchase_id = pur.id)
  returning product_id, landed_unit_cost_cents
)
update public.products pr set cost_cents = ins.landed_unit_cost_cents from ins where pr.id = ins.product_id;

commit;
