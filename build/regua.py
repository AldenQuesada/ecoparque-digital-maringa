# Acrescenta a régua do tempo ao mapa (_fontes/mapa/index.html). Roda uma vez; recusa se já tiver.
import sys
f = sys.argv[1]
s = open(f, encoding='utf-8').read()
if 'id="btn-tempo"' in s:
    sys.exit('já tem a régua')

def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a))
    s = s.replace(a, b)

troca('<button class="chip" id="btn-site" type="button">Terreno</button>',
      '<button class="chip" id="btn-site" type="button">Terreno</button>\n          <button class="chip cta" id="btn-tempo" type="button" aria-pressed="false">◷ Linha do tempo</button>')

troca('<div class="caption" id="caption" hidden><div><span id="cap-t"></span><small id="cap-s"></small></div></div>',
      '''<div class="caption" id="caption" hidden><div><span id="cap-t"></span><small id="cap-s"></small></div></div>
        <div class="regua" id="regua" hidden role="group" aria-label="Linha do tempo do parque">
          <div class="rg-top"><span class="q" id="rg-q"></span><button type="button" class="rg-x" id="rg-x" aria-label="Fechar a linha do tempo">×</button></div>
          <b class="rg-t" id="rg-t"></b>
          <p class="rg-txt" id="rg-txt"></p>
          <div class="rg-nums" id="rg-nums"></div>
          <div class="rg-ctl"><button type="button" class="rg-play" id="rg-play" aria-label="Ver o parque crescer">▶</button>
            <div class="rg-pass" id="rg-pass"></div></div>
        </div>''')

css = '''
/* Linha do tempo: o parque cresce etapa por etapa, dentro do mapa */
.regua{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);width:min(780px,calc(100% - 24px));z-index:8;background:rgba(14,22,17,.92);color:#F2F6F1;border-radius:14px;padding:.75rem 1rem .85rem;display:grid;gap:.4rem;box-shadow:0 10px 30px rgba(0,0,0,.28);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.regua[hidden]{display:none}
.rg-top{display:flex;align-items:center;justify-content:space-between;gap:.6rem}
.rg-top .q{font-family:var(--font-mono);font-size:.72rem;letter-spacing:.07em;text-transform:uppercase;color:#F2C14E}
.rg-x{background:none;border:0;color:#F2F6F1;font-size:1.3rem;line-height:1;cursor:pointer;padding:0 .2rem;opacity:.8}
.rg-t{font-family:var(--font-display);font-size:1.15rem;font-weight:800;line-height:1.15}
.rg-txt{font-size:.86rem;line-height:1.45;color:#D5DED6;margin:0;min-height:2.5em}
.rg-nums{display:flex;flex-wrap:wrap;gap:.35rem}
.rg-nums span{font-family:var(--font-mono);font-size:.72rem;background:rgba(242,246,241,.1);border-radius:6px;padding:.15rem .45rem}
.rg-nums span.sim{background:rgba(159,216,174,.22);color:#CFF0D8}
.rg-ctl{display:flex;align-items:center;gap:.55rem;margin-top:.15rem}
.rg-play{flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:0;background:#F2C14E;color:#1A1405;font-size:.95rem;cursor:pointer}
.rg-pass{flex:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}
.rg-pass button{font:600 .7rem/1.2 var(--font-body);color:#B9C6BC;background:rgba(242,246,241,.08);border:0;border-radius:6px;padding:.45rem .15rem;cursor:pointer;min-width:0}
.rg-pass button.feito{background:rgba(159,216,174,.22);color:#F2F6F1}
.rg-pass button[aria-pressed="true"]{background:#F2C14E;color:#1A1405}
#scene-wrap.tempo .navpad,#scene-wrap.tempo .caption{display:none}
@media (max-width:760px){.rg-pass button{font-size:.62rem;padding:.4rem .05rem}.rg-txt{font-size:.8rem}}
'''
i = s.index('</style>', s.index('<title>'))
s = s[:i] + css + s[i:]

troca("if(!on||(!p.ctx&&!near", "if(!on||(window.__tempoOculto&&window.__tempoOculto.has(id))||(!p.ctx&&!near")

js = r'''
// ---------- Linha do tempo: cada peça entra na etapa do plano de crescimento ----------
{
 const ETAPAS=[
  {q:'Hoje',t:'Lavoura ao lado do aeroporto',x:'Nada é construído antes do contrato, da audiência pública e dos estudos de ruído e de água.',n:['0 MW']},
  {q:'Meses 0 a 6',t:'Contrato e confiança',x:'Publicar o mapa, a matrícula e o laudo do terreno. Audiência pública e estudos antes da licença. Contrato de usina nova. O viveiro começa a produzir mudas.',n:['0 MW','viveiro']},
  {q:'Meses 6 a 12',t:'Obra, com o verde na frente',x:'O morro de terra é feito com a terra da própria obra. Plantio do cinturão verde e da mata das nascentes. Cisternas, estação de reúso, linha e subestação.',n:['0 MW','árvores plantadas']},
  {q:'Meses 12 a 18',t:'Liga a fase 1',x:'Data center com resfriamento líquido. Painel público ao vivo desde o primeiro dia. Galpão-piloto de tilápia, a primeira estufa, anel solar e baterias.',n:['10 MW','~10% do calor reaproveitado']},
  {q:'Ano 2',t:'O calor vira negócio',x:'Secador de café e sementes com cooperativa, mais estufas com hortaliças para a merenda escolar e biodigestor fechando o ciclo.',n:['10 MW','meta de 20% do calor']},
  {q:'Anos 3 a 5',t:'Cresce só com números',x:'As árvores já fazem sombra. Cada degrau até 30 MW só com ruído, água e energia auditados e usina nova equivalente.',n:['até 30 MW, degrau a degrau','meta de 30% do calor']}];
 const ET={viveiro:1,berma:2,arvores:2,nasc1:2,nasc2:2,cisternas:2,bacia:2,substation:2,wetland:2,reuso:2,poco:2,piezo:2,incendio:2,portaria:2,tanques:2,visao:2,
  datahall:3,coolers:3,gerador:3,bess:3,carport:3,solarAnel:3,agrivolt:3,tilapia:3,medidores:3,controle:3,doca:3,calor:3,
  secador:4,biodigestor:4,caldeira:4};
 const CRESCE=new Set(['arvores','nasc1','nasc2','berma']);
 const FATOR=[.2,.2,.3,.5,.75,1];
 function etapaDe(id,k,x){if(!id||!(id in ET)&&id!=='estufas')return 0;if(k==='cultivos'&&(id==='visao'||id==='arvores'))return 0;if(id==='estufas')return x>-100?3:4;return ET[id]}
 const alvos=[];let pronto=false;
 const v3=new THREE.Vector3(),m4=new THREE.Matrix4(),a4=new THREE.Matrix4(),b4=new THREE.Matrix4(),c4=new THREE.Matrix4(),bx=new THREE.Box3();
 function classifica(){
  scene.updateMatrixWorld(true);
  ['base','arvores','calor','agua','energia','cultivos'].forEach(k=>G[k].traverse(o=>{
   if(!o.isMesh)return;
   if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);v3.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld);const id=pickAt(v3.x,v3.z);const et=etapaDe(id,k,v3.x);
     if(et>0||(CRESCE.has(id)&&k==='arvores'))alvos.push({o,i,et,cr:CRESCE.has(id)&&k==='arvores',m:m4.clone(),lx:m4.elements[12],lz:m4.elements[14]})}}
   else{bx.setFromObject(o);if(bx.isEmpty())return;const sx=bx.max.x-bx.min.x,sz=bx.max.z-bx.min.z;if(sx>900||sz>900)return;bx.getCenter(v3);const id=pickAt(v3.x,v3.z);const et=etapaDe(id,k,v3.x);
     if(et>0)alvos.push({o,i:-1,et,sy:o.scale.y,py:o.position.y,yb:o.position.y-(v3.y-bx.min.y)})}}));
  pronto=true}
 const PIN_ET=id=>id==='visao'||id==='nasc1'||id==='nasc2'?0:id==='estufas'?3:(ET[id]||0);
 let sf=5,alvo=5,raf=0;
 function desenha(){const mudou=new Set();
  for(const a of alvos){let p=Math.min(1,Math.max(0,sf-(a.et-1)));p=p*p*(3-2*p);if(a.et===0)p=1;
   if(a.i<0){a.o.visible=p>.002;a.o.scale.y=a.sy*Math.max(p,.002);a.o.position.y=a.yb+(a.py-a.yb)*p;continue}
   const f=a.cr?(FATOR[Math.floor(sf)]+(FATOR[Math.min(5,Math.floor(sf)+1)]-FATOR[Math.floor(sf)])*(sf-Math.floor(sf))):1;
   if(p<=.002)m4.makeScale(0,0,0);
   else{a4.makeTranslation(a.lx,0,a.lz);b4.makeScale(a.cr?f*p:1,a.cr?f*p:p,a.cr?f*p:1);c4.makeTranslation(-a.lx,0,-a.lz);m4.copy(a4).multiply(b4).multiply(c4).multiply(a.m)}
   a.o.setMatrixAt(a.i,m4);mudou.add(a.o)}
  mudou.forEach(o=>{o.instanceMatrix.needsUpdate=true});
  const oc=new Set();if(sf<4.99)for(const id in pins){if(PIN_ET(id)>sf+.5)oc.add(id)}window.__tempoOculto=oc.size?oc:null}
 function anima(){const d=alvo-sf;if(Math.abs(d)<.004){sf=alvo;desenha();raf=0;return}sf+=Math.sign(d)*Math.min(Math.abs(d),.035);desenha();raf=requestAnimationFrame(anima)}
 const R=document.getElementById('regua'),bt=document.getElementById('btn-tempo'),pass=document.getElementById('rg-pass'),play=document.getElementById('rg-play');
 ETAPAS.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.textContent=e.q;b.addEventListener('click',()=>{parar();vaiPara(i)});pass.appendChild(b)});
 let atual=5,timer=null;
 function vaiPara(i){if(!pronto)classifica();atual=i;alvo=i;if(!raf)raf=requestAnimationFrame(anima);const e=ETAPAS[i];
  document.getElementById('rg-q').textContent=(i?'Etapa '+i+' de 5 · ':'')+e.q;document.getElementById('rg-t').textContent=e.t;document.getElementById('rg-txt').textContent=e.x;
  document.getElementById('rg-nums').innerHTML=e.n.map((t,k)=>'<span'+(k?' class="sim"':'')+'>'+t+'</span>').join('');
  [...pass.children].forEach((b,k)=>{b.setAttribute('aria-pressed',k===i?'true':'false');b.classList.toggle('feito',k<i)})}
 function parar(){clearTimeout(timer);timer=null;play.textContent='▶';play.setAttribute('aria-label','Ver o parque crescer')}
 function tocar(){if(timer){parar();return}play.textContent='❚❚';play.setAttribute('aria-label','Pausar');let i=atual>=5?0:atual;vaiPara(i);
  const passo=()=>{if(i>=5){parar();return}i++;vaiPara(i);timer=setTimeout(passo,3200)};timer=setTimeout(passo,i===0?2200:3200)}
 play.addEventListener('click',tocar);
 function abrir(comecar){if(typeof stopTour==='function')stopTour();openPlan(null);controls.autoRotate=false;R.hidden=false;wrap.classList.add('tempo');bt.setAttribute('aria-pressed','true');
  flyTo([380,470,640],[0,0,40],1800);if(comecar){vaiPara(0);setTimeout(tocar,1900)}else vaiPara(atual)}
 function fechar(){parar();R.hidden=true;wrap.classList.remove('tempo');bt.setAttribute('aria-pressed','false');if(pronto){alvo=5;atual=5;if(!raf)raf=requestAnimationFrame(anima)}}
 bt.addEventListener('click',()=>{R.hidden?abrir(true):fechar()});
 document.getElementById('rg-x').addEventListener('click',fechar);
 document.getElementById('btn-tour').addEventListener('click',()=>{if(!R.hidden)fechar()});
 window.ecoTempo={abrir,fechar,vaiPara};
}
'''
troca('if(reduce){heatFlow(0);waterFlow(0)}\nrequestAnimationFrame(frame);\n})();', js + 'if(reduce){heatFlow(0);waterFlow(0)}\nrequestAnimationFrame(frame);\n})();')
open(f, 'w', encoding='utf-8').write(s)
print('régua inserida')
