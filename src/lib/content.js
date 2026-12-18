export const DEFAULT_FORM = {
  name: 'Novo conteúdo',
  topic: '',
  objective: 'educar',
  format: 'carousel',
  slideCount: 6,
  coverStyle: 'pergunta',
  variant: 'padrao',
  category: 'EDUCAÇÃO',
  cta: 'Salve este post e compartilhe com quem precisa.',
  details: '',
  hashtags: 'sozzashop, nuvemshop, ecommerce, lojavirtual, lojapersonalizada'
};

const genericBodies = [
  {
    title: 'Comece pelo essencial',
    body: (topic) => `Antes de decidir, vale entender o que realmente muda quando falamos sobre ${topic.toLowerCase()}. O contexto faz toda a diferença.`,
    visual: ['Entenda o conceito', 'Compare as possibilidades', 'Escolha com contexto']
  },
  {
    title: 'O que observar',
    body: (topic) => `Não fique só no nome. Observe como ${topic.toLowerCase()} aparece na prática e quais informações ajudam você a tomar uma decisão melhor.`,
    visual: ['Onde aparece', 'Como funciona', 'O que muda para você']
  },
  {
    title: 'Na prática, é assim',
    body: (topic) => `Use exemplos do seu dia a dia para reconhecer ${topic.toLowerCase()}. Uma boa comparação deixa a informação mais simples de aplicar.`,
    visual: ['Analise o cenário', 'Confira os detalhes', 'Aplique no seu caso']
  },
  {
    title: 'Guarde esta ideia',
    body: () => 'Quando você entende o conceito, consegue comparar opções com mais clareza e evitar confusões na hora de escolher.',
    visual: ['Informação clara', 'Comparação justa', 'Decisão consciente']
  },
  {
    title: 'Agora é com você',
    body: () => 'Volte a este conteúdo quando precisar. Salvar uma referência útil ajuda a transformar informação em ação.',
    visual: ['Revise o conceito', 'Compartilhe com alguém', 'Use quando precisar']
  }
];

function isCurrencyTopic(topic) {
  return /\busd\b|\bbrl\b|d[oó]lar|real brasileiro|moeda|c[aâ]mbio/i.test(topic);
}

function isStoreTopic(topic) {
  return /loja|nuvemshop|e-?commerce|venda online|tema personalizado/i.test(topic);
}

function chooseStyle(objective, requestedStyle) {
  if (requestedStyle && requestedStyle !== 'auto') return requestedStyle;
  if (objective === 'comparar') return 'split';
  if (objective === 'vender') return 'numero';
  if (objective === 'case') return 'mockup';
  if (objective === 'tutorial') return 'tipografia';
  if (objective === 'salvavel') return 'checklist';
  return 'pergunta';
}

export function buildSlides(form) {
  const topic = form.topic.trim() || 'Sua loja pode ter mais personalidade';
  const style = chooseStyle(form.objective, form.coverStyle);
  const total = form.format === 'story'
    ? Math.max(3, Math.min(8, Number(form.slideCount) || 5))
    : Math.max(5, Math.min(8, Number(form.slideCount) || 6));
  const contentCount = form.format === 'story' ? total - 2 : total - 2;
  const slides = [];

  slides.push({
    id: crypto.randomUUID(), type: 'cover', style,
    eyebrow: form.category || 'SOZZASHOP',
    title: topic,
    body: form.format === 'carousel' ? 'Uma explicação direta para você entender sem complicação.' : 'Entenda o que importa.',
    highlight: pickHighlight(topic),
    swipe: form.format === 'carousel' ? 'arrasta →' : '',
    visualItems: ['Entenda', 'Compare', 'Aplique']
  });

  const currencySlides = [
    {
      title: 'USD é o código do dólar',
      body: 'USD identifica o dólar dos Estados Unidos. É o código usado em cotações, pagamentos e operações internacionais.',
      visualItems: ['USD = dólar americano', 'Símbolo comum: US$', 'País: Estados Unidos']
    },
    {
      title: 'BRL representa o real',
      body: 'BRL é o código internacional do real brasileiro, a moeda oficial do Brasil.',
      visualItems: ['BRL = real brasileiro', 'Símbolo: R$', 'País: Brasil']
    },
    {
      title: 'Por que não confundir?',
      body: 'Os códigos identificam moedas diferentes. Antes de comparar preços, confira sempre qual moeda está sendo usada.',
      visualItems: ['Confira o código', 'Observe o símbolo', 'Veja a cotação aplicada']
    },
    {
      title: 'A conversão varia',
      body: 'O valor convertido depende da taxa de câmbio do momento e de possíveis tarifas da operação. Não existe uma equivalência fixa.',
      visualItems: ['Taxa de câmbio', 'Data da cotação', 'Tarifas da operação']
    },
    {
      title: 'Leia o preço com atenção',
      body: 'Ao ver um valor em uma loja ou plataforma internacional, confirme se ele está em USD ou BRL antes de concluir a compra.',
      visualItems: ['Identifique a moeda', 'Confira o total', 'Revise antes de pagar']
    }
  ];
  const storeSlides = [
    {
      title: 'Sua loja é sua marca',
      body: 'O visual da loja ajuda a apresentar sua marca, organizar os produtos e criar uma experiência coerente para quem compra.',
      visualItems: ['Cores da sua marca', 'Tipografia consistente', 'Produtos bem apresentados']
    },
    {
      title: 'Tema pronto ou sob medida?',
      body: 'Um tema pronto oferece uma estrutura inicial. Um tema personalizado permite planejar a experiência de acordo com a identidade e as necessidades da sua marca.',
      visualItems: ['Estrutura visual', 'Organização do conteúdo', 'Detalhes da identidade']
    },
    {
      title: 'Você aprova antes',
      body: 'Na SozzaShop, o processo passa pelo briefing e pela apresentação do layout. Você aprova as versões de computador e celular antes do código.',
      visualItems: ['Conversa de briefing', 'Layout para aprovar', 'Tema publicado']
    },
    {
      title: 'Tudo começa pela ideia',
      body: 'Reúna referências, explique o que sua loja precisa comunicar e mostre o que não pode faltar na experiência de compra.',
      visualItems: ['Referências visuais', 'Objetivo da loja', 'Prioridades do projeto']
    },
    {
      title: 'Sua loja pode ter sua cara',
      body: 'Uma identidade consistente ajuda o cliente a reconhecer sua marca em cada etapa da navegação.',
      visualItems: ['Mais identidade', 'Mais coerência', 'Mais clareza']
    }
  ];
  const source = isCurrencyTopic(topic) ? currencySlides : isStoreTopic(topic) ? storeSlides : genericBodies.map((item) => ({
    title: item.title,
    body: item.body(topic),
    visualItems: item.visual
  }));

  for (let i = 0; i < contentCount; i += 1) {
    const item = source[i % source.length];
    slides.push({
      id: crypto.randomUUID(), type: 'content', style: 'padrao',
      eyebrow: `${form.category || 'CONTEÚDO'} · PASSO ${i + 1}`,
      title: item.title,
      body: i === 0 && form.details?.trim() ? `${item.body}\n\nInformação do briefing: ${form.details.trim()}` : item.body,
      visualItems: item.visualItems,
      variant: form.variant || 'padrao'
    });
  }

  slides.push({
    id: crypto.randomUUID(), type: 'cta', style: 'centrado',
    eyebrow: 'SOZZASHOP',
    title: form.objective === 'vender' ? 'Vamos criar sua loja?' : 'Fez sentido para você?',
    body: form.cta || 'Acesse o link na bio e conheça a SozzaShop.',
    visualItems: ['Parceiro credenciado Nuvemshop', 'sozza.com.br']
  });
  return slides;
}

function pickHighlight(topic) {
  const words = topic.split(/\s+/).filter(Boolean);
  return words.length > 1 ? words.slice(-Math.min(2, words.length)).join(' ') : topic;
}

export function buildCaption(form) {
  const topic = form.topic.trim() || 'Esse assunto';
  const tags = (form.hashtags || 'sozzashop, nuvemshop, ecommerce, lojavirtual')
    .split(/[,#\s]+/).map((tag) => tag.trim()).filter(Boolean).slice(0, 10)
    .map((tag) => `#${tag.replace(/^#/, '')}`).join(' ');
  return `${topic}: entender os detalhes faz diferença.\n\nNeste conteúdo, reunimos os pontos principais para você consultar, comparar e aplicar no seu dia a dia. Salve para rever quando precisar.\n\nQuer conversar sobre sua loja? Acesse o link na bio ou fale com a SozzaShop pelo direct.\n\n${tags}`;
}

export function parseDesignTokens(markdown) {
  const match = markdown.match(/```tokens\s*([\s\S]*?)```/i);
  const source = match?.[1] || '';
  return source.split('\n').map((line) => {
    const [key, ...rest] = line.split(':');
    if (!key || !rest.length) return null;
    return [key.trim(), rest.join(':').trim()];
  }).filter(Boolean).reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
}

export const DEFAULT_DESIGN_MD = `# design.md — Instagram @_sozzashop

Padrão visual e de voz das artes da Sozza Shop (temas personalizados para Nuvemshop). O Instagram é uma extensão do site sozza.com.br: mesmas cores, mesma fonte, mesmo tom.

## Tokens (lidos pelo gerador para pintar as imagens)

\`\`\`tokens
pri: #0052F2
pri-dk: #4083FF
pri2: #0a3fb8
cinza: #F2F4F8
soft: #E6EEFE
acento: #A373FF
acento2: #6980FF
fonte: Poppins
handle: @_sozzashop
site: sozza.com.br
\`\`\`

- pri: azul royal, destaque de texto em fundo claro, botões, números, fundo do CTA.
- pri-dk: azul para destaque sobre fundo preto.
- cinza: fundo claro alternativo e cards.
- acento / acento2: só formas decorativas (círculo atrás do celular, forma no CTA). Nunca em texto.

## Cores

- Lidere sempre com preto, branco e azul. O azul é o único destaque de texto.
- Texto só em preto, branco, cinzas ou azul.
- Fundos das telas de conteúdo alternam: branco → cinza → preto → branco. CTA sempre azul.
- Na capa, o padrão é só de cor: o layout muda de post para post. Evite três capas seguidas com o mesmo fundo.

## Tipografia

- Só Poppins. Bold e ExtraBold apenas na capa e no CTA; demais títulos SemiBold.
- Na capa o tamanho é livre (de 90 a 500 px), desde que o gancho seja legível na miniatura do feed.
- Títulos em caixa normal, quebrados em linhas curtas (3–4 palavras).
- Destaque 1–2 palavras por título, mudando só a cor (marque com [colchetes]).
- Caixa alta só nos selos (ex.: TUTORIAL, PASSO 1 DE 5, CASE).

## Estrutura

- Telas de conteúdo e CTA: cabeçalho (logo à esquerda, @_sozzashop à direita) e rodapé (categoria à esquerda, sozza.com.br · N/total à direita).
- Capa: só a logo é obrigatória, em qualquer posição. @, rodapé, selo e texto de apoio são opcionais.
- Conteúdo: selo + progresso (em sequências), título, parágrafo curto e um bloco visual: checks, cards (o primeiro azul), etiquetas ou celular com print.
- CTA: fundo azul, título forte, texto, selo opcional, botão branco e, se fizer sentido, selos curtos (ex.: Parceiro credenciado Nuvemshop; Cartão, Pix ou boleto).
- Carrossel: 1 capa + 3 a 6 telas de conteúdo + 1 CTA. Stories: sequência curta, um modelo vertical de tela cheia por tela (poster, pergunta, celular, etapas, vitrine, chat, numero, comparacao, lista, convite). Cor, formas e celulares sangram até as bordas; só o texto fica fora das faixas de 250 px de cima e de baixo. Sem cabeçalho, rodapé, botão desenhado ou numeração.

## Capas

Fixo em toda capa: paleta, Poppins, logo presente, gancho de até 7 palavras legível na miniatura e, no carrossel, um convite para deslizar (cta_capa: "arrasta →", "salva e arrasta →", "salva esse post"). O perfil mostra a capa cortada em 3:4: título e logo a pelo menos 40 px das laterais.

Rotação: nunca repita o estilo das 2 últimas capas. Escolha o estilo pelo conteúdo: tutorial pede tipografia ou checklist; comparação pede split; case pede mockup ou colagem; venda pede número ou pergunta.

Catálogo (campo "estilo"):

- tipografia: número ou palavra gigante (destaque + destaque2) com a frase embaixo de um fio. Fundo azul. Bom para tutoriais e listas ("5 passos").
- pergunta: pergunta provocativa grande, palavra-chave em bloco azul ([colchetes]), sem imagem. Fundo preto. Bom para dores, mitos, "você sabia".
- mockup: celular grande inclinado sobre um círculo azul gigante, título curto em cima. Fundo cinza. Bom para cases e novidades.
- split: metade preta × metade branca, rótulo e palavra de cada lado (split.esq / split.dir) e o título numa faixa azul ("Qual vende mais?"). Bom para tema pronto × sob medida, antes × depois.
- numero: dado real gigante em azul (destaque: "R$800", "3 etapas") e a frase que o explica. Fundo branco. Só com números confirmados.
- notificacao: até 3 notificações genéricas empilhadas (notificacoes) e uma frase forte. Fundo azul. Bom para desejo. Sempre genéricas, sem valores, com o rótulo "ilustrativas".
- checklist: cartão branco inclinado com título e 3 a 5 caixas (itens), algumas marcadas. Fundo cinza. Bom para conteúdo para salvar.
- colagem: 3 telas de loja inclinadas que somem no preto, título grande embaixo (imagens). Bom para portfólio e "lojas entregues".
- cardprevia: título forte, linha "em N telas" e um card de navegador com a loja (card.url, card.tag, card.legenda, imagem). Fundo branco. Bom para guias, resumos e cases.
- classico: título à esquerda e celular à direita sobre círculo violeta. Use raramente.

## Variantes de conteúdo (campo "variante")

- contraste: dois cards, o "jeito comum" tracejado e o "jeito certo" branco com sombra azul, e uma faixa azul com a fórmula. Bom para regras e erros comuns.
- lista: 3 a 5 itens numerados com selos alternando azul e preto, separados por fios. Bom para o que levar, o que conferir.
- planos: checks do que vem incluso e 2 cards de preço, o recomendado em azul, com nota de rodapé. Só preços do site.
- timeline: linha vertical com pontos e 2 a 4 etapas. Bom para processo.
- padrao: o layout de sempre (cards, checks, etiquetas ou celular).
- Telas pretas ganham um brilho azul no canto superior direito.
- CTA "centrado": ícone da sacola no centro, título, apoio, botão branco e selos. Alterne com o CTA padrão.

## Voz

- Missão: mostrar que a loja do cliente pode ter a cara da marca dele, sem complicação.
- Magnético (abra com curiosidade), provocativo (frases curtas, toma posição), empoderador (foco no que o cliente consegue fazer).
- Segunda pessoa ("você", "sua loja"); em nome da empresa use "nós" / "a SozzaShop".
- Uma ideia por tela. Parágrafos de até 2–3 linhas; itens com até 6 palavras.
- Evite: revolucionário, inovador, incrível, poderoso, robusto, solução completa, alavancar, sinergia, desbloquear, "levar ao próximo nível".
- Prefira: criar, mostrar, aprovar, vender, publicar, editar, lembrar da sua marca.

## Fatos que podem aparecer

- Do layout à publicação; o cliente aprova a versão de computador e celular antes do código.
- Processo: conversa de briefing → layout para aprovar → tema publicado.
- Não prometa reembolso em 7 dias nem suporte de 01 ano incluso: essas garantias não existem. Não crie outras garantias.
- Parceiro credenciado Nuvemshop.
- Planos: Suporte (R$450), Essencial (R$800 ou 2x R$400), Sob medida (R$1.400 ou 2x R$700). Confira no site antes de publicar.
- Cases autorizados: Alna Shop (@alnashop____), Tropical Soul (@usetropicalsoul), Pansy Club (@pansy.club).
- Nunca invente números, depoimentos, prazos ou resultados.

## Legenda

- 1ª linha: gancho da capa reescrito. 2–4 linhas de valor. CTA (salvar, link na bio, direct). 5–10 hashtags.`;
