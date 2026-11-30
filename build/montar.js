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

const PAGINAS = {
  '3GNYP3tzHCZYEsgRFmepro': './',
  'WoNUWkLmEw7HeHDN1fQE7W': 'documento.html',
  '6rY6kCXffaDLtBPD8VcYTp': 'estudo.html',
  'MCUR7r3PSjjnHGgVnKU8vr': 'autocritica.html',
};
function trocaLinks(html) {
  let out = html.replace(/https:\/\/claude\.ai\/artifact\/([A-Za-z0-9]+)(#[^"']*)?/g, (m, id, hash) => {
    if (!PAGINAS[id]) throw new Error('link sem destino: ' + m);
    return PAGINAS[id] + (hash || '');
  });
  // links internos abrem na mesma aba
  out = out.replace(/<a href="(\.\/|documento\.html|estudo\.html|autocritica\.html)([^"]*)" target="_blank" rel="noopener">/g, '<a href="$1$2">');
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
nav.site{background:var(--hero);color:var(--hero-ink);padding-block:.7rem}
nav.site .wrap{max-width:1100px;display:flex;flex-wrap:wrap;gap:.4rem 1.1rem;align-items:baseline}
nav.site b{font-family:var(--font-display);font-weight:800;font-stretch:108%;font-size:1.1rem;margin-right:.6rem}
nav.site a{color:var(--hero-ink);font-size:.9rem;font-weight:600;text-decoration:none;opacity:.85}
nav.site a[aria-current]{opacity:1;text-decoration:underline}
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
figure.grafico{margin:1.4rem 0;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:1rem}
figure.grafico .svgbox{overflow-x:auto}
figure.grafico svg{display:block;width:100%;min-width:560px;height:auto;font-family:var(--font-body)}
figure.grafico.sim input[type=range]{accent-color:var(--cds-chart-categorical-1)}
figcaption{font-size:.8rem;color:var(--muted);margin-top:.6rem}
footer{padding-block:2rem 3rem;color:var(--muted);font-size:.85rem;border-top:1px solid var(--line)}
</style></head><body>
<nav class="site gutter"><div class="wrap"><b>Ecoparque Digital Maringá</b><a href="./">Mapa 3D</a><a href="documento.html" aria-current="page">Documento da live</a><a href="estudo.html">Estudo econômico</a><a href="autocritica.html">Autocrítica</a></div></nav>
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
function navPara(atual) {
  const itens = [['./', 'Mapa 3D'], ['documento.html', 'Documento da live'], ['estudo.html', 'Estudo econômico'], ['autocritica.html', 'Autocrítica']];
  return itens.map(([h, t]) => `<a href="${h}"${h === atual ? ' aria-current="page"' : ''}>${t}</a>`).join('');
}
function montarPagina(pasta, atual) {
  let h = fs.readFileSync(F(`${pasta}/index.html`), 'utf8');
  h = h.replace(/<meta name="claude:viewport-fit-sides"[^>]*>\s*/, '');
  h = h.replace('<html>', '<html lang="pt-BR">');
  h = trocaLinks(h);
  // faixa de navegação entre as páginas, logo no início do corpo
  const css = `<style>nav.site{background:#16201A;color:#F2F6F1;padding:.55rem max(16px,env(safe-area-inset-left,0px));display:flex;flex-wrap:wrap;gap:.3rem 1.1rem;align-items:baseline;font-family:"Public Sans",system-ui,sans-serif}nav.site a{color:#F2F6F1;font-size:.88rem;font-weight:600;text-decoration:none;opacity:.8}nav.site a[aria-current]{opacity:1;text-decoration:underline}</style>`;
  h = h.replace(/<body>/, `<body>\n${css}<nav class="site" aria-label="Páginas do Ecoparque">${navPara(atual)}</nav>`);
  return h;
}

fs.writeFileSync(path.join(ROOT, 'index.html'), montarPagina('mapa', './'));
fs.writeFileSync(path.join(ROOT, 'estudo.html'), montarPagina('estudo', 'estudo.html'));
fs.writeFileSync(path.join(ROOT, 'autocritica.html'), montarPagina('autocritica', 'autocritica.html'));
fs.writeFileSync(path.join(ROOT, 'documento.html'), montarDocumento());
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
console.log('site montado');
