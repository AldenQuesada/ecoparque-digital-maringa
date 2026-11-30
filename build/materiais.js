// Gera os materiais de divulgação da página Marca: perfil, story, posts "o que dizem x o que é", capa da live e o símbolo.
// Uso: node build/materiais.js   (playwright-core do maringa-alerta + Chrome do sistema)
// Os textos são os mesmos do site (página de início); mudou lá, muda aqui.
const { chromium } = require('/Users/drquesada/maringa-alerta/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'marca');
const DEPS = path.join(process.env.HOME, 'tools/render-graficos/node_modules');
const QR = require(path.join(DEPS, 'qrcode'));
fs.mkdirSync(OUT, { recursive: true });

const URL_SITE = 'https://aldenquesada.github.io/ecoparque-digital-maringa/';
const URL_CURTA = 'aldenquesada.github.io/ecoparque-digital-maringa';
const marca = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8');
const img = n => 'file://' + path.join(ROOT, 'img', n);

function qr(texto, cor) {
  const q = QR.create(texto, { errorCorrectionLevel: 'M' });
  const n = q.modules.size, d = q.modules.data, m = 2;
  let dd = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[y * n + x]) dd += `M${x + m} ${y + m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges"><path d="${dd}" fill="${cor}"/></svg>`;
}

const BASE_CSS = `*{box-sizing:border-box;margin:0}
body{position:relative;overflow:hidden;background:#121A15;color:#F2F6F1;font-family:"Public Sans",sans-serif;-webkit-font-smoothing:antialiased}
.m{display:flex;align-items:center;gap:18px;font-family:"Archivo",sans-serif;font-weight:800}
.o{font-family:"IBM Plex Mono",monospace;letter-spacing:.09em;text-transform:uppercase;color:#F2C14E}
h1,h2{font-family:"Archivo",sans-serif;font-weight:880;font-stretch:108%;line-height:1.02;letter-spacing:-.01em;text-wrap:balance}
.u{font-family:"IBM Plex Mono",monospace;color:#9FD8AE}
img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}`;
const FONTES = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Public+Sans:wght@400..700&family=IBM+Plex+Mono:wght@500&display=swap">';
const pagina = (css, corpo) => `<!doctype html><html><head><meta charset="utf-8">${FONTES}<style>${BASE_CSS}${css}</style></head><body>${corpo}</body></html>`;

// os seis cartões "o que dizem x o que é" (mesmo texto da página de início)
const DIZEM = [
  { id: 'agua', tema: 'Água', diz: 'vai gastar quase 1 milhão de litros por dia', e: '0 litro da cidade', p: 'O resfriamento usa a chuva guardada nas cisternas: os telhados captam ~20 milhões de litros por ano, mais de 3 vezes o que ele usa. O milhão por dia vale para data center com torre de água, que aqui é proibida.', im: 'historia/agua.webp' },
  { id: 'energia', tema: 'Energia', diz: 'vai faltar luz e a conta vai subir', e: '100% contratada', p: 'de usinas novas, contratadas antes de ligar: ~20% da solar dos maringaenses e o resto de eólica, hidrelétrica e bagaço de cana. Não usa a energia que a cidade consome hoje. Linha e subestação pagas pelo investidor.', im: 'historia/energia.webp' },
  { id: 'calor', tema: 'Calor', diz: 'vai esquentar a cidade', e: '~0,01%', p: 'do sol que cai sobre o município: é o calor que o data center joga no ar. As casas estão a 2,6 km, e parte do calor vira peixe, hortaliça e café.', im: 'historia/calor.webp' },
  { id: 'barulho', tema: 'Barulho', diz: 'ninguém vai dormir', e: '~19 dB(A)', p: 'nas casas de Paiçandu, a 2,6 km: mais baixo que um sussurro. O contrato limita a 40 dB(A), medido ao vivo, inclusive o zumbido grave.', im: 'historia/silencio.webp' },
  { id: 'dinheiro', tema: 'Dinheiro', diz: 'só o investidor ganha', e: 'R$ 17 a 38 mi', p: 'por ano ficam em Maringá com as cláusulas certas, mais R$ 58 a 116 milhões na obra. E a cidade é sócia, pela Maringá Data e Tecnologia, com veto nas decisões estratégicas.', im: 'historia/terreno.webp' },
  { id: 'distancia', tema: 'Distância', diz: 'na minha cidade não', e: '~10 km', p: 'do centro de Maringá até o data center, mais longe do que Sarandi (~6,7 km). Fica do outro lado, a oeste, ao lado do aeroporto. As casas mais próximas são de Paiçandu, a ~2,6 km.', im: 'historia/onde-fica.webp' },
  { id: 'tamanho', tema: 'Tamanho', diz: 'um data center gasta o mesmo que 200 mil casas', e: '10 MW', p: 'de servidores na fase 1, 12 a 14 MW no total. O número das 200 mil casas circula sem fonte localizada e se refere a um data center de 232 MW.', im: 'historia/pista.webp' },
];

function post(c) {
  return pagina(`body{width:1080px;height:1350px}
.foto{position:absolute;left:0;right:0;top:0;height:640px}
.foto img{width:100%;height:100%;object-fit:cover}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#121A15 0%,rgba(18,26,21,0) 50%),linear-gradient(180deg,rgba(18,26,21,.9) 0%,rgba(18,26,21,0) 24%)}
.m{position:absolute;left:72px;top:56px;font-size:30px;text-shadow:0 2px 12px rgba(0,0,0,.5)}.m svg{width:56px;height:56px}
.c{position:absolute;left:72px;right:72px;top:560px;bottom:64px;display:flex;flex-direction:column;gap:26px}
.diz small,.e small{display:block;font-family:"IBM Plex Mono",monospace;font-size:24px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:8px}
.diz small{color:#E0805C}.e small{color:#9FD8AE}
.diz s{font-size:40px;line-height:1.25;color:#B9C6BC;text-decoration-color:#E0805C;text-decoration-thickness:5px}
.e b{display:block;font-family:"Archivo",sans-serif;font-weight:880;font-stretch:108%;font-size:118px;line-height:1;white-space:nowrap}
.e p{font-size:35px;line-height:1.42;color:#D5DED6;margin-top:16px}
.u{margin-top:auto;font-size:21px;display:flex;justify-content:space-between;white-space:nowrap}.u span{color:#B9C6BC}`,
  `<div class="foto"><img src="${img(c.im)}"></div><div class="m">${marca}Ecoparque Digital Maringá</div>
<div class="c"><p class="diz"><small>O que dizem · ${c.tema}</small><s>${c.diz}</s></p>
<div class="e"><small>O que é</small><b>${c.e}</b><p>${c.p}</p></div>
<p class="u">${URL_CURTA}<span>contas e fontes no site</span></p></div>`);
}

const story = pagina(`body{width:1080px;height:1920px}
.v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,16,12,.94) 0%,rgba(10,16,12,.8) 50%,rgba(10,16,12,.96) 100%)}
.c{position:absolute;inset:110px 80px 110px;display:flex;flex-direction:column}
.m{font-size:36px}.m svg{width:68px;height:68px}
.o{font-size:28px;margin-top:150px}
h1{font-size:118px;margin-top:22px}
.n{display:grid;grid-template-columns:1fr 1fr;gap:44px 40px;margin-top:80px}
.n div{border-top:3px solid #9FD8AE;padding-top:18px}
.n b{display:block;font-family:"Archivo",sans-serif;font-weight:880;font-size:64px;line-height:1}
.n span{display:block;font-size:28px;line-height:1.35;color:#C9D3CB;margin-top:10px}
.q{margin-top:auto;display:flex;align-items:center;gap:40px}
.q .qr{background:#F2F6F1;border-radius:24px;padding:22px;width:300px;flex:none}
.q p{font-size:34px;line-height:1.35}.q .u{font-size:21px;margin-top:14px;display:block;white-space:nowrap}`,
  `<img class="bg" src="${img('historia/final.webp')}"><div class="v"></div>
<div class="c"><div class="m">${marca}Ecoparque Digital Maringá</div>
<p class="o">Proposta cidadã · Maringá, Paraná</p><h1>Data center sim, com garantias</h1>
<div class="n"><div><b>~2,6 km</b><span>até as casas mais próximas</span></div><div><b>&lt; 20 dB(A)</b><span>estimados na casa mais próxima; limite de 40 no contrato</span></div><div><b>0 litro</b><span>de água da cidade; o resfriamento usa a chuva guardada</span></div><div><b>R$ 20 mi</b><span>no máximo, para Maringá ser sócia com veto</span></div></div>
<div class="q"><div class="qr">${qr(URL_SITE, '#121A15')}</div><p>Veja o mapa 3D e as contas, com as fontes.<span class="u">${URL_CURTA}</span></p></div></div>`);

const capaLive = pagina(`body{width:1920px;height:1080px}
.v{position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,16,12,.96) 0%,rgba(10,16,12,.85) 48%,rgba(10,16,12,.15) 85%)}
.c{position:absolute;left:110px;top:90px;bottom:90px;width:1100px;display:flex;flex-direction:column}
.m{font-size:40px}.m svg{width:76px;height:76px}
.vivo{display:inline-flex;align-items:center;gap:14px;margin-top:auto;font-family:"IBM Plex Mono",monospace;font-size:30px;letter-spacing:.1em;text-transform:uppercase;color:#121A15;background:#F2C14E;padding:10px 22px;border-radius:999px;align-self:flex-start}
.vivo::before{content:"";width:16px;height:16px;border-radius:50%;background:#C2381A}
h1{font-size:132px;margin-top:30px}
p.s{font-size:40px;line-height:1.35;color:#D5DED6;margin-top:26px;max-width:960px}
.u{font-size:30px;margin-top:auto}`,
  `<img class="bg" src="${img('historia/onde-fica.webp')}"><div class="v"></div>
<div class="c"><div class="m">${marca}Ecoparque Digital Maringá</div>
<span class="vivo">Ao vivo</span><h1>Data center sim, com garantias</h1>
<p class="s">Cada crítica com a resposta, os números e as fontes. Água, barulho, energia, calor e dinheiro.</p>
<p class="u">${URL_CURTA}</p></div>`);

const perfil = pagina(`body{width:1080px;height:1080px;background:#2E6A42;display:grid;place-items:center}svg{width:1080px;height:1080px;display:block}`, marca);

const horizontal = (fundo, cor) => pagina(`body{width:1600px;height:400px;background:${fundo};display:flex;align-items:center;justify-content:center}
.m{font-size:96px;color:${cor};gap:44px}.m svg{width:220px;height:220px}`, `<div class="m">${marca}Ecoparque Digital Maringá</div>`);

(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  const tmp = path.join(OUT, '_tmp.html');
  async function foto(html, w, h, arq, tipo, transparente) {
    await p.setViewportSize({ width: w, height: h });
    fs.writeFileSync(tmp, html);
    await p.goto('file://' + tmp, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200);
    const opt = { path: path.join(OUT, arq), type: tipo || 'png', omitBackground: !!transparente };
    if (opt.type === 'jpeg') opt.quality = 88;
    await p.screenshot(opt);
    console.log(arq, Math.round(fs.statSync(path.join(OUT, arq)).size / 1024), 'KB');
  }
  for (const c of DIZEM) await foto(post(c), 1080, 1350, `post-${c.id}.jpg`, 'jpeg');
  await foto(story, 1080, 1920, 'story.jpg', 'jpeg');
  await foto(capaLive, 1920, 1080, 'capa-live.jpg', 'jpeg');
  await foto(perfil, 1080, 1080, 'perfil.png');
  await foto(horizontal('#121A15', '#F2F6F1'), 1600, 400, 'logo-escuro.png');
  await foto(horizontal('#F4F5EF', '#16201A'), 1600, 400, 'logo-claro.png');
  fs.unlinkSync(tmp);
  fs.copyFileSync(path.join(ROOT, 'favicon.svg'), path.join(OUT, 'simbolo.svg'));
  await b.close();
})();
