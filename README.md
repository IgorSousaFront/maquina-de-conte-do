# SozzaShop Studio

Aplicação web para planejar, gerar, editar e exportar conteúdos de Instagram alinhados à identidade da SozzaShop.

> A referência `claude.ai/artifact/...` não estava acessível durante a implementação. Este projeto é uma implementação funcional baseada no `design.md` fornecido na conversa, não uma cópia pixel a pixel verificada do Artifact original.

## Funcionalidades

- Criação de carrosséis e sequências de Stories.
- Briefing com tema, objetivo, quantidade de telas, estilo de capa, variante visual, informações obrigatórias, CTA e hashtags.
- Geração textual com Claude via API da Anthropic, quando configurada.
- Geração local por modelos de conteúdo quando a API não está configurada ou não responde.
- Pré-visualização dos formatos 4:5 e 9:16.
- Edição individual de selo, título, texto e itens visuais.
- Adição, duplicação, remoção e reordenação de telas.
- Edição e cópia da legenda.
- Exportação da tela atual em PNG e do conjunto em ZIP, incluindo legenda.
- Biblioteca local para salvar, abrir, duplicar, buscar e excluir projetos.
- Editor de `design.md`, importação de outro Markdown, leitura dos tokens de cor e download do arquivo.
- Persistência local no navegador por `localStorage`.

## Requisitos

- Node.js 20 ou superior.
- npm.
- Para geração com IA: chave de API da Anthropic e um identificador de modelo habilitado na sua conta.

## Instalação

```bash
npm install
```

## Executar localmente

```bash
npm run dev
```

O Vite inicia a interface e encaminha `/api` para o servidor local na porta `3001`. Sem configuração da Anthropic, o Studio continua funcionando com os modelos locais de conteúdo.

## Habilitar geração com Claude

1. Copie `.env.example` para `.env`.
2. Preencha `ANTHROPIC_API_KEY` com sua chave.
3. Preencha `CLAUDE_MODEL` com o identificador de modelo disponível na sua conta Anthropic.
4. Reinicie `npm run dev`.

A chave fica no servidor Node e não é enviada ao navegador.

## Build da interface

```bash
npm run build
npm run preview
```

O build acima gera a interface estática em `dist/`. Para manter a geração com Claude em produção, hospede também `server.js` e configure o servidor web para encaminhar as requisições `/api/*` para o Node na porta configurada. Não exponha o servidor de geração publicamente sem adicionar autenticação, limites de uso e proteção contra abuso.

## Persistência

Os projetos e a versão editada de `design.md` são salvos no `localStorage` do navegador. Isso significa que a biblioteca fica no mesmo navegador e dispositivo; ainda não existe banco de dados, login ou sincronização entre usuários.

## Exportação

- PNG atual: exporta a tela selecionada em alta resolução.
- Exportar tudo: cria um ZIP com os PNGs de todas as telas e um arquivo `legenda.txt`.

As artes são renderizadas por HTML/CSS com componentes visuais. Esta versão não gera fotografias ou imagens rasterizadas por um serviço de geração de imagens.

## Estrutura

```text
sozzashop-studio/
├── design.md
├── server.js
├── vite.config.js
├── index.html
├── package.json
├── .env.example
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    └── lib/
        └── content.js
```
