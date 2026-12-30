(()=>{
const $=s=>document.querySelector(s);
const KEY='marcadorTruco.v1';
const MODES={
  bo3:{l:'Melhor de 3',need:2,d:'Vence a série quem ganhar 2 partidas.'},
  bo5:{l:'Melhor de 5',need:3,d:'Vence a série quem ganhar 3 partidas.'},
  bo7:{l:'Melhor de 7',need:4,d:'Vence a série quem ganhar 4 partidas.'},
  free:{l:'Modo livre',need:Infinity,d:'Partidas ilimitadas: cada uma fecha nos pontos e a série não acaba.'}
};
/* panel/ink: cartões e janelas. bg/onBg: fundo da tela. c: par padrão das equipes, com brilhos diferentes. */
const THEMES={
  carbono:{n:'Carbono',bg:'#121314',onBg:'#fdfdfd',onBgMut:'#b4bac0',panel:'#1e2022',well:'#2b2e32',ink:'#fdfdfd',mut:'#b9bfc5',edge:'#6a7078',accent:'#ccff00',accentInk:'#161616',c:['#ccff00','#5aa8ff']},
  sol:{n:'Sol',bg:'#fdfdfd',onBg:'#101112',onBgMut:'#33373d',panel:'#ffffff',well:'#eceef1',ink:'#101112',mut:'#3e434a',edge:'#101112',accent:'#101112',accentInk:'#ccff00',c:['#0b2e8a','#c2410c']},
  mesa:{n:'Mesa',bg:'#0d4532',onBg:'#f7f3e6',onBgMut:'#cfe2d6',panel:'#f5f0e1',well:'#e8e0c8',ink:'#161616',mut:'#47432f',edge:'#857b5e',accent:'#0d4532',accentInk:'#f7f3e6',c:['#b3261e','#14213d']},
  lousa:{n:'Lousa',bg:'#141d19',onBg:'#f2f1ea',onBgMut:'#c3ccc5',panel:'#202d27',well:'#2c3b34',ink:'#f2f1ea',mut:'#c3ccc5',edge:'#8ea096',accent:'#f2f1ea',accentInk:'#17211d',c:['#fff08a','#4aaee0']}
};
const OLD_THEMES={feltro:['mesa',['#f5c542','#ff6b5a']],noite:['carbono',['#58a6ff','#f78166']],claro:['sol',['#17795a','#c43d2c']],bar:['lousa',['#e9a23b','#6fb7a8']],neon:['carbono',['#2ef2c8','#ff3da6']]};
const SWATCH=[['#ccff00','Limão'],['#f5c542','Amarelo'],['#f97316','Laranja'],['#dc2626','Vermelho'],['#ec4899','Rosa'],['#a78bfa','Lilás'],['#3b82f6','Azul'],['#22d3ee','Ciano'],['#16a34a','Verde'],['#ffffff','Branco'],['#111111','Preto']];
const FONTS={cond:["Condensada","'Barlow Condensed','Arial Narrow',sans-serif"],round:["Redonda","Fredoka,system-ui,sans-serif"],serif:["Serifa","'Playfair Display',Georgia,serif"],mono:["Mono","ui-monospace,'SF Mono',Menlo,Consolas,monospace"]};
const ic=p=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;
const I={
  undo:ic('<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -5)"/>'),
  close:ic('<path d="M6 6l12 12M18 6 6 18"/>'),
  trophy:ic('<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/>'),
  plus:ic('<path d="M12 5v14M5 12h14"/>'),
  shuffle:ic('<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.5 4-3M13 10c1-1.500 2-3 4-3h3M17 4l3 3-3 3M17 14l3 3-3 3"/>'),
  help:ic('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.4-1 .9-1 1.700M12 17h.01"/>'),
  gear:ic('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>')
};
/* cada equipe tem um naipe além da cor */
const SUIT=['<path d="M12 2.500a4.200 4.200 0 0 0-3.600 6.400A4.200 4.200 0 1 0 11 15.800c-.2 2.200-.9 4-2.200 5.700h6.400c-1.300-1.700-2-3.500-2.200-5.700a4.200 4.200 0 1 0 2.600-6.900A4.200 4.200 0 0 0 12 2.500z"/>','<path d="M12 2 20 12l-8 10-8-10z"/>'];
const suit=(i,cls='')=>`<svg class="suit ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SUIT[i]}</svg>`;

const defS={names:['Nós','Eles'],colors:[null,null],theme:'carbono',target:12,mode:'bo3',vibrate:true,wake:true,skin:'digital',wood:'cedro',dir:'auto',font:'cond',scale:100,showBtns:false,flip:false,swap:false,celebrate:true,sound:true,coached:false,draw:''};
const fresh=()=>({s:[0,0],w:[0,0],games:[],log:[],pending:null,done:false});
let S,M,undo=[],redo=[],histTab='cur',setTab='partida',lastDraw=null,pendingSetup=null,focus=false,locked=false,lp=null,armed=false,sx=0,sy=0,px=0,py=0,rad=null,waves=0,lastK=[0,0],flash=null,flashT=0,openedAt=0,saveWarned=false;
const canVibrate='vibrate' in navigator,canWake='wakeLock' in navigator;
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- dados ---------- */
function load(){try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.S&&r.M)return r}catch(e){}return null}
function hydrate(r){
  S=Object.assign({},defS,r.S);
  if(OLD_THEMES[S.theme]){
    const [to,old]=OLD_THEMES[S.theme],c=r.S.colors||old;
    S.theme=to;S.colors=[0,1].map(i=>c[i]&&c[i].toLowerCase()!==old[i]?c[i]:null);
  }
  if(!THEMES[S.theme])S.theme=defS.theme;
  S.colors=(S.colors||[null,null]).slice(0,2);
  if(!FONTS[S.font])S.font='cond';
  delete S.narrate;delete S.hint;S.moves=r.S.moves||0;
  M=Object.assign(fresh(),r.M);
  undo=Array.isArray(r.U)?r.U:[];redo=Array.isArray(r.R)?r.R:[];
}
function save(){
  const put=()=>localStorage.setItem(KEY,JSON.stringify({S,M,U:undo,R:redo}));
  try{put()}catch(e){
    try{undo=undo.slice(-8);redo=[];put()}
    catch(e2){if(!saveWarned){saveWarned=true;toast('Não consegui salvar neste aparelho. O placar vale enquanto o app estiver aberto.')}}
  }
}
addEventListener('storage',e=>{if(e.key!==KEY)return;const r=load();if(!r)return;hydrate(r);closeSheet();render()});

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const need=()=>MODES[S.mode].need;
const free=()=>S.mode==='free';
const order=()=>S.swap?[1,0]:[0,1];
const sign=d=>(d>0?'+':'−')+Math.abs(d);

/* ---------- cor ---------- */
const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const lum=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* ajusta a cor escolhida até ela ser legível sobre o fundo do tema */
function fit(hex,t){
  const to=lum(t.panel)>.4?0:255;let c=hex;
  for(let p=0;p<=1&&Math.min(contrast(c,t.panel),contrast(c,t.well))<4.5;p+=.06)
    c='#'+rgb(hex).map(v=>Math.round(v+(to-v)*p).toString(16).padStart(2,'0')).join('');
  return c;
}
const near=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])<60};
const theme=()=>THEMES[S.theme]||THEMES.carbono;
function teamColor(i){
  const t=theme(),pick=k=>fit(S.colors[k]||t.c[k],t);
  let c=pick(i);
  if(!S.colors[i]&&S.colors[1-i]&&near(c,pick(1-i)))c=fit(t.c[1-i],t);
  return c;
}
function chooseColor(i,v){
  const t=theme();
  if(v&&near(fit(v,t),teamColor(1-i))){toast(`Essa cor é parecida demais com a de ${S.names[1-i]}`);return false}
  S.colors[i]=v;save();return true;
}

/* ---------- avisos ---------- */
const toastEl=$('#toast');let tt;
function toast(m,action){
  const d=$('#sheet');(d.open?d:document.body).appendChild(toastEl);
  toastEl.innerHTML=`<span>${esc(m)}</span>${action?`<button data-a="${action[0]}">${action[1]}</button>`:''}`;
  try{if(toastEl.matches(':popover-open'))toastEl.hidePopover();toastEl.showPopover()}catch(e){}
  toastEl.classList.add('on');clearTimeout(tt);
  tt=setTimeout(()=>{toastEl.classList.remove('on');try{toastEl.hidePopover()}catch(e){}},action?5000:2600);
}
const announce=m=>{const l=$('#live');l.textContent='';setTimeout(()=>{l.textContent=m},30)};
function buzz(p){if(S.vibrate&&canVibrate)try{navigator.vibrate(p)}catch(e){}}
let wl=null;
async function applyWake(){try{if(S.wake&&canWake){if(!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}else if(wl){await wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')applyWake()});
addEventListener('pointerdown',()=>applyWake(),{once:true});

/* ---------- tema ---------- */
function applyTheme(){
  const t=theme(),r=document.documentElement,st=r.style;
  r.dataset.theme=S.theme;
  [['bg',t.bg],['on-bg',t.onBg],['on-bg-mut',t.onBgMut],['panel',t.panel],['well',t.well],['ink',t.ink],['mut',t.mut],['edge',t.edge],['accent',t.accent],['accent-ink',t.accentInk],['c0',teamColor(0)],['c1',teamColor(1)],['num',FONTS[S.font][1]],['scale',(S.scale||100)/100]].forEach(([k,v])=>st.setProperty('--'+k,v));
  r.style.colorScheme=lum(t.panel)>.4?'light':'dark';
  $('meta[name=theme-color]').setAttribute('content',t.bg);
  $('#wordmark').setAttribute('src',lum(t.bg)>.4?'icons/logo-gnz-zap-carbon-black.svg':'icons/logo-gnz-zap-off-white.svg');
}

/* ---------- lógica ---------- */
function push(entry){undo.push(entry);if(undo.length>60)undo.shift();redo=[]}
const snap=(label,cfg)=>({m:JSON.stringify(M),label,cfg:cfg?{names:S.names.slice(),mode:S.mode,target:S.target}:null});
function add(t,n){
  if(M.pending!==null||M.done)return;
  const before=M.s[t];
  const v=n>0?Math.max(before,Math.min(S.target,before+n)):Math.max(0,before+n);
  const d=v-before;
  if(d===0){toast(n<0?`${S.names[t]} já está em zero`:`${S.names[t]} já chegou aos pontos`);return}
  push(snap(`${sign(d)} ${S.names[t]}`));
  M.s[t]=v;
  M.log.push({t:Date.now(),team:t,d,s:M.s.slice()});
  S.moves=(S.moves||0)+1;
  buzz(d>=3?[30,40,30]:20);
  setFlash(t,d);
  const clipped=n>0&&d<n;
  if(v>=S.target){finishGame(t,clipped?`+${n} contou ${sign(d)}: a partida fecha em ${S.target}.`:'')}
  else{save();render();announce(scoreText());if(clipped)toast(`${sign(d)}, fechou em ${S.target}`)}
}
function setFlash(t,d){flash={t,d};clearTimeout(flashT);flashT=setTimeout(()=>{flash=null;document.querySelectorAll('.flash').forEach(e=>e.remove())},1600)}
const scoreText=()=>`${S.names[0]} ${M.s[0]}, ${S.names[1]} ${M.s[1]}`;
function finishGame(w,note){
  M.games.push({t:Date.now(),s:M.s.slice(),w,log:M.log.slice()});
  M.w[w]++;M.pending=w;
  if(!free()&&M.w[w]>=need())M.done=true;
  buzz([60,50,60,50,120]);
  save();render();showEnd(note);
  announce(M.done?`Série para ${S.names[w]}. ${M.w[0]} a ${M.w[1]} em partidas.`:`Deu ${S.names[w]}. ${M.s[0]} a ${M.s[1]}.`);
  celebrate(M.done,[teamColor(w),'#ffffff','#ccff00',teamColor(1-w)]);
}
function setTarget(v){
  const n=parseInt(v,10);
  if(!Number.isNaN(n)){
    const c=Math.max(3,Math.min(99,n)),top=Math.max(M.s[0],M.s[1]);
    if(c!==n)toast('Use de 3 a 99 pontos');
    if(M.pending===null&&!M.done&&c<=top)toast(`Já há ${top} pontos. Escolha uma meta maior que ${top}.`);
    else{S.target=c;save();render()}
  }
  openSettings(true);
}
function nextGame(){
  if(M.pending===null||M.done)return;
  push(snap('próxima partida'));M.s=[0,0];M.log=[];M.pending=null;save();closeSheet();render();announce('Nova partida. Zero a zero.');
}
function closeFree(){
  if(M.pending!==null)return;
  if(M.s[0]===M.s[1]){toast('Empate: ninguém ganhou a partida');return}
  push(snap('fechar partida'));finishGame(M.s[0]>M.s[1]?0:1);
}
const hasProgress=()=>!M.done&&(M.s[0]+M.s[1]>0||M.log.length>0||M.games.length>0);
function restore(from,to,word,back){
  const e=from.pop();if(!e){toast(`Nada para ${word}`);return}
  to.push(snap(e.label,!!e.cfg));
  M=Object.assign(fresh(),JSON.parse(e.m));
  if(e.cfg)Object.assign(S,{names:e.cfg.names.slice(),mode:e.cfg.mode,target:e.cfg.target});
  flash=null;save();closeSheet();render();
  if(M.pending!==null)showEnd();
  announce(scoreText());
  toast(`${word==='desfazer'?'Desfeito':'Refeito'}: ${e.label}`,back);
}
const doUndo=()=>restore(undo,redo,'desfazer',['redo','Refazer']);
const doRedo=()=>restore(redo,undo,'refazer',['undo','Desfazer']);
function startSeries(mode,target,n0,n1){
  const had=hasProgress()||M.games.length>0;
  if(had)push(snap('nova série',true));else{undo=[];redo=[]}
  S.mode=mode;S.target=target;S.names=[n0||'Nós',n1||'Eles'];
  M=fresh();flash=null;save();closeSheet();render();
  announce(`${MODES[mode].l}. ${S.names[0]} contra ${S.names[1]}.`);
  if(!S.coached)openHelp(true);
}

/* ---------- render ---------- */
const sel=el=>!el||!el.matches?null:el.id?'#'+el.id:['a','v','i','k','t','n','set','col','f'].filter(k=>el.dataset[k]!==undefined).map(k=>`[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('')||null;
function tense(){
  if(M.pending!==null||M.done||S.target<3)return null;
  const low=[0,1].filter(i=>M.s[i]===S.target-1);
  if(!low.length)return null;
  return low.length===2?{label:'Mão de ferro',team:null}:{label:S.target===12?'Mão de onze':'Falta 1',team:low[0]};
}
const teamLow=i=>{const t=tense();return t&&(t.team===null||t.team===i)};
function badgeHTML(i){
  if(M.pending===i)return `${I.trophy}${M.done?'Campeão':'Venceu'}`;
  const t=tense();return t&&teamLow(i)?t.label:'';
}
function pips(i){
  if(free())return `<span class="count"><b>${M.w[i]}</b> ${M.w[i]===1?'ganha':'ganhas'}</span>`;
  return `<span class="pips" role="img" aria-label="${M.w[i]} de ${need()} partidas">${Array.from({length:need()},(_,k)=>suit(i,k<M.w[i]?'on':'off')).join('')}</span>`;
}
const flashHTML=i=>flash&&flash.t===i?`<span class="flash" aria-hidden="true">${sign(flash.d)}</span>`:'';
function btnsHTML(i){
  const blocked=M.pending!==null||M.done;
  return `<div class="btns">${[-1,1,3,6,9,12].map(n=>`<button class="${n===1?'b1':n<0?'minus':''}" data-a="add" data-t="${i}" data-n="${n}" aria-label="${n<0?'Tirar 1 de':'Somar '+n+' para'} ${esc(S.names[i])}" ${blocked?'disabled':''}>${sign(n)}</button>`).join('')}</div>`;
}
const scoreLabel=i=>`${S.names[i]}: ${M.s[i]} ${M.s[i]===1?'ponto':'pontos'}. Somar 1`;
function teamHTML(i){
  const hint=!S.showBtns&&!focus&&(S.moves||0)<10;
  return `<section class="team ${M.pending===i?'win':''} ${teamLow(i)?'tense':''}" data-i="${i}" style="--c:var(--c${i})">
    <div class="thead">${suit(i,'mark')}<h2 class="tname">${esc(S.names[i])}</h2>${pips(i)}</div>
    <button class="score" data-f="score${i}" data-score="${i}" aria-label="${esc(scoreLabel(i))}"><span id="sc${i}">${M.s[i]}</span></button>
    ${flashHTML(i)}
    <div class="badge">${badgeHTML(i)}</div>
    ${S.showBtns?btnsHTML(i):hint?`<p class="hint">Toque +1 · Deslize ↑ +1, ↓ −1 · Segure: mais</p>`:'<span></span>'}
  </section>`;
}
/* ---------- estilo madeira ---------- */
const woodOK=()=>S.skin==='wood'&&S.target<=30;
const WIDE=matchMedia('(orientation:landscape) and (max-height:600px)');
const TRUCO_CAP={3:'truco',6:'seis',9:'nove',12:'doze'};
function woodTeam(i){
  const n=S.target;
  const holes=Array.from({length:n+1},(_,k)=>`<div class="hole${TRUCO_CAP[k]?' t':''}${k===n?' top':''}"><i></i></div>`).join('');
  return `<section class="team wteam ${M.pending===i?'win':''} ${teamLow(i)?'tense':''}" data-i="${i}" style="--c:var(--c${i})">
    <button class="plaque" data-f="score${i}" data-score="${i}" aria-label="${esc(scoreLabel(i))}">
      <span class="pn">${suit(i,'mark')}<span>${esc(S.names[i])}</span></span><b class="pv" id="sc${i}">${M.s[i]}</b><span class="pb">${pips(i)}<em>${badgeHTML(i)}</em></span></button>
    <div class="holes" style="--rows:${n+1}">${holes}<div class="peg" data-i="${i}" style="--k:${lastK[i]}"><b>${suit(i)}</b></div></div>
    ${S.showBtns&&!focus?btnsHTML(i):''}
    ${flashHTML(i)}
  </section>`;
}
function woodSpine(){
  const n=S.target,dense=n>15;
  return `<div class="spine" aria-hidden="true"><div class="sp"></div><div class="srows">${Array.from({length:n+1},(_,k)=>{
    const show=!dense||k%5===0||k===n,cap=!dense&&TRUCO_CAP[k];
    return `<div class="r${TRUCO_CAP[k]?' t':''}${k===n?' top':''}">${show?`<b>${k}</b>`:''}${cap?`<small>${cap}</small>`:''}</div>`}).join('')}</div><div class="sb"></div></div>`;
}

function render(){
  applyTheme();
  const keep=sel(document.activeElement&&document.activeElement.closest('#board')?document.activeElement:null);
  $('#modeLabel').textContent=MODES[S.mode].l+' · até '+S.target;
  const bd=$('#board'),ord=order(),wd=woodOK(),wide=wd&&WIDE.matches;
  bd.classList.toggle('col',!wd&&S.dir==='col');bd.classList.toggle('row',!wd&&S.dir==='row');
  bd.classList.toggle('flip',!wd&&!!S.flip&&isCol());
  bd.classList.toggle('wood',wd);bd.classList.toggle('wide',wide);bd.classList.toggle('btns-on',wd&&S.showBtns&&!focus);
  ['pinho','cedro','imbuia'].forEach(w=>bd.classList.toggle(w,wd&&S.wood===w));
  document.body.classList.toggle('focus',focus);$('#focusbar').hidden=!focus;
  $('#lockBtn').textContent=locked?'Destravar toques':'Travar toques';$('#lockBtn').setAttribute('aria-pressed',locked);
  bd.innerHTML=wd?woodTeam(ord[0])+woodSpine()+woodTeam(ord[1]):teamHTML(ord[0])+teamHTML(ord[1]);
  if(wd)bd.querySelectorAll('.peg').forEach(pg=>{const to=M.s[+pg.dataset.i];if(+pg.style.getPropertyValue('--k')!==to)requestAnimationFrame(()=>requestAnimationFrame(()=>pg.style.setProperty('--k',to)))});
  lastK=M.s.slice();
  renderInd(ord);
  const bn=$('#banner');
  if(M.done){bn.hidden=false;bn.innerHTML=`<button data-a="showend">Série encerrada · ver resultado</button>`}
  else if(M.pending!==null){bn.hidden=false;bn.innerHTML=`<button data-a="next">Próxima partida →</button>`}
  else if(free()){bn.hidden=false;bn.innerHTML=`<button class="quiet" data-a="closefree" ${M.s[0]+M.s[1]?'':'disabled'}>Fechar partida</button>`}
  else bn.hidden=true;
  const last=undo[undo.length-1],u=$('#undoBtn');
  u.disabled=!last;$('#lastMove').textContent=last?last.label:'nada ainda';
  if(keep){const el=bd.querySelector(keep);el&&el.focus({preventScroll:true})}
}
function renderInd(ord){
  const e=$('#gameInd'),t=tense();
  const sc=ord.map(i=>`<span class="sc">${suit(i)}<b>${M.w[i]}</b></span>`).join('<span>×</span>');
  e.classList.toggle('alert',!!t);
  if(t){e.innerHTML=`<strong>${t.label}${t.team===null?'':' · '+esc(S.names[t.team])}</strong><span class="sr">Série</span>${sc}`;return}
  if(M.done){e.innerHTML=`<span>Série encerrada</span>${sc}`;return}
  const g=M.pending!==null?M.games.length:M.games.length+1;
  e.innerHTML=`<span>Partida <b>${g}</b>${free()?'':' de '+(need()*2-1)}</span><span aria-hidden="true">·</span><span>Série</span>${sc}`;
}

/* ---------- janelas ---------- */
const dlg=$('#sheet');
function sheet({title,body,foot='',close='',keep=false}){
  const sc=dlg.querySelector('.sh-body'),st=keep&&sc?sc.scrollTop:0,f=keep&&dlg.contains(document.activeElement)?sel(document.activeElement):null;
  dlg.innerHTML=`<header class="sh-head"><h2 id="sh-title">${title}</h2><button class="x ${close?'txt':''}" data-a="close" aria-label="${close||'Fechar'}">${close||I.close}</button></header><div class="sh-body">${body}</div>${foot?`<footer class="sh-foot">${foot}</footer>`:''}`;
  if(!dlg.open)dlg.showModal();
  if(!keep)openedAt=performance.now();
  dlg.querySelector('.sh-body').scrollTop=st;
  if(f){const el=dlg.querySelector(f);el&&el.focus({preventScroll:true})}
}
function closeSheet(){if(dlg.open)dlg.close()}
dlg.addEventListener('close',()=>{if(dlg.open)return;if(coaching){coaching=false;S.coached=true;save()}document.body.appendChild(toastEl)});
/* o toque que abriu a janela não pode acionar nada dentro dela */
dlg.addEventListener('click',e=>{
  if(e.detail&&performance.now()-openedAt<400){e.preventDefault();e.stopPropagation();return}
  if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)closeSheet()}
},true);

let lastNote='';
function showEnd(note){
  const w=M.pending;if(w===null)return;
  lastNote=note!==undefined?note:lastNote;
  const n=esc(S.names[w]),ord=order();
  const res=v=>`<div class="big-res">${ord.map(i=>`<div style="--c:var(--c${i})"><span>${suit(i)}${esc(S.names[i])}</span><b>${v[i]}</b></div>`).join('<i aria-hidden="true">×</i>')}</div>`;
  const last=undo[undo.length-1];
  const info=`${last?`<p class="center">Último lance: ${esc(last.label)}</p>`:''}${note?`<p class="center">${esc(note)}</p>`:''}`;
  if(M.done){
    sheet({title:`Série para ${n}!`,body:`<p class="center">${MODES[S.mode].l} · partidas</p>${res(M.w)}<p class="center">Última partida: ${ord.map(i=>M.s[i]).join(' × ')}</p>${info}`,
      foot:`<button class="primary" data-a="setup" autofocus>Nova série</button><div class="row2"><button class="sec" data-a="hist">Ver histórico</button><button class="sec" data-a="undo">Desfazer</button></div>`});
  }else{
    sheet({title:`Deu ${n}!`,body:`${res(M.s)}<p class="center">${free()?'Partidas ganhas':'Partidas na série'}: ${ord.map(i=>M.w[i]).join(' × ')}</p>${info}`,
      foot:`<button class="primary" data-a="next" autofocus>Próxima partida →</button><button class="sec" data-a="undo">Desfazer</button>`});
  }
}

const targetChips=(act,id)=>`<div class="chips">${[12,15,24,30].map(n=>`<button class="chip" data-a="${act}" data-v="${n}" aria-pressed="${n===S.target}">${n}</button>`).join('')}<input type="number" id="${id}" inputmode="numeric" min="3" max="99" value="${S.target}" aria-label="Pontos por partida, de 3 a 99"></div>`;
const nameFields=(a,b)=>`<div class="row2"><label class="field">${suit(0,'t0')}<input type="text" id="${a}" maxlength="24" value="${esc(S.names[0])}" aria-label="Nome da equipe 1"></label><label class="field">${suit(1,'t1')}<input type="text" id="${b}" maxlength="24" value="${esc(S.names[1])}" aria-label="Nome da equipe 2"></label></div>`;
function openSetup(){
  sheet({title:'Nova série',body:`<span class="lab" id="lm">Modo</span>
    <div class="opts" id="modeOpts" role="group" aria-labelledby="lm">${Object.entries(MODES).map(([k,m])=>`<button class="opt" data-a="pickmode" data-v="${k}" aria-pressed="${k===S.mode}"><b>${m.l}</b><small>${m.d}</small></button>`).join('')}</div>
    <span class="lab">Pontos por partida</span><div id="tg">${targetChips('picktarget','tgt')}</div>
    <span class="lab">Equipes</span>${nameFields('n0','n1')}`,
    foot:`<button class="primary" data-a="start">Começar</button>`});
}
function confirmStart(){
  const p=pendingSetup;
  sheet({title:'Encerrar a série atual?',body:`<p>${esc(S.names[0])} e ${esc(S.names[1])}: partidas ${M.w[0]} × ${M.w[1]}, partida atual ${M.s[0]} × ${M.s[1]}.</p><p>Se mudar de ideia, o botão Desfazer traz essa série de volta.</p>`,
    foot:`<button class="primary" data-a="confirmstart">Começar ${esc(MODES[p[0]].l.toLowerCase())}</button><button class="sec" data-a="close" autofocus>Continuar a atual</button>`});
}
function openMenu(){
  const b=(a,i,t,d)=>`<button class="row" data-a="${a}">${i}<span><b>${t}</b><small>${d}</small></span></button>`;
  sheet({title:'Mais',body:b('setup',I.plus,'Nova série','Escolher formato, pontos e equipes')+b('draw',I.shuffle,'Sorteio de equipes','Dividir os nomes em duas duplas')+b('help',I.help,'Como marcar','Os toques e gestos do placar')+b('settings',I.gear,'Ajustes','Partida, aparência e aparelho')});
}
let coaching=false;
function openHelp(first){
  coaching=!!first;
  const li=(k,d)=>`<li><b>${k}</b><span>${d}</span></li>`;
  sheet({title:'Como marcar',body:`<p>Use o número grande de cada equipe (na madeira, a placa ou os furos).</p>
    <ul class="gest">${li('Toque','soma 1 ponto')}${li('Deslize para cima','soma 1 ponto')}${li('Deslize para baixo','tira 1 ponto')}${li('Segure','abre +1, +3, +6, +9, +12 e desfazer')}${li('Desfazer','o botão grande embaixo volta o último lance')}</ul>
    <p>Para ter os botões +1 a +12 sempre na tela, ligue “Botões de pontos” em Ajustes.</p>`,
    foot:`<button class="primary" data-a="close" autofocus>Entendi</button>`});
}

function openSettings(keep){
  const tog=(k,t,d)=>`<label class="tog"><span>${t}<small>${d}</small></span><input type="checkbox" role="switch" data-set="${k}" ${S[k]?'checked':''}></label>`;
  const ch=(k,items,label)=>`<span class="lab">${label}</span><div class="chips" role="group" aria-label="${label}">${items.map(([v,l,x])=>`<button class="chip" data-a="lay" data-k="${k}" data-v="${v}" aria-pressed="${S[k]===v}" ${x||''}>${l}</button>`).join('')}</div>`;
  const t=theme();
  const sw=i=>`<span class="lab">${suit(i,'t'+i)} Cor de ${esc(S.names[i])}</span><div class="sw" role="group" aria-label="Cor de ${esc(S.names[i])}">
    <button class="auto" data-a="color" data-i="${i}" data-v="" aria-pressed="${!S.colors[i]}">Do tema</button>${SWATCH.map(([c,n])=>{const f=fit(c,t),busy=near(f,teamColor(1-i));return `<button style="background:${f}" data-a="color" data-i="${i}" data-v="${c}" aria-pressed="${S.colors[i]===c}" aria-label="${n}${busy?' (parecida com a outra equipe)':''}" title="${n}" ${busy?'disabled':''}></button>`}).join('')}<input type="color" value="${S.colors[i]||teamColor(i)}" data-col="${i}" aria-label="Outra cor para ${esc(S.names[i])}"></div>`;
  let body='';
  if(setTab==='partida'){
    body=`<span class="lab">Pontos por partida</span>${targetChips('settarget','tgs')}
      <span class="lab">Nomes</span>${nameFields('sn0','sn1')}
      ${tog('showBtns','Botões de pontos','Mostra −1, +1, +3, +6, +9 e +12 no placar')}
      ${tog('swap','Trocar as equipes de lugar','Inverte quem aparece primeiro')}
      ${!woodOK()&&isCol()?tog('flip','Virar o cartão de cima','Para quem está do outro lado da mesa ler'):''}
      ${!woodOK()?ch('dir',[['auto','Automático'],['col','Um sobre o outro'],['row','Lado a lado']],'Posição dos cartões'):''}`;
  }else if(setTab==='aparencia'){
    body=`<div class="preview" aria-hidden="true">${order().map(i=>`<div style="--c:var(--c${i})"><span>${suit(i)}${esc(S.names[i])}</span><b>${M.s[i]}</b></div>`).join('')}</div>
      <span class="lab">Tema</span><div class="themes" role="group" aria-label="Tema">${Object.entries(THEMES).map(([k,th])=>`<button class="th th-${k}" data-a="theme" data-v="${k}" aria-pressed="${k===S.theme}" style="--tb:${th.bg};--tp:${th.panel};--tf:${th.onBg}"><span class="smp">${[0,1].map(i=>`<i style="color:${th.c[i]}">${suit(i)}</i>`).join('')}</span>${th.n}</button>`).join('')}</div>
      ${sw(0)}${sw(1)}
      ${ch('skin',[['digital','Digital'],['wood','Madeira']],'Estilo do placar')}
      ${S.skin==='wood'?ch('wood',[['pinho','Pinho'],['cedro','Cedro'],['imbuia','Imbuia']],'Tipo de madeira')+(S.target>30?'<p>A madeira vai até 30 pontos por partida.</p>':''):''}
      ${ch('font',Object.entries(FONTS).map(([k,[n,f]])=>[k,`<b style="font-family:${f.replace(/"/g,"'")}">12</b> ${n}`]),'Fonte dos números')}
      <span class="lab">Tamanho dos números · <span id="sclv">${S.scale}%</span></span>
      <input type="range" id="scl" min="70" max="130" step="5" value="${S.scale}" aria-label="Tamanho dos números">`;
  }else{
    body=`${canVibrate?tog('vibrate','Vibração','Vibra a cada ponto'):''}
      ${canWake?tog('wake','Manter tela ligada','Evita que a tela apague durante o jogo'):''}
      ${tog('celebrate','Confete','Ao fechar partida e série')}
      ${tog('sound','Som de vitória','Fanfarra curta ao fechar partida e série')}
      <button class="sec" data-a="testfx">Testar comemoração</button>
      <button class="sec" data-a="help">Como marcar</button>`;
  }
  const tabs=[['partida','Partida'],['aparencia','Aparência'],['aparelho','Aparelho']];
  sheet({title:'Ajustes',close:'Pronto',keep,body:`<div class="tabs" role="group" aria-label="Seção dos ajustes">${tabs.map(([k,l])=>`<button data-a="settab" data-v="${k}" aria-pressed="${setTab===k}">${l}</button>`).join('')}</div>${body}`});
}

function openHist(keep){
  const row=l=>`<div class="li"><span><time>${hm(l.t)}</time>${suit(l.team,'t'+l.team)}${esc(S.names[l.team])} <b>${sign(l.d)}</b></span><b>${l.s[0]} × ${l.s[1]}</b></div>`;
  const cur=M.log.slice().reverse().map(row).join('')||'<p class="empty">Nenhum ponto nesta partida ainda.</p>';
  const gs=M.games.slice().reverse().map((g,i)=>`<details><summary class="li"><span><time>${hm(g.t)}</time>Partida ${M.games.length-i} · ${suit(g.w,'t'+g.w)}${esc(S.names[g.w])}</span><b>${g.s[0]} × ${g.s[1]}</b></summary><div class="sub">${(g.log||[]).map(row).join('')}</div></details>`).join('')||'<p class="empty">Nenhuma partida concluída.</p>';
  sheet({title:'Histórico',keep,body:`<div class="tabs" role="group" aria-label="O que mostrar"><button data-a="tab" data-v="cur" aria-pressed="${histTab==='cur'}">Partida atual</button><button data-a="tab" data-v="games" aria-pressed="${histTab==='games'}">Partidas</button></div>${histTab==='cur'?cur:gs}`});
}

const joinN=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
/* junta nomes inteiros até caber; o que sobra vira "+N" */
function fitNames(a,max=24){
  if(joinN(a).length<=max)return joinN(a);
  for(let k=a.length-1;k>0;k--){const s=`${a.slice(0,k).join(', ')} +${a.length-k}`;if(s.length<=max)return s}
  return a[0].slice(0,max-1)+'…';
}
function openDraw(){
  const r=lastDraw;let out='';
  if(r){
    const txt=`${S.names[0]}: ${joinN(r.a)}\n${S.names[1]}: ${joinN(r.b)}`+(r.left?`\nSobrou: ${r.left}`:'');
    out=`${[r.a,r.b].map((t,i)=>`<div class="team-res" style="--c:var(--c${i})"><b>${suit(i)}${esc(S.names[i])}</b><span>${esc(joinN(t))}</span></div>`).join('')}
      ${r.left?`<p>Sobrou: <b>${esc(r.left)}</b></p>`:''}
      <div class="row2"><button class="sec" data-a="copy">Copiar</button><button class="sec" data-a="applynames">Usar como nomes</button></div>
      <textarea id="cp" readonly hidden aria-label="Resultado do sorteio">${esc(txt)}</textarea>`;
  }
  sheet({title:'Sorteio de equipes',keep:!!r,body:`<p>Um nome por linha. Se sobrar alguém, o app avisa.</p>
    <textarea id="dn" aria-label="Nomes para o sorteio, um por linha" placeholder="Ana&#10;Bruno&#10;Carla&#10;Diego">${esc(S.draw||'')}</textarea>
    <button class="primary" data-a="dodraw">Sortear</button><div id="drawOut">${out}</div>`});
}
function doDraw(){
  const all=$('#dn').value.split('\n').map(s=>s.trim()).filter(Boolean);
  if(all.length<2){toast('Coloque ao menos 2 nomes');return}
  const a=all.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  const left=a.length%2?a.pop():null;
  const h=a.length/2;
  lastDraw={all,a:a.slice(0,h),b:a.slice(h),left};
  buzz(30);openDraw();
  const o=$('#drawOut');o&&o.scrollIntoView({block:'nearest'});
}
const drawnNames=()=>[fitNames(lastDraw.a),fitNames(lastDraw.b)];
function applyNames(){
  if(!lastDraw)return;
  if(!hasProgress()){S.names=drawnNames();save();render();closeSheet();toast('Nomes aplicados');return}
  const [a,b]=drawnNames();
  sheet({title:'Há um jogo em andamento',body:`<p>${esc(a)} contra ${esc(b)}: começar uma série do zero ou só trocar os nomes, mantendo o placar atual?</p>`,
    foot:`<button class="primary" data-a="drawseries" autofocus>Nova série com estas duplas</button><button class="sec" data-a="drawrename">Só trocar os nomes</button>`});
}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const sc=e.target.closest('[data-score]');
  if(sc){if(!e.detail&&!locked){if(M.pending!==null||M.done)showEnd();else add(+sc.dataset.score,1)}return}
  const el=e.target.closest('[data-a]');if(!el)return;
  const a=el.dataset.a;
  switch(a){
    case 'add':if(!locked)add(+el.dataset.t,+el.dataset.n);break;
    case 'undo':doUndo();break;
    case 'redo':doRedo();break;
    case 'menu':openMenu();break;
    case 'help':openHelp();break;
    case 'hist':openHist();break;
    case 'draw':openDraw();break;
    case 'setup':openSetup();break;
    case 'settings':setTab='partida';openSettings();break;
    case 'settab':setTab=el.dataset.v;openSettings(true);break;
    case 'close':closeSheet();break;
    case 'next':nextGame();break;
    case 'showend':showEnd(lastNote);break;
    case 'closefree':closeFree();break;
    case 'pickmode':document.querySelectorAll('#modeOpts .opt').forEach(b=>b.setAttribute('aria-pressed',b===el));break;
    case 'picktarget':$('#tgt').value=el.dataset.v;document.querySelectorAll('#tg .chip').forEach(b=>b.setAttribute('aria-pressed',b===el));break;
    case 'start':{
      const m=$('#modeOpts .opt[aria-pressed=true]').dataset.v;
      const raw=parseInt($('#tgt').value,10),t=Number.isNaN(raw)?S.target:Math.max(3,Math.min(99,raw));
      pendingSetup=[m,t,$('#n0').value.trim(),$('#n1').value.trim()];
      if(hasProgress())confirmStart();
      else{startSeries(...pendingSetup);if(raw!==t&&!Number.isNaN(raw))toast(`Meta ajustada para ${t} (de 3 a 99)`)}
      break}
    case 'confirmstart':startSeries(...pendingSetup);break;
    case 'tab':histTab=el.dataset.v;openHist(true);break;
    case 'theme':S.theme=el.dataset.v;save();render();openSettings(true);break;
    case 'color':chooseColor(+el.dataset.i,el.dataset.v||null);render();openSettings(true);break;
    case 'settarget':setTarget(el.dataset.v);break;
    case 'lay':S[el.dataset.k]=el.dataset.v;save();render();openSettings(true);break;
    case 'focus':setFocus(!focus);break;
    case 'lock':locked=!locked;render();toast(locked?'Toques travados: o placar só mostra':'Toques liberados');break;
    case 'radialpick':if(rad&&rad.tap&&Date.now()-rad.t>300)radFinish(+el.dataset.k);break;
    case 'radialclose':if(rad&&rad.tap&&Date.now()-rad.t>300)closeRadial();break;
    case 'testfx':if(!S.celebrate&&!S.sound)toast('Ligue o confete ou o som');else if(S.celebrate&&reduced())toast('Seu aparelho pede menos movimento: sem confete');celebrate(false,[teamColor(0),'#ffffff','#ccff00',teamColor(1)]);break;
    case 'dodraw':doDraw();break;
    case 'copy':{
      const txt=$('#cp').value;
      const fb=()=>{const c=$('#cp');c.hidden=false;c.select();toast('Selecione e copie o texto')};
      try{navigator.clipboard.writeText(txt).then(()=>toast('Copiado!')).catch(fb)}catch(x){fb()}
      break}
    case 'applynames':applyNames();break;
    case 'drawseries':{const [n0,n1]=drawnNames();startSeries(S.mode,S.target,n0,n1);break}
    case 'drawrename':S.names=drawnNames();save();render();closeSheet();toast('Nomes aplicados');break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='tgs'){setTarget(t.value);return}
  if(t.dataset.col!==undefined){chooseColor(+t.dataset.col,t.value);render();openSettings(true);return}
  if(t.dataset.set){S[t.dataset.set]=t.checked;save();render();
    if(t.dataset.set==='wake')applyWake();
    if(t.dataset.set==='vibrate'&&t.checked)buzz(40);
    if(t.dataset.set==='sound'&&t.checked)fanfare(false)}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='scl'){S.scale=+t.value;$('#sclv').textContent=S.scale+'%';save();render()}
  if(t.id==='sn0'||t.id==='sn1'){S.names[t.id==='sn0'?0:1]=t.value.trim()?t.value:(t.id==='sn0'?'Nós':'Eles');save();render()}
  if(t.id==='tgt')document.querySelectorAll('#tg .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===t.value));
  if(t.id==='dn'){S.draw=t.value;save()}
});

/* ---------- tela cheia, layout ---------- */
const WL=matchMedia('(orientation:landscape) and (min-width:640px)');
const isCol=()=>S.dir==='col'||(S.dir==='auto'&&!WL.matches);
[WL,WIDE].forEach(q=>q.addEventListener&&q.addEventListener('change',()=>{if(S)render()}));
/* botão Voltar do Android e Esc */
function watch(fn){if('CloseWatcher' in window)try{const w=new CloseWatcher();w.onclose=fn;return w}catch(e){}return null}
let focusWatch=null,wentFull=false;
function setFocus(on){
  if(focus===on)return;
  focus=on;locked=false;closeSheet();closeRadial();render();
  if(on){
    focusWatch=watch(()=>setFocus(false));
    try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().then(()=>{wentFull=true}).catch(()=>{})}catch(e){}
    toast('Toque +1 · segure para mais opções');
  }else{
    if(focusWatch){const w=focusWatch;focusWatch=null;w.destroy()}
    wentFull=false;
    try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
  }
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&focus&&wentFull)setFocus(false)});

/* ---------- menu radial (segurar no número) ---------- */
const RR=96;
let radWatch=null;
function openRadial(i,x,y,inv){
  const m=RR+36,cx=Math.min(Math.max(x,m),Math.max(m,innerWidth-m)),cy=Math.min(Math.max(y,m),Math.max(m,innerHeight-m));
  const defs=[['+1',1],['+3',3],['+6',6],['+9',9],['+12',12],[I.undo,'undo']];
  const items=defs.map(([l,v],k)=>{const a=(-90+k*60+(inv?180:0))*Math.PI/180;return {l,v,a,x:Math.round(Math.cos(a)*RR),y:Math.round(Math.sin(a)*RR)}});
  const r=$('#radial');
  r.innerHTML=`<div class="rd-dim" data-a="radialclose"></div><div class="rd-c ${inv?'inv':''}" style="left:${cx}px;top:${cy}px;--c:var(--c${i})"><div class="rd-name" style="${cy>innerHeight/2?'bottom:140px':'top:140px'}">${suit(i)}<span>${esc(S.names[i])}</span></div><button class="rd-mid" data-a="radialclose" aria-label="Cancelar">${I.close}</button>${items.map((it,k)=>`<button class="rd-i" data-a="radialpick" data-k="${k}" aria-label="${it.v==='undo'?'Desfazer':'Somar '+it.v+' para '+esc(S.names[i])}" style="--tx:${it.x}px;--ty:${it.y}px;--d:${k*22}ms"><span>${it.l}</span></button>`).join('')}</div>`;
  r.hidden=false;
  rad={i,cx,cy,items,hot:-2,moved:false,ox:x,oy:y,tap:false,t:Date.now()};
  radWatch=watch(closeRadial);
}
function closeRadial(){
  rad=null;const r=$('#radial');r.hidden=true;r.innerHTML='';
  if(radWatch){const w=radWatch;radWatch=null;w.destroy()}
}
/* só escolhe depois de um arrasto de verdade a partir do ponto pressionado */
function radPick(x,y){
  const moved=Math.hypot(x-rad.ox,y-rad.oy);
  if(moved<30)return 'c';
  if(Math.abs(rad.cx-rad.ox)<2&&Math.abs(rad.cy-rad.oy)<2){
    const dx=x-rad.cx,dy=y-rad.cy,d=Math.hypot(dx,dy);
    if(d<40)return 'c';
    if(d>RR+70)return -1;
    const a=Math.atan2(dy,dx);let best=-1,bd=9;
    rad.items.forEach((it,k)=>{let df=Math.abs(a-it.a)%(2*Math.PI);if(df>Math.PI)df=2*Math.PI-df;if(df<bd){bd=df;best=k}});
    return bd<.55?best:-1;
  }
  /* menu empurrado para dentro da tela: vale o botão que o dedo alcançou */
  let best=-1,bd=46;
  rad.items.forEach((it,k)=>{const ix=rad.cx+it.x,iy=rad.cy+it.y,d=Math.hypot(x-ix,y-iy);if(d<bd&&d<Math.hypot(rad.ox-ix,rad.oy-iy)-16){bd=d;best=k}});
  return best;
}
function radHot(v){
  if(!rad||rad.hot===v)return;rad.hot=v;
  document.querySelectorAll('#radial .rd-i').forEach((e,k)=>e.classList.toggle('hot',k===v));
  const mid=document.querySelector('#radial .rd-mid');if(mid)mid.classList.toggle('hot',v==='c');
  if(v!==-1&&v!=='c')buzz(8);
}
function radFinish(v){
  const r=rad;closeRadial();
  if(!r||typeof v!=='number'||v<0)return;
  const it=r.items[v];
  if(it.v==='undo')doUndo();else add(r.i,it.v);
}
document.addEventListener('pointerdown',e=>{if(rad&&rad.tap){rad.ox=e.clientX;rad.oy=e.clientY;rad.moved=false}});
document.addEventListener('pointermove',e=>{
  if(!rad||rad.tap)return;
  if(!rad.moved&&Math.hypot(e.clientX-rad.ox,e.clientY-rad.oy)>=30)rad.moved=true;
  if(rad.moved)radHot(radPick(e.clientX,e.clientY));
});
document.addEventListener('pointerup',e=>{
  if(!rad||rad.tap)return;
  if(rad.moved)radFinish(radPick(e.clientX,e.clientY));
  else{rad.tap=true;rad.t=Date.now()}
});
addEventListener('resize',()=>{if(rad)closeRadial()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||dlg.open)return;if(rad)closeRadial();else if(focus&&!focusWatch)setFocus(false)});

/* ---------- gestos no placar ---------- */
const bd0=$('#board');
const HOLD=500;
const stopPress=()=>{clearTimeout(lp);bd0.querySelectorAll('.pressing').forEach(e=>e.classList.remove('pressing'))};
bd0.addEventListener('contextmenu',e=>e.preventDefault());
const hit=e=>{const tm=e.target.closest('.team');return tm&&!e.target.closest('.btns')&&(focus||e.target.closest('.score,.holes,.plaque'))?tm:null};
const inverted=tm=>bd0.classList.contains('flip')&&tm===bd0.firstElementChild;
bd0.addEventListener('pointerdown',e=>{
  const tm=hit(e);if(!tm||!e.isPrimary)return;
  if(locked){toast('Toques travados');return}
  armed=true;sx=px=e.clientX;sy=py=e.clientY;stopPress();
  const i=+tm.dataset.i,inv=inverted(tm);
  (tm.querySelector('.score,.plaque')).classList.add('pressing');
  lp=setTimeout(()=>{if(!armed)return;armed=false;stopPress();buzz(30);if(M.pending!==null||M.done)showEnd();else openRadial(i,px,py,inv)},HOLD);
});
bd0.addEventListener('pointermove',e=>{
  px=e.clientX;py=e.clientY;
  if(!armed)return;
  const dx=e.clientX-sx,dy=e.clientY-sy;
  if(Math.abs(dy)>38&&Math.abs(dy)>Math.abs(dx)){
    armed=false;stopPress();
    const tm=e.target.closest('.team');if(!tm)return;
    if(M.pending!==null||M.done){showEnd();return}
    add(+tm.dataset.i,((dy<0)!==inverted(tm))?1:-1);
  }else if(Math.abs(dx)>32&&Math.abs(dx)>=Math.abs(dy)){armed=false;stopPress()}
});
bd0.addEventListener('pointercancel',()=>{armed=false;stopPress()});
bd0.addEventListener('pointerup',e=>{
  stopPress();if(!armed)return;armed=false;
  const tm=hit(e);if(!tm)return;
  if(M.pending!==null||M.done){showEnd();return}
  add(+tm.dataset.i,1);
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
  if(!raf){fctx.clearRect(0,0,W,H);try{fx.hidePopover()}catch(e){}}
}
function celebrate(big,cols){
  fanfare(big);
  if(!S.celebrate||reduced())return;
  try{if(fx.matches(':popover-open'))fx.hidePopover();fx.showPopover()}catch(e){}
  fx.width=innerWidth;fx.height=innerHeight;
  const W=fx.width,H=fx.height,n=big?90:55,rounds=big?5:3;
  for(let k=0;k<rounds;k++){waves++;setTimeout(()=>{spawn(cols,n,W,H,0);if(big||k===0){spawn(cols,big?40:22,W,H,-1);spawn(cols,big?40:22,W,H,1)}waves--;if(!raf)raf=requestAnimationFrame(loop)},k*(big?700:550))}
  if(!raf)raf=requestAnimationFrame(loop);
}
addEventListener('resize',()=>{if(!raf){fx.width=innerWidth;fx.height=innerHeight}});

/* ---------- início ---------- */
const saved=load();
if(saved){hydrate(saved);render();if(M.pending!==null)showEnd('')}
else{S=JSON.parse(JSON.stringify(defS));S.moves=0;M=fresh();render();openSetup()}
requestAnimationFrame(()=>{const s=$('#splash');s.classList.add('gone');setTimeout(()=>s.remove(),300)});
window.__truco={get rad(){return rad},get S(){return S},get M(){return M},get parts(){return parts.length},add,closeFree,nextGame,doUndo,startSeries};
})();
if('serviceWorker' in navigator){addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
