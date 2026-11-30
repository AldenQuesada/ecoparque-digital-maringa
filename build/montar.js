// Monta o site do Ecoparque Digital Maringá (GitHub Pages) a partir das cópias em _fontes/.
// _fontes/mapa, _fontes/estudo, _fontes/autocritica: páginas publicadas (index.html com esqueleto).
// _fontes/documento/export.html: exportação HTML do documento da live (Claude Docs).
// _fontes/documento/graficos/<id>.jsx: código de cada gráfico do documento, renderizado aqui em SVG fixo.
// Uso: node build/montar.js   (precisa de react, react-dom e @babel/core em ~/tools/render-graficos)
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const F = p => path.join(ROOT, '_fontes', p);
const DEPS = path.join(process.env.HOME, 'tools/render-graficos/node_modules');
const React = require(path.join(DEPS, 'react'));
const { renderToStaticMarkup } = require(path.join(DEPS, 'react-dom/server'));
const babel = require(path.join(DEPS, '@babel/core'));

const BASE = 'https://aldenquesada.github.io/ecoparque-digital-maringa/';
const HOJE = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());

// artefato do Claude -> página do site
const PAGINAS = {
  '3GNYP3tzHCZYEsgRFmepro': 'mapa.html',
  'WoNUWkLmEw7HeHDN1fQE7W': 'documento.html',
  '6rY6kCXffaDLtBPD8VcYTp': 'estudo.html',
  'MCUR7r3PSjjnHGgVnKU8vr': 'autocritica.html',
};
// metadados de cada página (prévia no WhatsApp, Instagram e buscadores)
const SITE = {
  inicio: { arq: 'index.html', titulo: 'Ecoparque Digital Maringá', desc: 'Proposta cidadã para um data center ao lado do aeroporto de Maringá: energia de usinas contratadas, zero água da cidade, nascentes protegidas e painel público. Veja em 2 minutos.' },
  mapa: { arq: 'mapa.html', titulo: 'Mapa 3D · Ecoparque Digital Maringá', desc: 'O terreno, as proteções e os planos de ruído, energia e água em 3D, com simuladores e comparação lado a lado com casos reais.' },
  documento: { arq: 'documento.html', titulo: 'Documento da live · Ecoparque Digital Maringá', desc: 'Cada crítica aos data centers com a resposta, os números, o exemplo de fora e o que Maringá aplica.' },
  estudo: { arq: 'estudo.html', titulo: 'Estudo econômico · Ecoparque Digital Maringá', desc: 'Quanto Maringá ganha com o data center, em reais: receita por ano, compras locais na obra e empregos.' },
  painel: { arq: 'painel.html', titulo: 'Painel público · Ecoparque Digital Maringá', desc: 'Protótipo com dados simulados do painel que mostra ruído, água, energia e calor ao vivo, cada número ao lado do limite do contrato.' },
  live: { arq: 'live.html', titulo: 'Apresentação · Ecoparque Digital Maringá', desc: 'A proposta em 17 slides para apresentar ao vivo: tela cheia, setas do teclado e notas numa janela separada.' },
  marca: { arq: 'marca.html', titulo: 'Marca e materiais · Ecoparque Digital Maringá', desc: 'O símbolo, as cores, as letras e as imagens prontas para divulgar a proposta nas redes e no WhatsApp.' },
  autocritica: { arq: 'autocritica.html', titulo: 'Autocrítica · Ecoparque Digital Maringá', desc: 'A proposta revisada como faria um crítico bem informado: o que mudou da versão 1 e por quê.' },
};
function metaDe(id) {
  const p = SITE[id];
  const url = BASE + (p.arq === 'index.html' ? '' : p.arq);
  return `<meta name="description" content="${p.desc}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Ecoparque Digital Maringá"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${p.titulo}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}og/${id}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${p.titulo}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${url}"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="theme-color" content="#121A15">`;
}
// barra de navegação única em todas as páginas
const MARCA = `<svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#2E6A42"/><rect x="12" y="30" width="30" height="6" rx="3" fill="#F2F6F1"/><rect x="12" y="40" width="30" height="6" rx="3" fill="#F2F6F1"/><rect x="12" y="50" width="30" height="6" rx="3" fill="#F2F6F1" opacity=".55"/><circle cx="37" cy="33" r="1.7" fill="#F2C14E"/><circle cx="37" cy="43" r="1.7" fill="#F2C14E"/><path d="M53 9C39 9 31 17 31 27c0 2 .3 3.5 1 5 2-7 7-12 15-15-6 4-10 9-12 16 12 0 18-9 18-24z" fill="#9FD8AE"/></svg>`;
const NAV_CSS = `<style>nav.site{background:#121A15;color:#F2F6F1;padding:.55rem max(16px,env(safe-area-inset-right,0px)) .55rem max(16px,env(safe-area-inset-left,0px));font-family:"Public Sans",system-ui,-apple-system,"Segoe UI",sans-serif}
nav.site .in{max-width:1120px;margin:0 auto;display:flex;align-items:center;gap:.4rem 1.2rem}
nav.site .marca{display:flex;align-items:center;gap:.55rem;color:#F2F6F1;text-decoration:none;font-family:"Archivo","Arial Narrow",system-ui,sans-serif;font-weight:800;font-size:1rem;white-space:nowrap;margin-right:.6rem}
nav.site .links{display:flex;gap:.2rem;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
nav.site .links::-webkit-scrollbar{display:none}
nav.site .links a{color:#F2F6F1;font-size:.88rem;font-weight:600;text-decoration:none;opacity:.78;white-space:nowrap;padding:.35rem .6rem;border-radius:999px}
nav.site .links a:hover{opacity:1;background:rgba(242,246,241,.08)}
nav.site .links a[aria-current]{opacity:1;background:rgba(242,246,241,.14)}
@media (max-width:640px){nav.site .in{flex-wrap:wrap;gap:.3rem}nav.site .links{width:100%;margin:0 -.6rem}}</style>`;
function navPara(atual) {
  const itens = [['./', 'Início'], ['mapa.html', 'Mapa 3D'], ['documento.html', 'Documento da live'], ['estudo.html', 'Estudo econômico'], ['painel.html', 'Painel'], ['autocritica.html', 'Autocrítica']];
  const links = itens.map(([h, t]) => `<a href="${h}"${h === atual ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `${NAV_CSS}<nav class="site" aria-label="Páginas do Ecoparque"><div class="in"><a class="marca" href="./">${MARCA}<span>Ecoparque Digital Maringá</span></a><div class="links">${links}</div></div></nav>`;
}
function trocaLinks(html) {
  let out = html.replace(/https:\/\/claude\.ai\/artifact\/([A-Za-z0-9]+)(#[^"']*)?/g, (m, id, hash) => {
    if (!PAGINAS[id]) throw new Error('link sem destino: ' + m);
    return PAGINAS[id] + (hash || '');
  });
  // links internos abrem na mesma aba
  out = out.replace(/<a href="(\.\/|mapa\.html|documento\.html|estudo\.html|autocritica\.html)([^"]*)" target="_blank" rel="noopener">/g, '<a href="$1$2">');
  if (/claude\.ai\/artifact/.test(out)) throw new Error('sobrou link claude.ai');
  return out;
}

// ---------- gráficos ----------
const claude = {
  Visualize: ({ sources, children }) => {
    const ctx = { datum: () => ({}) };
    for (const [k, v] of Object.entries(sources || {})) ctx[k] = v && 'data' in v ? v.data : v;
    return children(ctx);
  },
};
function renderGrafico(id) {
  const arq = F(`documento/graficos/${id}.jsx`);
  const src = fs.readFileSync(arq, 'utf8').replace(/^\s*export default\s+/, 'module.exports = ');
  const { code } = babel.transformSync(src, { presets: [require.resolve(path.join(DEPS, '@babel/preset-react'))], babelrc: false, configFile: false });
  const mod = { exports: null };
  new Function('module', 'React', 'claude', code)(mod, React, claude);
  const html = renderToStaticMarkup(React.createElement(mod.exports));
  // componente com estado (simulador): também vai como script para funcionar no navegador
  const interativo = /React\.use(State|Effect|Memo)/.test(src);
  return { html, interativo, code };
}
const SCRIPTS_INTERATIVOS = [];

// ---------- documento ----------
function montarDocumento() {
  let h = fs.readFileSync(F('documento/export.html'), 'utf8');
  h = h.replace(/^<h1><\/h1>\s*/, '');
  // data sem a menção de usuário
  h = h.replace(/<p><time data-atom="date" datetime="(\d{4})-(\d{2})-(\d{2})">[^<]*<\/time> · <span data-atom="mention"[^>]*>[^<]*<\/span><\/p>/,
    (m, a, mo, d) => `<p class="data">Atualizado em ${d}/${mo}/${a}</p>`);
  if (/data-atom="mention"/.test(h)) throw new Error('menção não removida');
  h = h.replace(/<p>As páginas são privadas até serem compartilhadas[^<]*<\/p>\s*/, '');
  const usados = new Set();
  h = h.replace(/<figure data-embed="node\/([a-z0-9-]+)">/g, (m, id) => {
    const g = renderGrafico(id);
    g.html.replace(/var\((--cds-[a-z0-9-]+)\)/g, (_, v) => usados.add(v));
    if (g.interativo) {
      SCRIPTS_INTERATIVOS.push(`(function(){var module={exports:null};${g.code}\nReactDOM.createRoot(document.getElementById('sim-${id}')).render(React.createElement(module.exports));})();`);
      return `<figure class="grafico sim"><div class="simbox" id="sim-${id}">${g.html}</div>`;
    }
    return `<figure class="grafico"><div class="svgbox">${g.html}</div>`;
  });
  h = trocaLinks(h);
  const titulo = (h.match(/<h1[^>]*>([^<]*)<\/h1>/) || [])[1] || 'Documento da live';
  const secs = [...h.matchAll(/<h2 id="([^"]*)">([\s\S]*?)<\/h2>/g)].map(m => `<li><a href="#${m[1]}">${m[2].replace(/<[^>]+>/g, '')}</a></li>`).join('');
  console.log('variáveis de gráfico usadas:', [...usados].join(' '));
  const pagina = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Documento da live · Ecoparque Digital Maringá</title>
${metaDe('documento')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Public+Sans:ital,wght@0,400..700;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
:root{--bg:#F4F5EF;--surface:#FFFFFF;--fg:#16201A;--muted:#58635B;--line:#D9DED3;--terra:#8E3B22;--verde:#2E6A42;--verde-soft:#E3EEE4;--hero:#1F3B2B;--hero-ink:#F2F6F1;
--cds-text-primary:#16201A;--cds-text-secondary:#58635B;--cds-chart-axis:#9AA49C;--cds-chart-grid:#E3E7DF;--cds-chart-muted:#C4CBC1;--cds-chart-reference:#8E3B22;
--cds-chart-categorical-1:#2E6A42;--cds-chart-categorical-2:#C2571A;--cds-chart-categorical-3:#2563A8;--cds-chart-categorical-4:#8A5A00;--cds-chart-categorical-5:#7A3E8E;--cds-chart-categorical-6:#8E3B22;
--cds-chart-positive:#2E6A42;--cds-chart-negative:#A3271B;--cds-bg-primary:#FFFFFF;--cds-border:#D9DED3;
--font-display:"Archivo","Arial Narrow",system-ui,sans-serif;--font-body:"Public Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--font-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0F1411;--surface:#171E1A;--fg:#E5EAE3;--muted:#9BA69E;--line:#2A332D;--terra:#E0805C;--verde:#74B98A;--verde-soft:#17261C;--hero:#16281D;--hero-ink:#E8EFE7;
--cds-text-primary:#E5EAE3;--cds-text-secondary:#9BA69E;--cds-chart-axis:#5E6A62;--cds-chart-grid:#26302A;--cds-chart-muted:#46524A;--cds-chart-reference:#E0805C;
--cds-chart-categorical-1:#74B98A;--cds-chart-categorical-2:#E08A55;--cds-chart-categorical-3:#6EA6E8;--cds-chart-categorical-4:#E2B65C;--cds-chart-categorical-5:#C08AD6;--cds-chart-categorical-6:#E0805C;
--cds-chart-positive:#74B98A;--cds-chart-negative:#F07B6B;--cds-bg-primary:#171E1A;--cds-border:#2A332D;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font-family:var(--font-body);font-size:17px;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:var(--terra);text-underline-offset:2px}
.gutter{padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.wrap{max-width:900px;margin:0 auto}
main{padding-block:2rem 4rem}
h1,h2,h3,h4{font-family:var(--font-display);line-height:1.15;text-wrap:balance}
h1{font-size:clamp(2rem,5vw,3.2rem);font-weight:850;font-stretch:110%;margin:.2rem 0 .6rem}
h2{font-size:clamp(1.45rem,3vw,2rem);font-weight:800;font-stretch:106%;margin:3rem 0 .8rem;padding-top:1.6rem;border-top:1px solid var(--line)}
h3{font-size:1.2rem;font-weight:750;margin:2rem 0 .5rem}
h4{font-size:1.02rem;font-weight:700;margin:1.4rem 0 .4rem}
p.data{font-family:var(--font-mono);font-size:.8rem;color:var(--muted);margin:0 0 1rem}
p,li{max-width:72ch}
ul,ol{padding-left:1.3rem}
li{margin:.3rem 0}
li p{margin:.2rem 0}
li[data-checked]{list-style:none;margin-left:-1.3rem}
li[data-checked] input{margin-right:.4rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:1rem 1.2rem;margin:1.4rem 0}
.toc b{font-family:var(--font-mono);font-size:.75rem;letter-spacing:.07em;text-transform:uppercase;color:var(--muted)}
.toc ol{margin:.5rem 0 0;columns:2 260px;column-gap:2rem}
.toc li{font-size:.92rem;margin:.15rem 0;break-inside:avoid}
.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:10px;background:var(--surface);margin:1rem 0}
table{border-collapse:collapse;width:100%;min-width:620px;font-size:.9rem;line-height:1.45}
th,td{text-align:left;vertical-align:top;padding:.6rem .8rem;border-bottom:1px solid var(--line)}
th{font-family:var(--font-mono);font-size:.72rem;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);font-weight:500}
td p,th p{margin:0}
tr:last-child td{border-bottom:0}
figure.grafico{max-width:780px;margin:1.6rem auto;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:1rem}
figure.grafico .svgbox{overflow-x:auto}
figure.grafico svg{display:block;width:100%;min-width:560px;height:auto;font-family:var(--font-body)}
figure.grafico.sim input[type=range]{accent-color:var(--cds-chart-categorical-1)}
figcaption{font-size:.8rem;color:var(--muted);margin-top:.6rem}
footer{padding-block:2rem 3rem;color:var(--muted);font-size:.85rem;border-top:1px solid var(--line)}
</style></head><body>
${navPara('documento.html')}
<main class="gutter"><div class="wrap">
${h.replace(/(<h1[^>]*>[\s\S]*?<\/h1>\s*<p class="data">[^<]*<\/p>)/, `$1`).replace(/(<h2 id="como-usar-na-live">)/, `<nav class="toc" aria-label="Sumário"><b>Sumário</b><ol>${secs}</ol></nav>\n$1`).replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, '</table></div>')}
</div></main>
<footer class="gutter"><div class="wrap">Proposta cidadã independente. Não é documento da Prefeitura de Maringá, da Maringá Data e Tecnologia nem de nenhum investidor.</div></footer>
${SCRIPTS_INTERATIVOS.length ? `<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>${SCRIPTS_INTERATIVOS.join('\n')}</script>` : ''}
</body></html>
`;
  if (/—/.test(pagina)) console.warn('AVISO: travessão no documento');
  return pagina;
}

// ---------- páginas publicadas ----------
function prepara(h, id, atual, cssExtra) {
  h = h.replace(/<meta name="claude:viewport-fit-sides"[^>]*>\s*/, '');
  h = h.replace('<html>', '<html lang="pt-BR">');
  h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${SITE[id].titulo}</title>\n${metaDe(id)}`);
  h = trocaLinks(h);
  // o esqueleto do artefato fecha o <head> antes do título e dos estilos da página:
  // tudo que é de cabeçalho (título, metas, fontes, estilos) volta para o <head>,
  // e o <body> começa no primeiro elemento visível
  const n0 = (h.match(/<\/head>\s*<body>/g) || []).length;
  if (n0 !== 1) throw new Error(`${id}: esperava um </head><body>, achei ${n0}`);
  h = h.replace(/<\/head>\s*<body>/, '\n');
  const ini = h.indexOf('<title>');
  const m = /\n\s*<(header|div|main|nav|section|article|aside|h1|p|figure)\b/.exec(h.slice(ini));
  if (!m) throw new Error(`${id}: não achei o início do conteúdo`);
  const corte = ini + m.index;
  h = h.slice(0, corte) + `\n${cssExtra ? `<style>\n${cssExtra}</style>\n` : ''}</head>\n<body>\n${navPara(atual)}` + h.slice(corte);
  return h;
}
function montarPagina(pasta, atual, cssExtra) {
  return prepara(fs.readFileSync(F(`${pasta}/index.html`), 'utf8'), pasta, atual, cssExtra);
}
function montarMapa() {
  const camada = fs.readFileSync(path.join(__dirname, 'camada-mapa.css'), 'utf8');
  let h = montarPagina('mapa', 'mapa.html', camada);
  const antes = h;
  h = h.replace(/(Proposta cidadã · mapa 3D interativo · )\d{2}\/\d{2}\/\d{4}/, `$1atualizado em ${HOJE}`);
  if (h === antes) console.warn('AVISO: data do topo do mapa não encontrada');
  // abas com endereço próprio (#comparar, #plano, #maringa-gera), para mandar o link certo
  const rota = `<script>(function(){var V={comparar:'comparar',plano:'plano','maringa-gera':'gera'};function vai(){var h=location.hash.slice(1);if(h==='crescimento'&&window.ecoSetView&&window.ecoTempo){window.ecoSetView('mapa');setTimeout(function(){document.getElementById('scene-wrap').scrollIntoView({block:'center'});window.ecoTempo.abrir(true)},300);return}var v=V[h];if(v&&window.ecoSetView)window.ecoSetView(v)}if(document.readyState==='complete')setTimeout(vai,0);else window.addEventListener('load',vai);window.addEventListener('hashchange',vai);document.querySelectorAll('.page-tabs [data-view]').forEach(function(b){b.addEventListener('click',function(){var v=b.dataset.view,h=v==='mapa'?'':'#'+(v==='gera'?'maringa-gera':v);try{history.replaceState(null,'',location.pathname+h)}catch(e){}})})})();</script>`;
  h = h.replace(/<\/body>(?![\s\S]*<\/body>)/, `${rota}\n</body>`);
  return h;
}
function montarInicio() {
  const corpo = fs.readFileSync(F('inicio/corpo.html'), 'utf8').replace('{{DATA}}', HOJE);
  // links antigos para o mapa (raiz#maringa-gera) continuam funcionando
  const redir = `<script>if(location.hash==='#maringa-gera'||location.hash==='#comparar'||location.hash==='#plano')location.replace('mapa.html'+location.hash)</script>`;
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${SITE.inicio.titulo}</title>
${metaDe('inicio')}
${redir}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Public+Sans:ital,wght@0,400..700;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<link rel="preload" as="image" href="img/historia/onde-fica.webp" imagesrcset="img/historia/onde-fica-800.webp 800w, img/historia/onde-fica.webp 1532w" imagesizes="100vw">
</head><body>
${navPara('./')}
${corpo}
</body></html>
`;
}

function montarPainel() {
  const corpo = fs.readFileSync(F('painel/corpo.html'), 'utf8').replace('{{DATA}}', HOJE);
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${SITE.painel.titulo}</title>
${metaDe('painel')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Public+Sans:ital,wght@0,400..700;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap">
</head><body>
${navPara('painel.html')}
${corpo}
</body></html>
`;
}
// QR em SVG, feito aqui (sem serviço de fora)
function qrSvg(texto) {
  const QR = require(path.join(DEPS, 'qrcode'));
  const q = QR.create(texto, { errorCorrectionLevel: 'M' });
  const n = q.modules.size, d = q.modules.data, m = 2;
  let dd = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[y * n + x]) dd += `M${x + m} ${y + m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR code do site"><path d="${dd}" fill="#121A15"/></svg>`;
}
const FONTES_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Public+Sans:ital,wght@0,400..700;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap">`;
function montarLive() {
  const corpo = fs.readFileSync(F('live/corpo.html'), 'utf8').split('{{MARCA}}').join(MARCA).replace('{{QR}}', qrSvg(BASE));
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${SITE.live.titulo}</title>
${metaDe('live')}
${FONTES_LINK}
<link rel="preload" as="image" href="img/historia/onde-fica.webp">
</head><body>
${corpo}
</body></html>
`;
}
function montarMarca() {
  const corpo = fs.readFileSync(F('marca/corpo.html'), 'utf8').split('{{MARCA}}').join(MARCA).replace('{{DATA}}', HOJE);
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${SITE.marca.titulo}</title>
${metaDe('marca')}
${FONTES_LINK}
</head><body>
${navPara('marca.html')}
${corpo}
</body></html>
`;
}
const saidas = {
  'index.html': montarInicio(),
  'mapa.html': montarMapa(),
  'estudo.html': montarPagina('estudo', 'estudo.html'),
  'autocritica.html': montarPagina('autocritica', 'autocritica.html'),
  'documento.html': montarDocumento(),
  'painel.html': montarPainel(),
  'live.html': montarLive(),
};
if (fs.existsSync(F('marca/corpo.html'))) saidas['marca.html'] = montarMarca();
for (const [arq, html] of Object.entries(saidas)) {
  if (/—/.test(html)) console.warn('AVISO: travessão em', arq);
  if (/claude\.ai\/artifact/.test(html)) throw new Error('sobrou link claude.ai em ' + arq);
  fs.writeFileSync(path.join(ROOT, arq), html);
}
fs.writeFileSync(path.join(ROOT, 'favicon.svg'), MARCA.replace('width="26" height="26" ', 'xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', ''));
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
console.log('site montado em', HOJE);
