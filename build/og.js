// Gera as imagens de prévia (1200x630) de cada página e o ícone da tela inicial do celular.
// Uso: node build/og.js
const { chromium } = require('/Users/drquesada/maringa-alerta/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'og');
fs.mkdirSync(OUT, { recursive: true });

const CARTOES = {
  inicio: { img: 'onde-fica', olho: 'Proposta cidadã · Maringá, PR', t: 'Data center sim, com garantias', s: 'Ao lado do aeroporto, a ~2,6 km das casas. Energia de usinas contratadas, zero água da cidade e painel público.' },
  mapa: { img: 'terreno', olho: 'Mapa 3D interativo', t: 'Veja o Ecoparque em 3D', s: 'O terreno, as proteções, os planos de ruído, energia e água e os simuladores.' },
  documento: { img: 'silencio', olho: 'Documento da live', t: 'Cada crítica, com a resposta', s: 'Os números, o exemplo de fora e o que Maringá aplica, com as fontes.' },
  estudo: { img: 'calor', olho: 'Estudo econômico', t: 'Quanto fica em Maringá', s: 'De R$ 9 a 38 milhões por ano, conforme as cláusulas do contrato.' },
  painel: { img: 'agua', olho: 'Painel público · protótipo', t: 'Tudo medido, ao vivo', s: 'Ruído, água, energia e calor, cada número ao lado do limite do contrato.' },
  live: { img: 'final', olho: 'Apresentação', t: 'A proposta em 17 slides', s: 'Tela cheia, setas do teclado e notas de quem apresenta numa janela separada.' },
  marca: { img: 'terreno', olho: 'Marca e materiais', t: 'Baixe e compartilhe', s: 'Posts, story com QR code, capa da live e o símbolo, com os números do site.' },
  autocritica: { img: 'nascentes', olho: 'Autocrítica', t: 'A proposta vista por um crítico', s: 'O que mudou da versão 1 e por quê.' },
};
const marca = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8');

function html(c) {
  const bg = 'file://' + path.join(ROOT, 'img/historia', c.img + '.webp');
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Public+Sans:wght@400..700&family=IBM+Plex+Mono:wght@500&display=swap">
<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;position:relative;overflow:hidden;background:#121A15;font-family:"Public Sans",sans-serif;color:#F2F6F1}
img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.v{position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,16,12,.96) 0%,rgba(10,16,12,.86) 45%,rgba(10,16,12,.2) 85%),linear-gradient(0deg,rgba(10,16,12,.7),rgba(10,16,12,0) 45%)}
.c{position:absolute;left:64px;top:56px;bottom:56px;width:720px;display:flex;flex-direction:column;justify-content:space-between}
.m{display:flex;align-items:center;gap:14px;font-family:"Archivo",sans-serif;font-weight:800;font-size:26px}.m svg{width:44px;height:44px}
.o{font-family:"IBM Plex Mono",monospace;font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:#F2C14E;margin-bottom:18px}
h1{font-family:"Archivo",sans-serif;font-weight:880;font-stretch:108%;font-size:68px;line-height:1.02;letter-spacing:-.01em}
p{font-size:28px;line-height:1.35;color:#D5DED6;margin-top:20px;max-width:640px}
.u{font-family:"IBM Plex Mono",monospace;font-size:18px;color:#B9C6BC}</style></head><body>
<img class="bg" src="${bg}"><div class="v"></div>
<div class="c"><div class="m">${marca}Ecoparque Digital Maringá</div>
<div><div class="o">${c.olho}</div><h1>${c.t}</h1><p>${c.s}</p></div>
<div class="u">aldenquesada.github.io/ecoparque-digital-maringa</div></div></body></html>`;
}

(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(OUT, '_cartao.html');
  for (const [id, c] of Object.entries(CARTOES)) {
    fs.writeFileSync(tmp, html(c));
    await p.goto('file://' + tmp, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, id + '.jpg'), type: 'jpeg', quality: 84 });
    console.log('og', id, Math.round(fs.statSync(path.join(OUT, id + '.jpg')).size / 1024), 'KB');
  }
  fs.unlinkSync(tmp);
  // ícone da tela inicial (180x180)
  const ic = await b.newPage({ viewport: { width: 180, height: 180 } });
  await ic.setContent(`<style>*{margin:0}body{background:#2E6A42}svg{width:180px;height:180px;display:block}</style>${marca}`);
  await ic.screenshot({ path: path.join(ROOT, 'apple-touch-icon.png') });
  await b.close();
})();
