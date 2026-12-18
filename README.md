# Máquina de conteúdo — Gerador de artes Sozza

Ferramenta que transforma um briefing em artes prontas para o Instagram da [@_sozzashop](https://www.instagram.com/_sozzashop/): carrossel, post estático, stories ou capa de reels. Você cola o briefing, escolhe o formato, responde às perguntas que faltarem e baixa as imagens em PNG (ou tudo num `.zip` com a legenda), seguindo o `design.md`.

Este repositório é a mesma página do artefato "Gerador de artes Sozza" criado no claude.ai, adaptada para rodar fora dele. O visual, os modelos e as regras são os mesmos. Mudou só a ligação com o Claude: no claude.ai a página usa as capacidades do artefato, e aqui usa um servidor Node com a API da Anthropic.

## O que tem

- **Formatos:** carrossel (1080×1350), post estático, stories (1080×1920) e capa de reels.
- **Capas:**
  - 10 estilos: tipografia gigante, card de prévia, pergunta com marca-texto, mockup dominante, split, número em destaque, notificação, checklist, colagem e clássica.
  - Grade com prévia de cada estilo.
  - Rotação automática, que não repete as 2 últimas capas.
- **Telas de conteúdo:**
  - Padrão (cards, checks, etiquetas ou celular).
  - Contraste, lista numerada, planos e linha do tempo.
- **CTA:** padrão ou centrado.
- **Stories:**
  - 10 modelos de tela cheia.
  - Exemplo pronto com 8 stories.
  - Guia da área segura.
- **Perguntas antes de gerar:** o Claude pergunta o que falta no briefing em vez de inventar fatos.
- **Ajustes:** em texto livre ou troca do estilo da capa depois de gerar.
- **Download:** de cada PNG ou de tudo em `.zip`, com a legenda. Há também o botão **Limpar briefing e artes**.
- **design.md editável na própria página:** as cores e a fonte do bloco `tokens` vão direto para as imagens.

## Rodar

Requisitos: Node.js 20 ou mais novo e uma chave da [API da Anthropic](https://console.anthropic.com).

```bash
npm install
cp .env.example .env   # preencha ANTHROPIC_API_KEY
npm start
```

Abra http://localhost:3000.

Use `npm run dev` para reiniciar o servidor sozinho quando editar `server.js`.

Sem a chave, a página abre normalmente: dá para ver as prévias dos estilos e o exemplo de stories. Só a geração pede a chave.

## Configuração (`.env`)

| Variável | Para quê | Padrão |
|---|---|---|
| `ANTHROPIC_API_KEY` | Chave da API. Fica só no servidor e nunca vai para o navegador. | obrigatória para gerar |
| `CLAUDE_MODEL` | Modelo usado na geração | `claude-sonnet-5-5` |
| `CLAUDE_MAX_TOKENS` | Limite de tokens da resposta | `8000` |
| `PORT` | Porta do servidor | `3000` |

## design.md

O arquivo `design.md` da raiz é o padrão da página:
- **Mudar o padrão de todo mundo:** edite o arquivo e recarregue a página.
- **Mudar só no seu navegador:** use o painel "design.md" da própria página e clique em "Salvar design.md". Essa versão fica no `localStorage` e vale até você clicar em "Voltar ao padrão".

## Estrutura

```text
├── design.md             diretrizes padrão (marca, cores, voz, catálogo de capas)
├── server.js             servidor Express: entrega a página e chama o Claude em /api/generate
├── public/
│   ├── index.html        a página do gerador (igual ao artefato)
│   ├── story.js          modelos de stories
│   ├── story.css
│   └── claude-shim.js    substitui as capacidades do claude.ai (gerar, baixar, salvar)
├── .env.example
└── package.json
```

## Como funciona a troca do claude.ai pelo servidor

No claude.ai, a página chama `claude.use('sample')`, `claude.use('downloads')` e `claude.use('db')`. O `claude-shim.js` recria essas três funções:

- **`sample`:** manda o prompt para `POST /api/generate`, que chama o Claude e devolve o JSON das artes.
- **`downloads`:** baixa o arquivo direto no navegador.
- **`db`:** fica desligado, então o design.md editado é salvo no `localStorage`.

Para atualizar a partir de uma nova versão do artefato:
1. Copie `index.html`, `story.js` e `story.css` do artefato para `public/`.
2. Mantenha a linha `<script src="claude-shim.js"></script>` antes de `story.js`.
3. Mantenha as mensagens `not_configured` e `offline` em `errMsg`.

## Publicar

Hospede como um app Node que roda `npm start`, em serviços como Render, Railway ou Fly.io, e configure as variáveis do `.env` no painel do serviço.

A geração gasta créditos da sua conta Anthropic. Antes de deixar o endereço público, coloque login ou outra proteção na frente.
