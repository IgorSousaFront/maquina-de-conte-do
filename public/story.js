// Stories da Sozza: modelos próprios para 1080x1920. O index.html chama makeStory() com os utilitários da página.
window.makeStory=({esc,hl,imgs,imgAny,LOGO,LOGOW})=>{
// ---------- stories: modelos próprios para 9:16 ----------
const STORY={poster:'Pôster',pergunta:'Pergunta',celular:'Celular gigante',etapas:'Etapas em faixas',vitrine:'Vitrine de lojas',chat:'Conversa',numero:'Número gigante',comparacao:'Comparação',lista:'Lista',convite:'Convite'};
const ST_BG={poster:'azul',pergunta:'preto',celular:'branco',etapas:'cinza',vitrine:'preto',chat:'branco',numero:'branco',comparacao:'preto',lista:'azul',convite:'azul'};
const ST_OK={celular:['branco','cinza','preto','azul'],etapas:['cinza','branco'],chat:['branco','cinza'],numero:['branco','cinza'],lista:['azul','preto','cinza'],poster:['azul','preto','branco','cinza']};
const STICKER={vitrine:[140,1530,800,130],convite:[140,1470,800,170]};
// quebra o título em linhas curtas; [colchetes] = destaque, mesmo atravessando linhas
const sLines=(t,per)=>{const out=[];if(String(t??'').includes('\n'))per=Math.ceil(per*1.5);for(const part of String(t??'').split('\n')){let cur='';for(const w of part.split(/\s+/).filter(Boolean)){const len=(cur+' '+w).replace(/[\[\]]/g,'').trim().length;if(cur&&len>per){out.push(cur);cur=w}else cur=cur?cur+' '+w:w}if(cur)out.push(cur)}
 let open=false;return out.map(l=>{let s=open?'[':'';for(const c of l){if(c==='[')open=true;if(c===']')open=false;s+=c}return hl(open?s+']':s)})};
const sT=(t,max,per=12,o={})=>`<div class="s-t${o.x?' x':''}" data-max="${max}"${o.each?' data-each="1"':''} style="${o.st||''}">${sLines(t,per).map(l=>`<div>${l}</div>`).join('')}</div>`;
const sZ=(x,y,w,h,html,st='',c='')=>`<div class="sz ${c}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}">${html}</div>`;
const sP=(t,st='')=>t?`<div class="s-p" style="${st}">${hl(t)}</div>`:'';
const sEb=t=>t?`<div class="s-eb">${esc(t)}</div>`:'';
const sCirc=(x,y,d,c)=>`<div class="ab" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;border-radius:50%;background:${c}"></div>`;
const sPh=(v,w,x,y,r=0,z=2,lb='')=>{const b=Math.round(w*.04),h=Math.round((w-2*b)*812/375)+2*b,n=Number(v),miss=n>=1&&!imgs[n-1];
 return `<div class="s-ph" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${Math.round(w*.145)}px;transform:rotate(${r}deg);z-index:${z}"><div class="${miss?'miss':''}" style="left:${b}px;top:${b}px;right:${b}px;bottom:${b}px;border-radius:${Math.round(w*.11)}px;${miss?`font-size:${Math.round(w*.085)}px`:`background-image:url(${imgAny(v)})`}">${miss?`Print ${n}${lb?`<br>${esc(lb)}`:''}`:''}</div></div>`};
const sArrow=(x,y,s,dir,c='#fff',w=9)=>`<div class="ab" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;z-index:4"><svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="${s}" height="${s}" viewBox="0 0 100 100"><path d="${dir==='down'?'M50 8V90M16 56L50 90L84 56':'M8 50H90M56 16L90 50L56 84'}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
const STORIES={
 poster(p,T,g){const dark=g.f==='azul'||g.f==='preto';return `${sCirc(520,1270,860,g.f==='azul'?T.acento2:T.pri)}${sArrow(690,1400,250,'right')}
  ${sZ(72,250,936,60,g.logo(56))}${sZ(72,370,936,890,sT(p.titulo,330,9,{x:1,each:1}),'justify-content:center')}${sZ(72,1330,430,330,sP(p.texto),'justify-content:center')}`},
 pergunta(p,T,g){const m=String(p.titulo).match(/^([\s\S]*?)\[([^\]]+)\]([\s\S]*)$/);let a,b,c='';if(m){a=m[1];b=m[2];c=m[3]}else{const w=String(p.titulo).trim().split(/\s+/);b=w.pop();a=w.join(' ')}
  if(c.trim().length<3){b+=c.trim();c=''}const sup=[c.trim(),p.texto].filter(Boolean).join(' ');
  if(p.parede)return `${sZ(72,250,936,540,sEb(p.selo)+sT(a,190,11),'justify-content:center')}
   <div class="ab" style="left:0;top:820px;width:1080px;height:230px;background:${T.pri}"></div>${sZ(72,820,936,230,sT(b,190,40,{x:1}),'justify-content:center','on-azul')}
   ${sZ(72,1090,936,190,sP(sup),'justify-content:center')}${[-195,155,505,855].map(x=>sPh(p.imagem??-1,330,x,1330)).join('')}`;
  return `${sZ(72,250,936,720,sEb(p.selo)+sT(a,230,10),'justify-content:flex-end')}<div class="ab" style="left:0;top:1010px;width:1080px;height:910px;background:${T.pri}"></div>${sCirc(420,1480,900,T.acento2)}
   ${sZ(72,1070,936,600,sT(b,300,14,{x:1})+sP(sup,'margin-top:44px;font-size:calc(54px*var(--k))'),'','on-azul')}`},
 celular(p,T,g){return `${sCirc(-130,900,1340,g.f==='azul'?T.acento2:T.acento)}${sPh(p.imagem??0,790,190,880,-7)}
  ${sZ(72,250,936,580,g.logo(48,'margin-bottom:36px')+sEb(p.selo)+sT(p.titulo,132,16)+sP(p.texto,'margin-top:26px;font-size:calc(40px*var(--k))'))}`},
 etapas(p,T,g){const it=(p.passos||[]).slice(0,4),n=Math.max(1,it.length),y0=680,h=Math.floor((1680-y0)/n),C=n===2?[['#000','#fff',T['pri-dk'],'#D5D9E0'],[T.pri,'#fff','#fff','#fff']]:[['#fff','#000',T.pri,'#50565B'],['#000','#fff',T['pri-dk'],'#D5D9E0'],[T.pri,'#fff','#fff','#fff'],['#001A4F','#fff','#fff','#fff']];
  return `${sZ(72,250,936,390,sEb(p.selo)+sT(p.titulo,124,17),'justify-content:center')}${it.map((s,k)=>{const [bg,ink,num,sub]=C[k],y=y0+k*h,last=k===n-1;
   return `<div class="ab" style="left:0;top:${y}px;width:1080px;height:${last?1920-y:h}px;background:${bg}"></div>
   <div class="ab" style="left:40px;top:${y}px;width:330px;height:${h}px;display:flex;align-items:center;justify-content:center;color:${num};font-weight:700;font-size:${Math.min(330,h)}px;line-height:1;letter-spacing:-.06em">${k+1}</div>
   ${sZ(390,y+20,630,h-40,`<div style="font-weight:600;font-size:calc(70px*var(--k));line-height:1.08;letter-spacing:-.02em;color:${ink}">${esc(s.titulo)}</div>${s.texto?`<div style="font-size:calc(42px*var(--k));line-height:1.28;margin-top:14px;color:${sub}">${esc(s.texto)}</div>`:''}`,'justify-content:center')}`}).join('')}`},
 vitrine(p,T,g){const c=(p.casos||[]).slice(0,3),im=k=>c[k]?.imagem??(k===0?0:k);
  const X=c.length===1?[[640,220,650,0]]:c.length===2?[[540,-30,690,-4],[540,570,800,4]]:[[450,-120,880,-5],[450,750,880,5],[560,260,650,0]];const ord=c.length===3?[1,2,0]:[0,1];
  return `${sZ(72,250,936,370,sEb(p.selo)+sT(p.titulo,124,17),'justify-content:center')}${c.length?X.map((q,k)=>sPh(im(ord[k]),...q,k===2?3:2,c[ord[k]]?.nome)).join(''):''}
  <div class="ab" style="left:0;top:1120px;width:1080px;height:800px;background:linear-gradient(180deg,rgba(0,0,0,0),#000 28%);z-index:4"></div><div class="ab" style="left:0;top:1500px;width:1080px;height:420px;background:${T.pri};z-index:4"></div>
  ${c.map((s,k)=>{const col=c.length===3?[1,0,2][k]:k,w=936/c.length;return sZ(72+col*w,1330,w-16,160,`<div style="font-weight:600;font-size:calc(42px*var(--k));line-height:1.12">${esc(s.nome)}</div><div style="font-size:calc(32px*var(--k));line-height:1.25;color:#D5D9E0;margin-top:8px">${esc(s.texto||'')}</div>`,'text-align:center;justify-content:flex-start')}).join('')}`},
 chat(p,T,g){const c=(p.conversas||[]).slice(0,3);return `<div class="ab" style="right:-160px;top:420px;font-weight:800;font-size:1900px;line-height:1;color:${T.soft}">?</div>
  ${sZ(72,250,936,270,sEb(p.selo)+sT(p.titulo,150,20),'justify-content:center')}
  ${sZ(0,570,1080,1090,c.map(q=>`<div style="flex:none;display:flex;flex-direction:column;gap:calc(26px*var(--k))"><div style="align-self:flex-start;max-width:900px;background:#000;color:#fff;border-radius:0 64px 64px 0;padding:calc(42px*var(--k)) 56px calc(42px*var(--k)) 72px;font-weight:600;font-size:calc(60px*var(--k));line-height:1.14">${esc(q.pergunta)}</div><div style="align-self:flex-end;max-width:900px;background:${T.pri};color:#fff;border-radius:64px 0 0 64px;padding:calc(42px*var(--k)) 72px calc(42px*var(--k)) 56px;font-size:calc(52px*var(--k));line-height:1.24">${esc(q.resposta)}</div></div>`).join(''),'justify-content:space-evenly;gap:30px')}`},
 numero(p,T,g){const d=String(p.destaque||'').trim(),m=d.match(/^(\d{1,2})\s+(.+)$/),num=m?m[1]:d,un=m?m[2]:'';const it=(p.itens||[]).slice(0,4);
  const two=num.length>1;
  return `${m?`<div class="ab" style="left:${two?30:30}px;top:${two?300:325}px;height:780px;color:${T.pri};font-weight:800;font-size:${two?760:1040}px;line-height:${two?620:780}px;letter-spacing:-.07em;white-space:nowrap">${esc(num)}</div>`:''}
  ${m?(two?sZ(72,900,936,190,sT(un,190,20,{x:1,st:'color:#000'}),'justify-content:center'):sZ(640,820,368,290,sT(un,240,20,{x:1,st:'color:#000'}),'justify-content:flex-end')):sZ(72,330,936,760,sT(num,560,14,{x:1,each:1,st:`color:${T.pri}`}),'justify-content:center')}
  ${sZ(72,250,936,60,sEb(p.selo))}<div class="ab" style="left:0;top:1150px;width:1080px;height:770px;background:${T.pri}"></div>${sCirc(560,1690,760,T.acento2)}
  ${sZ(72,1185,936,485,sT(p.titulo,104,20)+(it.length?`<div style="display:flex;flex-direction:column;gap:calc(22px*var(--k));margin-top:calc(40px*var(--k))">${it.map(t=>`<div style="display:flex;gap:24px;align-items:center;font-weight:500;font-size:calc(42px*var(--k));line-height:1.22"><svg width="54" height="54" viewBox="0 0 24 24" style="flex:none"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="${T.pri}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(t)}</span></div>`).join('')}</div>`:sP(p.texto,'margin-top:28px')),'color:#fff;justify-content:center','on-azul')}`},
 comparacao(p,T,g){const s=p.split||{},a=s.esq||{},b=s.dir||{},half=(o,top,h,bg,im,cy,ch,eb)=>`<div class="ab" style="left:0;top:${top}px;width:1080px;height:${h}px;background:${bg};overflow:hidden">${sPh(o.imagem??im,470,620,top?190:200,top?5:-5)}</div>
   ${sZ(72,cy,530,ch,`<div class="s-eb" style="color:${eb}">${esc(o.rotulo||'')}</div>${sT(o.palavra||'',190,9,{x:1,st:'color:#fff'})}${o.texto?`<div style="margin-top:26px;font-size:calc(42px*var(--k));line-height:1.28;color:#fff">${esc(o.texto)}</div>`:''}`,'justify-content:center')}`;
  return `${half(a,0,960,'#000',-1,250,600,'#B9BFC7')}${half(b,960,960,T.pri,0,1070,600,'#fff')}<div class="ab" style="left:0;top:880px;width:1080px;height:150px;background:#fff;z-index:6"></div>${sZ(72,890,936,130,sT(p.titulo,76,60,{st:'color:#000'}),'justify-content:center;z-index:7')}`},
 lista(p,T,g){const it=(p.itens||[]).slice(0,5),mk=p.marcados??it.length;return `${sZ(72,250,936,390,sEb(p.selo)+sT(p.titulo,150,14),'justify-content:center')}
  <div class="ab" style="left:0;top:690px;width:1080px;height:1330px;background:#fff;border-radius:88px 88px 0 0"></div><div class="ab" style="left:470px;top:722px;width:140px;height:12px;border-radius:6px;background:#D5D9E0;z-index:5"></div>
  ${sZ(72,770,936,900,it.map((t,k)=>`<div style="flex:1 0 auto;display:flex;gap:36px;align-items:center;padding:calc(14px*var(--k)) 0;${k?'border-top:3px solid #D5D9E0;':''}color:#000;font-weight:600;font-size:calc(56px*var(--k));line-height:1.16;letter-spacing:-.01em"><svg width="96" height="96" viewBox="0 0 24 24" style="flex:none"><rect x="1" y="1" width="22" height="22" rx="6" fill="${k<mk?T.pri:'#fff'}" stroke="${T.pri}" stroke-width="1.6"/>${k<mk?'<path d="M6.5 12.5l3.6 3.6L17.5 8.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg><span>${esc(t)}</span></div>`).join(''))}`},
 convite(p,T,g){return `${sCirc(-210,1340,1500,T.acento2)}${sZ(72,250,936,60,g.logo(56))}${sZ(72,350,936,740,sT(p.titulo,290,12,{x:1,each:1}),'justify-content:center')}
  ${sZ(72,1110,936,130,sP(p.texto,'font-size:calc(50px*var(--k))'),'justify-content:center')}${sArrow(470,1270,140,'down','#fff',10)}`}
};
function story(p,T){
 const m=STORIES[p.modelo]?p.modelo:'poster',ok=ST_OK[m],f=ok&&ok.includes(p.fundo)?p.fundo:ST_BG[m];
 const src=f==='preto'||f==='azul'?LOGOW:LOGO;
 return `<div class="st f-${f}" data-story="${m}">${STORIES[m](p,T,{f,logo:(h,st='')=>`<img class="s-lg" src="${src}" alt="" style="height:${h}px;${st}">`})}</div>`;
}
function fitStory(el){
 for(const z of el.querySelectorAll('.sz')){z.style.setProperty('--k',1);
  for(const t of z.querySelectorAll('.s-t')){t.style.setProperty('--fs','100px');const L=[...t.children];L.forEach(d=>d.style.removeProperty('--fs'));const av=z.clientWidth,mx=+t.dataset.max;if(!L.length)continue;
   const s=L.map(d=>Math.min(mx,av*99/Math.max(1,d.offsetWidth)));const u=Math.min(...s);L.forEach((d,i)=>d.style.setProperty('--fs',(t.dataset.each?Math.min(s[i],u*1.7):u)+'px'))}
  const tall=()=>{const a=z.firstElementChild,b=z.lastElementChild;return a?b.offsetTop+b.offsetHeight-a.offsetTop:0};let k=1;while(tall()>z.clientHeight+2&&k>.4){k-=.03;z.style.setProperty('--k',k)}}
}
const EX_STORY={pecas:[
 {modelo:'poster',fundo:'azul',titulo:'Chegou\nagora?\nComece\npor aqui.',texto:'Em menos de um minuto, você conhece a Sozza Shop.'},
 {modelo:'pergunta',titulo:'Sua loja parece com a do [concorrente]?',texto:'Mesmo tema, mesmo banner, mesma vitrine. Assim fica difícil lembrar da sua marca.',parede:true,imagem:-1},
 {modelo:'celular',fundo:'branco',selo:'Quem somos',titulo:'Temas Nuvemshop\ncom a cara da\n[sua marca]',texto:'Do layout à publicação. Somos parceiros credenciados Nuvemshop.',imagem:0},
 {modelo:'etapas',fundo:'cinza',selo:'Como funciona',titulo:'Da conversa à loja\nno ar em [3 etapas]',passos:[{titulo:'Conversa',texto:'Você conta sobre a sua marca.'},{titulo:'Layout',texto:'Você aprova no computador e no celular, antes do código.'},{titulo:'Publicação',texto:'Seu tema entra no ar.'}]},
 {modelo:'vitrine',selo:'Cases',titulo:'Três marcas,\ntrês lojas [diferentes]',casos:[{nome:'Tropical Soul',texto:'moda masculina',imagem:0},{nome:'Pansy Club',texto:'moda infantil',imagem:1},{nome:'Alna Shop',texto:'bolsas e calçados',imagem:2}]},
 {modelo:'chat',fundo:'branco',selo:'Dúvidas',titulo:'“Mas e se eu…”',conversas:[{pergunta:'…ainda não tiver loja?',resposta:'A gente cria a loja e o tema.'},{pergunta:'…não souber programar?',resposta:'Você edita banners, coleções e textos no painel, sem código.'}]},
 {modelo:'numero',fundo:'cinza',selo:'Plano Essencial',destaque:'R$800',titulo:'para ter uma loja com a [sua] identidade',itens:['Ou 2x R$400','Pague com cartão, Pix ou boleto']},
 {modelo:'convite',titulo:'Vamos\ndesenhar\na vitrine da\nsua marca?',texto:'A conversa de briefing é gratuita.'}
],legenda:''};

const STORY_SCHEMA=`{
 "pecas":[{
  "modelo":"poster | pergunta | celular | etapas | vitrine | chat | numero | comparacao | lista | convite",
  "fundo":"opcional: azul | preto | branco | cinza (respeite o briefing quando ele definir)",
  "selo":"rótulo opcional, até 3 palavras",
  "titulo":"frase curta; [colchetes] marcam 1-2 palavras de destaque; use \\n para quebrar em linhas curtas",
  "texto":"apoio opcional, até 90 caracteres",
  "imagem": -1 | 0 | 1..N,   // 0 = loja de exemplo (Tropical Soul); -1 = loja genérica; 1..N = imagens enviadas
  "parede":true,   // só em pergunta: fileira de lojas idênticas na base; use quando o tema for loja igual à dos outros
  "passos":[{"titulo":"1-2 palavras","texto":"até 60 caracteres"}],   // etapas: 2 a 4
  "casos":[{"nome":"loja","texto":"segmento","imagem":0}],   // vitrine: 1 a 3; o primeiro fica no centro. Só use 0 para a Tropical Soul
  "conversas":[{"pergunta":"até 40 caracteres","resposta":"até 90 caracteres"}],   // chat: 2 ou 3
  "destaque":"numero: dado real curto (ex.: 7 dias, R$800)",
  "itens":["lista: 3 a 5 itens de até 6 palavras; numero: até 3 apoios curtos"],
  "marcados":2,   // lista: quantos itens aparecem marcados
  "split":{"esq":{"rotulo":"TEMA PRONTO","palavra":"Igual.","texto":"curto","imagem":-1},"dir":{"rotulo":"SOB MEDIDA","palavra":"Seu.","texto":"curto","imagem":0}}   // comparacao: esq = metade de cima, dir = metade de baixo
 }],
 "legenda":""
}`;
const STORY_RULE=`Cada peça é um STORY vertical de tela cheia, e não um post esticado. Estas regras valem acima do que o design.md diz sobre capa, cabeçalho, rodapé e CTA:
- Escolha para cada tela o modelo que combina com a função dela. Não repita o mesmo modelo em telas seguidas e alterne os fundos.
- Uma ideia por tela, título de até 8 palavras. O título ocupa a largura toda, então prefira linhas curtas e de tamanho parecido.
- poster: abertura ou frase forte. pergunta: dor ou provocação. celular: mostrar uma loja. etapas: processo. vitrine: cases. chat: dúvidas e objeções. numero: preço ou dado confirmado (nunca reembolso ou suporte de 01 ano). comparacao: antes e depois, tema pronto e sob medida. lista: dicas e checklist. convite: chamada final.
- Não escreva botões, "clique aqui", numeração 1/8, @ ou site: o Instagram já mostra o perfil e o progresso. convite e vitrine deixam espaço livre para a figurinha de link.
- A última tela é "convite", salvo se o briefing pedir outra coisa. Em sequências de várias telas, siga a ordem do briefing.`;
return {story,fitStory,EX_STORY,STORY,STICKER,STORY_SCHEMA,STORY_RULE};
};
