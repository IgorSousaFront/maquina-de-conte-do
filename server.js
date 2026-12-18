import 'dotenv/config';
import express from 'express';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', aiConfigured: Boolean(process.env.ANTHROPIC_API_KEY && process.env.CLAUDE_MODEL) });
});

app.post('/api/generate', async (req, res) => {
  const { form = {}, designMd = '' } = req.body || {};
  if (!form.topic?.trim()) return res.status(400).json({ error: 'Informe o tema do conteúdo.' });
  if (!process.env.ANTHROPIC_API_KEY || !process.env.CLAUDE_MODEL) {
    return res.status(503).json({ error: 'Configure ANTHROPIC_API_KEY e CLAUDE_MODEL no arquivo .env.' });
  }

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const slideCount = Math.max(3, Math.min(8, Number(form.slideCount) || 6));
    const prompt = `Você é diretor de criação e copywriter da SozzaShop. Crie conteúdo para Instagram seguindo integralmente o design.md abaixo.\n\nDESIGN.MD:\n${designMd}\n\nBRIEFING DO POST:\n${JSON.stringify({
      topic: form.topic,
      format: form.format,
      slideCount,
      objective: form.objective,
      coverStyle: form.coverStyle,
      category: form.category,
      variant: form.variant,
      details: form.details,
      cta: form.cta,
      hashtags: form.hashtags
    }, null, 2)}\n\nREGRAS OBRIGATÓRIAS:\n- Responda SOMENTE com JSON válido, sem markdown ou comentários.\n- Para o tema da capa, siga o campo coverStyle do briefing; auto permite escolher.\n- A propriedade raiz deve ser {"slides": [...], "caption": "..."}.\n- Crie exatamente ${slideCount} telas. Para carrossel: 1 capa, telas de conteúdo e 1 CTA. Para stories: sequência vertical, sem cabeçalho, rodapé, botão desenhado ou numeração.\n- Cada slide deve ter: type (cover|content|cta), style, eyebrow, title, body e visualItems (array de até 5 strings). A capa também pode ter swipe.\n- Use textos curtos, uma ideia por tela, tom direto, em português do Brasil.\n- Respeite o estilo de capa solicitado, quando informado; caso seja auto, escolha conforme o objetivo.\n- Não invente números, preços, prazos, depoimentos, resultados, garantias ou dados. Use apenas informações fornecidas no briefing ou no design.md. Se faltarem dados, explique o conceito sem criar valores.\n- Não invente endereço, site, arroba ou benefícios.\n- A legenda deve seguir a seção Legenda do design.md.\n- Não inclua instruções sobre design no texto final.\n\nUse as seguintes proporções de slides: primeira capa, ${slideCount - 2} telas de conteúdo e uma tela final CTA (em stories, a última tela é um convite sem botão visual).`;
    const message = await client.messages.create({
      model: process.env.CLAUDE_MODEL,
      max_tokens: 4500,
      messages: [{ role: 'user', content: prompt }]
    });
    const raw = message.content.filter((item) => item.type === 'text').map((item) => item.text).join('\n').trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const result = JSON.parse(cleaned);
    if (!Array.isArray(result.slides) || result.slides.length !== slideCount) {
      throw new Error('A resposta da IA não respeitou a quantidade de telas solicitada.');
    }
    const slides = result.slides.map((slide, index) => ({
      type: index === 0 ? 'cover' : index === slideCount - 1 ? 'cta' : 'content',
      style: typeof slide.style === 'string' ? slide.style : (index === 0 ? (form.coverStyle && form.coverStyle !== 'auto' ? form.coverStyle : 'pergunta') : 'padrao'),
      eyebrow: String(slide.eyebrow || form.category || 'SOZZASHOP'),
      title: String(slide.title || ''),
      body: String(slide.body || ''),
      visualItems: Array.isArray(slide.visualItems) ? slide.visualItems.slice(0, 5).map(String) : [],
      ...(index > 0 && index < slideCount - 1 ? { variant: String(slide.variant || form.variant || 'padrao') } : {}),
      ...(slide.swipe ? { swipe: String(slide.swipe) } : {})
    }));
    res.json({ slides, caption: String(result.caption || '') });
  } catch (error) {
    console.error('Falha na geração com Claude:', error);
    res.status(502).json({ error: 'Não foi possível gerar o conteúdo com IA.', detail: error.message });
  }
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`SozzaShop Studio API: http://localhost:${port}`));
