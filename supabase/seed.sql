-- Seed: 42 produtos migrados do Kiwify
-- Execute no painel SQL do Supabase APÓS a migração 002_add_categoria.sql
-- Pré-requisito: tabela produtos com coluna categoria

INSERT INTO produtos (nome, slug, descricao, preco, ativo, categoria, capa_url, arquivo_path)
VALUES

-- =============================================
-- PHOTO STILLO (5 produtos)
-- =============================================

(
  'ALTITUDE — Curso presencial de fotografia e filmagem com drone',
  'altitude-curso-presencial-fotografia-filmagem-drone',
  'Curso presencial completo de fotografia e filmagem com drone.',
  800.00, true, 'photo-stillo', null, null
),
(
  'Vale-ensaio Feminino Externo · Black Friday',
  'vale-ensaio-feminino-externo-black-friday',
  'Vale-ensaio fotográfico feminino externo. Promoção Black Friday.',
  600.00, true, 'photo-stillo', null, null
),
(
  'Workshop Um Dia com Anderson Fernandes',
  'workshop-um-dia-com-anderson-fernandes',
  'Workshop imersivo de um dia com Anderson Fernandes. Fotografia, negócios e posicionamento.',
  597.00, true, 'photo-stillo', null, null
),
(
  'Ensaio fotográfico',
  'ensaio-fotografico',
  'Sessão de ensaio fotográfico profissional com Anderson Fernandes.',
  800.00, true, 'photo-stillo', null, null
),
(
  'Photography Business Planner — Fotógrafo Organizado',
  'photography-business-planner-fotografo-organizado',
  'Planner completo para fotógrafos organizarem seus negócios, finanças e agenda.',
  67.00, true, 'photo-stillo', null, null
),

-- =============================================
-- STILLO DIGITAL (37 produtos)
-- =============================================

-- Apps
(
  'Amigo Oculto de Natal — App Stillo Digital',
  'amigo-oculto-de-natal-app-stillo-digital',
  'App para organizar amigo oculto de Natal com sorteio digital e integração com grupos.',
  15.99, true, 'stillo-digital', null, null
),
(
  'Garagem Gold — App de manutenção do carro',
  'garagem-gold-app-manutencao-do-carro',
  'App para controle e agenda de manutenção do seu veículo.',
  19.90, true, 'stillo-digital', null, null
),
(
  'Finanças Fernandes — Plano Anual',
  'financas-fernandes-plano-anual',
  'Acesso anual ao app de gestão financeira pessoal Finanças Fernandes.',
  67.00, true, 'stillo-digital', null, null
),
(
  'Finanças Fernandes — Acesso Vitalício',
  'financas-fernandes-acesso-vitalicio',
  'Acesso vitalício ao app de gestão financeira pessoal Finanças Fernandes.',
  167.00, true, 'stillo-digital', null, null
),

-- Prompts de IA
(
  'Pack de Prompts de IA — Acesso Vitalício',
  'pack-de-prompts-de-ia-acesso-vitalicio',
  'Mais de 100 prompts de inteligência artificial para fotógrafos, criadores e empreendedores. Acesso vitalício com atualizações.',
  39.90, true, 'stillo-digital', null, null
),
(
  'Pack de Prompts de IA — Natal & Réveillon 2027',
  'pack-de-prompts-de-ia-natal-reveillon-2027',
  'Pack especial de prompts de IA com tema Natal e Réveillon 2027.',
  9.90, true, 'stillo-digital', null, null
),

-- Ebooks / Livros
(
  'Levanta e Vai: 365 Dias de Fé, Coragem e Propósito',
  'levanta-e-vai-365-dias-de-fe-coragem-e-proposito',
  'Livro devocional com 365 reflexões diárias de fé, coragem e propósito para transformar sua vida.',
  27.00, true, 'stillo-digital', null, null
),
(
  'Mãe Atípica, Mulher Inteira: guia de direitos, leis e cuidados para quem cria uma criança autista',
  'mae-atipica-mulher-inteira-guia-direitos-leis-cuidados',
  'Guia completo de direitos, leis e cuidados para mães que criam crianças autistas.',
  27.00, true, 'stillo-digital', null, null
),
(
  'Não É Falta de Limite: o TDAH do seu filho e o cansaço que ninguém vê',
  'nao-e-falta-de-limite-tdah-filho-cansaco',
  'Ebook sobre TDAH infantil — para pais que precisam entender o filho e cuidar de si mesmos.',
  19.90, true, 'stillo-digital', null, null
),

-- Outros
(
  'Nome personalizado + tema Copa do Mundo BRASIL!',
  'nome-personalizado-tema-copa-do-mundo-brasil',
  'Sticker personalizado com seu nome e o tema Copa do Mundo BRASIL!',
  5.99, true, 'stillo-digital', null, null
),
(
  'Aprendendo a usar o celular e as mídias sociais',
  'aprendendo-a-usar-o-celular-e-as-midias-sociais',
  'Guia prático para iniciantes aprenderem a usar o celular e as principais mídias sociais.',
  19.90, true, 'stillo-digital', null, null
),

-- Packs de Figurinhas (26 packs)
(
  'Pack de Figurinhas — Viagem',
  'pack-de-figurinhas-viagem',
  'Pack com figurinhas e stickers temáticos de viagem para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — TBT',
  'pack-de-figurinhas-tbt',
  'Pack com figurinhas e stickers temáticos de TBT para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — São João / Caipira',
  'pack-de-figurinhas-sao-joao-caipira',
  'Pack com figurinhas e stickers temáticos de São João e festa caipira para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Sombras',
  'pack-de-figurinhas-sombras',
  'Pack com figurinhas e stickers temáticos de sombras para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Praia',
  'pack-de-figurinhas-praia',
  'Pack com figurinhas e stickers temáticos de praia para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Palavras',
  'pack-de-figurinhas-palavras',
  'Pack com figurinhas e stickers de frases e palavras para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Luta em Geral',
  'pack-de-figurinhas-luta-em-geral',
  'Pack com figurinhas e stickers temáticos de artes marciais e lutas para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Loja',
  'pack-de-figurinhas-loja',
  'Pack com figurinhas e stickers para divulgar sua loja no WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Localização',
  'pack-de-figurinhas-localizacao',
  'Pack com figurinhas e stickers de localização e mapas para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Hashtag Frases',
  'pack-de-figurinhas-hashtag-frases',
  'Pack com figurinhas e stickers de hashtags e frases motivacionais para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Gospel',
  'pack-de-figurinhas-gospel',
  'Pack com figurinhas e stickers temáticos gospel e cristãos para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Frases Diversas',
  'pack-de-figurinhas-frases-diversas',
  'Pack com figurinhas e stickers de frases diversas para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Final de Semana',
  'pack-de-figurinhas-final-de-semana',
  'Pack com figurinhas e stickers temáticos de final de semana para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Estética Automotiva',
  'pack-de-figurinhas-estetica-automotiva',
  'Pack com figurinhas e stickers de estética automotiva para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Esporte',
  'pack-de-figurinhas-esporte',
  'Pack com figurinhas e stickers temáticos de esporte para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Emojis',
  'pack-de-figurinhas-emojis',
  'Pack com figurinhas e stickers de emojis para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Elementos Minimalistas',
  'pack-de-figurinhas-elementos-minimalistas',
  'Pack com figurinhas e stickers de elementos minimalistas para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Dias da Semana',
  'pack-de-figurinhas-dias-da-semana',
  'Pack com figurinhas e stickers dos dias da semana para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Dia dos Namorados',
  'pack-de-figurinhas-dia-dos-namorados',
  'Pack com figurinhas e stickers temáticos de Dia dos Namorados para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Dia das Mães',
  'pack-de-figurinhas-dia-das-maes',
  'Pack com figurinhas e stickers temáticos de Dia das Mães para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Corrida',
  'pack-de-figurinhas-corrida',
  'Pack com figurinhas e stickers temáticos de corrida e running para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Café',
  'pack-de-figurinhas-cafe',
  'Pack com figurinhas e stickers temáticos de café para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Bom Dia / Boa Tarde',
  'pack-de-figurinhas-bom-dia-boa-tarde',
  'Pack com figurinhas e stickers de saudações diárias para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Bike',
  'pack-de-figurinhas-bike',
  'Pack com figurinhas e stickers temáticos de bicicleta e ciclismo para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Barbeiro',
  'pack-de-figurinhas-barbeiro',
  'Pack com figurinhas e stickers temáticos de barbearia para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
),
(
  'Pack de Figurinhas — Academia',
  'pack-de-figurinhas-academia',
  'Pack com figurinhas e stickers temáticos de academia e fitness para WhatsApp.',
  9.90, true, 'stillo-digital', null, null
)

ON CONFLICT (slug) DO NOTHING;
