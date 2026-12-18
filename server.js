import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import express from 'express';
import Anthropic from '@anthropic-ai/sdk';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const MAX_TOKENS = Number(process.env.CLAUDE_MAX_TOKENS) || 8000;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// A página usa o design.md da raiz do repositório como padrão.
// Edite o arquivo e recarregue a página para mudar as diretrizes padrão.
app.get(['/', '/index.html'], async (_req, res, next) => {
  try {
    const [html, md] = await Promise.all([
      readFile(path.join(publicDir, 'index.html'), 'utf8'),
      readFile(path.join(root, 'design.md'), 'utf8').catch(() => null)
    ]);
    let out = html;
    if (md) {
      const literal = JSON.stringify(md).slice(1, -1).replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
      out = html.replace(/const DEFAULT_MD=`[\s\S]*?`;\n/, () => `const DEFAULT_MD=\`${literal}\`;\n`);
    }
    res.type('html').send(out);
  } catch (err) {
    next(err);
  }
});

app.use(express.static(publicDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', aiConfigured: Boolean(process.env.ANTHROPIC_API_KEY), model: MODEL });
});

function parseJson(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error('invalid_json');
  }
}

// Recebe o mesmo prompt que o artefato manda para o Claude e devolve o JSON da resposta.
app.post('/api/generate', async (req, res) => {
  const prompt = req.body?.prompt;
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ code: 'bad_request', error: 'Prompt vazio.' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ code: 'not_configured', error: 'Configure ANTHROPIC_API_KEY no arquivo .env.' });
  }
  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }]
    });
    if (message.stop_reason === 'refusal') {
      return res.status(422).json({ code: 'refused', error: 'O Claude não gerou essa resposta.' });
    }
    const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    let data;
    try {
      data = parseJson(text);
    } catch {
      return res.status(502).json({ code: 'invalid_json', error: 'A resposta veio incompleta.' });
    }
    res.json(data);
  } catch (err) {
    const status = err?.status;
    console.error('Falha na geração com o Claude:', err?.message || err);
    if (status === 429 || status === 529) return res.status(429).json({ code: 'rate_limited', error: 'Limite de uso atingido.' });
    if (status === 401 || status === 403) return res.status(503).json({ code: 'not_configured', error: 'Chave da API inválida.' });
    res.status(502).json({ code: 'unavailable', error: 'Não foi possível gerar com o Claude.' });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Gerador de artes Sozza: http://localhost:${port}`));
