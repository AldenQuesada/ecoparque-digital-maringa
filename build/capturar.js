// Captura o mapa 3D em cada parada do tour guiado, para a página de abertura.
// Uso: node build/capturar.js [url-do-mapa]   (playwright-core do maringa-alerta + Chrome do sistema)
const { chromium } = require('/Users/drquesada/maringa-alerta/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');
const URL = process.argv[2] || 'https://aldenquesada.github.io/ecoparque-digital-maringa/';
const OUT = path.resolve(__dirname, '../img/tour');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  await p.goto(URL, { waitUntil: 'commit' });
  await p.waitForEvent('load', { timeout: 120000 }).catch(() => {});
  await p.waitForTimeout(8000);
  await p.addStyleTag({ content: '#caption,.rec-exit,.navpad{display:none!important}' });
  // o modo gravação liga o tour sozinho (em laço); não clicar no botão do tour
  const n = 9;
  await p.evaluate(() => document.getElementById('btn-rec').click());
  // ancora em cada troca de legenda (o texto muda mesmo com a legenda escondida); o tour roda em laço
  const feitas = new Set(); let ultima = ''; const fim = Date.now() + 8 * 60000;
  while (feitas.size < n && Date.now() < fim) {
    const cap = await p.evaluate(() => document.getElementById('cap-t').textContent).catch(() => '');
    if (cap && cap !== ultima) {
      ultima = cap;
      const idx = await p.evaluate(c => window.__paradas ? window.__paradas.indexOf(c) : -1, cap);
      const nome = cap.normalize('NFD').replace(/[^a-zA-Z0-9 ]/g, '').trim().toLowerCase().replace(/ +/g, '-').slice(0, 40);
      if (!feitas.has(nome)) {
        await p.waitForTimeout(3600); // voo de 2,8 s + folga
        const agora = await p.evaluate(() => document.getElementById('cap-t').textContent);
        if (agora === cap) {
          const bb = await p.evaluate(() => { const r = document.getElementById('scene-wrap').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
          await p.screenshot({ path: path.join(OUT, `${nome}.png`), clip: bb, animations: 'allow', timeout: 120000 });
          feitas.add(nome); console.log('ok', nome);
        }
      }
    }
    await p.waitForTimeout(250);
  }
  await b.close();
})();
