-- Dados de exemplo (opcional). Rode depois da migração.
insert into public.categories (name, slug, position) values
  ('Perfumes', 'perfumes', 1),
  ('Skincare', 'skincare', 2),
  ('Maquiagem', 'maquiagem', 3),
  ('Corpo e banho', 'corpo-e-banho', 4)
on conflict (slug) do nothing;
