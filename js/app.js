(()=>{
const $=s=>document.querySelector(s);
const KEY='marcadorTruco.v1';
const MODES={
  bo3:{l:'Melhor de 3',need:2,d:'Vence a série quem ganhar 2 partidas.'},
  bo5:{l:'Melhor de 5',need:3,d:'Vence a série quem ganhar 3 partidas.'},
  bo7:{l:'Melhor de 7',need:4,d:'Vence a série quem ganhar 4 partidas.'},
  free:{l:'Modo livre',need:Infinity,d:'Partidas ilimitadas: cada uma fecha ao chegar nos pontos e a série nunca acaba.'}
};
const THEMES={
  feltro:{n:'Feltro',bg:'#0f3d2e',panel:'#16503c',fg:'#f4f1e6',mut:'#9fc4b2',line:'#ffffff22',c:['#f5c542','#ff6b5a']},
  noite:{n:'Noite',bg:'#0d1117',panel:'#161b22',fg:'#e6edf3',mut:'#8b949e',line:'#ffffff1a',c:['#58a6ff','#f78166']},
  claro:{n:'Claro',bg:'#f3efe4',panel:'#ffffff',fg:'#1d1d1b',mut:'#6b675c',line:'#00000020',c:['#17795a','#c43d2c']},
  bar:{n:'Bar',bg:'#2a1a12',panel:'#3b261b',fg:'#f6e7d0',mut:'#c9ab8c',line:'#ffffff1a',c:['#e9a23b','#6fb7a8']},
  neon:{n:'Neon',bg:'#0b0620',panel:'#160c37',fg:'#f3eaff',mut:'#a899db',line:'#ffffff1a',c:['#2ef2c8','#ff3da6']}
};
const SWATCH=['#f5c542','#ff6b5a','#58a6ff','#2ef2c8','#ff3da6','#17795a','#c43d2c','#e9a23b','#a78bfa','#ffffff'];
const FONTS={cond:"'Barlow Condensed','Arial Narrow',Impact,sans-serif",round:"Fredoka,'Arial Rounded MT Bold',system-ui,sans-serif",serif:"'Playfair Display',Georgia,serif",mono:"ui-monospace,'SF Mono',Menlo,Consolas,monospace"};
const defS={names:['Nós','Eles'],colors:THEMES.feltro.c.slice(),theme:'feltro',target:12,mode:'bo3',narrate:true,vibrate:true,wake:true,skin:'digital',wood:'cedro',dir:'auto',font:'cond',scale:100,btns:'all',flip:false,swap:false,celebrate:true,sound:true};
const fresh=()=>({s:[0,0],w:[0,0],games:[],log:[],pending:null,done:false});
let S,M,undo=[],histTab='cur',lastDraw=null,focus=false,lp=null,lpFired=false,armed=false,sx=0,sy=0,px=0,py=0,rad=null,waves=0,lastK=[0,0];

function load(){try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.S&&r.M)return r}catch(e){}return null}
function save(){try{localStorage.setItem(KEY,JSON.stringify({S,M}))}catch(e){}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
const need=()=>MODES[S.mode].need;
const free=()=>S.mode==='free';

/* ---------- feedback ---------- */
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1800)}
function buzz(p){if(S.vibrate)try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function say(txt){if(!S.narrate||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='pt-BR';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
const num=n=>n===0?'zero':String(n);
const scoreText=()=>`${S.names[0]} ${num(M.s[0])}, ${S.names[1]} ${num(M.s[1])}`;
let wl=null;
async function applyWake(){try{if(S.wake&&'wakeLock' in navigator){if(!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}else if(wl){await wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')applyWake()});
addEventListener('pointerdown',()=>applyWake(),{once:true});

/* ---------- tema ---------- */
function applyTheme(){
  const t=THEMES[S.theme]||THEMES.feltro,r=document.documentElement.style;
  r.setProperty('--bg',t.bg);r.setProperty('--panel',t.panel);r.setProperty('--fg',t.fg);r.setProperty('--mut',t.mut);r.setProperty('--line',t.line);
  r.setProperty('--c0',S.colors[0]);r.setProperty('--c1',S.colors[1]);
  $('#wordmark').setAttribute('src',S.theme==='claro'?'icons/logo-gnz-zap-carbon-black.svg':'icons/logo-gnz-zap-off-white.svg');
  r.setProperty('--num',FONTS[S.font]||FONTS.cond);r.setProperty('--scale',(S.scale||100)/100);
}

/* ---------- lógica ---------- */
function snap(){undo.push(JSON.stringify(M));if(undo.length>60)undo.shift()}
function add(t,n){
  if(M.pending!==null||M.done)return;
  snap();
  const before=M.s[t];
  let v=Math.max(0,before+n);
  v=Math.min(S.target,v);
  const d=v-before;
  if(d===0){undo.pop();return}
  M.s[t]=v;
  M.log.push({t:Date.now(),team:t,d,s:M.s.slice()});
  S.hint=(S.hint||0)+1;
  buzz(d>=3?[30,40,30]:20);
  if(v>=S.target){finishGame(t)}
  else{say(scoreText())}
  save();render(true,t);
}
function finishGame(w){
  M.games.push({t:Date.now(),s:M.s.slice(),w,log:M.log.slice()});
  M.w[w]++;M.pending=w;
  if(!free()&&M.w[w]>=need())M.done=true;
  buzz([60,50,60,50,120]);
  const n=S.names[w],big=M.done;
  const msg=big?`${n} venceu a série! ${M.w[0]} a ${M.w[1]} em partidas.`:`${n} venceu a partida! ${M.s[0]} a ${M.s[1]}.`;
  setTimeout(()=>say(msg),big?900:600);
  save();render();showEnd();celebrate(big,[S.colors[w],'#ffffff','#ffd166',S.colors[1-w]]);
}
function checkTarget(){
  if(M.pending!==null||M.done)return;
  for(const t of [0,1])if(M.s[t]>=S.target){snap();M.s[t]=S.target;finishGame(t);return}
}
function setTarget(n){
  n=Math.max(3,Math.min(99,n|0||12));S.target=n;save();render();openSettings(true);checkTarget();
}
function nextGame(){snap();M.s=[0,0];M.log=[];M.pending=null;save();closeSheet();render();say('Nova partida. Zero a zero.')}
function closeFree(){
  if(M.pending!==null)return;
  if(M.s[0]===M.s[1]){toast('Empate: ninguém ganhou a partida');return}
  snap();finishGame(M.s[0]>M.s[1]?0:1);
}
function doUndo(){
  const p=undo.pop();if(!p){toast('Nada para desfazer');return}
  M=JSON.parse(p);save();closeSheet();render();toast('Desfeito');
  if(M.pending!==null)showEnd();
}
function startSeries(mode,target,n0,n1){
  S.mode=mode;S.target=target;S.names=[n0||'Nós',n1||'Eles'];
  M=fresh();undo=[];save();closeSheet();render();
  say(`${MODES[mode].l.toLowerCase()}. ${S.names[0]} contra ${S.names[1]}. Bom jogo!`);
}

/* ---------- render ---------- */
function teamHTML(i){
  const s=M.s[i],o=M.s[1-i],blocked=M.pending!==null||M.done;
  const low=S.target>=3&&s===S.target-1;
  const ferro=low&&o===S.target-1;
  let badge=ferro?'Mão de ferro':low?(S.target===12?'Mão de onze':'Falta 1'):'';
  if(M.pending===i)badge=M.done?'🏆 Campeão':'🏆 Venceu';
  let wins;
  if(free())wins=`Partidas ganhas: <b>&nbsp;${M.w[i]}</b>`;
  else wins='Partidas: '+Array.from({length:need()},(_,k)=>`<span class="dot ${k<M.w[i]?'on':''}"></span>`).join('');
  const b=(n,c='')=>`<button class="${c}" data-a="add" data-t="${i}" data-n="${n}" ${blocked?'disabled':''}>${n>0?'+':'−'}${Math.abs(n)}</button>`;
  return `<section class="team ${M.pending===i?'win':''}" data-i="${i}" style="--c:var(--c${i})">
    <div class="tname">${esc(S.names[i])}</div>
    <div class="wins">${wins}</div>
    <div class="score" id="sc${i}">${s}</div>
    <div class="badge">${badge}</div>
    ${S.showBtns?`<div class="btns">${b(1,'b1')}${b(3)}${b(6)}${b(9)}${b(12)}${b(-1,'minus')}</div>`:((S.hint||0)<10?`<div class="hint">Toque: +1 · Deslize ↓: −1 · Segure: mais opções</div>`:'')}
  </section>`;
}
/* ---------- estilo madeira ---------- */
const woodOK=()=>S.skin==='wood'&&S.target<=30;
const TRUCO_CAP={3:'truco',6:'seis',9:'nove',12:'doze'};
function woodTeam(i){
  const s=M.s[i],o=M.s[1-i],n=S.target;
  const low=n>=3&&s===n-1,ferro=low&&o===n-1;
  let badge=ferro?'Mão de ferro':low?(n===12?'Mão de onze':'Falta 1'):'';
  if(M.pending===i)badge=M.done?'🏆 Campeão':'🏆 Venceu';
  const wins=free()?`<b>${M.w[i]}</b> ganhas`:Array.from({length:need()},(_,k)=>`<span class="dot ${k<M.w[i]?'on':''}"></span>`).join('');
  const holes=Array.from({length:n+1},(_,k)=>`<div class="hole${TRUCO_CAP[k]?' t':''}${k===n?' top':''}"><i></i></div>`).join('');
  return `<section class="team wteam ${M.pending===i?'win':''}" data-i="${i}" style="--c:var(--c${i})">
    <div class="plaque"><span class="pn">${esc(S.names[i])}</span><b class="pv" id="sc${i}">${s}</b><div class="pb"><span class="wd">${wins}</span><em>${badge}</em></div></div>
    <div class="holes" style="--rows:${n+1}">${holes}<div class="peg" data-i="${i}" style="--k:${lastK[i]}"><b></b></div></div>
  </section>`;
}
function woodSpine(){
  const n=S.target;
  return `<div class="spine"><div class="sp"></div><div class="srows">${Array.from({length:n+1},(_,k)=>`<div class="r${TRUCO_CAP[k]?' t':''}${k===n?' top':''}"><b>${k}</b>${TRUCO_CAP[k]?`<small>${TRUCO_CAP[k]}</small>`:''}</div>`).join('')}</div></div>`;
}

function render(anim,t){
  applyTheme();
  $('#modeLabel').textContent=MODES[S.mode].l+' · até '+S.target+' pontos';
  const bd=$('#board'),ord=S.swap?[1,0]:[0,1];
  const wd=woodOK();
  bd.classList.toggle('col',!wd&&S.dir==='col');bd.classList.toggle('row',!wd&&S.dir==='row');
  bd.classList.toggle('flip',!wd&&!!S.flip&&isCol());
  bd.classList.toggle('wood',wd);['pinho','cedro','imbuia'].forEach(w=>bd.classList.toggle(w,wd&&S.wood===w));
  document.body.classList.toggle('focus',focus);$('#exitFocus').hidden=!focus;
  bd.innerHTML=wd?woodTeam(ord[0])+woodSpine()+woodTeam(ord[1]):teamHTML(ord[0])+teamHTML(ord[1]);
  if(wd)bd.querySelectorAll('.peg').forEach(pg=>{const to=M.s[+pg.dataset.i];if(+pg.style.getPropertyValue('--k')!==to)requestAnimationFrame(()=>requestAnimationFrame(()=>pg.style.setProperty('--k',to)))});
  lastK=M.s.slice();
  renderInd(ord);
  if(anim&&t!==undefined){const e=$('#sc'+t);e.classList.add('pop')}
  const bn=$('#banner');
  if(M.done){bn.hidden=false;bn.innerHTML=`<button data-a="showend">Série encerrada · ver resultado</button>`}
  else if(M.pending!==null){bn.hidden=false;bn.innerHTML=`<button data-a="next">Próxima partida →</button>`}
  else if(free()&&(M.s[0]+M.s[1]>0)){bn.hidden=false;bn.innerHTML=`<button data-a="closefree">Fechar partida</button>`}
  else bn.hidden=true;
}

/* ---------- sheets ---------- */
function sheet(html,keep){const sh=$('#sheet'),st=sh.scrollTop;sh.innerHTML=html;$('#ov').hidden=false;sh.scrollTop=keep?st:0}
function closeSheet(){$('#ov').hidden=true}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeSheet()});

function showEnd(){
  const w=M.pending;if(w===null)return;
  const n=esc(S.names[w]);
  if(M.done){
    sheet(`<h2>${n} venceu a série!</h2><p>${MODES[S.mode].l}</p>
      <div class="big-res" style="color:var(--c${w})">${M.w[0]} x ${M.w[1]}</div>
      <p style="text-align:center">Última partida: ${M.s[0]} x ${M.s[1]}</p>
      <button class="primary" data-a="setup">Nova série</button>
      <button class="sec" data-a="hist">Ver histórico</button>
      <button class="sec" data-a="undo">Desfazer último ponto</button>`);
  }else{
    sheet(`<h2>${n} ganhou a partida</h2><p>${esc(S.names[0])} ${M.s[0]} x ${M.s[1]} ${esc(S.names[1])}</p>
      <div class="big-res"><span style="color:var(--c0)">${M.w[0]}</span> x <span style="color:var(--c1)">${M.w[1]}</span></div>
      <p style="text-align:center">${free()?'Partidas ganhas':'Partidas na série'}</p>
      <button class="primary" data-a="next">Próxima partida →</button>
      <button class="sec" data-a="undo">Desfazer último ponto</button>`);
  }
}

function openSetup(){
  const sel=S.mode;
  sheet(`<h2>Nova série</h2><p>Escolha o formato e comece do zero.</p>
    <span class="lab">Modo</span>
    <div class="opts" id="modeOpts">${Object.entries(MODES).map(([k,m])=>`<button class="opt ${k===sel?'sel':''}" data-a="pickmode" data-v="${k}"><b>${m.l}</b><small>${m.d}</small></button>`).join('')}</div>
    <span class="lab">Pontos por partida</span>
    <div class="chips" id="tg">${[12,15,24,30].map(n=>`<button class="chip ${n===S.target?'sel':''}" data-a="picktarget" data-v="${n}">${n}</button>`).join('')}
      <input type="number" id="tgt" min="3" max="99" value="${S.target}" aria-label="Pontos personalizados"></div>
    <span class="lab">Equipes</span>
    <div class="row2"><input type="text" id="n0" maxlength="24" value="${esc(S.names[0])}" aria-label="Nome da equipe 1"><input type="text" id="n1" maxlength="24" value="${esc(S.names[1])}" aria-label="Nome da equipe 2"></div>
    <button class="primary" data-a="start">Começar</button>`);
}

function openSettings(keep){
  const tog=(k,t,d)=>`<label class="tog"><span>${t}<small>${d}</small></span><input type="checkbox" data-set="${k}" ${S[k]?'checked':''}></label>`;
  const sw=i=>`<div class="sw">${SWATCH.map(c=>`<button style="background:${c}" class="${S.colors[i].toLowerCase()===c?'sel':''}" data-a="color" data-i="${i}" data-v="${c}" aria-label="Cor ${c}"></button>`).join('')}<input type="color" value="${S.colors[i]}" data-col="${i}" aria-label="Cor personalizada"></div>`;
  const ch=(k,items)=>`<div class="chips">${items.map(([v,l])=>`<button class="chip ${S[k]===v?'sel':''}" data-a="lay" data-k="${k}" data-v="${v}" ${k==='font'?`style="font-family:${FONTS[v]}"`:''}>${l}</button>`).join('')}</div>`;
  sheet(`<h2>Ajustes</h2>
    <span class="lab">Tema</span>
    <div class="themes">${Object.entries(THEMES).map(([k,t])=>`<button class="th ${k===S.theme?'sel':''}" data-a="theme" data-v="${k}" style="background:${t.bg};color:${t.fg}"><span>${t.n}</span><span style="background:${t.panel}"><i style="width:10px;height:10px;border-radius:50%;background:${t.c[0]}"></i></span></button>`).join('')}</div>
    <span class="lab">Cor · ${esc(S.names[0])}</span>${sw(0)}
    <span class="lab">Cor · ${esc(S.names[1])}</span>${sw(1)}
    <span class="lab">Pontos por partida</span>
    <div class="chips">${[12,15,24,30].map(n=>`<button class="chip ${n===S.target?'sel':''}" data-a="settarget" data-v="${n}">${n}</button>`).join('')}<input type="number" id="tgs" min="3" max="99" value="${S.target}" aria-label="Pontos personalizados"></div>
    <span class="lab">Estilo do placar</span>
    ${ch('skin',[['digital','Digital'],['wood','Madeira']])}
    ${S.skin==='wood'?`<span class="lab">Tipo de madeira</span>${ch('wood',[['pinho','Pinho'],['cedro','Cedro'],['imbuia','Imbuia']])}${S.target>30?'<p>O estilo madeira funciona até 30 pontos por partida.</p>':''}`:''}
    ${woodOK()?'':`<span class="lab">Layout do placar · direção</span>
    ${ch('dir',[['auto','Automático'],['col','Empilhado'],['row','Lado a lado']])}`}
    <span class="lab">Fonte dos números</span>
    ${ch('font',[['cond','12'],['round','12'],['serif','12'],['mono','12']])}
    <span class="lab">Tamanho dos números · <span id="sclv">${S.scale}%</span></span>
    <input type="range" id="scl" min="70" max="130" step="5" value="${S.scale}">
    ${tog('showBtns','Botões de pontos na tela','Mostra +1, +3, +6, +9 e +12. Sem eles: toque soma 1 e segurar abre as opções')}
    ${tog('swap','Inverter lados','Troca a ordem das equipes na tela')}
    ${woodOK()?'':tog('flip','Espelhar equipe de cima','Gira 180° para quem joga do outro lado da mesa')}
    <span class="lab">Nomes</span>
    <div class="row2"><input type="text" id="sn0" maxlength="24" value="${esc(S.names[0])}"><input type="text" id="sn1" maxlength="24" value="${esc(S.names[1])}"></div>
    <span class="lab">Preferências</span>
    ${tog('narrate','Narrar placar','Fala o placar em voz alta a cada ponto')}
    ${tog('vibrate','Vibração','Vibra ao tocar nos botões')}
    ${tog('wake','Manter tela ligada','Evita que a tela apague durante o jogo')}
    <span class="lab">Comemorações</span>
    ${tog('celebrate','Confete','Chuva de confete ao fechar partida e série')}
    ${tog('sound','Som de vitória','Fanfarra curta ao fechar partida e série')}
    <button class="sec" data-a="testfx">Testar comemoração</button>
    <button class="primary" data-a="close">Pronto</button>`,keep);
}

function openHist(){
  const cur=M.log.slice().reverse().map(l=>`<div class="li"><span><time>${hm(l.t)}</time> &nbsp;${esc(S.names[l.team])} <b style="color:var(--c${l.team})">${l.d>0?'+':'−'}${Math.abs(l.d)}</b></span><b>${l.s[0]} x ${l.s[1]}</b></div>`).join('')||'<div class="empty">Nenhum ponto nesta partida ainda.</div>';
  const gs=M.games.slice().reverse().map((g,i)=>`<div class="li"><span><time>${hm(g.t)}</time> &nbsp;Partida ${M.games.length-i} · <b style="color:var(--c${g.w})">${esc(S.names[g.w])}</b></span><b>${g.s[0]} x ${g.s[1]}</b></div>`).join('')||'<div class="empty">Nenhuma partida concluída.</div>';
  sheet(`<h2>Histórico</h2>
    <div class="tabs"><button class="${histTab==='cur'?'sel':''}" data-a="tab" data-v="cur">Atual</button><button class="${histTab==='games'?'sel':''}" data-a="tab" data-v="games">Partidas</button></div>
    ${histTab==='cur'?cur:gs}
    <button class="sec" data-a="close">Fechar</button>`);
}

const joinN=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
function openDraw(res){
  const r=res||lastDraw;
  let out='';
  if(r){
    const txt=`${S.names[0]}: ${joinN(r.a)}\n${S.names[1]}: ${joinN(r.b)}`+(r.left?`\nSobrou: ${r.left}`:'');
    out=`<div class="team-res" style="--c:var(--c0)"><b>${esc(S.names[0])}</b><span>${esc(joinN(r.a))}</span></div>
      <div class="team-res" style="--c:var(--c1);animation-delay:.12s"><b>${esc(S.names[1])}</b><span>${esc(joinN(r.b))}</span></div>
      ${r.left?`<p style="margin-top:10px">Sobrou: <b style="color:var(--fg)">${esc(r.left)}</b></p>`:''}
      <div class="row2"><button class="sec" data-a="copy">Copiar</button><button class="sec" data-a="applynames">Usar como nomes</button></div>
      <textarea id="cp" readonly hidden style="margin-top:8px;min-height:80px">${esc(txt)}</textarea>`;
  }
  sheet(`<h2>Sorteio de equipes</h2><p>Um nome por linha. Se sobrar alguém, o app avisa.</p>
    <textarea id="dn" placeholder="Ana&#10;Bruno&#10;Carla&#10;Diego">${r?esc(r.all.join('\n')):''}</textarea>
    <button class="primary" data-a="dodraw">Sortear</button>${out}`);
}
function doDraw(){
  const all=$('#dn').value.split('\n').map(s=>s.trim()).filter(Boolean);
  if(all.length<2){toast('Coloque ao menos 2 nomes');return}
  const a=all.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  const left=a.length%2?a.pop():null;
  const h=a.length/2;
  lastDraw={all,a:a.slice(0,h),b:a.slice(h),left};
  buzz(30);openDraw(lastDraw);
}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');if(!el)return;
  const a=el.dataset.a;
  switch(a){
    case 'add':if(el.closest('.q'))closeSheet();add(+el.dataset.t,+el.dataset.n);break;
    case 'undo':doUndo();break;
    case 'say':if(focus)break;if(!S.narrate){toast('Narração desligada nos Ajustes');break}say(scoreText());break;
    case 'hist':openHist();break;
    case 'draw':openDraw();break;
    case 'setup':openSetup();break;
    case 'settings':openSettings();break;
    case 'close':closeSheet();break;
    case 'next':nextGame();break;
    case 'showend':showEnd();break;
    case 'closefree':closeFree();break;
    case 'pickmode':document.querySelectorAll('#modeOpts .opt').forEach(b=>b.classList.toggle('sel',b===el));break;
    case 'picktarget':$('#tgt').value=el.dataset.v;document.querySelectorAll('#tg .chip').forEach(b=>b.classList.toggle('sel',b===el));break;
    case 'start':{
      const m=document.querySelector('#modeOpts .opt.sel').dataset.v;
      let t=parseInt($('#tgt').value,10);if(!(t>=3))t=12;t=Math.min(99,t);
      startSeries(m,t,$('#n0').value.trim(),$('#n1').value.trim());break}
    case 'tab':histTab=el.dataset.v;openHist();break;
    case 'theme':S.theme=el.dataset.v;S.colors=THEMES[S.theme].c.slice();save();render();openSettings(true);break;
    case 'color':S.colors[+el.dataset.i]=el.dataset.v;save();render();openSettings(true);break;
    case 'settarget':setTarget(+el.dataset.v);break;
    case 'lay':S[el.dataset.k]=el.dataset.v;save();render();openSettings(true);break;
    case 'focus':setFocus(!focus);break;
    case 'radialpick':if(rad&&rad.tap&&Date.now()-rad.t>120)radFinish(+el.dataset.k);break;
    case 'radialclose':if(rad)closeRadial();break;
    case 'testfx':if(!S.celebrate&&!S.sound)toast('Ative confete ou som');celebrate(false,[S.colors[0],'#ffffff','#ffd166',S.colors[1]]);break;
    case 'dodraw':doDraw();break;
    case 'copy':{
      const txt=$('#cp').value;
      const fb=()=>{const c=$('#cp');c.hidden=false;c.select();toast('Selecione e copie o texto')};
      try{navigator.clipboard.writeText(txt).then(()=>toast('Copiado!')).catch(fb)}catch(x){fb()}
      break}
    case 'applynames':if(lastDraw){S.names=[joinN(lastDraw.a).slice(0,24),joinN(lastDraw.b).slice(0,24)];save();render();toast('Nomes aplicados');closeSheet()}break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='tgs'){setTarget(parseInt(t.value,10));return}
  if(t.dataset.set){S[t.dataset.set]=t.checked;save();render();
    if(t.dataset.set==='wake')applyWake();
    if(t.dataset.set==='narrate'&&t.checked)say('Narração ligada');
    if(t.dataset.set==='vibrate'&&t.checked)buzz(40);
    if(t.dataset.set==='sound'&&t.checked)fanfare(false)}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.col!==undefined){S.colors[+t.dataset.col]=t.value;save();applyTheme();render()}
  if(t.id==='scl'){S.scale=+t.value;$('#sclv').textContent=S.scale+'%';save();applyTheme();render()}
  if(t.id==='sn0'||t.id==='sn1'){S.names[t.id==='sn0'?0:1]=t.value||(t.id==='sn0'?'Nós':'Eles');save();render()}
});
addEventListener('animationend',e=>{if(e.target.classList&&e.target.classList.contains('pop'))e.target.classList.remove('pop')});

/* ---------- indicador, foco, layout ---------- */
const WL='(orientation:landscape) and (min-width:640px)';
const isCol=()=>S.dir==='col'||(S.dir==='auto'&&!matchMedia(WL).matches);
try{matchMedia(WL).addEventListener('change',()=>{if(S)render()})}catch(e){}
function renderInd(ord){
  const e=$('#gameInd'),sc=`<b style="color:var(--c${ord[0]})">${M.w[ord[0]]}</b> x <b style="color:var(--c${ord[1]})">${M.w[ord[1]]}</b>`;
  if(M.done){e.innerHTML=`<span>Série encerrada</span><span class="sep">·</span><span>${sc}</span>`;return}
  const g=M.pending!==null?M.games.length:M.games.length+1;
  e.innerHTML=`<span>Partida <b>${g}</b>${free()?'':' de '+(need()*2-1)}</span><span class="sep">·</span><span>Série ${sc}</span>`;
}
function setFocus(on){
  focus=on;closeSheet();render();
  try{if(on){document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}else if(document.fullscreenElement){document.exitFullscreen()}}catch(e){}
  if(on)toast('Toque = +1 · segure = mais opções');
}
/* ---------- menu radial (segurar no número) ---------- */
const RR=96;
function openRadial(i,x,y,inv){
  const m=RR+36,cx=Math.min(Math.max(x,m),Math.max(m,innerWidth-m)),cy=Math.min(Math.max(y,m),Math.max(m,innerHeight-m));
  const defs=[['+1',1],['+3',3],['+6',6],['+9',9],['+12',12],['↶','undo']];
  const items=defs.map(([l,v],k)=>{const a=(-90+k*60+(inv?180:0))*Math.PI/180;return {l,v,a,x:Math.round(Math.cos(a)*RR),y:Math.round(Math.sin(a)*RR)}});
  const r=$('#radial');
  r.innerHTML=`<div class="rd-dim" data-a="radialclose"></div><div class="rd-c ${inv?'inv':''}" style="left:${cx}px;top:${cy}px;--c:var(--c${i})"><div class="rd-mid" data-a="radialclose"><span>✕</span></div>${items.map((it,k)=>`<button class="rd-i" data-a="radialpick" data-k="${k}" aria-label="${it.v==='undo'?'Desfazer':'Mais '+it.v}" style="--tx:${it.x}px;--ty:${it.y}px;--d:${k*22}ms"><span>${it.l}</span></button>`).join('')}</div>`;
  r.hidden=false;
  rad={i,cx,cy,items,hot:-2,moved:false,ox:x,oy:y,tap:false,t:Date.now()};
}
function closeRadial(){rad=null;const r=$('#radial');r.hidden=true;r.innerHTML=''}
function radPick(x,y){
  const dx=x-rad.cx,dy=y-rad.cy,d=Math.hypot(dx,dy);
  if(d<36)return 'c';
  if(d>RR+70)return -1;
  const a=Math.atan2(dy,dx);let best=-1,bd=9;
  rad.items.forEach((it,k)=>{let df=Math.abs(a-it.a)%(2*Math.PI);if(df>Math.PI)df=2*Math.PI-df;if(df<bd){bd=df;best=k}});
  return bd<.55?best:-1;
}
function radHot(v){
  if(!rad||rad.hot===v)return;rad.hot=v;
  document.querySelectorAll('#radial .rd-i').forEach((e,k)=>e.classList.toggle('hot',k===v));
  const mid=document.querySelector('#radial .rd-mid');if(mid)mid.classList.toggle('hot',v==='c');
  if(v!==-1)buzz(8);
}
function radFinish(v){
  const r=rad;closeRadial();
  if(!r||typeof v!=='number'||v<0)return;
  const it=r.items[v];
  if(it.v==='undo')doUndo();else add(r.i,it.v);
}
document.addEventListener('pointerdown',e=>{if(rad&&rad.tap){rad.ox=e.clientX;rad.oy=e.clientY;rad.moved=false}});
document.addEventListener('pointermove',e=>{
  if(!rad)return;
  if(!rad.moved&&Math.hypot(e.clientX-rad.ox,e.clientY-rad.oy)>12)rad.moved=true;
  if(rad.moved)radHot(radPick(e.clientX,e.clientY));
});
document.addEventListener('pointerup',e=>{
  if(!rad)return;
  if(rad.moved){const v=radPick(e.clientX,e.clientY);radFinish(v)}
  else if(!rad.tap){rad.tap=true;rad.t=Date.now()}
});
addEventListener('resize',()=>{if(rad)closeRadial()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&rad)closeRadial()});

const bd0=$('#board');
bd0.addEventListener('contextmenu',e=>e.preventDefault());
const hit=e=>{const tm=e.target.closest('.team');return tm&&(focus||e.target.closest('.score,.holes,.plaque'))?tm:null};
bd0.addEventListener('pointerdown',e=>{
  const tm=hit(e);if(!tm)return;
  armed=true;lpFired=false;sx=px=e.clientX;sy=py=e.clientY;clearTimeout(lp);
  const i=+tm.dataset.i,inv=bd0.classList.contains('flip')&&tm===bd0.firstElementChild;
  lp=setTimeout(()=>{if(!armed)return;lpFired=true;armed=false;buzz(30);if(M.pending!==null||M.done)showEnd();else openRadial(i,px,py,inv)},380);
});
bd0.addEventListener('pointermove',e=>{
  px=e.clientX;py=e.clientY;
  if(!armed)return;
  const dx=e.clientX-sx,dy=e.clientY-sy;
  if(Math.abs(dy)>38&&Math.abs(dy)>Math.abs(dx)){
    armed=false;clearTimeout(lp);
    const tm=e.target.closest('.team');if(!tm)return;
    if(M.pending!==null||M.done){showEnd();return}
    const inv=bd0.classList.contains('flip')&&tm===bd0.firstElementChild;
    buzz(15);add(+tm.dataset.i,((dy<0)!==inv)?1:-1);
  }else if(Math.hypot(dx,dy)>14&&Math.abs(dx)>=Math.abs(dy)){armed=false;clearTimeout(lp)}
});
bd0.addEventListener('pointercancel',()=>{armed=false;clearTimeout(lp)});
bd0.addEventListener('pointerup',e=>{
  clearTimeout(lp);if(!armed)return;armed=false;
  const tm=hit(e);if(!tm)return;
  if(M.pending!==null||M.done){showEnd();return}
  buzz(15);add(+tm.dataset.i,1);
});

/* ---------- comemorações ---------- */
const fx=$('#fx'),fctx=fx.getContext('2d');let parts=[],raf=0,ac=null;
function tone(f,t,d,v){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v||.14,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.05)}
function fanfare(big){
  if(!S.sound)return;
  try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    const n=big?[523,659,784,1047,784,1047,1319,1568]:[523,659,784,1047],t0=ac.currentTime+.02;
    n.forEach((f,i)=>tone(f,t0+i*.12,big&&i===n.length-1?.8:.28));
  }catch(e){}
}
function spawn(cols,n,W,H,burst){
  for(let i=0;i<n;i++){
    const p={c:cols[i%cols.length],w:6+Math.random()*8,h:4+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.35,g:.12,d:.992};
    if(burst){const l=burst<0;p.x=l?0:W;p.y=H;const a=(l?-(50+Math.random()*35):-(95+Math.random()*35))*Math.PI/180,sp=14+Math.random()*13;p.vx=Math.cos(a)*sp;p.vy=Math.sin(a)*sp}
    else{p.x=Math.random()*W;p.y=-20-Math.random()*H*.25;p.vx=(Math.random()-.5)*3;p.vy=1.5+Math.random()*3.5}
    parts.push(p);
  }
}
function loop(){
  const W=fx.width,H=fx.height;fctx.clearRect(0,0,W,H);
  parts=parts.filter(p=>p.y<H+40&&p.x>-60&&p.x<W+60);
  for(const p of parts){p.vy=Math.min(p.vy+p.g,9);p.vx*=p.d;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
    fctx.save();fctx.translate(p.x,p.y);fctx.rotate(p.r);fctx.fillStyle=p.c;fctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);fctx.restore()}
  raf=(parts.length||waves)?requestAnimationFrame(loop):0;
  if(!raf)fctx.clearRect(0,0,W,H);
}
function celebrate(big,cols){
  fanfare(big);
  if(!S.celebrate)return;
  fx.width=innerWidth;fx.height=innerHeight;
  const W=fx.width,H=fx.height,n=big?90:55,rounds=big?5:3;
  for(let k=0;k<rounds;k++){waves++;setTimeout(()=>{spawn(cols,n,W,H,0);if(big||k===0){spawn(cols,big?40:22,W,H,-1);spawn(cols,big?40:22,W,H,1)}waves--;if(!raf)raf=requestAnimationFrame(loop)},k*(big?700:550))}
  if(!raf)raf=requestAnimationFrame(loop);
}
addEventListener('resize',()=>{if(!raf){fx.width=innerWidth;fx.height=innerHeight}});

/* ---------- início ---------- */
const saved=load();
if(saved){S=Object.assign({},defS,saved.S);S.colors=(saved.S.colors||defS.colors).slice();M=Object.assign(fresh(),saved.M);render();if(M.pending!==null)showEnd()}
else{S=JSON.parse(JSON.stringify(defS));M=fresh();render();openSetup()}
window.__truco={get rad(){return rad},get S(){return S},get M(){return M},get parts(){return parts.length},add,closeFree,nextGame,doUndo,startSeries};
})();
if('serviceWorker' in navigator){addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
