-- Produtos do pedido 76740 (Distribuidora JCF, 27/11/2026).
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
  -- sugestão de venda: R$ 18.90
  ('Lenço Demaquilante Jasmim', 'lenco-demaquilante-jasmim-fenzza', 'Lenços demaquilantes com extrato de jasmim, que acalma, nutre e mantém a hidratação da pele. Removem a maquiagem e deixam a pele macia, com ação revigorante e um perfume delicado.

Livre de crueldade animal.

Conteúdo: 25 lenços (20 × 12 cm).
Validade: 07/2027.', 'Fenzza', 'skincare', 0, 850, 1, false, array['/produtos/lenco-demaquilante-jasmim-fenzza/1.webp','/produtos/lenco-demaquilante-jasmim-fenzza/2.webp']::text[]),
  -- sugestão de venda: R$ 21.90
  ('Sabonete de Banho Melancia Body Juice', 'sabonete-de-banho-melancia-body-juice', 'Sabonete líquido corporal com extrato de melancia, hidratante e revigorante, e niacinamida, que ajuda a fortalecer a barreira da pele. Limpa com delicadeza e deixa a pele macia e perfumada com um aroma suculento.

Conteúdo: 100 ml.
Validade: 10/2027.', 'Dermachem', 'corpo-e-banho', 0, 990, 1, false, array['/produtos/sabonete-de-banho-melancia-body-juice/1.webp','/produtos/sabonete-de-banho-melancia-body-juice/2.webp']::text[]),
  -- sugestão de venda: R$ 30.90
  ('Body Splash Glow Belle Essence', 'body-splash-glow-belle-essence', 'Colônia desodorante doce floral com notas de íris, baunilha, praline e patchouli. A fórmula leve tem partículas iluminadoras que deixam a pele radiante, com toque acetinado.

Conteúdo: 100 ml.
Validade: 08/2028.', 'Dermachem', 'perfumes', 0, 1380, 1, false, array['/produtos/body-splash-glow-belle-essence/1.webp','/produtos/body-splash-glow-belle-essence/2.webp']::text[]),
  -- sugestão de venda: R$ 34.90
  ('Body Splash Glow Blue Velvet', 'body-splash-glow-blue-velvet', 'Colônia desodorante floral adocicada que equilibra notas cítricas, flores brancas, baunilha cremosa e um fundo amadeirado. Prolonga a sensação de pós-banho com efeito radiante.

Conteúdo: 200 ml.
Validade: 06/2028.', 'Dermachem', 'perfumes', 0, 1570, 1, true, array['/produtos/body-splash-glow-blue-velvet/1.webp','/produtos/body-splash-glow-blue-velvet/2.webp']::text[]),
  -- sugestão de venda: R$ 34.90
  ('Body Splash Glow Aura Livre', 'body-splash-glow-aura-livre', 'Colônia desodorante floral aromática com lavanda, flor de laranjeira, baunilha e almíscar. Fórmula suave, boa fixação e efeito radiante para borrifar no corpo todo.

Conteúdo: 200 ml.
Validade: 06/2028.', 'Dermachem', 'perfumes', 0, 1570, 1, false, array['/produtos/body-splash-glow-aura-livre/1.webp','/produtos/body-splash-glow-aura-livre/2.webp']::text[]),
  -- sugestão de venda: R$ 28.90
  ('Body Splash Morango Body Juice', 'body-splash-morango-body-juice', 'Uma fragrância leve, moderna e cheia de atitude, para quem ama se sentir fresca o dia inteiro.

Conteúdo: 200 ml.
Validade: 05/2028.', 'Dermachem', 'perfumes', 0, 1280, 2, false, array['/produtos/body-splash-morango-body-juice/1.webp','/produtos/body-splash-morango-body-juice/2.webp','/produtos/body-splash-morango-body-juice/3.webp']::text[]),
  -- sugestão de venda: R$ 30.90
  ('Perfume Be Wild Moranguinho', 'perfume-be-wild-moranguinho-love-rain', 'Eau de parfum da coleção Be Wild Be You com acordes de morango, frutas vermelhas e pêssego sobre um fundo suave de almíscar. Frasco rosa de 20 ml com pingente de picolé de morango: cabe na bolsa.

Fixação de até 8 horas.
Conteúdo: 20 ml.
Validade: 05/2031.', 'Love Rain', 'perfumes', 0, 1380, 1, true, array['/produtos/perfume-be-wild-moranguinho-love-rain/1.webp']::text[]),
  -- sugestão de venda: R$ 25.90
  ('Gel Facial Peel Off Argila Negra', 'gel-peel-off-argila-negra', 'Máscara facial peel-off com argila negra, pró-vitamina B5 e ácido hialurônico. Ajuda a remover cravos e deixa a pele limpa, hidratada e revitalizada.

Como usar: aplique uma camada espessa no rosto limpo, espere 30 minutos e retire de baixo para cima. Depois, lave o rosto.

Conteúdo: 100 g.
Validade: 05/2028.', 'Dermachem', 'skincare', 0, 1180, 1, false, array['/produtos/gel-peel-off-argila-negra/1.webp','/produtos/gel-peel-off-argila-negra/2.webp']::text[]),
  -- sugestão de venda: R$ 19.90
  ('Sabonete Facial Rosa Mosqueta', 'sabonete-facial-rosa-mosqueta', 'Sabonete facial de rosa mosqueta, desenvolvido para peles secas e extrassecas. Tem ativos emolientes e hidratantes para limpar sem ressecar.

Validade: 07/2028.', 'Dermachem', 'skincare', 0, 890, 1, false, array['/produtos/sabonete-facial-rosa-mosqueta/1.webp','/produtos/sabonete-facial-rosa-mosqueta/2.webp']::text[]),
  -- sugestão de venda: R$ 12.90
  ('Sabonete Facial Mousse Feels Mood', 'sabonete-facial-mousse-feels-mood', 'Sabonete facial em mousse, revitalizante, antioxidante e hidratante.

Conteúdo: 150 ml.
Validade: 11/2026.', 'Ruby Rose', 'skincare', 0, 590, 1, false, array['/produtos/sabonete-facial-mousse-feels-mood/1.webp']::text[]),
  -- sugestão de venda: R$ 23.90
  ('Esfoliante Corporal Maracujá Body Juice', 'esfoliante-corporal-maracuja-body-juice', 'Esfoliante corporal com extrato de maracujá, vitamina E e argila amarela. Remove células mortas sem agredir e deixa a pele macia, uniforme e com toque sedoso. Dermatologicamente testado.

Conteúdo: 100 g.
Validade: 03/2028.', 'Dermachem', 'corpo-e-banho', 0, 1050, 2, false, array['/produtos/esfoliante-corporal-maracuja-body-juice/1.webp','/produtos/esfoliante-corporal-maracuja-body-juice/2.webp']::text[]),
  -- sugestão de venda: R$ 25.90
  ('Máscara de Cílios Definição', 'mascara-de-cilios-definicao-luisance', 'Máscara de cílios I Love Definição: separa e alonga os fios para cílios definidos com visual natural.

Validade: 06/2027.', 'Luisance', 'maquiagem', 0, 1147, 1, false, array['/produtos/mascara-de-cilios-definicao-luisance/1.webp','/produtos/mascara-de-cilios-definicao-luisance/2.webp','/produtos/mascara-de-cilios-definicao-luisance/3.webp']::text[]),
  -- sugestão de venda: R$ 28.90
  ('Sombra para Sobrancelha Brow Me', 'sombra-sobrancelha-brow-me-ruby-rose', 'Paleta compacta de sombras para sobrancelha, com alta pigmentação e boa fixação. Corrige falhas e desenha o formato dos fios. Acompanha pincel duplo para preencher e pentear.

Conteúdo: 4,8 g.
Validade: 04/2031.', 'Ruby Rose', 'maquiagem', 0, 1310, 1, false, array['/produtos/sombra-sobrancelha-brow-me-ruby-rose/1.webp']::text[]),
  -- sugestão de venda: R$ 18.90
  ('Lip Gloss Last Touch Rosé', 'lip-gloss-last-touch-rose-pink-21', 'Lip gloss Last Touch Diamond Edition, de brilho intenso com bastante glitter e um leve fundo de cor. Tom rosé com brilho perolado.

Conteúdo: 7 ml.
Validade: 03/2029.', 'Pink 21', 'maquiagem', 0, 832, 1, true, array['/produtos/lip-gloss-last-touch-rose-pink-21/1.webp']::text[]),
  -- sugestão de venda: R$ 18.90
  ('Lip Gloss Last Touch Pêssego', 'lip-gloss-last-touch-pessego-pink-21', 'Lip gloss Last Touch Diamond Edition, de brilho intenso com bastante glitter e um leve fundo de cor. Tom pêssego claro.

Conteúdo: 7 ml.
Validade: 03/2029.', 'Pink 21', 'maquiagem', 0, 832, 1, false, array['/produtos/lip-gloss-last-touch-pessego-pink-21/1.webp']::text[]),
  -- sugestão de venda: R$ 18.90
  ('Lip Gloss Last Touch Glitter Rosé', 'lip-gloss-last-touch-glitter-rose-pink-21', 'Lip gloss Last Touch Diamond Edition, de brilho intenso com bastante glitter e um leve fundo de cor. Tom rosé com glitter mais aparente.

Conteúdo: 7 ml.
Validade: 03/2029.', 'Pink 21', 'maquiagem', 0, 832, 1, false, array['/produtos/lip-gloss-last-touch-glitter-rose-pink-21/1.webp']::text[]),
  -- sugestão de venda: R$ 18.90
  ('Lip Gloss Last Touch Rosa', 'lip-gloss-last-touch-rosa-pink-21', 'Lip gloss Last Touch Diamond Edition, de brilho intenso com bastante glitter e um leve fundo de cor. Tom rosa suave.

Conteúdo: 7 ml.
Validade: 03/2029.', 'Pink 21', 'maquiagem', 0, 832, 1, false, array['/produtos/lip-gloss-last-touch-rosa-pink-21/1.webp']::text[]),
  -- sugestão de venda: R$ 18.90
  ('Lip Gloss Last Touch Dourado', 'lip-gloss-last-touch-dourado-pink-21', 'Lip gloss Last Touch Diamond Edition, de brilho intenso com bastante glitter e um leve fundo de cor. Tom dourado claro.

Conteúdo: 7 ml.
Validade: 03/2029.', 'Pink 21', 'maquiagem', 0, 832, 1, false, array['/produtos/lip-gloss-last-touch-dourado-pink-21/1.webp']::text[]),
  -- sugestão de venda: R$ 18.90
  ('Lip Gloss Last Touch Cristal', 'lip-gloss-last-touch-cristal-pink-21', 'Lip gloss Last Touch Diamond Edition, de brilho intenso com bastante glitter e um leve fundo de cor. Tom transparente com brilho.

Conteúdo: 7 ml.
Validade: 03/2029.', 'Pink 21', 'maquiagem', 0, 832, 1, false, array['/produtos/lip-gloss-last-touch-cristal-pink-21/1.webp']::text[]),
  -- sugestão de venda: R$ 12.90
  ('Gloss Magical Melu Bat Wing', 'gloss-magical-melu-bat-wing', 'Gloss Magical Melu com toque de cor e brilho espelhado. Hidrata e protege os lábios, com acabamento confortável que não gruda.', 'Ruby Rose', 'maquiagem', 0, 590, 1, false, array['/produtos/gloss-magical-melu-bat-wing/1.webp']::text[]),
  -- sugestão de venda: R$ 32.90
  ('Trio Hello Blush, Iluminador e Contorno', 'trio-hello-febella', 'Paleta prática com blush, iluminador e contorno em um estojo compacto: as três etapas para dar cor, luz e definição ao rosto, no dia a dia ou em ocasiões especiais.

Conteúdo: 12,5 g.
Validade: 06/2031.', 'Febella', 'maquiagem', 0, 1480, 1, true, array['/produtos/trio-hello-febella/1.webp','/produtos/trio-hello-febella/2.webp','/produtos/trio-hello-febella/3.webp']::text[])
) as v(name, slug, description, brand, category_slug, price_cents, cost_cents, stock, featured, images)
left join public.categories c on c.slug = v.category_slug
on conflict (slug) do nothing;
