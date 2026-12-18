// Substitui as capacidades que o claude.ai oferece ao artefato (window.claude.use)
// para o gerador rodar fora do claude.ai, com o servidor Node deste repositório.
//
// - sample:    gera o JSON das artes chamando POST /api/generate (Claude via API da Anthropic)
// - downloads: baixa o arquivo direto no navegador
// - db:        null, então o design.md editado fica salvo no localStorage do navegador
(function () {
  const fail = (code, message) => { const e = new Error(message || code); e.code = code; return e; };

  async function generate(prompt, opts = {}) {
    let res;
    try {
      res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, modelTier: opts.modelTier || 'default' }),
        signal: opts.signal
      });
    } catch (err) {
      if (err && err.name === 'AbortError') throw fail('cancelled');
      throw fail('offline');
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* resposta sem JSON */ }
    if (!res.ok) throw fail((data && data.code) || 'unavailable', data && data.error);
    return data;
  }

  const sample = async (prompt, opts) => {
    const data = await generate(prompt, opts);
    return { text: typeof data === 'string' ? data : JSON.stringify(data) };
  };
  sample.json = (prompt, opts) => generate(prompt, opts);

  const downloads = {
    async save({ filename, data }) {
      if (!filename || data == null) throw fail('bad_request');
      const blob = data instanceof Blob ? data : new Blob([data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      return { status: 'saved' };
    }
  };

  const caps = { sample, downloads, db: null };
  window.claude = { use: async (name) => (name in caps ? caps[name] : null) };
})();
