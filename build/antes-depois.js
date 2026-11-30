// Tira o "antes e depois" do terreno com a régua do tempo (Hoje x Anos 3 a 5), mesma câmera.
// Uso: node build/antes-depois.js [url-base]   (precisa do site servido, ex.: python3 -m http.server 8765)
const { chromium } = require('/Users/drquesada/maringa-alerta/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const BASE = process.argv[2] || 'http://localhost:8765/';
const TMP = '/private/tmp/claude-501/-Users-drquesada/4ab285f1-cdc5-4c12-aeb5-38e6583fea9a/scratchpad/ad';
fs.mkdirSync(TMP, { recursive: true });
const VISTAS = {
  // aerea: { p: [380, 470, 640], t: [0, 0, 40] },
  chao: { p: [330, 58, 300], t: [-30, 18, -20] },
};
(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto(BASE + 'mapa.html', { waitUntil: 'commit' }); await p.waitForEvent('load', { timeout: 120000 }).catch(() => {}); await p.waitForTimeout(6000);
  await p.addStyleTag({ content: '.regua,.toolbar,.legend-strip,.navpad,.edge,.caption,nav.site,header.hero,.page-tabs,.side-l,.info,.pins{display:none!important} .map-grid{grid-template-columns:1fr!important;grid-template-areas:"m"!important} #scene-wrap{height:100vh!important}' });
  await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(1500);
  await p.evaluate(() => window.ecoTempo.abrir(false)); await p.waitForTimeout(5000);
  for (const [nome, v] of Object.entries(VISTAS)) {
    for (const [et, rot] of [[0, 'antes'], [5, 'depois']]) {
      await p.evaluate(([e, v]) => { window.ecoTempo.vaiPara(e); window.ecoTempo.voar(v.p, v.t, 0) }, [et, v]);
      await p.waitForTimeout(16000);
      const bb = await p.evaluate(() => { const r = document.getElementById('scene-wrap').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: Math.min(r.height, innerHeight) } });
      await p.screenshot({ path: path.join(TMP, `${nome}-${rot}.png`), clip: bb, timeout: 120000 });
      console.log(nome, rot, JSON.stringify(await p.evaluate(() => window.ecoTempo.diag().sf)));
    }
  }
  await b.close();
})();
