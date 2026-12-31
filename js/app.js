/* Secours OS CH : code de l'appli (accueil, fiches, outils, fiche médicale chiffrée) */
{
const $=i=>document.getElementById(i);
const HC={sante:'#c8102e',risques:'#c2410c',maison:'#1559a8',outils:'#2b2b30'};
const ld=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tel=n=>'tel:'+n.replace(/[^\d+]/g,'');
const CATI={sante:'croix',outils:'boite',risques:'danger',maison:'maison'};
const svg=g=>`<svg class="g" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">${G[g]}</svg>`;
const nav=(navigator.languages||[navigator.language||'']).map(x=>x.slice(0,2).toLowerCase()).find(x=>LANGS.includes(x));
let lang=ld('sos.lang',nav||'fr');if(!L[lang])lang='fr';
let T=L[lang];
let state={app:'',q:'',age:'a'};let stopTool=()=>{};
const txt=(id,v)=>{const e=$(id);if(e)e.textContent=v};

/* ---------- Accueil ---------- */
/* Recherche par symptômes : mots-clés des 5 langues, mélangés.
   Permissive : un seul mot suffit (« pain », « mal », « Blut »), mot en cours de frappe, fautes de frappe, pluriels.
   Les mots rares (« poitrine ») pèsent plus que les mots fréquents (« mal »). */
const STOP=new Set('terre les des une est sur dans avec pour par mon mes son ses qui que elle ils nous vous ont tout tres mais aux the and with has have was his her its are can der die das und ist ein eine mit von hat sich auf den dem ich che per con una del della sono gli cun dal dals ina las ils moi toi lui mich mir ihn ihm sie him she hes shes mio mia suo sua lei jau'.split(' '));
const KEEP=new Set(['co']);
/* Les gens écrivent ou dictent des phrases en vrac. Deux sortes de mots y trompaient la recherche :
   - négations et mots vagues (« pas », « plus », « nicht », « keine », « something ») : seuls, ils ne disent rien ;
     ils comptent seulement dans une expression connue (« ne respire plus », « keine Luft ») ;
   - appels à l'aide et mots de panique (« aidez-moi », « vite », « help ») : ils comptent peu, pour que le symptôme décrit ensuite passe avant ;
     seuls, ils mènent encore à « Passer l'alerte ». */
const ONLYPH=new Set('pas plus rien jamais chose truc nicht mehr kein keine keinen keiner nichts etwas non piu niente qualcosa not cant dont wont isnt doesnt isn doesn don won aren wasn didn couldn nothing something anymore betg pli nagut insatge pris'.split(' '));
const SOFT=new Set('aide aidez aider secours help hilfe aiuto agid vite schnell presto quick hurry svelt urgence urgent notfall emergency emergenza urgenza'.split(' '));
const toks=s=>norm(s).replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>(w.length>2||KEEP.has(w))&&!STOP.has(w));
const flat=s=>' '+norm(s).replace(/[^a-z0-9]+/g,' ').trim()+' ';
/* distance d'édition bornée (fautes de frappe) */
function lev(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let pp=null,p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];let mn=i;
    for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
      if(pp&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;if(v<mn)mn=v}
    if(mn>max)return max+1;pp=p;p=c}
  return p[b.length]}
/* qualité de la correspondance entre un mot tapé q et un mot du vocabulaire v (0 = aucune) */
function mq(q,v,typing){
  if(q===v)return 1;
  const s=q.length<v.length?q:v,l=s===q?v:q;
  let p=0;while(p<s.length&&s[p]===l[p])p++;
  if(p===s.length&&s.length>=3&&/^(s|es|e|x)$/.test(l.slice(p)))return .95;   /* pluriels, féminins : burn/burns, brulé/brulée */
  if(s.length>=5&&p>=4&&p>=s.length*.75)return p===s.length||s.length>=7?.9:.75;         /* même famille : respire/respiration, respiration/respiratoire */
  if(typing&&q===s&&q.length>=3&&p===q.length&&v.length>=q.length+2)return q.length>=5?.8:.6; /* mot en cours de frappe : « poitr » */
  if(q.length>=4&&v.length>=4){const mx=q.length>=8?2:1,d=lev(q,v,mx);
    if(d===1)return q.length>=5?.8:(v.length!==q.length||[...q].sort().join()===[...v].sort().join())?.7:0;  /* mots de 4 lettres : lettre oubliée, en trop ou inversée */
    if(d===2&&mx===2)return .65}  /* fautes de frappe */
  return 0;
}
let VOC=null;
function vocab(){
  if(VOC)return VOC;
  const apps=APPS.map(a=>{const ph=[],tf=new Map();
    LANGS.forEach(l=>{const x=L[l],ap=x.apps[a.id];[ap.n,...(x.SY&&x.SY[a.id]||'').split(','),...ap.k.split(' ')].forEach(k=>{const t=toks(k);if(!t.length)return;ph.push({t,p:flat(k)});new Set(t).forEach(w=>tf.set(w,(tf.get(w)||0)+1/t.length))})});
    return{id:a.id,ph,tf,tool:!!a.t,names:LANGS.map(l=>flat(L[l].apps[a.id].n))}});
  const df=new Map();apps.forEach(a=>a.tf.forEach((_,w)=>df.set(w,(df.get(w)||0)+1)));
  const N=apps.length,W=new Map();df.forEach((d,w)=>W.set(w,.4+Math.log(N/d)/Math.log(N)));
  return VOC={apps,W,words:[...df.keys()]};
}
const PRIO=['arret-cardiaque','infarctus','avc','respiration','etouffement','noyade','hemorragie','allergie','inconscient','convulsions','diabete','intoxication','brulure','traumatisme'];
const pr=id=>{const i=PRIO.indexOf(id);return i<0?99:i};
function match(q,max=6){
  const qt=[...new Set(toks(q))],qs=flat(q);if(!qt.length)return[];
  const typing=!/\s$/.test(q),last=toks(q).pop();
  const V=vocab();
  /* pour chaque mot tapé : les mots du vocabulaire qui lui correspondent, avec leur qualité */
  const hits=qt.map(w=>{const m=new Map();let top=0;for(const v of V.words){const x=mq(w,v,typing&&w===last);if(x){m.set(v,x);if(x>top)top=x}}
    if(top>=.9)for(const[v,x]of m)if(x<.9)m.delete(v);return m});
  const onlyph=qt.every(w=>ONLYPH.has(w));  /* phrase faite seulement de petits mots (« na po betg ir ») : on les compte quand même */
  const res=V.apps.map(a=>{
    let sc=0,best=0;
    hits.forEach((m,i)=>{const w=qt[i];if(ONLYPH.has(w)&&!onlyph)return;let b=0;for(const[v,x]of m){const n=a.tf.get(v);if(n){const g=x*V.W.get(v)*(1+.12*Math.min(n,5));if(g>b)b=g}}sc+=SOFT.has(w)?b*.3:b});
    if(!sc)return{id:a.id,sc:0};
    for(const k of a.ph)if(k.t.length>1&&k.t.every(t=>hits.some(m=>m.has(t)))){const g=.5*k.t.length+(qs.includes(k.p)?.6:0);if(g>best)best=g}
    return{id:a.id,sc:(sc+best)*(a.tool?.7:1),b:a.names.includes(qs)?3:0};
  }).filter(x=>x.sc>0);
  if(!res.length)return[];
  const top=Math.max(...res.map(x=>x.sc));
  return res.filter(x=>x.b||x.sc>=top*.45).sort((x,y)=>y.sc+y.b-x.sc-x.b||pr(x.id)-pr(y.id)).slice(0,max).map(x=>x.id);
}
/* Fiches par âge (Adulte / Enfant / Bébé) : textes dans apps[id].v = {e:{st,no,tip}, b:{…}}.
   La recherche repère l'âge (« mon bébé », « Kind », « 6 mois », « 3 ans ») pour ouvrir le bon onglet. */
const AGEW={b:new Set('bebe bebes nourrisson nourrissons baby babys babies saugling sauglinge neugeborenes neugeborene neugeboren lattante lattanti neonato neonata infant infants newborn poppin poppins'.split(' ')),
  e:new Set('enfant enfants gamin gamine gosse fils fille fillette garcon bambin kind kinder kindes sohn tochter madchen bub bueb chind meitli bambino bambina bambini bimbo bimba figlio figlia ragazzino ragazzina child children kid kids daughter boy girl toddler uffant uffants figl matta'.split(' '))};
function ageOf(q){
  const s=flat(q);let m=s.match(/ (\d+) ?(mois|monate?n?|mesi|mese|months?|mais) /);
  if(m)return +m[1]<12?'b':'e';
  m=s.match(/ (\d+) ?(ans?|jahre?n?|jahrig\w*|anni|anno|years?|yrs?|onns?) /);
  if(m)return +m[1]<1?'b':+m[1]<13?'e':'a';
  const w=s.trim().split(' ');
  return w.some(x=>AGEW.b.has(x))?'b':w.some(x=>AGEW.e.has(x))||/ (my|our|his|her|their) sons? /.test(s)?'e':'a';
}
const short=id=>{const x=T.apps[id],s=x.s||T.sub[id]||'';const i=s.indexOf('. ');return i>0?s.slice(0,i+1):s};
const row=id=>{const a=APPS.find(x=>x.id===id),g=T.apps[id].v?ageOf(state.q):'a';return`<button class="ri" type="button" data-id="${id}" data-age="${g}"><span class="ico" style="color:var(--${a.c})">${svg(a.g)}</span><span><b>${T.apps[id].n}${g!=='a'?`<em class="agb">${T.AGE[g][0]}</em>`:''}</b><small>${short(id)}</small></span><i aria-hidden="true">›</i></button>`};
const chips=()=>`<b>${T.S.exT}</b>${T.S.ex.map(x=>`<button type="button" data-ex="${esc(x)}">${esc(x)}</button>`).join('')}`;
function results(){
  const S=T.S,m=match(state.q);
  $('res').innerHTML=m.length?`<p class="rh">${S.results}</p>${m.map(row).join('')}<a class="rcall" href="${tel(R.samu)}"><span>${S.urgent}</span><strong>${R.samu}</strong></a>`
    :`<p class="rnone">${S.none}</p><a class="rcall" href="${tel(R.samu)}"><span>${S.urgent}</span><strong>${R.samu}</strong></a><div class="qex">${chips()}</div>`;
}
function home(){
  const q=state.q.trim();
  $('qx').hidden=!q;$('none').style.display='none';$('qex').hidden=!!q;inst();
  $('res').hidden=!q;$('folders').hidden=!!q;
  if(q)return results();
  $('folders').innerHTML=CATS.map(c=>{
    const list=APPS.filter(a=>a.c===c);
    return`<section class="folder" data-cat="${c}"><h2><span class="fi" style="color:var(--${c})">${svg(CATI[c])}</span><span>${T.cats[c][0]} <small>${T.cats[c][1]}</small></span></h2><div class="grid">${list.map(a=>`<button class="app" type="button" data-id="${a.id}"><span class="ico" style="color:var(--${a.c})">${svg(a.g)}</span><span>${T.apps[a.id].n}</span></button>`).join('')}</div></section>`}).join('');
  paintBg();
}
/* Fond de l'accueil : la couleur suit la rubrique qu'on regarde (rouge en haut et pour Premiers secours, puis Outils,
   Risques et catastrophes, À la maison), avec un long fondu entre deux rubriques. Recalculé quand la page change de taille. */
const OKLAB=CSS.supports('background-image','linear-gradient(in oklab 180deg,red,blue)');
function paintBg(){
  const h=$('home'),fs=$('folders').hidden?[]:[...$('folders').querySelectorAll('.folder')];
  if(!fs.length){h.style.backgroundImage='';return}
  const y0=h.getBoundingClientRect().top,H=h.scrollHeight,st=[];
  fs.forEach((f,i)=>{const r=f.getBoundingClientRect(),T=Math.min(150,r.height/3),c=`var(--bg-${f.dataset.cat})`;
    st.push(`${c} ${i?Math.round(r.top-y0+T):0}px`,`${c} ${i<fs.length-1?Math.round(r.bottom-y0-T):H}px`)});
  h.style.backgroundImage=`linear-gradient(${OKLAB?'in oklab ':''}180deg,${st.join(',')})`;
}
/* Ma position : GPS du téléphone, qui marche sans Internet. Demandée seulement quand on touche le bouton ;
   affichée à l'écran, jamais envoyée ni enregistrée. Le GPS affine pendant 90 s au plus, puis s'arrête. */
const GEO={w:null,p:null,e:'',k:0};
const lv95=(la,lo)=>{const p=(la*3600-169028.66)/1e4,l=(lo*3600-26782.5)/1e4;  /* formule approchée de swisstopo, environ 1 m */
  return[2600072.37+211455.93*l-10938.51*l*p-.36*l*p*p-44.54*l*l*l,1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p*p*p]};
const grp=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
function geoStop(){if(GEO.w!==null){navigator.geolocation.clearWatch(GEO.w);GEO.w=null}clearTimeout(GEO.k)}
function geoText(){const c=GEO.p.coords;let t=c.latitude.toFixed(5)+', '+c.longitude.toFixed(5)+' (± '+Math.round(c.accuracy)+' m)';
  if(GEO.ch)t+=' · CH '+GEO.ch;return t}
function geoShow(){
  const G=T.GEO,o=$('geoO'),p=GEO.p;txt('geoL',G.btn);
  if(!p){o.hidden=!(GEO.w!==null||GEO.e);o.innerHTML=GEO.e?`<p>${G[GEO.e]}</p>`:`<p>${G.wait}</p>`;return}
  const c=p.coords,la=c.latitude,lo=c.longitude,d=v=>Math.abs(v).toFixed(5)+'°';
  const sub=[G.acc.replace('{m}',Math.round(c.accuracy))];
  if(c.altitude!=null&&isFinite(c.altitude))sub.push(G.alt.replace('{a}',Math.round(c.altitude)));
  sub.push(G.at.replace('{t}',new Date(p.timestamp).toLocaleTimeString({fr:'fr-CH',de:'de-CH',it:'it-CH',en:'en-GB',rm:'de-CH'}[lang]||'fr-CH',{hour:'2-digit',minute:'2-digit'})));
  GEO.ch=la>45.7&&la<47.9&&lo>5.8&&lo<10.6?lv95(la,lo).map(grp).join(' / '):'';
  o.hidden=false;
  o.innerHTML=`<p class="gxy">${la<0?'S':'N'} ${d(la)} &nbsp;${lo<0?'W':'E'} ${d(lo)}</p><p class="gsub">${sub.join(' · ')}${GEO.ch?`<br>${G.ch} ${GEO.ch}`:''}</p>`
   +`${GEO.e?`<p class="gsub">${G[GEO.e]}</p>`:GEO.w!==null?`<p class="gsub">${G.better}</p>`:''}`
   +`<p class="gbtn"><button type="button" data-g="copy">${G.copy}</button><button type="button" data-g="again">${G.again}</button></p><p class="gnote">${G.note}</p>`;
}
function geoStart(){
  geoStop();GEO.e='';
  if(!navigator.geolocation){GEO.e='unsup';geoShow();return}
  GEO.w=navigator.geolocation.watchPosition(p=>{
      if(!GEO.p||p.coords.accuracy<=GEO.p.coords.accuracy||p.timestamp-GEO.p.timestamp>20000)GEO.p=p;GEO.e='';
      if(p.coords.accuracy<=15)geoStop();geoShow()},
    e=>{GEO.e=e.code===1?(window.self!==window.top?'frame':'denied'):'none';if(e.code===1||!GEO.p)geoStop();geoShow()},
    {enableHighAccuracy:true,maximumAge:0,timeout:90000});
  GEO.k=setTimeout(()=>{geoStop();if(!GEO.p&&!GEO.e)GEO.e='none';geoShow()},90000);
  geoShow();
}
/* Confirmation avant tout appel */
function ask(a){
  const n=a.getAttribute('href').slice(4),S=T.S;
  const lbl=a.dataset.l||(T.nums[n]?T.nums[n][0]:'');
  $('cgo').href='tel:'+n;txt('cq',S.cq.replace('{n}',n));txt('cl',lbl||T.S.swiss);txt('cn',S.cnote);txt('cgoT',S.cgo);txt('cno',S.cno);
  $('cfm').hidden=false;$('cgo').focus();
}
function dock(){
  $('dock').innerHTML=DOCK.map((n,i)=>`<a href="${tel(n)}"><strong>${n}</strong><span>${T.ui.dock[i]}</span></a>`).join('');
  $('dock').setAttribute('aria-label',T.ui.dockAria);
}
/* Tuiles de l'accueil : bilan rapide et fiche médicale (à la place de l'heure) */
function fcard(){
  txt('bilT',T.apps.bilan.n);txt('bilS',T.B.tile);txt('proT',T.PR.home);txt('tstripT',T.BETA.homeT);txt('tstripU',T.BETA.upd);txt('tstripS',T.BETA.home);txt('slotT',T.SL);geoShow();
  const H=T.H,pub=ld('sos.pub',null),sang=pub&&typeof pub.sang==='string'?pub.sang.trim():'';
  txt('fcT',T.apps.fiche.n);txt('fcS',ld('sos.vault',null)?H.ready:H.empty);
  const b=$('fcB');b.hidden=!sang;b.innerHTML=sang?`<small>${T.F.f.sang}</small>${esc(sang.slice(0,8))}`:'';
}
/* Dictée : reconnaissance vocale du téléphone (le micro du clavier marche aussi) */
const SPR=window.SpeechRecognition||window.webkitSpeechRecognition;
let REC=null;
function dictate(){
  const V=T.V;if(REC){try{REC.stop()}catch(e){}return}
  let r;try{r=new SPR()}catch(e){txt('qv',V.err);return}
  REC=r;r.lang={fr:'fr-CH',de:'de-CH',it:'it-CH',en:'en-GB',rm:'de-CH'}[lang]||'fr-CH';r.interimResults=true;r.maxAlternatives=1;r.continuous=false;
  const base=state.q.trim(),b=$('qm');
  const set=on=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?V.stop:V.mic)};
  r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;state.q=(base?base+' ':'')+t.trim();$('q').value=state.q;txt('qv','');home()};
  r.onerror=e=>{const c=e&&e.error;txt('qv',c==='not-allowed'||c==='service-not-allowed'?V.denied:c==='network'?V.net:c==='aborted'?'':V.err)};
  r.onend=()=>{REC=null;set(false);if($('qv').textContent===V.listen)txt('qv','')};
  try{r.start();set(true);txt('qv',V.listen)}catch(e){REC=null;set(false);txt('qv',V.err)}
}
/* Installation sur le téléphone */
let DEFER=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function inst(){const I=T.I,e=$('inst');
  const show=!state.q.trim()&&!standalone()&&!window.claude&&!ld('sos.inst',false)&&!!(DEFER||IOS);
  e.hidden=!show;if(!show)return;
  txt('instT',DEFER?I.off:I.ios);txt('instB',I.btn);$('instB').hidden=!DEFER;$('instX').setAttribute('aria-label',I.x)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFER=e;inst()});
addEventListener('appinstalled',()=>{DEFER=null;inst()});
function applyLang(){
  T=L[lang];document.documentElement.lang=lang;
  const u=T.ui;
  txt('hq',u.q);$('q').placeholder=T.S.ph;txt('qh',T.S.hint);txt('swissT',T.S.swiss);$('qx').setAttribute('aria-label',T.S.cno);$('q').setAttribute('aria-label',u.search);
  txt('sosT',u.sosT);txt('sosS',u.sosS);txt('noneT',u.none);txt('note',u.note);txt('backT',u.home);
  $('back').setAttribute('aria-label',u.back);$('langs').setAttribute('aria-label',u.lang);
  $('langs').innerHTML=LANGS.map(l=>`<button type="button" data-l="${l}" lang="${l}" title="${L[l].name}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join('');
  $('qex').innerHTML=chips();$('qex').setAttribute('aria-label',T.S.exT);
  $('qm').hidden=!SPR;$('qm').parentNode.classList.toggle('mic',!!SPR);$('qm').setAttribute('aria-label',T.V.mic);$('qm').title=T.V.mic;
  home();dock();fcard();inst();
  if(state.app)open(state.app,false);
}

/* ---------- Fenêtre ---------- */
function callBtns(roles){
  return [...new Set(roles.map(r=>R[r]))].map((n,i)=>`<a class="${i?'alt':''}" href="${tel(n)}">${n===R.urg?T.ui.urg:T.nums[n][0]} <strong>${n}</strong></a>`).join('');
}
function art(a){
  return`<svg class="art" viewBox="0 0 200 200" aria-hidden="true"><g fill="#fff"><circle cx="100" cy="100" r="98" opacity=".08"/><circle cx="100" cy="100" r="80" opacity=".12"/><ellipse cx="100" cy="176" rx="54" ry="8" fill="#000" opacity=".18"/><circle cx="100" cy="98" r="62"/></g><g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M100 12v10M24 56l9 5M176 56l-9 5M30 150l8-5M170 150l-8-5"/></g><g transform="translate(58 56) scale(1.75)" style="color:${HC[a.c]};--tile:#fff">${svg(a.g)}</g></svg>`;
}
function open(id,push=true,age){
  const a=APPS.find(x=>x.id===id);if(!a)return close(false);
  const x=T.apps[id];
  const g=x.v?(age&&age in x.v?age:age==='a'?'a':state.app===id&&state.age||'a'):'a';  /* même fiche (langue, retour) : on garde l'onglet */
  stopTool(id);stopTool=()=>{};
  state.app=id;state.age=g;
  const w=$('win');
  w.style.setProperty('--cc',HC[a.c]);w.style.setProperty('--cc2',`var(--${a.c})`);
  $('wt').textContent=x.n;
  const sm=id==='bilan';
  $('wc').innerHTML=`<div class="hero${sm?' sm':''}"><div class="wrap">${sm?'':art(a)}<div><h1>${x.n}</h1><p>${a.t?T.sub[id]:x.s}</p>${a.call?`<div class="calls">${callBtns(a.call)}</div><p class="prox"><svg class="g" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="stroke-width:2.2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><span>${T.PR.fiche}</span></p><p class="beta"><b class="tst">${T.BETA.tag}</b><strong>${T.BETA.title}</strong><span>${T.BETA.fiche}</span></p>`:''}</div></div></div><div class="body">${a.t?'<div class="tool" id="tool"></div>':ages(x,g)+(JR[id]?'<section class="jr" id="jr"></section>':'')+`<div id="stp">${steps(x,g)}</div>`}</div>`;
  if(x.v)ageNav($('wc').querySelector('.age'),g=>{state.age=g;$('stp').innerHTML=steps(x,g)});
  if(a.t)TOOLS[id]($('tool'));else if(JR[id])stopTool=journal($('jr'),id);
  if(!a.t&&ALSND[id]){const s=stopTool,d=sirens($('wc'),ALSND[id]);stopTool=()=>{s();d()}}
  w.classList.add('on');$('home').inert=true;
  if(push){w.scrollTop=0;$('back').focus({preventScroll:true})}
  if(push&&location.hash.slice(1)!==id)location.hash=id;
}
const ageTabs=(g,ctl)=>`<div class="agew"><p class="agt" id="agt">${T.AGE.t}</p><div class="seg age" role="tablist" aria-labelledby="agt">${['a','e','b'].map(k=>`<button type="button" role="tab" data-age="${k}" aria-selected="${k===g}" aria-controls="${ctl}" tabindex="${k===g?0:-1}"><span>${T.AGE[k][0]}</span><small>${T.AGE[k][1]}</small></button>`).join('')}</div></div>`;
const ages=(x,g)=>x.v?ageTabs(g,'stp'):'';
/* clic et flèches gauche/droite sur les onglets d'âge */
function ageNav(box,pick){
  if(!box)return;
  box.onclick=e=>{const b=e.target.closest('[data-age]');if(!b||b.getAttribute('aria-selected')==='true')return;
    box.querySelectorAll('[data-age]').forEach(c=>{c.setAttribute('aria-selected',c===b);c.tabIndex=c===b?0:-1});pick(b.dataset.age)};
  box.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;const t=[...box.querySelectorAll('[data-age]')],i=t.indexOf(document.activeElement);
    if(i<0)return;e.preventDefault();const n=t[(i+d+3)%3];n.click();if(n.isConnected)n.focus()};
}
function steps(x,g='a'){
  const u=T.ui,hd=x.v?`${u.todo} — ${T.AGE[g][0]}`:u.todo;
  if(g!=='a'&&x.v&&x.v[g])x={...x,...x.v[g]};
  const lv=x.lv?`<section class="lv"><h3>${x.lvT}</h3><div class="lvg">${x.lv.map((l,i)=>`<article class="${x.lvN?'lvn':'lv'+(i+1)}"><h4>${l.t}</h4><p><small>${x.lvS}</small>${l.g}</p><p><small>${x.lvA}</small>${l.d}</p></article>`).join('')}</div></section>`:'';
  const call=x.call?`<div class="callbox"><h3>${x.callT}</h3><ul>${x.call.map(c=>`<li>${c}</li>`).join('')}</ul><a class="rcall hot" href="${tel(R.samu)}"><span>${T.nums[R.samu][0]}</span><strong>${R.samu}</strong></a></div>`:'';
  const no=x.no?`<div class="no"><h3>${u.no}</h3><ul>${x.no.map(n=>`<li>${n}</li>`).join('')}</ul></div>`:'';  /* lvEnd : les niveaux viennent après « À ne pas faire » */
  return`<h3>${hd}</h3><ol class="steps">${x.st.map(s=>{const[t,d]=s.split('|');return`<li><div><b>${t}</b><span>${d}</span></div></li>`}).join('')}</ol>${x.lvEnd?no+lv+call:lv+call+no}${x.tip?`<p class="tip">${x.tip}</p>`:''}<p class="legal">${u.legal}</p>`;
}
function close(push=true){
  stopTool();stopTool=()=>{};
  const was=state.app;state.app='';
  $('win').classList.remove('on');$('home').inert=false;
  if(push&&location.hash)location.hash='';
  fcard();
  const b=document.querySelector(`.app[data-id="${was}"]`)||(was==='fiche'&&$('fcard'));if(b)b.focus({preventScroll:true});
}
function route(){const h=location.hash.slice(1);if(h&&APPS.some(a=>a.id===h))open(h,false);else if(state.app)close(false)}

/* ---------- Outils ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
/* Sons : fichiers WAV générés puis lus par un élément audio (plus fiable que Web Audio sur téléphone) */
const MORSE=[1,0,1,0,1,0,0,0,3,0,3,0,3,0,0,0,1,0,1,0,1,0,0,0,0,0,0];
const SR=22050,SND={};
function wav(s){const n=s.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,x)=>{for(let i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,s[i]))*32767,true);
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function tone(s,from,len,f,amp){let ph=0;const r=Math.floor(SR*.005);for(let i=0;i<len;i++){ph+=f/SR;const e=Math.min(1,i/r,(len-i)/r);s[from+i]=(ph%1<.5?amp:-amp)*e}}
function sound(k){
  if(SND[k])return SND[k];let s;
  if(k==='siren'){s=new Float32Array(SR*4);let ph=0;for(let i=0;i<s.length;i++){const f=1050-450*Math.cos(Math.PI*i/SR);ph+=f/SR;s[i]=ph%1<.5?.9:-.9}}
  else if(k==='sos'){const u=Math.floor(SR*.2);s=new Float32Array(MORSE.reduce((a,x)=>a+(x||1),0)*u);let p=0;for(const x of MORSE){if(x)tone(s,p,x*u,2200,.9);p+=(x||1)*u}}
  else if(k==='tick'){s=new Float32Array(Math.floor(SR*.06));for(let i=0;i<s.length;i++)s[i]=Math.sin(2*Math.PI*1500*i/SR)*.9*Math.exp(-i/(SR*.015))}
  /* Sirènes suisses, imitées (pas d'enregistrement officiel) : alarme générale = son qui monte et descend (extrait de 16 s),
     alarme-eau = son grave continu de 20 s. Quelques harmoniques pour que le son passe sur un haut-parleur de téléphone. */
  else if(k==='agen'||k==='aeau'){const gen=k==='agen',d=gen?16:20,fd=gen?.6:.8;s=new Float32Array(SR*d);let ph=0;
    for(let i=0;i<s.length;i++){const t=i/SR,f=gen?475-125*Math.cos(Math.PI*t/2):280;ph+=f/SR;const x=2*Math.PI*ph;
      s[i]=(Math.sin(x)+.45*Math.sin(3*x)+.25*Math.sin(5*x)+.12*Math.sin(7*x))*.55*Math.min(1,t/fd,(d-t)/fd)}}
  else{s=new Float32Array(Math.floor(SR*.45));for(let i=0;i<s.length;i++)s[i]=Math.sin(2*Math.PI*600*i/SR)*.8*Math.min(1,(s.length-i)/(SR*.05))}
  return SND[k]=wav(s)}
const media=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}};
let AU=null;
function loop(k,onErr){stopLoop();media();AU=new Audio(sound(k));AU.loop=true;AU.volume=1;const p=AU.play();if(p&&p.catch)p.catch(onErr)}
function stopLoop(){if(AU){AU.pause();AU.removeAttribute('src');AU.load();AU=null}}
/* Écouter un signal de sirène dans une fiche : un seul son à la fois, arrêté en quittant la fiche */
let DEMO=null;
function demoStop(){if(!DEMO)return;const d=DEMO;DEMO=null;d.a.pause();d.a.removeAttribute('src');d.a.load();d.done(false)}
function demoPlay(k,done){demoStop();stopLoop();media();const a=new Audio(sound(k)),me={a,done};DEMO=me;
  const end=err=>{if(DEMO===me){DEMO=null;done(err)}};a.onended=()=>end(false);const p=a.play();if(p&&p.catch)p.catch(()=>end(true))}
const ALSND={alarme:[[0,'agen','gen'],[2,'aeau','eau']]};
const PLAYI='<svg class="g" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M7 4.5v15l13-7.5z"/></svg>',STOPI='<svg class="g" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect class="f" x="6" y="6" width="12" height="12" rx="1.5"/></svg>';
function sirens(el,list){
  const A=T.AL,lis=el.querySelectorAll('ol.steps > li');
  const mark=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.innerHTML=(on?STOPI:PLAYI)+`<em>${on?A.stop:A.play}</em>`};
  list.forEach(([i,k,n])=>{const li=lis[i];if(!li)return;li.firstElementChild.insertAdjacentHTML('beforeend',`<button class="sbtn" type="button" data-snd="${k}"></button><small class="snote">${A[n]}</small>`);mark(li.querySelector('.sbtn'),false)});
  el.querySelectorAll('.sbtn').forEach(b=>b.onclick=()=>{
    if(b.classList.contains('on')){demoStop();return}
    el.querySelectorAll('.sbtn.on').forEach(x=>mark(x,false));
    const st=b.parentNode.querySelector('.snote');
    mark(b,true);demoPlay(b.dataset.snd,err=>{if(b.isConnected){mark(b,false);if(err)st.textContent=T.F.noSound}})});
  return demoStop;
}
const beep=k=>{try{media();const a=new Audio(sound(k));const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
/* Flash de l'appareil photo (Android/Chrome ; pas accessible sur tous les téléphones) */
let TORCH=null;
async function torch(){
  if(TORCH&&TORCH.track.readyState==='live')return TORCH;
  const md=navigator.mediaDevices;if(!md||!md.getUserMedia)return null;
  const tryCam=async c=>{let st;try{st=await md.getUserMedia({video:c,audio:false})}catch(e){if(e&&e.name==='NotAllowedError')throw e;return null}
    const tr=st.getVideoTracks()[0],caps=()=>{try{return tr.getCapabilities?tr.getCapabilities():{}}catch(e){return{}}};
    if(!caps().torch)await new Promise(r=>setTimeout(r,350));
    if(caps().torch)return{st,track:tr};st.getTracks().forEach(x=>x.stop());return null};
  let r=await tryCam({facingMode:{ideal:'environment'}});
  if(!r){let ds=[];try{ds=(await md.enumerateDevices()).filter(d=>d.kind==='videoinput')}catch(e){}for(const d of ds.slice(0,4)){r=await tryCam({deviceId:{exact:d.deviceId}});if(r)break}}
  return TORCH=r;
}
const torchOn=on=>TORCH?TORCH.track.applyConstraints({advanced:[{torch:on}]}).then(()=>true,()=>false):Promise.resolve(false);
function torchEnd(){if(TORCH){const t=TORCH;TORCH=null;t.track.applyConstraints({advanced:[{torch:false}]}).catch(()=>{}).finally(()=>t.st.getTracks().forEach(x=>x.stop()))}}
function morse(on,off){let i=0,t;const run=()=>{const v=MORSE[i%MORSE.length];if(v)on();else off();i++;t=setTimeout(()=>{if(v)off();run()},(v||1)*250)};run();return()=>{clearTimeout(t);off()}}

/* Métronome RCP réutilisable (outil et fiche Arrêt cardiaque) : renvoie la fonction d'arrêt */
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const put=(id,v,h)=>{const e=$(id);if(e&&e[h?'innerHTML':'textContent']!==v)e[h?'innerHTML':'textContent']=v};
function cpr(el,onStart){
  const t=T.t;
  el.innerHTML=`<div class="beat${onStart?' sm':''}" id="bt"><div><strong id="bn">0</strong><div id="bl">${t.comp}</div></div></div><div class="row" style="justify-content:center"><button class="btn main" id="b1" type="button">${t.start}</button><label class="btn" style="gap:8px" for="b2"><input type="checkbox" id="b2" style="width:22px;height:22px"> ${t.cycle}</label></div><p style="text-align:center;margin:0" id="bc">${t.elapsed} : 0:00</p><p class="status jswap" id="bw" role="status"></p>`;
  let iv=null,n=0,t0=0,pause=0;
  const stop=()=>{clearInterval(iv);iv=null;const b=$('b1');if(b){b.textContent=t.start;b.classList.add('main')}put('bw','')};
  $('b1').onclick=()=>{if(iv)return stop();n=0;t0=Date.now();pause=0;$('b1').textContent=t.stop;$('b1').classList.remove('main');beep('tick');if(onStart)onStart();
    iv=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);put('bc',`${t.elapsed} : ${mmss(s)}`);put('bw',s>=120&&s%120<20?T.J.swap:'');
      if(pause>0){pause--;return}
      n++;
      if($('b2').checked&&n>30){n=0;pause=8;$('bn').textContent='2';$('bl').textContent=t.breaths;$('bt').classList.remove('hit');beep('breath');return}
      $('bn').textContent=n;$('bl').textContent=t.comp;beep('tick');
      const b=$('bt');b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),140)},545)};
  return stop;
}
/* Heures pour les secours : boutons qui notent l'heure, minuteurs (crise, refroidissement), rythme RCP */
const JR={'arret-cardiaque':{cpr:1,ev:['found','call','cpr','aed','shock','breathes']},diabete:{sug:15,ev:['onset','sugar','call','uncons']},noyade:{cpr:2,ev:['water','call','cpr','aed','breathes','pls']},infarctus:{ev:['onset','call','med']},respiration:{ev:['onset','inh','call']},etouffement:{cpr:2,ev:['onset','call','out','uncons']},hemorragie:{ev:['press','tq','call']},brulure:{cool:20,ev:['onset','cool','call']},avc:{ev:['onset','call']},inconscient:{cpr:2,ev:['found','pls','call','check']},convulsions:{sz:1,ev:['call']},allergie:{ev:['onset','adr','call']},traumatisme:{ev:['fall','call','rega']},electrisation:{cpr:2,ev:['power','call','cpr']},intoxication:{ev:['ingest','tox','call']},monoxyde:{ev:['evac','call']}};
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const since=ms=>{const s=Math.max(0,Math.floor(ms/1000));return s<60?s+' s':s<3600?Math.floor(s/60)+' min':Math.floor(s/3600)+' h '+String(Math.floor(s%3600/60)).padStart(2,'0')};
const CLK='<svg class="g" width="26" height="26" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="17"/><path d="M24 16v10l7 5M19 5h10"/></svg>';
function journal(el,id){
  const J=T.J,cf=JR[id],key='sos.log.'+id;
  let log=ld(key,[]);if(!Array.isArray(log))log=[];
  log=log.filter(e=>e&&J.ev[e.k]&&typeof e.t==='number');
  if(log.length&&Date.now()-Math.max(...log.map(e=>e.t))>12*3600e3){log=[];localStorage.removeItem(key)}
  const save=()=>sv(key,log);
  let stopCpr=()=>{},armed=false,szB=false,coolB=false;
  /* Minuteur après un geste : refroidissement d'une brûlure (20 min), contrôle après le sucre (15 min) */
  const TM=cf.cool?{k:'cool',m:cf.cool,l:J.coolLeft,d:J.coolDone}:cf.sug?{k:'sugar',m:cf.sug,l:J.sugLeft,d:J.sugDone}:null;
  el.innerHTML=`<h3 class="jh">${CLK}<span>${J.jt}</span></h3>${cf.cpr?'<div class="jcpr" id="jcpr"></div>':''}${cf.sz?'<button class="btn jsz" id="jsz" type="button"></button><p class="jbig" id="jszt"></p>':''}${TM?'<p class="jbig" id="jcool"></p>':''}<p class="jalert" id="jal" role="alert"></p><div class="jb" id="jb">${cf.ev.map(k=>`<button type="button" class="jbtn" data-k="${k}"><span aria-hidden="true">+</span>${J.ev[k]}</button>`).join('')}</div><ol class="jl" id="jl"></ol><div class="row"><button class="btn sm" id="ju" type="button">${J.undo}</button><button class="btn sm" id="jx" type="button">${J.clear}</button></div><p class="hint">${J.jtxt}</p>`;
  const szRun=()=>{for(let i=log.length-1;i>=0;i--){if(log[i].k==='sze')return null;if(log[i].k==='szs')return log[i]}return null};
  const upd=()=>{
    const now=Date.now();let al='';
    el.querySelectorAll('[data-ago]').forEach(x=>{const v=J.ago.replace('{d}',since(now-+x.dataset.ago));if(x.textContent!==v)x.textContent=v});
    if(cf.sz){const r=szRun(),b=$('jsz'),s=r?Math.floor((now-r.t)/1000):0;
      put('jsz',r?J.ev.sze:J.ev.szs);b.classList.toggle('main',!r);b.classList.toggle('live',!!r);
      put('jszt',r?`${J.szRun} <b>${mmss(s)}</b>`:'',1);
      if(r&&s>=300){al=J.szLong;if(!szB){szB=true;beep('breath')}}else szB=false}
    if(TM){const c=[...log].reverse().find(e=>e.k===TM.k);let h='';
      if(c){const left=TM.m*60-Math.floor((now-c.t)/1000);h=left>0?`${TM.l} <b>${mmss(left)}</b>`:TM.d;
        if(left<=0&&left>-3&&!coolB){coolB=true;beep('breath')}if(left>0)coolB=false}
      put('jcool',h,1)}
    put('jal',al);
  };
  const list=()=>{
    const rows=log.map((e,i)=>({...e,i})).sort((a,b)=>a.t-b.t);
    $('jl').innerHTML=rows.length?rows.map(e=>`<li><input type="time" data-i="${e.i}" value="${hm(e.t)}" aria-label="${J.edit} : ${J.ev[e.k]}"><span><b>${J.ev[e.k]}${e.d?` <small>(${J.dur} ${mmss(Math.round(e.d/1000))})</small>`:''}</b><small data-ago="${e.t}"></small></span></li>`).join(''):`<li class="jempty">${J.empty}</li>`;
    $('ju').disabled=$('jx').disabled=!log.length;
    if(armed){armed=false;$('jx').textContent=J.clear}
    upd();
  };
  const add=(k,x)=>{log.push({k,t:Date.now(),...x});save();list();try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}};
  const onCpr=()=>{if(!log.some(e=>e.k==='cpr'))add('cpr')};
  if(cf.cpr===1)stopCpr=cpr($('jcpr'),onCpr);
  else if(cf.cpr===2){$('jcpr').innerHTML=`<button class="btn" id="jco" type="button">${J.cprT}</button>`;$('jco').onclick=()=>{stopCpr=cpr($('jcpr'),onCpr);$('b1').click();$('b1').focus()}}
  $('jb').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;add(b.dataset.k);b.classList.add('done');setTimeout(()=>b.classList.remove('done'),700)};
  if(cf.sz)$('jsz').onclick=()=>{const r=szRun();if(r)add('sze',{d:Date.now()-r.t});else add('szs')};
  $('jl').onchange=e=>{const i=e.target.dataset.i;if(i==null||!log[i]||!/^\d\d:\d\d/.test(e.target.value))return;
    const[h,m]=e.target.value.split(':').map(Number),d=new Date();d.setHours(h,m,0,0);if(d.getTime()>Date.now()+60e3)d.setDate(d.getDate()-1);
    log[i].t=d.getTime();save();list()};
  $('ju').onclick=()=>{log.pop();save();list()};
  $('jx').onclick=()=>{if(!armed){armed=true;$('jx').textContent=J.clearOk;return}log=[];localStorage.removeItem(key);list()};
  list();const iv=setInterval(upd,1000);
  return()=>{clearInterval(iv);stopCpr()};
}

/* Fiche santé : champs par section */
const FS=[['id',['nom','naissance','adresse','langues']],['sante',['sang','poids','taille','allergies','traitements','antecedents','implants','vaccins','directives','donneur']],['ass',['assurance','assure']],['med',['medecin']],['cont',['contact1','contact2']],['autres',['notes']]];
const KEYS=FS.flatMap(s=>s[1]);
const WIDE=['adresse','allergies','traitements','antecedents','implants','vaccins','notes'];
const idb=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('secours-os',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const tx=async(mode,fn)=>{const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('docs',mode),o=fn(t.objectStore('docs'));t.oncomplete=()=>res(o&&o.result);t.onerror=()=>rej(t.error)})};
/* Coffre chiffré de la fiche : AES-GCM 256 bits, clé tirée du code par PBKDF2-SHA256 (600 000 tours).
   La clé n'est jamais enregistrée : elle ne vit qu'en mémoire tant que la fiche est ouverte. */
const CR=window.crypto&&crypto.subtle&&window.isSecureContext!==false?crypto.subtle:null,ITER=600000,LOCKMS=5*60e3;
const PUB=['sang','allergies','traitements','antecedents','implants','contact1','contact2'];
const b64=u=>{u=new Uint8Array(u);let x='';for(let i=0;i<u.length;i+=32768)x+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(x)};
const unb64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function derive(code,salt,iter){const base=await CR.importKey('raw',new TextEncoder().encode(code.normalize('NFC')),'PBKDF2',false,['deriveKey']);return CR.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const enc=async(key,buf)=>{const iv=rnd(12);return{iv,ct:await CR.encrypt({name:'AES-GCM',iv},key,buf)}};
const dec=(key,iv,ct)=>CR.decrypt({name:'AES-GCM',iv},key,ct);
let ITR=ITER,KEY=null,SALT=null,DATA=null,LT=null,LAST=0,WQ=Promise.resolve(),ON_LOCK=null;
const vault=()=>{const v=ld('sos.vault',null);return v&&v.ct&&v.iv&&v.salt?v:null};
async function writeVault(key,salt,json,iter=ITER){const{iv,ct}=await enc(key,new TextEncoder().encode(json));localStorage.setItem('sos.vault',JSON.stringify({v:1,alg:'AES-GCM-256/PBKDF2-SHA256',iter,salt:b64(salt),iv:b64(iv),ct:b64(ct)}))}
/* Infos visibles sans code : seulement les champs cochés (DATA.pub = liste), copiés en clair dans sos.pub */
let PUBMIG=false;
const pubList=p=>Array.isArray(p)?PUB.filter(k=>p.includes(k)):[];
function pubSync(){try{const o={};if(DATA)pubList(DATA.pub).forEach(k=>{const x=(DATA.f[k]||'').trim();if(x)o[k]=x});if(Object.keys(o).length)sv('sos.pub',o);else localStorage.removeItem('sos.pub')}catch(e){}}
function persist(){if(!KEY)return WQ;touch();pubSync();const k=KEY,sl=SALT,it=ITR,j=JSON.stringify(DATA);return WQ=WQ.then(()=>writeVault(k,sl,j,it)).catch(()=>{})}
function touch(){LAST=Date.now();clearTimeout(LT);LT=setTimeout(autoLock,LOCKMS)}
/* URL des photos déchiffrées : libérées à la fermeture de la visionneuse, au changement d'onglet et au verrouillage */
let PURLS=[],VURL=null;
function viewerClose(){const w=$('viewer');if(w){w.hidden=true;$('vimg').removeAttribute('src')}if(VURL){URL.revokeObjectURL(VURL);VURL=null}}
function freeThumbs(){PURLS.forEach(u=>URL.revokeObjectURL(u));PURLS=[];document.querySelectorAll('section.docs').forEach(x=>x.remove())}
function freePhotos(){viewerClose();freeThumbs()}
function lockNow(){KEY=null;SALT=null;DATA=null;clearTimeout(LT);freePhotos()}
function autoLock(){if(!KEY)return;lockNow();if(ON_LOCK)ON_LOCK()}
/* Demande au navigateur de garder la fiche même quand le téléphone manque de place (il peut refuser) */
function keep(){try{const s=navigator.storage;if(s&&s.persist&&s.persisted)s.persisted().then(p=>p||s.persist()).catch(()=>{})}catch(e){}}
async function unlockV(code){
  const v=vault();if(!v)return false;
  const salt=unb64(v.salt),key=await derive(code,salt,v.iter||ITER);
  let pt;try{pt=await dec(key,unb64(v.iv),unb64(v.ct))}catch(e){return false}
  const d=JSON.parse(new TextDecoder().decode(pt));
  /* Ancienne option unique (pub:true) : les 7 champs restent cochés, avec un message */
  const old=d&&d.pub===true;PUBMIG=old;
  KEY=key;SALT=salt;ITR=v.iter||ITER;DATA={f:d&&typeof d.f==='object'&&d.f?d.f:{},pub:old?PUB.slice():pubList(d&&d.pub)};touch();
  await migrateDocs();keep();return true;
}
async function createV(code){
  const salt=rnd(16),key=await derive(code,salt,ITER),old=ld('sos.fiche',{});
  const f={};KEYS.forEach(k=>{if(typeof old[k]==='string'&&old[k].trim())f[k]=old[k]});
  await writeVault(key,salt,JSON.stringify({f,pub:[]}));
  KEY=key;SALT=salt;ITR=ITER;DATA={f,pub:[]};touch();pubSync();
  await migrateDocs();keep();
  localStorage.removeItem('sos.fiche');
}
async function rekey(code){
  await WQ;const salt=rnd(16),nk=await derive(code,salt,ITER),recs=[];
  for(const d of await docsRaw())if(d.ct){try{const{iv,ct}=await enc(nk,await dec(KEY,d.iv,d.ct));recs.push({...d,iv,ct})}catch(e){}}
  if(recs.length)await tx('readwrite',st=>{recs.forEach(r=>st.put(r))});
  await writeVault(nk,salt,JSON.stringify(DATA));KEY=nk;SALT=salt;ITR=ITER;touch();
}
async function wipe(){lockNow();['sos.vault','sos.pub','sos.fails','sos.fiche'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});try{await tx('readwrite',st=>{st.clear()})}catch(e){}}
/* Documents scannés : chiffrés avec la même clé dans IndexedDB, sur l'appareil seulement */
const docsRaw=()=>tx('readonly',st=>st.getAll()).catch(()=>[]);
async function docsAll(){if(!KEY)return[];const out=[];for(const d of await docsRaw()){if(!d.ct)continue;try{out.push({id:d.id,blob:new Blob([await dec(KEY,d.iv,d.ct)],{type:d.type||'image/jpeg'})})}catch(e){}}return out}
async function docsAdd(bl){if(!KEY)return;const n=Date.now(),recs=[];for(const[i,b]of bl.entries()){const{iv,ct}=await enc(KEY,await b.arrayBuffer());recs.push({id:n+'-'+i,iv,ct,type:b.type||'image/jpeg',added:n})}touch();return tx('readwrite',st=>{recs.forEach(r=>st.put(r))})}
const docsDel=id=>tx('readwrite',st=>st.delete(id));
async function migrateDocs(){const recs=[];for(const d of await docsRaw())if(d.blob){const{iv,ct}=await enc(KEY,await d.blob.arrayBuffer());recs.push({id:d.id,iv,ct,type:d.blob.type||'image/jpeg',added:d.added})}if(recs.length)await tx('readwrite',st=>{recs.forEach(r=>st.put(r))})}
/* Carte à montrer aux secours (fiche complète, ou infos vitales visibles sans code) */
function cardHTML(v,pub){
  const F=T.F,e=k=>esc((v[k]||'').trim());
  const call=k=>{const x=(v[k]||'').match(/\+?\d[\d\s./-]{6,}\d/);return x?`<a class="mini" data-l="${e(k)}" href="tel:${x[0].replace(/[^\d+]/g,'')}">${F.call}</a>`:''};
  const skip=['nom','naissance','langues','sang','allergies','contact1','contact2','medecin'];
  const rows=KEYS.filter(k=>!skip.includes(k)&&e(k)).map(k=>`<div><dt>${F.f[k]}</dt><dd>${e(k)}</dd></div>`).join('');
  const ppl=['contact1','contact2','medecin'].filter(k=>e(k)).map(k=>`<div><span><small>${F.f[k]}</small>${e(k)}</span>${call(k)}</div>`).join('');
  return`<article class="card${pub?' pubc':''}"><header><span>${pub?T.Z.pubTitle:F.show}</span>${pub?'':`<h4>${e('nom')||'—'}</h4><p>${[e('naissance'),e('langues')].filter(Boolean).join(' · ')}</p>`}${e('sang')?`<div class="blood"><small>${F.f.sang}</small><b>${e('sang')}</b></div>`:''}</header>${e('allergies')?`<div class="alert"><small>${F.f.allergies}</small><p>${e('allergies')}</p></div>`:''}${rows?`<dl>${rows}</dl>`:''}${ppl?`<div class="ct">${ppl}</div>`:''}</article>`;
}
const LOCKI='<svg class="g" width="24" height="24" viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="21" width="30" height="21" rx="4"/><path d="M16 21v-6a8 8 0 0 1 16 0v6"/></svg>';
/* iPhone, appli pas installée : Safari peut effacer la fiche après 7 jours sans visite -> comment installer */
const iosKeep=()=>{if(!IOS||standalone()||window.claude)return'';const K=T.KEEP;return`<div class="keep"><h4>${K.t}</h4><p>${K.why}</p><ol>${K.st.map(x=>`<li>${x}</li>`).join('')}</ol><p class="hint">${K.note}</p></div>`};
const secInfo=()=>`<details class="sec"><summary>${T.Z.secT}</summary><ul>${T.Z.secInfo.map(x=>`<li>${x}</li>`).join('')}</ul><button class="lnk" type="button" data-open="confidentialite">${T.apps.confidentialite.n} →</button></details>`;
async function shrink(file,max=1600){
  let img;try{img=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){img=await new Promise((res,rej)=>{const i=new Image();const u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);res(i)};i.onerror=e=>{URL.revokeObjectURL(u);rej(e)};i.src=u})}
  const sc=Math.min(1,max/Math.max(img.width,img.height)),cv=document.createElement('canvas');
  cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
  return new Promise(r=>cv.toBlob(r,'image/jpeg',.85))}
/* Bilan rapide : réagit ? respire ? saigne ? -> ce qu'il faut faire tout de suite */
let BA={a:{},h:[],t:0,g:'a'};
const BRES={arret:['k3','arret-cardiaque',['arret-cardiaque','hemorragie']],plsSang:['k3','hemorragie',['hemorragie','inconscient','arret-cardiaque']],pls:['k2','inconscient',['inconscient','arret-cardiaque']],
  respSang:['k3','hemorragie',['hemorragie','respiration','etouffement']],resp:['k2','respiration',['respiration','etouffement','allergie']],sang:['k3','hemorragie',['hemorragie','traumatisme']],ok:['k1',null,['infarctus','avc','traumatisme','inconscient']]};
const TOOLS={
bilan(el){
  const B=T.B;if(Date.now()-BA.t>15*60e3)BA={a:{},h:[],t:0,g:'a'};
  let stopJ=()=>{};
  const a=()=>BA.a;
  const next=x=>x.c==null?'c':x.r==null?'r':(x.c===0&&x.r===0)?'':x.s==null?'s':'';
  const res=x=>x.c===0?(x.r===0?'arret':x.s?'plsSang':'pls'):x.r?(x.s?'sang':'ok'):(x.s?'respSang':'resp');
  const chips=x=>`<div class="bsum">${BA.h.map(k=>`<span>${k==='r'&&!x.r?(x.c?B.a.r0c:B.a.r0u):B.a[k+x[k]]}</span>`).join('')}</div>`;
  const go=()=>{const h=$('bqt');if(h)h.focus()};
  /* textes selon l'âge : B.V.e / B.V.b remplacent les textes adultes qui changent */
  const V=()=>B.V&&B.V[BA.g]||{};
  const rx=c=>({...B.R[c],...(V().R&&V().R[c]||{})});
  const stl=st=>st.map(s=>{const[t,d]=s.split('|');return`<li><div><b>${t}</b><span>${d}</span></div></li>`}).join('');
  const render=()=>{
    stopJ();stopJ=()=>{};
    const x=a(),k=next(x),v=V();
    if(k){
      /* Questions et aides : version Enfant ou Bébé si elle existe (B.V), sinon celle des adultes */
      const u=x.c===0,Q=n=>v[n]??B[n],q={c:[Q('q1'),Q('h1'),Q('y1'),Q('n1')],r:[Q('q2'),Q(u?'h2u':'h2c'),Q('y2'),Q(u?'n2u':'n2c')],s:[Q('q3'),Q('h3'),Q('y3'),Q('n3')]}[k];
      el.innerHTML=ageTabs(BA.g,'bqt')+`<div class="bq">${k==='c'?`<p class="bsafe">${B.safe}</p>`:''}<p class="bstep">${B.step.replace('{n}',BA.h.length+1)}</p><h3 id="bqt" tabindex="-1">${q[0]}</h3><p class="bhelp">${q[1]}</p><div class="bans" id="bans"><button class="bbtn" type="button" data-v="1">${q[2]}</button><button class="bbtn" type="button" data-v="0">${q[3]}</button></div>${BA.h.length?chips(x)+`<button class="btn sm" id="bback" type="button">← ${B.back}</button>`:''}</div>`;
      $('bans').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;x[k]=+b.dataset.v;BA.h.push(k);BA.t=Date.now();render();go()};
    }else{
      const c=res(x),X=rx(c),[lv,jid,links]=BRES[c];
      el.innerHTML=ageTabs(BA.g,'bst')+`<div class="bres">${chips(x)}<h3 class="bt ${lv}" id="bqt" tabindex="-1">${X.t}</h3><a class="rcall hot" href="${tel(R.samu)}"><span>${T.nums[R.samu][0]}</span><strong>${R.samu}</strong></a><ol class="steps" id="bst">${stl(X.st)}</ol><p class="tip" id="bx"${X.x?'':' hidden'}>${X.x||''}</p>${c==='ok'?`<button class="btn main" id="bfind" type="button">${B.find}</button>`:''}${jid?'<section class="jr" id="jr"></section>':''}<h3>${B.more}</h3><div class="blinks" id="blinks">${[...links,'passer-alerte'].map(id=>`<button class="btn" type="button" data-go="${id}">${T.apps[id].n} →</button>`).join('')}</div><div class="row"><button class="btn sm" id="bback" type="button">← ${B.back}</button><button class="btn sm" id="bagain" type="button">${B.again}</button></div></div>`;
      if(jid)stopJ=journal($('jr'),jid);
      $('blinks').onclick=e=>{const b=e.target.closest('[data-go]');if(b)open(b.dataset.go,true,BA.g)};
      $('bagain').onclick=()=>{BA={a:{},h:[],t:Date.now(),g:BA.g};render();go()};
      if(c==='ok')$('bfind').onclick=()=>{close();setTimeout(()=>{const q=$('q');q.scrollIntoView({block:'center'});q.focus()},60)};
    }
    if($('bback'))$('bback').onclick=()=>{const k=BA.h.pop();delete a()[k];render();go()};
    /* changer d'âge : sur une question, on refait l'écran ; sur le résultat, seules les consignes changent (le rythme RCP continue) */
    ageNav(el.querySelector('.age'),g=>{BA.g=g;BA.t=Date.now();
      if(next(a())){render();el.querySelector('.age [aria-selected=true]').focus()}
      else{const X=rx(res(a()));$('bst').innerHTML=stl(X.st);$('bx').innerHTML=X.x||'';$('bx').hidden=!X.x}});
  };
  render();
  stopTool=()=>stopJ();
},
numeros(el){
  el.innerHTML=`<div class="nums">${NUM.map(n=>`<a href="${tel(n)}"><strong>${n}</strong><div><b>${T.nums[n][0]}</b><span>${T.nums[n][1]}</span></div></a>`).join('')}</div><p class="tip">${T.t.numTip}</p>`;
},
lampe(el){
  const t=T.t,Q=T.Q;
  el.innerHTML=`<div class="row"><button class="btn main" id="l1" type="button">${Q.fl}</button><button class="btn" id="l2" type="button">${Q.sos}</button><button class="btn" id="l3" type="button">${Q.scr}</button></div><p class="status" id="lst" role="status"></p><p>${Q.txt}</p><p class="hint">${Q.perm}</p><p class="tip">${t.lampTip}</p>`;
  const f=$('flash');let stop=()=>{},mode='';
  const st=x=>txt('lst',x);
  const mark=()=>{$('l1')&&($('l1').textContent=mode==='on'?Q.off:Q.fl);$('l1')?.classList.toggle('on',mode==='on');$('l2')?.classList.toggle('on',mode==='sos')};
  const show=x=>{txt('flashT',x);txt('flashP',t.flashTxt);txt('flashX',t.flashOff);f.classList.add('on');try{document.documentElement.requestFullscreen?.().catch(()=>{})}catch(e){}$('flashX').focus()};
  const off=()=>{stop();stop=()=>{};torchOn(false);mode='';mark();st('')};
  const screen=(sos,why)=>{off();if(why)st(why);f.classList.remove('dark');if(sos){show(t.flashSos);stop=morse(()=>f.classList.remove('dark'),()=>f.classList.add('dark'))}else show(t.flashOn)};
  let busy=false,alive=true;
  const go=async sos=>{
    if(busy)return;
    if(mode===(sos?'sos':'on')){off();torchEnd();return}
    off();st(Q.busy);busy=true;let tr=null,why=Q.no;
    try{tr=await torch()}catch(e){why=Q.denied}
    const ok=!!tr&&await torchOn(true);busy=false;
    if(!alive){torchEnd();return}
    if(!ok){torchEnd();return screen(sos,why)}
    st(sos?Q.sosOn:Q.on);mode=sos?'sos':'on';mark();
    if(sos)stop=morse(()=>torchOn(true),()=>torchOn(false));
  };
  $('l1').onclick=()=>go(false);$('l2').onclick=()=>go(true);$('l3').onclick=()=>screen(false);
  $('flashX').onclick=()=>{stop();stop=()=>{};f.classList.remove('on','dark');try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}$('l1')?.focus()};
  stopTool=()=>{alive=false;off();torchEnd();f.classList.remove('on','dark')};
},
sirene(el){
  const t=T.t;
  el.innerHTML=`<div class="row"><button class="btn main" id="s1" type="button">${t.s1}</button><button class="btn" id="s2" type="button">${t.s2}</button><button class="btn" id="s0" type="button">${t.s0}</button></div><p class="status" id="sst" role="status"></p><p>${t.sirTxt}</p><p class="tip">${t.sirTip}</p>`;
  const mark=k=>{$('s1')?.classList.toggle('on',k==='siren');$('s2')?.classList.toggle('on',k==='sos')};
  const fail=()=>{stopLoop();mark('');txt('sst',T.F.noSound)};
  const go=k=>{txt('sst','');loop(k,fail);mark(k)};
  $('s1').onclick=()=>go('siren');$('s2').onclick=()=>go('sos');
  const off=()=>{stopLoop();mark('')};
  $('s0').onclick=off;stopTool=off;
},
'rythme-rcp'(el){
  stopTool=cpr(el);el.insertAdjacentHTML('beforeend',`<p>${T.t.rcpTxt}</p>`);
},
fiche(el){
  const F=T.F,Z=T.Z;
  ON_LOCK=()=>{if(el.isConnected&&state.app==='fiche')TOOLS.fiche(el)};
  stopTool=next=>{if(next==='fiche')return;lockNow();ON_LOCK=null;el.innerHTML=''};
  el.onpointerdown=el.onkeydown=()=>{if(KEY)touch()};
  el.onclick=null;
  if(!CR){el.innerHTML=`<p class="status">${Z.noCrypto}</p>`;return}
  /* 1. Première fois : choisir un code (la fiche existante est chiffrée puis effacée en clair) */
  if(!vault()){
    const old=ld('sos.fiche',{}),hasOld=KEYS.some(k=>typeof old[k]==='string'&&old[k].trim());
    el.innerHTML=`<section class="vault"><h3>${LOCKI}<span>${Z.setTitle}</span></h3>${iosKeep()}<p>${Z.setTxt}</p>${hasOld?`<p class="hint">${Z.migrate}</p>`:''}<form class="form vform" id="vs" novalidate><label for="v1">${Z.code}<input id="v1" type="password" autocomplete="new-password" minlength="6" required></label><label for="v2">${Z.code2}<input id="v2" type="password" autocomplete="new-password" required></label><p class="hint">${Z.strong}</p><p class="warn">${Z.noRecover}</p><p class="hint">${Z.pubLater}</p><button class="btn main" id="vgo" type="submit">${LOCKI} ${Z.setBtn}</button><p class="status" id="vst" role="status"></p></form>${secInfo()}</section>`;
    $('vs').onsubmit=async e=>{e.preventDefault();const a=$('v1').value,b=$('v2').value,st=x=>txt('vst',x);
      if(a.length<6){st(Z.tooShort);$('v1').focus();return}if(a!==b){st(Z.mismatch);$('v2').focus();return}
      st(Z.busy);$('vgo').disabled=true;
      try{await createV(a)}catch(x){lockNow();st(Z.err);$('vgo').disabled=false;return}
      TOOLS.fiche(el);el.querySelector('.seg [aria-selected=true]')?.focus()};
    return;
  }
  /* 2. Verrouillée : infos vitales (si choisies) + code */
  if(!KEY){
    const pub=ld('sos.pub',null),hasPub=pub&&typeof pub==='object'&&PUB.some(k=>typeof pub[k]==='string'&&pub[k]);
    el.innerHTML=`${hasPub?cardHTML(pub,1):''}<section class="vault"><h3>${LOCKI}<span>${Z.locked}</span></h3><p>${Z.lockTxt}</p><form class="form vform" id="vu" novalidate><label for="vc">${Z.code1}<input id="vc" type="password" autocomplete="current-password" required></label><button class="btn main" id="vgo" type="submit">${Z.unlock}</button><p class="status" id="vst" role="status"></p></form><button class="lnk" id="vf" type="button">${Z.forgot}</button>${secInfo()}${iosKeep()}</section>`;
    $('vu').onsubmit=async e=>{e.preventDefault();const st=x=>txt('vst',x),c=$('vc').value;if(!c)return $('vc').focus();
      const fl=ld('sos.fails',{n:0,u:0});if(fl.u>Date.now()){st(Z.wait.replace('{s}',Math.ceil((fl.u-Date.now())/1000)));return}
      st(Z.busy);$('vgo').disabled=true;let ok=false;
      try{ok=await unlockV(c)}catch(x){lockNow();st(Z.err);$('vgo').disabled=false;return}
      if(!ok){fl.n++;if(fl.n>=5)fl.u=Date.now()+Math.min(3600,30*2**(fl.n-5))*1000;sv('sos.fails',fl);
        if(!$('vc'))return;$('vgo').disabled=false;$('vc').value='';$('vc').focus();st(fl.u>Date.now()?Z.wait.replace('{s}',Math.ceil((fl.u-Date.now())/1000)):Z.wrong);return}
      localStorage.removeItem('sos.fails');TOOLS.fiche(el)};
    let armed=false;
    $('vf').onclick=async()=>{if(!armed){armed=true;$('vf').textContent=Z.forgotOk;return}await wipe();TOOLS.fiche(el);txt('vst',Z.wiped)};
    return;
  }
  /* 3. Ouverte : carte, saisie, photos de documents */
  const v=DATA.f;let tab=0,msg='';
  if(PUBMIG){PUBMIG=false;msg=Z.pubMig;persist()}
  const has=()=>KEYS.some(k=>(v[k]||'').trim());
  const save=()=>persist();
  const draw=()=>{freePhotos();el.innerHTML=`<div class="vbar"><span>${LOCKI}<small>${Z.secShort}</small></span><button class="btn sm" id="vl" type="button">${Z.lock}</button></div><div class="seg" role="tablist">${F.tabs.map((x,i)=>`<button type="button" role="tab" aria-selected="${i===tab}" data-tab="${i}">${x}</button>`).join('')}</div><div id="fv"></div>${iosKeep()}`;[card,edit,photos][tab]($('fv'))};
  el.onclick=e=>{if(e.target.closest('#vl')){lockNow();TOOLS.fiche(el);$('vc')?.focus();return}const b=e.target.closest('[data-tab]');if(b){tab=+b.dataset.tab;draw();el.querySelector(`.seg [data-tab="${tab}"]`)?.focus()}};
  /* Vue carte, à montrer aux secours */
  function card(c){
    const m=msg?`<p class="status" role="status">${esc(msg)}</p>`:'';msg='';
    if(!has()){c.innerHTML=`${m}<div class="empty"><p>${F.empty}</p><div class="row"><button class="btn main" type="button" data-tab="1">${F.fill}</button><button class="btn" type="button" data-tab="2">${T.P.add}</button></div></div>`;docs(c);return}
    c.innerHTML=m+cardHTML(v);
    docs(c);
  }
  async function docs(c){
    let list=[];try{list=await docsAll()}catch(e){return}
    if(!list.length||!c.isConnected||!KEY)return;
    freeThumbs();
    const s=document.createElement('section');s.className='docs';
    s.innerHTML=`<h3>${F.docs}</h3><div class="thumbs">${list.map((d,i)=>`<div class="th"><button type="button" class="thv" data-i="${i}" aria-label="${F.docs} ${i+1}"><img alt=""></button><button type="button" class="thx" data-d="${i}">${F.del}</button></div>`).join('')}</div>`;
    const urls=list.map(d=>URL.createObjectURL(d.blob));PURLS.push(...urls);
    s.querySelectorAll('img').forEach((im,i)=>im.src=urls[i]);
    s.onclick=async ev=>{const a=ev.target.closest('.thv'),d=ev.target.closest('.thx');
      if(a){viewerClose();VURL=URL.createObjectURL(list[+a.dataset.i].blob);$('vimg').src=VURL;txt('vx',F.close);$('viewer').hidden=false;$('vx').focus()}
      if(d){if(d.dataset.ok){await docsDel(list[+d.dataset.d].id).catch(()=>{});draw()}else{d.dataset.ok=1;d.textContent=F.delOk}}};
    c.appendChild(s);
  }
  /* Saisie à la main */
  function edit(c){
    c.innerHTML=`<p class="hint">${Z.saved}</p><form class="form" id="ff">${FS.map(([s,ks])=>`<fieldset><legend>${F.sec[s]}</legend><div class="fg">${ks.map(k=>{const w=WIDE.includes(k);return`<label class="${w?'w':''}" for="f-${k}">${F.f[k]}${w?`<textarea id="f-${k}" rows="2"></textarea>`:`<input id="f-${k}" type="text" autocomplete="off">`}</label>`}).join('')}</div></fieldset>`).join('')}</form>
    <fieldset class="form pubf" id="pf"><legend>${Z.pubT}</legend><p class="hint">${Z.pubIntro}</p><p class="pubnow" id="pnow"></p><div class="pubbox">${PUB.map(k=>`<label class="opt" for="p-${k}"><input type="checkbox" id="p-${k}" data-k="${k}"> ${F.f[k]}</label>`).join('')}</div><div class="pubprev" id="pprev" hidden></div><p class="status" id="pst" role="status"></p></fieldset>
    <fieldset class="form"><legend>${Z.secT}</legend>
    <form class="vform" id="vk" novalidate><h4>${Z.chg}</h4><label for="k1">${Z.code}<input id="k1" type="password" autocomplete="new-password" required></label><label for="k2">${Z.code2}<input id="k2" type="password" autocomplete="new-password" required></label><p class="hint">${Z.strong}</p><button class="btn" id="kgo" type="submit">${Z.chg}</button><p class="status" id="kst" role="status"></p></form>${secInfo()}</fieldset>
    <div class="row"><button class="btn" id="fx" type="button">${T.t.ficheClear}</button></div>`;
    KEYS.forEach(k=>{$('f-'+k).value=v[k]||''});
    $('ff').onsubmit=e=>e.preventDefault();
    $('ff').oninput=e=>{v[e.target.id.slice(2)]=e.target.value;save();if(!$('pprev').hidden)prev()};
    const sel=()=>PUB.filter(k=>$('p-'+k).checked),same=(a,b)=>a.length===b.length&&a.every(k=>b.includes(k));
    const boxes=()=>PUB.forEach(k=>{$('p-'+k).checked=DATA.pub.includes(k)});
    const now=()=>txt('pnow',DATA.pub.length?Z.pubNow.replace('{l}',DATA.pub.map(k=>F.f[k]).join(', ')):Z.pubNone);
    const prev=()=>{const s=sel(),b=$('pprev');if(same(s,DATA.pub)){b.hidden=true;b.innerHTML='';return}
      b.innerHTML=(s.length?`<p class="warn">${Z.pubWarn}</p><ul>${s.map(k=>{const x=(v[k]||'').trim();return`<li><b>${F.f[k]}</b>${x?esc(x):`<i>${Z.pubEmpty}</i>`}</li>`}).join('')}</ul>`:`<p class="warn">${Z.pubWarnNone}</p>`)+`<div class="row"><button class="btn main" id="pok" type="button">${Z.pubOk}</button><button class="btn" id="pno" type="button">${Z.pubNo}</button></div>`;
      b.hidden=false;
      $('pok').onclick=()=>{DATA.pub=s;save();b.hidden=true;b.innerHTML='';now();txt('pst',Z.pubDone)};
      $('pno').onclick=()=>{boxes();b.hidden=true;b.innerHTML='';txt('pst','')}};
    $('pf').onchange=e=>{if(e.target.dataset.k){txt('pst','');prev()}};
    boxes();now();
    $('vk').onsubmit=async e=>{e.preventDefault();const a=$('k1').value,b=$('k2').value,st=x=>txt('kst',x);
      if(a.length<6){st(Z.tooShort);return}if(a!==b){st(Z.mismatch);return}
      st(Z.busy);$('kgo').disabled=true;
      try{await rekey(a);$('k1').value=$('k2').value='';st(Z.chgOk)}catch(x){st(Z.err)}
      if($('kgo'))$('kgo').disabled=false};
    let armed=false;$('fx').onclick=()=>{if(!armed){armed=true;$('fx').textContent=T.t.ficheConfirm;return}KEYS.forEach(k=>{$('f-'+k).value='';delete v[k]});save();armed=false;$('fx').textContent=T.t.ficheDone};
  }
  /* Photos de documents : chiffrées sur l'appareil, jamais envoyées */
  function photos(c){
    const P=T.P,m=msg?`<p class="status" role="status">${esc(msg)}</p>`:'';msg='';
    c.innerHTML=`<p>${P.txt}</p><div class="row"><label class="btn main file">${F.photo}<input id="sc1" type="file" accept="image/*" capture="environment"></label><label class="btn file">${F.pick}<input id="sc2" type="file" accept="image/*" multiple></label></div><p class="status" id="sst" role="status"></p>${m}`;
    const add=async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;txt('sst',Z.busy);const bl=[];
      for(const f of fs){try{const b=await shrink(f);if(b)bl.push(b)}catch(x){}}
      try{if(!bl.length)throw 0;await docsAdd(bl);msg=P.added}catch(x){msg=Z.err}
      if(c.isConnected)photos(c)};
    $('sc1').onchange=add;$('sc2').onchange=add;
    docs(c);
  }
  draw();
},
applis(el){
  const A=T.AP,L0=lang;
  el.innerHTML=`<p class="tip">${A.intro}</p><div class="apl">${LINKS.map(([k,u])=>{const[t,d]=A.l[k],url=u&&(typeof u==='string'?u:u[L0]||u.fr),host=url&&new URL(url).hostname.replace(/^www\./,'');
    return`<section><h4>${t}</h4><p>${d}</p>${url?`<a class="btn sm" href="${url}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${A.open} ${host} ↗</a>`:''}</section>`}).join('')}</div>`;
},
confidentialite(el){
  el.innerHTML=`<div class="pvl">${T.PV.map(x=>{const[t,d]=x.split('|');return`<section><h4>${t}</h4><p>${d}</p></section>`}).join('')}</div>`;
},
motivation(el){
  const M=T.M;
  el.innerHTML=`<blockquote class="motq">${M.q}</blockquote><h3>${M.act}</h3><div class="row"><button class="btn main" type="button" data-go="bilan">${T.apps.bilan.n} →</button><button class="btn" type="button" data-go="rythme-rcp">${T.apps['rythme-rcp'].n} →</button></div><p class="tip">${M.course}</p>`;
  el.querySelector('.row').onclick=e=>{const b=e.target.closest('[data-go]');if(b)open(b.dataset.go)};
},
kit(el){
  const t=T.t,done=new Set(ld('sos.kit',[]));
  const bar=()=>{$('kp').style.width=Math.round(done.size/T.kit.length*100)+'%';$('kt').textContent=t.kitDone.replace('{a}',done.size).replace('{b}',T.kit.length)};
  el.innerHTML=`<p class="big" id="kt"></p><div class="prog"><i id="kp"></i></div><div class="check" id="kl">${T.kit.map((x,i)=>`<label for="k-${i}"><input type="checkbox" id="k-${i}"${done.has(i)?' checked':''}>${x}</label>`).join('')}</div><p class="tip">${t.kitTip}</p>`;
  $('kl').onchange=e=>{const i=+e.target.id.slice(2);e.target.checked?done.add(i):done.delete(i);sv('sos.kit',[...done]);bar()};
  bar();
}};

/* ---------- Démarrage ---------- */
function start(d){
  $('geoB').onclick=geoStart;
  $('geoO').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;
    if(b.dataset.g==='again'){GEO.p=null;geoStart();return}
    const t=geoText(),done=()=>{b.textContent=T.GEO.copied;setTimeout(()=>{b.textContent=T.GEO.copy},1600)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>{});});
  if(window.ResizeObserver)new ResizeObserver(()=>paintBg()).observe($('home'));
  if(d&&typeof d.q==='string'){state.q=d.q;$('q').value=d.q}
  applyLang();
  $('fcard').onclick=()=>open('fiche');$('bilB').onclick=()=>{BA={a:{},h:[],t:0,g:'a'};open('bilan')};$('qm').onclick=dictate;
  $('q').addEventListener('input',e=>{state.q=e.target.value;home()});
  $('q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('q').blur()}});
  $('qx').onclick=()=>{state.q='';$('q').value='';home();$('q').focus()};
  $('folders').addEventListener('click',e=>{const b=e.target.closest('.app');if(b)open(b.dataset.id)});
  const pick=e=>{const c=e.target.closest('[data-ex]');if(!c)return false;state.q=c.dataset.ex;$('q').value=state.q;home();$('res').scrollIntoView({block:'nearest',behavior:'smooth'});$('res').querySelector('.ri')?.focus({preventScroll:true});return true};
  $('qex').addEventListener('click',pick);
  $('res').addEventListener('click',e=>{if(pick(e))return;const b=e.target.closest('.ri');if(b)open(b.dataset.id,true,b.dataset.age)});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="tel:"]');if(!a||a.id==='cgo')return;e.preventDefault();ask(a)},true);
  $('cno').onclick=()=>{$('cfm').hidden=true};
  $('cgo').addEventListener('click',()=>setTimeout(()=>{$('cfm').hidden=true},800));
  $('langs').addEventListener('click',e=>{const b=e.target.closest('button[data-l]');if(!b||b.dataset.l===lang)return;lang=b.dataset.l;sv('sos.lang',lang);applyLang();$('langs').querySelector(`[data-l="${lang}"]`).focus()});
  $('back').onclick=()=>close();
  document.addEventListener('click',e=>{const g=e.target.closest('[data-open]');if(g){e.preventDefault();open(g.dataset.open)}});
  $('vx').onclick=viewerClose;
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('cfm').hidden)$('cno').click();else if(!$('viewer').hidden)$('vx').click();else if($('flash').classList.contains('on'))$('flashX').click();else if(state.app)close()}});
  $('instB').onclick=async()=>{const d=DEFER;if(!d)return;DEFER=null;try{d.prompt();await d.userChoice}catch(e){}inst()};
  $('instX').onclick=()=>{sv('sos.inst',true);inst()};
  if('serviceWorker' in navigator&&!window.claude&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
  addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&KEY&&Date.now()-LAST>LOCKMS)autoLock()});
  if(location.hash)route();else if(d&&d.app)open(d.app);
}
window.claude?.hot?.snapshot(()=>({app:state.app,q:state.q}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
