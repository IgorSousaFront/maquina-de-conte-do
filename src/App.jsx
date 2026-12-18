import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Copy, Download, FileImage, FileText, FolderOpen, Grid2X2,
  ImagePlus, Layers3, LayoutTemplate, MessageSquareText, Palette, Plus, Save, Settings2,
  ShoppingBag, Sparkles, Trash2, Upload, WandSparkles, X
} from 'lucide-react';
import JSZip from 'jszip';
import { toPng } from 'html-to-image';
import { buildCaption, buildSlides, DEFAULT_DESIGN_MD, DEFAULT_FORM, parseDesignTokens } from './lib/content.js';

const STORE_KEYS = {
  projects: 'sozzashop-studio-projects-v1',
  design: 'sozzashop-studio-design-v1'
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function makeId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

function App() {
  const [view, setView] = useState('studio');
  const [form, setForm] = useState(DEFAULT_FORM);
  const [slides, setSlides] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [caption, setCaption] = useState('');
  const [projects, setProjects] = useState(() => readStorage(STORE_KEYS.projects, []));
  const [designMd, setDesignMd] = useState(() => localStorage.getItem(STORE_KEYS.design) || DEFAULT_DESIGN_MD);
  const [designDraft, setDesignDraft] = useState(() => localStorage.getItem(STORE_KEYS.design) || DEFAULT_DESIGN_MD);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [toast, setToast] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [search, setSearch] = useState('');
  const [showCaption, setShowCaption] = useState(false);
  const previewRef = useRef(null);
  const tokens = useMemo(() => parseDesignTokens(designMd), [designMd]);
  const colors = useMemo(() => ({
    primary: tokens.pri || '#0052F2',
    primaryDark: tokens['pri-dk'] || '#4083FF',
    primaryDeep: tokens.pri2 || '#0a3fb8',
    gray: tokens.cinza || '#F2F4F8',
    soft: tokens.soft || '#E6EEFE',
    accent: tokens.acento || '#A373FF',
    accent2: tokens.acento2 || '#6980FF',
    font: tokens.fonte || 'Poppins',
    handle: tokens.handle || '@_sozzashop',
    site: tokens.site || 'sozza.com.br'
  }), [tokens]);

  useEffect(() => localStorage.setItem(STORE_KEYS.projects, JSON.stringify(projects)), [projects]);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentSlide = slides[activeIndex];
  const updateForm = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const updateSlide = (key, value) => setSlides((old) => old.map((slide, index) => index === activeIndex ? { ...slide, [key]: value } : slide));

  async function generate() {
    if (!form.topic.trim()) {
      setToast('Adicione um tema para começar.');
      return;
    }
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form, designMd })
      });
      if (!response.ok) throw new Error('IA indisponível');
      const result = await response.json();
      if (!Array.isArray(result.slides) || !result.slides.length) throw new Error('Resposta inválida');
      setSlides(result.slides.map((slide) => ({ id: makeId(), ...slide })));
      setCaption(result.caption || buildCaption(form));
      setToast('Conteúdo criado com IA. Revise antes de publicar.');
    } catch {
      setSlides(buildSlides(form));
      setCaption(buildCaption(form));
      setToast('Conteúdo criado pelo modelo local. Configure a API para usar IA.');
    } finally {
      setActiveIndex(0);
      setActiveProjectId(null);
      setShowCaption(false);
      setIsGenerating(false);
    }
  }

  function saveProject() {
    if (!slides.length) {
      setToast('Gere um conteúdo antes de salvar.');
      return;
    }
    const id = activeProjectId || makeId();
    const project = {
      id,
      name: form.name?.trim() || form.topic || 'Conteúdo sem título',
      topic: form.topic,
      format: form.format,
      form,
      slides,
      caption,
      updatedAt: new Date().toISOString()
    };
    setProjects((old) => [project, ...old.filter((item) => item.id !== id)]);
    setActiveProjectId(id);
    setToast('Projeto salvo na biblioteca.');
  }

  function openProject(project) {
    setForm(project.form || { ...DEFAULT_FORM, topic: project.topic, format: project.format });
    setSlides(project.slides || []);
    setCaption(project.caption || '');
    setActiveProjectId(project.id);
    setActiveIndex(0);
    setView('studio');
    setToast('Projeto aberto.');
  }

  function duplicateProject(project) {
    const copy = { ...project, id: makeId(), name: `${project.name} — cópia`, updatedAt: new Date().toISOString() };
    setProjects((old) => [copy, ...old]);
    setToast('Cópia criada na biblioteca.');
  }

  function deleteProject(id) {
    setProjects((old) => old.filter((project) => project.id !== id));
    if (activeProjectId === id) setActiveProjectId(null);
    setToast('Projeto removido da biblioteca.');
  }

  function addSlide() {
    const newSlide = {
      id: makeId(), type: 'content', style: 'padrao', eyebrow: 'CONTEÚDO',
      title: 'Novo título', body: 'Escreva uma explicação curta para esta tela.',
      visualItems: ['Primeiro ponto', 'Segundo ponto', 'Terceiro ponto'], variant: 'padrao'
    };
    setSlides((old) => {
      const next = [...old];
      next.splice(Math.max(1, activeIndex + 1), 0, newSlide);
      return next;
    });
    setActiveIndex((old) => Math.min(old + 1, slides.length));
    setToast('Nova tela adicionada.');
  }

  function removeSlide() {
    if (slides.length <= 2) {
      setToast('O conteúdo precisa ter pelo menos duas telas.');
      return;
    }
    setSlides((old) => old.filter((_, index) => index !== activeIndex));
    setActiveIndex((old) => Math.max(0, old - 1));
  }

  function moveSlide(direction) {
    const target = activeIndex + direction;
    if (target < 0 || target >= slides.length) return;
    setSlides((old) => {
      const next = [...old];
      [next[activeIndex], next[target]] = [next[target], next[activeIndex]];
      return next;
    });
    setActiveIndex(target);
  }

  function duplicateSlide() {
    if (!currentSlide) return;
    const copy = { ...currentSlide, id: makeId(), title: `${currentSlide.title} (cópia)` };
    setSlides((old) => {
      const next = [...old];
      next.splice(activeIndex + 1, 0, copy);
      return next;
    });
    setActiveIndex((old) => old + 1);
    setToast('Tela duplicada.');
  }

  async function copyText(text, success = 'Texto copiado.') {
    try {
      await navigator.clipboard.writeText(text);
      setToast(success);
    } catch {
      setToast('Não foi possível copiar automaticamente.');
    }
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function exportCurrentSlide() {
    if (!previewRef.current) return;
    try {
      const dataUrl = await toPng(previewRef.current, { pixelRatio: 2, cacheBust: true, backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `sozzashop-${activeIndex + 1}.png`;
      link.click();
      setToast('Imagem exportada em PNG.');
    } catch (error) {
      console.error(error);
      setToast('Falha ao exportar. Tente novamente.');
    }
  }

  async function exportAllSlides() {
    if (!slides.length) return;
    try {
      const zip = new JSZip();
      for (let index = 0; index < slides.length; index += 1) {
        const node = document.querySelector(`[data-export-slide="${index}"]`);
        if (!node) continue;
        const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: '#ffffff' });
        zip.file(`tela-${String(index + 1).padStart(2, '0')}.png`, dataUrl.split(',')[1], { base64: true });
      }
      zip.file('legenda.txt', caption || buildCaption(form));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(form.name || 'sozzashop-conteudo').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`;
      link.click();
      URL.revokeObjectURL(url);
      setToast('Carrossel exportado em ZIP.');
    } catch (error) {
      console.error(error);
      setToast('Não foi possível exportar todas as telas.');
    }
  }

  function saveDesign() {
    setDesignMd(designDraft);
    localStorage.setItem(STORE_KEYS.design, designDraft);
    setToast('Identidade visual atualizada.');
  }

  function resetDesign() {
    setDesignDraft(DEFAULT_DESIGN_MD);
    setDesignMd(DEFAULT_DESIGN_MD);
    localStorage.setItem(STORE_KEYS.design, DEFAULT_DESIGN_MD);
    setToast('Design.md original restaurado.');
  }

  const filteredProjects = projects.filter((project) => `${project.name} ${project.topic}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="app-shell" style={{ '--brand': colors.primary, '--brand-deep': colors.primaryDeep, '--brand-light': colors.soft }}>
      <aside className="sidebar">
        <div className="app-brand">
          <div className="app-brand-symbol">S</div>
          <div><strong>sozza<span>shop</span></strong><small>STUDIO</small></div>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          <button className={view === 'studio' ? 'active' : ''} onClick={() => setView('studio')}><WandSparkles size={18} /> Criar conteúdo <span className="nav-dot" /></button>
          <button className={view === 'library' ? 'active' : ''} onClick={() => setView('library')}><FolderOpen size={18} /> Biblioteca <span className="nav-count">{projects.length}</span></button>
          <button className={view === 'identity' ? 'active' : ''} onClick={() => setView('identity')}><Palette size={18} /> Identidade visual</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><div className="help-icon"><CircleHelp size={17} /></div><div><strong>Precisa de ajuda?</strong><span>Consulte o guia de marca.</span></div><ChevronRight size={15} /></div>
          <div className="profile-card"><div className="profile-avatar">S</div><div><strong>SozzaShop</strong><span>Plano de criação</span></div><button aria-label="Configurações"><Settings2 size={17} /></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>SozzaShop Studio</span><ChevronRight size={14} /><strong>{view === 'studio' ? 'Criar conteúdo' : view === 'library' ? 'Biblioteca' : 'Identidade visual'}</strong></div>
          <div className="topbar-right"><span className="status-dot" /> <span>Identidade sincronizada</span><div className="top-avatar">S</div></div>
        </header>

        {view === 'studio' && (
          <StudioView
            form={form} updateForm={updateForm} generate={generate} slides={slides} activeIndex={activeIndex}
            setActiveIndex={setActiveIndex} currentSlide={currentSlide} updateSlide={updateSlide} addSlide={addSlide}
            removeSlide={removeSlide} moveSlide={moveSlide} duplicateSlide={duplicateSlide} caption={caption} setCaption={setCaption} showCaption={showCaption}
            setShowCaption={setShowCaption} previewRef={previewRef} colors={colors} saveProject={saveProject}
            exportCurrentSlide={exportCurrentSlide} exportAllSlides={exportAllSlides} copyText={copyText}
            downloadText={downloadText} activeProjectId={activeProjectId} isGenerating={isGenerating}
          />
        )}
        {view === 'library' && (
          <LibraryView projects={filteredProjects} search={search} setSearch={setSearch} openProject={openProject} duplicateProject={duplicateProject} deleteProject={deleteProject} createNew={() => { setView('studio'); setSlides([]); setActiveProjectId(null); setForm(DEFAULT_FORM); }} />
        )}
        {view === 'identity' && (
          <IdentityView draft={designDraft} setDraft={setDesignDraft} save={saveDesign} reset={resetDesign} tokens={tokens} download={() => downloadText('design.md', designDraft)} />
        )}
      </main>
      {slides.length > 0 && (
        <div className="export-staging" aria-hidden="true">
          {slides.map((slide, index) => <SlideArt key={`${slide.id}-export`} slide={slide} index={index} count={slides.length} format={form.format} colors={colors} category={form.category} exportMode data-export-slide={index} />)}
        </div>
      )}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  );
}

function StudioView({ form, updateForm, generate, slides, activeIndex, setActiveIndex, currentSlide, updateSlide, addSlide, removeSlide, moveSlide, duplicateSlide, caption, setCaption, showCaption, setShowCaption, previewRef, colors, saveProject, exportCurrentSlide, exportAllSlides, copyText, downloadText, activeProjectId, isGenerating }) {
  return (
    <div className="page-content studio-page">
      <div className="page-heading"><div><div className="eyebrow">CONTENT CREATOR</div><h1>Crie conteúdo que <em>tem a sua cara.</em></h1><p>Transforme uma ideia em um post pronto para a identidade da SozzaShop.</p></div><div className="heading-actions"><button className="button button-secondary" onClick={() => setShowCaption((old) => !old)}><MessageSquareText size={16} /> Legenda</button><button className="button button-primary" onClick={saveProject}><Save size={16} /> {activeProjectId ? 'Atualizar projeto' : 'Salvar projeto'}</button></div></div>
      <div className="studio-grid">
        <section className="panel composer-panel">
          <div className="panel-heading"><div><span className="step-index">01</span><div><h2>Configurar conteúdo</h2><p>Defina o objetivo da publicação.</p></div></div><span className="panel-kicker">BRIEFING</span></div>
          <div className="form-stack">
            <label className="field-label">Nome do projeto<input value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Ex.: Guia de moedas" /></label>
            <label className="field-label">Qual é o tema?<textarea className="topic-input" value={form.topic} onChange={(event) => updateForm('topic', event.target.value)} placeholder="Ex.: Qual a diferença entre USD e BRL?" rows="3" /></label>
            <div className="field-label">Formato da publicação<div className="format-switch"><button className={form.format === 'carousel' ? 'selected' : ''} onClick={() => updateForm('format', 'carousel')}><Layers3 size={16} /> Carrossel</button><button className={form.format === 'story' ? 'selected' : ''} onClick={() => updateForm('format', 'story')}><ImagePlus size={16} /> Stories</button></div></div>
            <div className="field-row">
              <label className="field-label">Objetivo<select value={form.objective} onChange={(event) => updateForm('objective', event.target.value)}><option value="educar">Educar</option><option value="tutorial">Ensinar passo a passo</option><option value="comparar">Comparar opções</option><option value="case">Apresentar um case</option><option value="vender">Vender</option><option value="salvavel">Conteúdo para salvar</option></select></label>
              <label className="field-label">Telas<select value={form.slideCount} onChange={(event) => updateForm('slideCount', Number(event.target.value))}>{(form.format === 'carousel' ? [5, 6, 7, 8] : [3, 4, 5, 6, 7, 8]).map((number) => <option key={number} value={number}>{number} telas</option>)}</select></label>
            </div>
            <label className="field-label">Estilo da capa<select value={form.coverStyle} onChange={(event) => updateForm('coverStyle', event.target.value)}><option value="auto">Automático pelo objetivo</option><option value="pergunta">Pergunta · fundo preto</option><option value="tipografia">Tipografia · fundo azul</option><option value="mockup">Mockup · fundo cinza</option><option value="split">Split · comparação</option><option value="numero">Número · fundo branco</option><option value="checklist">Checklist · fundo cinza</option><option value="notificacao">Notificações · fundo azul</option><option value="colagem">Colagem · fundo preto</option><option value="cardprevia">Card prévia · fundo branco</option><option value="classico">Clássico · celular</option></select></label>
            <label className="field-label">Categoria do conteúdo<input value={form.category} onChange={(event) => updateForm('category', event.target.value)} placeholder="Ex.: TUTORIAL" /></label>
            <label className="field-label">Variante visual<select value={form.variant} onChange={(event) => updateForm('variant', event.target.value)}><option value="padrao">Padrão</option><option value="lista">Lista numerada</option><option value="contraste">Contraste</option><option value="timeline">Linha do tempo</option><option value="planos">Planos e checks</option></select></label>
            <label className="field-label">Informações que precisam aparecer<textarea value={form.details} onChange={(event) => updateForm('details', event.target.value)} placeholder="Inclua fatos, dados ou pontos obrigatórios. Não serão inventados pelo gerador." rows="3" /></label>
            <label className="field-label">Chamada para ação<textarea value={form.cta} onChange={(event) => updateForm('cta', event.target.value)} rows="2" /></label>
            <label className="field-label">Hashtags<input value={form.hashtags} onChange={(event) => updateForm('hashtags', event.target.value)} placeholder="separe por vírgulas" /></label>
            <button className="button button-primary generate-button" onClick={generate} disabled={isGenerating}><Sparkles size={17} /> {isGenerating ? 'Criando conteúdo...' : 'Gerar conteúdo'} <ArrowRight size={16} /></button>
            <p className="micro-note"><CircleHelp size={13} /> Com chave da Anthropic, usa Claude; sem chave, usa modelos locais. Revise dados e afirmações antes de publicar.</p>
          </div>
        </section>

        <section className="preview-column">
          <div className="preview-toolbar"><div><span className="step-index">02</span><div><h2>Pré-visualização</h2><p>{slides.length ? `${slides.length} telas · ${form.format === 'carousel' ? 'Formato 4:5' : 'Formato 9:16'}` : 'Sua arte aparecerá aqui'}</p></div></div>{slides.length > 0 && <div className="preview-format-pill"><span className="live-dot" /> AO VIVO</div>}</div>
          {slides.length > 0 ? (
            <>
              <div className="artboard-wrap"><div ref={previewRef}><SlideArt slide={currentSlide} index={activeIndex} count={slides.length} format={form.format} colors={colors} category={form.category} /></div></div>
              <div className="slide-navigation"><button className="icon-button" onClick={() => setActiveIndex((old) => Math.max(0, old - 1))} disabled={activeIndex === 0}><ChevronLeft size={18} /></button><div className="slide-dots">{slides.map((slide, index) => <button key={slide.id} className={index === activeIndex ? 'active' : ''} onClick={() => setActiveIndex(index)} aria-label={`Ir para tela ${index + 1}`} />)}</div><span className="slide-count">{String(activeIndex + 1).padStart(2, '0')} <span>/ {String(slides.length).padStart(2, '0')}</span></span><button className="icon-button" onClick={() => setActiveIndex((old) => Math.min(slides.length - 1, old + 1))} disabled={activeIndex === slides.length - 1}><ChevronRight size={18} /></button></div>
              <div className="preview-actions"><button className="button button-secondary" onClick={addSlide}><Plus size={15} /> Adicionar tela</button><button className="button button-secondary" onClick={duplicateSlide}><Copy size={15} /> Duplicar</button><button className="button button-secondary" onClick={() => moveSlide(-1)} disabled={activeIndex === 0}><ArrowLeft size={14} /> Mover</button><button className="button button-secondary" onClick={() => moveSlide(1)} disabled={activeIndex === slides.length - 1}><ArrowRight size={14} /> Mover</button><button className="button button-secondary" onClick={removeSlide}><Trash2 size={15} /> Remover</button><div className="action-spacer" /><button className="button button-secondary" onClick={exportCurrentSlide}><Download size={15} /> PNG atual</button><button className="button button-primary" onClick={exportAllSlides}><ArrowDownToLine size={15} /> Exportar tudo</button></div>
            </>
          ) : (
            <div className="empty-preview"><div className="empty-art"><div className="empty-card empty-card-back" /><div className="empty-card"><span className="empty-symbol">S</span><span className="empty-line long" /><span className="empty-line" /><span className="empty-swatch" /></div><Sparkles className="empty-spark" size={22} /></div><h3>Seu próximo post começa aqui.</h3><p>Preencha o briefing e gere uma sequência alinhada à identidade visual da SozzaShop.</p><div className="empty-hint"><WandSparkles size={15} /> Dica: comece com uma pergunta que seu cliente faria.</div></div>
          )}
        </section>

        <section className="panel inspector-panel">
          <div className="panel-heading"><div><span className="step-index">03</span><div><h2>Editar tela</h2><p>Ajuste o texto selecionado.</p></div></div><Settings2 size={18} className="muted-icon" /></div>
          {currentSlide ? (
            <div className="form-stack inspector-fields">
              <div className="selected-slide-label"><span className="selected-slide-indicator" /> Tela {activeIndex + 1} · {currentSlide.type === 'cover' ? 'CAPA' : currentSlide.type === 'cta' ? 'CTA' : 'CONTEÚDO'}</div>
              <label className="field-label">Selo / categoria<input value={currentSlide.eyebrow || ''} onChange={(event) => updateSlide('eyebrow', event.target.value)} /></label>
              <label className="field-label">Título<textarea rows="3" value={currentSlide.title || ''} onChange={(event) => updateSlide('title', event.target.value)} /></label>
              <label className="field-label">Texto de apoio<textarea rows="4" value={currentSlide.body || ''} onChange={(event) => updateSlide('body', event.target.value)} /></label>
              {currentSlide.type === 'cover' && <label className="field-label">Convite para deslizar<input value={currentSlide.swipe || ''} onChange={(event) => updateSlide('swipe', event.target.value)} /></label>}
              {Array.isArray(currentSlide.visualItems) && <div className="field-label">Itens do bloco visual<div className="visual-edit-list">{currentSlide.visualItems.map((item, index) => <div key={`${currentSlide.id}-${index}`} className="visual-edit-row"><span>{index + 1}</span><input value={item} onChange={(event) => updateSlide('visualItems', currentSlide.visualItems.map((value, itemIndex) => itemIndex === index ? event.target.value : value))} /></div>)}</div></div>}
              <div className="inspector-tip"><Sparkles size={14} /><span>Uma ideia por tela. Prefira títulos curtos e parágrafos de até 3 linhas.</span></div>
            </div>
          ) : <div className="inspector-empty">Gere um conteúdo para editar cada tela individualmente.</div>}
        </section>
      </div>

      {showCaption && (
        <section className="panel caption-panel"><div className="caption-heading"><div><div className="eyebrow">COPYWRITING</div><h2>Legenda da publicação</h2><p>Gancho, contexto, chamada para ação e hashtags.</p></div><button className="icon-button" onClick={() => setShowCaption(false)}><X size={18} /></button></div><textarea value={caption} onChange={(event) => setCaption(event.target.value)} rows="6" placeholder="A legenda será gerada junto com o conteúdo." /><div className="caption-footer"><span>{caption.length} caracteres</span><div><button className="button button-secondary" onClick={() => downloadText('legenda-sozzashop.txt', caption)}><FileText size={15} /> Baixar .txt</button><button className="button button-primary" onClick={() => copyText(caption, 'Legenda copiada.')}><Copy size={15} /> Copiar legenda</button></div></div></section>
      )}
    </div>
  );
}

function SlideArt({ slide, index, count, format, colors, category, exportMode = false, ...rest }) {
  if (!slide) return null;
  const isStory = format === 'story';
  const themeIndex = Math.max(0, index - 1) % 3;
  const theme = slide.type === 'cta' ? 'blue' : slide.type === 'cover' ? slide.style : ['white', 'gray', 'black'][themeIndex];
  const style = {
    '--art-blue': colors.primary,
    '--art-blue-dark': colors.primaryDeep,
    '--art-gray': colors.gray,
    '--art-soft': colors.soft,
    '--art-accent': colors.accent,
    '--art-accent2': colors.accent2,
    '--art-font': colors.font
  };
  const highlighted = highlightText(slide.title || '');
  const content = (
    <>
      {!isStory && <div className="art-header"><div className="art-brand"><span className="art-brand-symbol">S</span><strong>SozzaShop</strong></div><span>{colors.handle}</span></div>}
      {slide.type === 'cover' ? (
        <div className={`art-cover art-cover-${slide.style || 'pergunta'}`}>
          <div className="art-eyebrow">{slide.eyebrow || 'SOZZASHOP'}</div>
          {slide.style === 'split' ? <div className="cover-split-visual"><div><small>OPÇÃO A</small><strong>Comum</strong></div><div><small>OPÇÃO B</small><strong>Personalizado</strong></div><span className="split-band">{slide.title}</span></div> : null}
          {slide.style === 'checklist' ? <div className="cover-checklist"><strong>{slide.title}</strong>{(slide.visualItems || []).slice(0, 4).map((item, i) => <div key={i}><span>{i < 2 ? '✓' : '○'}</span>{item}</div>)}</div> : null}
          {['mockup', 'classico', 'cardprevia'].includes(slide.style) ? <div className="cover-device-stage"><div className="device-orb" /><div className="store-device"><div className="device-top"><i /><i /><i /></div><div className="device-brand">sua marca</div><div className="device-hero" /><div className="device-copy" /><div className="device-products"><b /><b /><b /></div></div></div> : null}
          {slide.style === 'colagem' ? <div className="collage-stage"><div className="collage-window one"><i /><b /><span /></div><div className="collage-window two"><i /><b /><span /></div><div className="collage-window three"><i /><b /><span /></div></div> : null}
          {slide.style === 'notificacao' ? <div className="notification-stack"><div>Pedido recebido <b>• agora</b></div><div>Nova visita na sua loja <b>• agora</b></div><div>Cliente favoritou um produto <b>• agora</b></div><small>ILUSTRATIVAS</small></div> : null}
          <h1 className="art-cover-title">{highlighted}</h1>
          {slide.body && <p className="art-cover-body">{slide.body}</p>}
          {slide.style === 'tipografia' && <div className="cover-thread"><span /> Uma ideia por vez. Um post que fica.</div>}
          {slide.style === 'numero' && <div className="cover-number-note">Uma informação clara muda a forma de comparar.</div>}
          {slide.swipe && <div className="art-swipe">{slide.swipe}</div>}
          <div className="art-logo-footer"><span className="art-brand-symbol">S</span><strong>SozzaShop</strong></div>
        </div>
      ) : slide.type === 'cta' ? (
        <div className={`art-cta ${isStory ? 'art-cta-story' : ''}`}>
          <div className="cta-orb" />
          {!isStory && <div className="cta-bag"><ShoppingBag size={35} strokeWidth={1.7} /></div>}
          <div className="art-eyebrow">{slide.eyebrow || 'SOZZASHOP'}</div>
          <h1>{highlighted}</h1><p>{slide.body}</p>
          {!isStory && <><div className="cta-fake-button">Conheça a SozzaShop <ArrowRight size={16} /></div><div className="cta-pills"><span>Parceiro credenciado Nuvemshop</span><span>{colors.site}</span></div></>}
        </div>
      ) : (
        <div className={`art-content art-content-${theme}`}>
          <div className="art-eyebrow">{slide.eyebrow || category || 'CONTEÚDO'} <span className="art-progress">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span></div>
          <h1>{highlighted}</h1>
          <p>{slide.body}</p>
          <div className={`art-visual art-visual-${slide.variant || 'padrao'}`}>
            {(slide.visualItems || []).slice(0, 5).map((item, itemIndex) => (
              <div className="art-visual-item" key={itemIndex}><span className="visual-number">{slide.variant === 'lista' ? String(itemIndex + 1).padStart(2, '0') : <Check size={15} />}</span><strong>{item}</strong><ArrowRight size={14} className="visual-arrow" /></div>
            ))}
          </div>
          <div className="art-bottom-note">Lembre disso na próxima vez que precisar.</div>
        </div>
      )}
      {!isStory && <div className="art-footer"><span>{category || 'SOZZASHOP'}</span><span>{colors.site} · {index + 1}/{count}</span></div>}
    </>
  );
  return <div className={`slide-canvas ${isStory ? 'slide-story' : 'slide-carousel'} ${slide.type === 'cover' ? 'slide-cover' : ''} ${slide.type === 'cta' ? 'slide-cta' : ''}`} style={style} data-art-type={slide.type} {...rest}>{content}</div>;
}

function highlightText(title) {
  const pieces = title.split(/(\[[^\]]+\])/g).filter(Boolean);
  return pieces.map((piece, index) => piece.startsWith('[') && piece.endsWith(']')
    ? <span className="art-highlight" key={index}>{piece.slice(1, -1)}</span>
    : <React.Fragment key={index}>{piece}</React.Fragment>);
}

function LibraryView({ projects, search, setSearch, openProject, duplicateProject, deleteProject, createNew }) {
  return (
    <div className="page-content library-page">
      <div className="page-heading"><div><div className="eyebrow">SEUS ARQUIVOS</div><h1>Biblioteca de <em>conteúdo.</em></h1><p>Continue editando seus projetos ou crie uma nova publicação.</p></div><button className="button button-primary" onClick={createNew}><Plus size={16} /> Novo conteúdo</button></div>
      <div className="library-toolbar"><div className="search-box"><SearchIcon /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome ou tema..." /></div><span>{projects.length} {projects.length === 1 ? 'projeto' : 'projetos'}</span></div>
      {projects.length ? <div className="project-grid">{projects.map((project) => <article className="project-card" key={project.id}><div className={`project-thumb ${project.format === 'story' ? 'thumb-story' : ''}`}><div className="thumb-brand">S <span>SozzaShop</span></div><strong>{project.topic || project.name}</strong><div className="thumb-shape" /></div><div className="project-card-body"><div className="project-card-meta"><span>{project.format === 'story' ? 'STORIES' : 'CARROSSEL'}</span><span>{project.slides?.length || 0} telas</span></div><h3>{project.name || project.topic}</h3><p>{project.topic || 'Sem descrição'}</p><div className="project-card-actions"><button className="button button-primary" onClick={() => openProject(project)}>Abrir projeto <ArrowRight size={14} /></button><button className="small-icon-button" title="Duplicar" onClick={() => duplicateProject(project)}><Copy size={15} /></button><button className="small-icon-button danger" title="Excluir" onClick={() => deleteProject(project.id)}><Trash2 size={15} /></button></div></div></article>)}</div> : <div className="library-empty"><div className="library-empty-icon"><Grid2X2 size={24} /></div><h3>Nenhum projeto por aqui ainda.</h3><p>Os conteúdos que você salvar aparecerão nesta biblioteca.</p><button className="button button-primary" onClick={createNew}><Plus size={16} /> Criar primeiro conteúdo</button></div>}
    </div>
  );
}

function SearchIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
}

function IdentityView({ draft, setDraft, save, reset, tokens, download }) {
  function importMarkdown(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setDraft(String(reader.result || ''));
    reader.readAsText(file);
    event.target.value = '';
  }
  const swatches = [
    ['Azul principal', tokens.pri || '#0052F2'], ['Azul escuro', tokens['pri-dk'] || '#4083FF'],
    ['Cinza', tokens.cinza || '#F2F4F8'], ['Azul suave', tokens.soft || '#E6EEFE'],
    ['Acento', tokens.acento || '#A373FF'], ['Acento 2', tokens.acento2 || '#6980FF']
  ];
  return (
    <div className="page-content identity-page">
      <div className="page-heading"><div><div className="eyebrow">BRAND SYSTEM</div><h1>Identidade <em>visual.</em></h1><p>O arquivo design.md é a referência visual e de voz do gerador.</p></div><div className="heading-actions"><label className="button button-secondary import-md-button"><Upload size={15} /> Importar .md<input type="file" accept=".md,text/markdown,text/plain" onChange={importMarkdown} /></label><button className="button button-secondary" onClick={download}><Download size={15} /> Baixar design.md</button><button className="button button-primary" onClick={save}><Save size={15} /> Salvar alterações</button></div></div>
      <div className="identity-grid">
        <section className="panel identity-editor"><div className="panel-heading"><div><span className="step-index">01</span><div><h2>Arquivo de identidade</h2><p>Edite as regras usadas para orientar as artes.</p></div></div><span className="panel-kicker">MARKDOWN</span></div><textarea className="markdown-editor" value={draft} onChange={(event) => setDraft(event.target.value)} spellCheck="false" /><div className="editor-footer"><span>Markdown · {draft.length.toLocaleString('pt-BR')} caracteres</span><button className="text-button" onClick={reset}>Restaurar versão original</button></div></section>
        <div className="identity-side"><section className="panel swatch-panel"><div className="panel-heading compact"><div><h2>Paleta extraída</h2><p>Cores encontradas no bloco de tokens.</p></div><Palette size={18} /></div><div className="swatch-grid">{swatches.map(([label, color]) => <div className="swatch" key={label}><div className="swatch-color" style={{ background: color }} /><div><strong>{label}</strong><span>{color}</span></div></div>)}</div></section><section className="panel brand-preview"><div className="panel-heading compact"><div><h2>Prévia da marca</h2><p>Aplicação dos tokens no layout.</p></div><LayoutTemplate size={18} /></div><div className="brand-preview-card"><div className="brand-preview-logo"><span>S</span><strong>SozzaShop</strong></div><h3>Sua loja com a [sua identidade].</h3><p>Do layout à publicação, com a sua marca em cada detalhe.</p><div className="brand-preview-button">Conheça a SozzaShop <ArrowRight size={14} /></div></div><div className="brand-token-lines"><div><span>Fonte</span><strong>{tokens.fonte || 'Poppins'}</strong></div><div><span>Instagram</span><strong>{tokens.handle || '@_sozzashop'}</strong></div><div><span>Site</span><strong>{tokens.site || 'sozza.com.br'}</strong></div></div></section><div className="identity-note"><BookOpen size={17} /><p>As alterações salvas aqui são aplicadas nas próximas pré-visualizações. O arquivo original também fica disponível para versionamento.</p></div></div>
      </div>
    </div>
  );
}

export default App;
