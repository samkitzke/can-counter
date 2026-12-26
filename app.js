{
// Colors matched to the real cans. color2 = second tone (silver on Original/Sugarfree), fade = gradient can.
const SILVER='#c9ced6';
const DEF_FL=[
 ...['8oz','12oz','16oz','20oz'].map(z=>['ed'+z,'ED '+z,'#1c3f94',0,SILVER]),
 ...['8oz','12oz','16oz','20oz'].map(z=>['sf'+z,'SF '+z,'#4fa8e0',0,SILVER]),
 ['zero12oz','Zero 12oz','#2b2f36',0,SILVER],
 ['peachsf','Peach SF','#f4a98a',1],['peach','Peach','#f4a98a',0],
 ['icedsf','Iced SF','#a8d8f0',1],['iced','Iced','#a8d8f0',0,'#eaf6fc'],
 ['pinksf','Pink SF','#e9418c',1],['pink','Pink','#e9418c',0],
 ['seasf','SeaBlue SF','#00a0b0',1],['sea','SeaBlue','#00a0b0',0],
 ['red','Red','#d0202e',0],['coco','Coco','#f3f1ec',0],['yellow','Yellow','#ffd100',0],['amber','Amber','#f29a1d',0],
 ['apple','Apple','#e5342b',0,'#f7c23a',1],
 ['wintersf','Winter SF','#79a845',1],['winter','Winter','#79a845',0]
].map(([id,name,color,sf,color2,fade])=>({id,name,color,sf:!!sf,...(color2?{color2}:{}),...(fade?{fade:true}:{})}));
const FV=4,STEPS=[1,3,5,6];
const LS='cancounter-app-v1',LS1='__none__';
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const newStore=(name,order)=>({id:nid(),name,order,coolers:[{id:nid(),name:'Cooler 1',counts:{}}]});
const DEF_UI={tmin:false,fmini:false,only:false,autoDl:false,drive:true};
// Sam asked (Dec 19) for Finish to skip the phone download and save to Google Drive instead.
const uiFix=()=>{if(S.ui.dv2)return false;S.ui.autoDl=false;S.ui.drive=true;S.ui.dv2=1;return true};

let S={flavors:DEF_FL,cur:null,stores:[],visits:[]};


const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store=()=>S.stores.find(s=>s.id===S.cur)||S.stores[0];
const sum=c=>S.flavors.reduce((a,f)=>a+(c.counts[f.id]||0),0);
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(_){}};
const clone=o=>JSON.parse(JSON.stringify(o));
const step=()=>STEPS.includes(S.step)?S.step:1;
const I={
 chev:'<svg viewBox="0 0 24 24" class="chev"><path d="M6 9l6 6 6-6"/></svg>',
 dots:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>',
 pen:'<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>',
 up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
 down:'<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
 undo:'<svg viewBox="0 0 24 24"><path d="M4 10h11a5 5 0 010 10H9M4 10l4-4M4 10l4 4"/></svg>',
 trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
 big:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
 eye:'<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 sliders:'<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
 dl:'<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
 drive:'<svg viewBox="0 0 24 24"><path d="M8 3h8l6 11-4 7H6l-4-7z"/><path d="M8 3l6 11H2M16 3l-6 11 4 7"/></svg>'
};

/* ---------- flavor colors ---------- */
function migrate(){
  if(S.fv===FV)return false;
  if(!S.fv||S.fv<2||!Array.isArray(S.flavors))S.flavors=clone(DEF_FL);
  else S.flavors=S.flavors.map(f=>{const d=DEF_FL.find(x=>x.id===f.id);if(!d)return f;
    const n={...f,color:d.color,sf:d.sf};delete n.color2;delete n.fade;if(d.color2)n.color2=d.color2;if(d.fade)n.fade=true;return n});
  if(S.fv<4&&!S.flavors.some(f=>f.id==='zero12oz')){ // Dec 19: Zero 12oz added after the SF sizes
    const z=clone(DEF_FL.find(f=>f.id==='zero12oz')),i=S.flavors.findIndex(f=>f.id==='sf20oz');
    S.flavors.splice(i<0?S.flavors.length:i+1,0,z);}
  S.fv=FV;return true;
}
// Can marker size follows the ounces in the flavor's name (no size given = 12oz).
const CAN={8:[10,15],12:[12,22],16:[13,27],20:[14,32]};
const canSize=f=>{const m=/(\d+(?:\.\d+)?)\s*oz/i.exec(f.name||'');const oz=m?+m[1]:12;
  const k=oz<10?8:oz<14?12:oz<18?16:20;return CAN[k]};
const dotStyle=f=>{const [w,h]=canSize(f);return `--c:${esc(f.color)};--c2:${esc(f.color2||f.color)};--w:${w}px;--h:${h}px`};
const dot=f=>`<span class="dot${f.sf?' sf':''}${f.fade?' fade':''}" style="${dotStyle(f)}"></span>`;

/* ---------- local storage ---------- */
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
try{
  const j=JSON.parse(localStorage.getItem(LS));
  if(j&&j.stores)S=j;
  else{const o=JSON.parse(localStorage.getItem(LS1));
    if(o&&o.coolers){S.flavors=o.flavors||DEF_FL;
      S.stores=[{id:nid(),name:'My store',order:0,coolers:o.coolers.map(c=>({id:c.id,name:c.name,counts:c.counts||{}}))}];}}
}catch(e){}
if(!S.stores.length)S.stores=[newStore('My store',0)];
if(!S.visits)S.visits=[];
migrate();
S.ui={...DEF_UI,...(S.ui||{})};uiFix();
S.cur=store().id;

/* ---------- saving (this phone) ---------- */
const setSync=(t,ok)=>{const e=$('#sync');if(e){e.textContent=t;e.classList.toggle('ok',!!ok)}};
let saveT=null;
function push(key){saveLocal();clearTimeout(saveT);saveT=setTimeout(syncLine,50);if(key&&key.indexOf('v:')===0)flushSoon()}
function syncLine(){
  const p=S.visits.filter(v=>!v.drive).length;
  if(!S.drive||!S.drive.url)setSync('Saved on this phone. Google Drive isn\u2019t set up yet (Menu).');
  else if(p)setSync('Saved on this phone. '+p+' finished '+(p===1?'store is':'stores are')+' waiting to go to Google Drive'+(navigator.onLine===false?' (no signal)':'')+'.');
  else setSync('Saved on this phone. Google Drive is up to date.',1);
}
// ask the browser not to clear our storage (Home Screen apps usually keep it anyway)
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* ---------- render ---------- */
function rowHTML(c,f){const n=c.counts[f.id]||0,s=step();
  return `<div class="row${n?'':' z'}" data-c="${esc(c.id)}" data-f="${esc(f.id)}">
   ${dot(f)}<span class="fn">${esc(f.name)}</span>
   <div class="stp"><button class="m" data-d="-1" aria-label="Remove ${s} ${esc(f.name)}">−</button><button class="v" data-set aria-label="${esc(f.name)}: ${n}. Tap to type a number">${n}</button><button class="p" data-d="1" aria-label="Add ${s} ${esc(f.name)}">+${s}</button></div></div>`}
function peekHTML(c){
  const fs=S.flavors.filter(f=>c.counts[f.id]);
  return fs.length?fs.map(f=>`<span class="chip">${dot(f)}${esc(f.name)} <b>${c.counts[f.id]}</b></span>`).join(''):'<span class="none">Nothing counted</span>';
}
function render(){
  const st=store();
  $('#storeName').textContent=st.name;
  $('#list').innerHTML=st.coolers.map((c,i)=>`<section class="cooler k${i%4}${c.min?' min':''}" data-c="${esc(c.id)}">
    <div class="ch"><button class="chb" data-tg aria-expanded="${!c.min}">${I.chev}<span class="cn">${esc(c.name)}</span><span class="sub">${sum(c)}<small>${sum(c)===1?'can':'cans'}</small></span></button>
      <button class="ib" data-menu aria-label="${esc(c.name)} options">${I.dots}</button></div>
    <div class="peek">${peekHTML(c)}</div>
    <div class="rows">${S.flavors.map(f=>rowHTML(c,f)).join('')}</div>
  </section>`).join('');
  allLabel();totals();
}
function allLabel(){const cs=store().coolers;$('#allBtn').textContent=cs.length&&cs.every(c=>c.min)?'Expand all':'Collapse all'}
function totals(){
  const st=store(),g=st.coolers.reduce((a,c)=>a+sum(c),0);
  $('#grand').textContent=g;$('#fabN').textContent=g;
  $('#tsub').textContent=st.coolers.length+(st.coolers.length===1?' cooler':' coolers');
  const items=S.flavors.map(f=>({f,t:st.coolers.reduce((a,c)=>a+(c.counts[f.id]||0),0)})).filter(x=>x.t);
  $('#brk').innerHTML=items.length?'<ul>'+items.map(({f,t})=>`<li>${dot(f)}<span>${esc(f.name)}</span><b>${t}</b></li>`).join('')+'</ul>'
    :'<p class="none">Nothing counted yet. The by-flavor totals show up here.</p>';
}
const findC=id=>store().coolers.find(x=>x.id===id);
const saveStore=()=>push('s:'+store().id);
function refreshCooler(c){
  const sec=document.querySelector(`section[data-c="${CSS.escape(c.id)}"]`);if(!sec)return;
  const n=sum(c),sb=sec.querySelector('.sub');sb.firstChild.textContent=n;sb.lastChild.textContent=n===1?'can':'cans';
  sec.querySelector('.peek').innerHTML=peekHTML(c);
}
function setCount(c,fid,val,anim){
  c.counts[fid]=Math.max(0,Math.min(9999,val|0));
  const r=document.querySelector(`section[data-c="${CSS.escape(c.id)}"] .row[data-f="${CSS.escape(fid)}"]`);
  if(r){const v=r.querySelector('.v'),n=c.counts[fid];v.textContent=n;r.classList.toggle('z',!n);
    if(anim){v.classList.remove('bump');void v.offsetWidth;v.classList.add('bump')}}
  refreshCooler(c);totals();saveStore();
}

/* ---------- counting: tap, hold to repeat ---------- */
let hold=null,held=false;
function bump(b){const r=b.closest('.row'),c=findC(r.dataset.c),f=r.dataset.f;
  setCount(c,f,(c.counts[f]||0)+ +b.dataset.d*step(),true);buzz(S.big?18:8)}
const list=$('#list');
list.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-d]');if(!b)return;
  held=false;clearTimeout(hold);
  hold=setTimeout(function rep(){held=true;bump(b);hold=setTimeout(rep,120)},450);});
['pointerup','pointercancel','pointerleave'].forEach(t=>list.addEventListener(t,()=>clearTimeout(hold),true));
list.addEventListener('contextmenu',e=>{if(e.target.closest('.stp'))e.preventDefault()});
list.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.d){if(held){held=false;return}bump(b);return}
  const sec=b.closest('section'),c=findC(sec.dataset.c);
  if('set' in b.dataset){const r=b.closest('.row');numDlg(c,S.flavors.find(f=>f.id===r.dataset.f));return}
  if('tg' in b.dataset){c.min=!c.min;sec.classList.toggle('min',c.min);b.setAttribute('aria-expanded',!c.min);allLabel();saveStore();
    if(!c.min&&sec.getBoundingClientRect().top<0)sec.scrollIntoView({block:'start'});return}
  if('menu' in b.dataset)coolerMenu(c);
});
$('#addC').onclick=()=>{const st=store(),c={id:nid(),name:'Cooler '+(st.coolers.length+1),counts:{}};
  st.coolers.push(c);render();saveStore();
  document.querySelector(`section[data-c="${c.id}"]`).scrollIntoView({behavior:'smooth',block:'start'});
  renameDlg(c);};
$('#allBtn').onclick=()=>{const cs=store().coolers,m=!cs.every(c=>c.min);cs.forEach(c=>c.min=m);render();saveStore();if(m)window.scrollTo({top:0,behavior:'smooth'})};

/* ---------- step + minimize ---------- */
function drawSeg(){$('#seg').innerHTML=STEPS.map(n=>`<button data-s="${n}" aria-pressed="${n===step()}">${n}</button>`).join('')}
$('#seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.step=+b.dataset.s;drawSeg();render();push('settings');buzz(8)};
function applyUI(){
  document.body.classList.toggle('big',!!S.big);
  document.body.classList.toggle('only',!!S.ui.only);
  document.body.classList.toggle('fmini',!!S.ui.fmini);
  $('#top').classList.toggle('tmin',!!S.ui.tmin);
  $('#tmin').setAttribute('aria-expanded',!S.ui.tmin);$('#tmin').setAttribute('aria-label',S.ui.tmin?'Show toolbar':'Minimize toolbar');
  $('#tmin svg').style.transform=S.ui.tmin?'rotate(180deg)':'';
  drawSeg();
}
const ui=(k,v)=>{S.ui[k]=v;applyUI();push('settings')};
$('#tmin').onclick=()=>ui('tmin',!S.ui.tmin);
$('#fmin').onclick=()=>{$('#foot').classList.remove('open');$('#tog').setAttribute('aria-expanded',false);ui('fmini',true)};
$('#fab').onclick=()=>ui('fmini',false);
$('#tog').onclick=()=>{const o=$('#foot').classList.toggle('open');$('#tog').setAttribute('aria-expanded',o)};
const top=$('#top');
const setHH=()=>document.documentElement.style.setProperty('--hh',top.offsetHeight+'px');
if(window.ResizeObserver)new ResizeObserver(setHH).observe(top);else{setHH();addEventListener('resize',setHH)}
addEventListener('scroll',()=>top.classList.toggle('lined',scrollY>4),{passive:true});

/* ---------- sheets ---------- */
const dlgW=$('#dlgW');
const dlg={get open(){return !dlgW.hidden},showModal(){dlgW.hidden=false;document.body.classList.add('locked')},close(){dlgW.hidden=true;document.body.classList.remove('locked')}};
function open(title,body,foot){$('#dlgT').textContent=title;$('#dlgB').innerHTML=body;$('#dlgF').innerHTML=foot||'';$('#dlgF').hidden=!foot;
  $('#dlgB').onclick=$('#dlgB').oninput=null;if(!dlg.open)dlg.showModal()}
dlgW.addEventListener('click',e=>{if(e.target===dlgW)dlg.close()});
function ask(t,msg,yes,fn){
  open(t,'<p style="margin:0"></p>','<button class="btn" id="dn">Cancel</button><button class="btn danger" id="dy"></button>');
  $('#dlgB p').textContent=msg;$('#dy').textContent=yes;$('#dn').onclick=()=>dlg.close();$('#dy').onclick=()=>{dlg.close();fn()};
}
const mi=(id,icon,label,extra='',cls='')=>`<button class="mi ${cls}" data-a="${id}">${icon}<span class="x">${label}</span>${extra}</button>`;
const sw=on=>`<span class="sw${on?' on':''}"></span>`;

function numDlg(c,f){
  open(f.name+' · '+c.name,`<input class="numin" id="numI" type="text" inputmode="numeric" pattern="[0-9]*" aria-label="Cans needed">
    <p class="note">Type the exact number of cans this cooler needs.</p>`,
    '<button class="btn" id="n0">Set to 0</button><button class="btn" id="dn">Cancel</button><button class="btn pri" id="dy">Set</button>');
  const inp=$('#numI');inp.value=c.counts[f.id]||'';setTimeout(()=>{inp.focus();inp.select()},60);
  const set=v=>{setCount(c,f.id,v,true);dlg.close()};
  $('#dy').onclick=()=>set(parseInt(inp.value.replace(/\D/g,''),10)||0);
  $('#n0').onclick=()=>set(0);$('#dn').onclick=()=>dlg.close();
  inp.onkeydown=e=>{if(e.key==='Enter')$('#dy').click()};
}
function renameDlg(c){
  open('Cooler name','<div class="fe"><input type="text" id="cnI" aria-label="Cooler name" placeholder="e.g. Front checkout"></div>',
    '<button class="btn" id="dn">Cancel</button><button class="btn pri" id="dy">Save</button>');
  const inp=$('#cnI');inp.value=c.name;setTimeout(()=>{inp.focus();inp.select()},60);
  const save=()=>{c.name=inp.value.trim()||'Cooler';dlg.close();render();saveStore()};
  $('#dy').onclick=save;$('#dn').onclick=()=>dlg.close();inp.onkeydown=e=>{if(e.key==='Enter')save()};
}
function coolerMenu(c){
  const st=store(),i=st.coolers.indexOf(c);
  open(c.name,mi('rn',I.pen,'Rename')+(i>0?mi('up',I.up,'Move up'):'')+(i<st.coolers.length-1?mi('dn',I.down,'Move down'):'')
    +'<div class="sep"></div>'+mi('zero',I.undo,'Reset counts','','red')+mi('del',I.trash,'Delete cooler','','red'));
  $('#dlgB').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='rn')return renameDlg(c);
    if(a==='up'||a==='dn'){const j=a==='up'?i-1:i+1;[st.coolers[i],st.coolers[j]]=[st.coolers[j],st.coolers[i]];dlg.close();render();saveStore();return}
    if(a==='zero')return ask('Reset '+c.name+'?','All flavor counts in this cooler go back to 0.','Reset',()=>{c.counts={};render();saveStore()});
    if(a==='del')return ask('Delete '+c.name+'?','This removes the cooler from '+st.name+' for good.','Delete',()=>{st.coolers=st.coolers.filter(x=>x!==c);render();saveStore()});};
}
function moreMenu(){
  const draw=()=>{
    open('Menu',
      mi('big',I.big,'Big buttons<small>Larger − and + for counting fast</small>',sw(S.big))
     +mi('only',I.eye,'Hide flavors at 0<small>Review what you counted</small>',sw(S.ui.only))
     +'<div class="sep"></div>'
     +mi('drive',I.drive,'Google Drive<small>'+(S.drive&&S.drive.url?'Connected. Finished stores go to your “Can counter” folder':'Not set up yet')+'</small>')
     +mi('bk',I.dl,'Backup &amp; restore<small>Move your stores to another phone or recover them</small>')
     +'<div class="sep"></div>'
     +mi('fl',I.sliders,'Edit flavors')
     +mi('reset',I.undo,'Reset all counts at '+esc(store().name),'','red'));
    $('#dlgB').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
      if(a==='big'){S.big=!S.big;applyUI();push('settings');buzz(12);return draw()}
      if(a==='only'){ui(a,!S.ui[a]);return draw()}
      if(a==='drive')return driveDlg();
      if(a==='bk')return backupDlg();
      if(a==='fl')return flEditor();
      if(a==='reset')return ask('Reset '+store().name+'?','All counts in every cooler go back to 0. Your coolers and their names stay.','Reset all',()=>{store().coolers.forEach(c=>c.counts={});render();saveStore()});};
  };
  draw();
}
$('#more').onclick=moreMenu;

/* ---------- stores ---------- */
function storesDlg(){
  const MODES=[['chain','By chain'],['recent','Recent'],['az','A–Z']];
  const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const lastVisit=s=>S.visits.filter(v=>v.store===s.name).reduce((m,v)=>{const k=(v.date||'')+' '+(v.time||'');return k>m?k:m},'');
  const lastUsed=s=>{const lv=lastVisit(s),t=lv?Date.parse(lv.replace(' ','T'))||0:0;return Math.max(t,s.opened||0)};
  const nice=s=>{const lv=lastVisit(s);if(!lv)return'No visits yet';const [y,m,d]=lv.slice(0,10).split('-');return 'Last visit '+MON[+m-1]+' '+(+d)};
  const chain=s=>String(s.name).trim().split(/\s+/)[0].toLowerCase();
  const byName=(a,b)=>String(a.name).localeCompare(String(b.name),undefined,{sensitivity:'base',numeric:true});
  const row=s=>`<div class="li${s.id===S.cur?' cur':''}"><div class="t"><b>${esc(s.name)}</b><small>${esc(nice(s))} · ${s.coolers.length} cooler${s.coolers.length===1?'':'s'}: ${esc(s.coolers.map(c=>c.name).join(', '))}</small></div>
      <button class="sm" data-rn="${esc(s.id)}">Rename</button>${s.id===S.cur?'':`<button class="sm" data-go="${esc(s.id)}" style="background:var(--blue);color:#fff">Open</button>`}</div>`;
  const grp=(t,n)=>`<p style="margin:14px 0 2px;font-weight:900">${esc(t)} <span class="note" style="font-weight:400">· ${n}</span></p>`;
  function listHTML(mode){
    const ss=[...S.stores];
    if(mode==='az')return ss.sort(byName).map(row).join('');
    if(mode==='recent')return ss.sort((a,b)=>lastUsed(b)-lastUsed(a)||byName(a,b)).map(row).join('');
    // by chain: stores that share a first word (Walmart, Meijer, Schnucks…) are grouped, A–Z; the rest go under Other
    const count={};ss.forEach(s=>{const c=chain(s);count[c]=(count[c]||0)+1});
    const groups={},other=[];
    ss.forEach(s=>{const c=chain(s);if(count[c]>1)(groups[c]=groups[c]||[]).push(s);else other.push(s)});
    const keys=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
    let h=keys.map(k=>{const g=groups[k].sort(byName);return grp(String(g[0].name).trim().split(/\s+/)[0],g.length)+g.map(row).join('')}).join('');
    if(other.length)h+=(keys.length?grp('Other',other.length):'')+other.sort(byName).map(row).join('');
    return h;
  }
  const draw=()=>{
    const mode=MODES.some(m=>m[0]===S.storeSort)?S.storeSort:'chain';
    const seg=S.stores.length>1?`<div class="seg" role="group" aria-label="Sort stores" style="display:flex;margin:0 0 6px">${MODES.map(([k,l])=>`<button data-ss="${k}" aria-pressed="${k===mode}" style="flex:1;font-size:14px">${l}</button>`).join('')}</div>`:'';
    open('Stores',seg+listHTML(mode)
      +'<button class="btn pri" id="stAdd" style="width:100%;margin-top:12px">+ New store</button><p class="note">Each store remembers its own coolers, so you set them up once.</p>');
    $('#dlgB').onclick=e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.ss){S.storeSort=b.dataset.ss;saveLocal();return draw()}
      if(b.dataset.go){S.cur=b.dataset.go;const so=S.stores.find(s=>s.id===S.cur);if(so)so.opened=Date.now();push('settings');render();dlg.close();window.scrollTo({top:0})}
      if(b.dataset.rn)nameDlg(S.stores.find(s=>s.id===b.dataset.rn));
      if(b.id==='stAdd')nameDlg(null);};
  };
  const nameDlg=s=>{
    open(s?'Rename store':'New store',`<div class="fe"><input type="text" id="stN" placeholder="e.g. Walmart Champaign" aria-label="Store name"></div>
      ${s&&S.stores.length>1?'<button class="sm" id="stDel" style="color:var(--red)">Delete this store</button>':''}${s?'':'<p class="note">You can add and name its coolers next.</p>'}`,
      '<button class="btn" id="dn">Back</button><button class="btn pri" id="dy">Save</button>');
    const inp=$('#stN');inp.value=s?s.name:'';setTimeout(()=>inp.focus(),60);
    $('#dn').onclick=draw;
    const save=()=>{const name=inp.value.trim()||'Store';
      if(s){s.name=name;push('s:'+s.id);render();draw();}
      else{const n=newStore(name,S.stores.reduce((m,x)=>Math.max(m,x.order||0),-1)+1);S.stores.push(n);S.cur=n.id;push('s:'+n.id);push('settings');render();dlg.close();}};
    $('#dy').onclick=save;inp.onkeydown=e=>{if(e.key==='Enter')save()};
    if(s&&$('#stDel'))$('#stDel').onclick=()=>ask('Delete '+s.name+'?','The store and its coolers are removed. Saved history stays.','Delete',()=>{
      S.stores=S.stores.filter(x=>x!==s);push('s:'+s.id);if(S.cur===s.id){S.cur=S.stores[0].id;push('settings')}render();storesDlg();});
  };
  draw();
}
$('#storeBtn').onclick=storesDlg;

/* ---------- export ---------- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const nowTime=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const q=v=>{v=String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
function snapshot(){const st=store();
  return{id:nid(),date:today(),time:nowTime(),store:st.name,
    rows:st.coolers.flatMap(c=>S.flavors.map(f=>({cooler:c.name,flavor:f.name,cans:c.counts[f.id]||0}))),
    total:st.coolers.reduce((a,c)=>a+sum(c),0)};}
function csv(visits){
  return 'date,time,store,cooler,flavor,cans_needed\n'+visits.flatMap(v=>v.rows.map(r=>[v.date,v.time,v.store,r.cooler,r.flavor,r.cans].map(q).join(','))).join('\n')+'\n';}
const fname=v=>(v.length===1?v[0].store.replace(/[^\w-]+/g,'-')+'-'+v[0].date:'can-counts-all')+'.csv';
function dlText(name,text,type){
  const blob=new Blob([text],{type:type||'text/csv'}),u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);
}
async function saveFile(visits,msgEl){
  try{dlText(fname(visits),csv(visits));msgEl.textContent='CSV file saved (check your Downloads or Files app).'}
  catch(e){return copy(visits,msgEl)}
}
async function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);return}
  const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,t.length);const ok=document.execCommand('copy');ta.remove();if(!ok)throw 0;
}
async function copy(visits,msgEl){
  try{await copyText(csv(visits));msgEl.textContent='Copied. Paste it into Sheets, Excel or Notes.'}
  catch(e){msgEl.textContent='Couldn\u2019t copy here.'}
}

/* ---------- Google Drive through your own Google Apps Script ----------
   Finished stores wait in an outbox on the phone and are sent when there is signal. */
const driveOK=()=>!!(S.drive&&S.drive.url&&S.drive.key);
async function driveCall(body,timeout){
  if(!driveOK())throw{code:'setup'};
  if(navigator.onLine===false)throw{code:'offline'};
  const ctl=window.AbortController?new AbortController():null,t=ctl&&setTimeout(()=>ctl.abort(),timeout||25000);
  let r;
  try{r=await fetch(S.drive.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...body,key:S.drive.key}),signal:ctl?ctl.signal:undefined,redirect:'follow'})}
  catch(e){throw{code:navigator.onLine===false?'offline':(e&&e.name==='AbortError'?'slow':'unreachable')}}
  finally{t&&clearTimeout(t)}
  let j;try{j=await r.json()}catch(e){throw{code:'bad'}}
  if(!j||!j.ok)throw{code:j&&j.error==='wrong key'?'key':'bad',msg:j&&j.error};
  return j;
}
const driveErr=e=>{const c=e&&e.code;
  return c==='setup'?'Google Drive isn\u2019t set up yet (Menu, Google Drive).'
   :c==='offline'?'No signal right now. It\u2019ll go to Google Drive on its own when you\u2019re back online.'
   :c==='unreachable'?'Couldn\u2019t reach your Google script. In the script editor, open Deploy, then Manage deployments, and check it\u2019s a Web app with Who has access set to Anyone. Use the Web app URL that ends in /exec.'
   :c==='slow'?'Your Google script took too long to answer. It\u2019ll try again later.'
   :c==='key'?'The Google script\u2019s key doesn\u2019t match. Check Menu, Google Drive.'
   :'Google Drive didn\u2019t answer. It\u2019ll try again later.'};
async function toDrive(v){
  const j=await driveCall({type:'visit',id:v.id,name:v.store+' '+v.date+' '+v.time.replace(':',''),csv:csv([v])});
  v.drive=typeof j.url==='string'&&/^https:\/\//.test(j.url)?j.url:'saved';
  saveLocal();syncLine();
  return v.drive;
}
function backupData(){return JSON.stringify({app:'can-counter',v:1,at:new Date().toISOString(),data:{flavors:S.flavors,fv:S.fv,cur:S.cur,stores:S.stores,visits:S.visits,step:S.step,big:S.big,drive:S.drive||null}})}
let flushing=false,flushT=null;
async function flush(){
  if(flushing||!driveOK())return syncLine();
  flushing=true;let sent=0;
  try{
    for(const v of S.visits.filter(x=>!x.drive)){await toDrive(v);sent++}
    if(sent||!S.lastBackup||Date.now()-S.lastBackup>864e5){await driveCall({type:'backup',data:backupData()});S.lastBackup=Date.now();saveLocal()}
  }catch(e){}
  flushing=false;syncLine();
  if(S.visits.some(x=>!x.drive)){clearTimeout(flushT);flushT=setTimeout(flush,60000)}
  return sent;
}
function flushSoon(){clearTimeout(flushT);flushT=setTimeout(flush,400)}
addEventListener('online',flushSoon);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)flushSoon()});

function driveDlg(){
  const d=S.drive||{};
  open('Google Drive',`<p style="margin:0 0 10px">Finished stores are saved as Google Sheets in a \u201cCan counter\u201d folder in your Drive, through a small script in your own Google account. Without signal they wait on the phone and go out once you\u2019re back online.</p>
    <label class="note" for="gdU">Script web app address</label><div class="fe"><input type="url" id="gdU" placeholder="https://script.google.com/macros/s/\u2026/exec" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <label class="note" for="gdK">Key</label><div class="fe"><input type="text" id="gdK" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <p class="msg" id="gdM"></p>`,
    '<button class="btn" id="dn">Close</button>'+(d.url?'<button class="btn" id="gdOff" style="color:var(--red)">Disconnect</button>':'')+'<button class="btn pri" id="dy">Save &amp; test</button>');
  $('#gdU').value=d.url||'';$('#gdK').value=d.key||'';
  $('#dn').onclick=()=>dlg.close();
  if($('#gdOff'))$('#gdOff').onclick=()=>{S.drive=null;saveLocal();syncLine();driveDlg()};
  $('#dy').onclick=async()=>{
    const url=$('#gdU').value.trim(),key=$('#gdK').value.trim();
    if(!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)){$('#gdM').textContent='That should be the script\u2019s web app address, starting with https://script.google.com/';return}
    if(!key){$('#gdM').textContent='Enter the key from the script.';return}
    S.drive={url,key};saveLocal();$('#gdM').textContent='Testing\u2026';
    try{await driveCall({type:'ping'});$('#gdM').textContent='Connected. Sending anything waiting\u2026';const n=await flush();
      $('#gdM').textContent='Connected to Google Drive.'+(n?' Sent '+n+' finished '+(n===1?'store':'stores')+'.':'')}
    catch(e){$('#gdM').textContent=driveErr(e)+(e&&e.msg?' ('+e.msg+')':'')}
  };
}

/* ---------- backup & restore ---------- */
function restoreFrom(text){
  let j;try{j=JSON.parse(text)}catch(e){throw'That isn\u2019t a Can counter backup.'}
  const d=j&&j.data;
  if(!d||!Array.isArray(d.stores)||!d.stores.length)throw'That backup has no stores in it.';
  return d;
}
function applyRestore(d,mode){
  if(mode==='replace'||!S.visits.length&&S.stores.every(s=>!s.coolers.some(c=>Object.keys(c.counts||{}).length))&&S.stores.length<=1){
    S.stores=d.stores;S.visits=d.visits||[];
  }else{ // merge: add what this phone doesn't have yet
    d.stores.forEach(s=>{if(!S.stores.some(x=>x.id===s.id))S.stores.push(s)});
    (d.visits||[]).forEach(v=>{if(!S.visits.some(x=>x.id===v.id))S.visits.push(v)});
    S.stores=S.stores.filter(s=>!(s.name==='My store'&&!s.coolers.some(c=>Object.keys(c.counts||{}).length)&&d.stores.length));
  }
  if(Array.isArray(d.flavors)&&d.flavors.length){S.flavors=d.flavors;S.fv=d.fv||S.fv}
  if(d.step)S.step=d.step;if('big' in d)S.big=d.big;
  if(d.drive&&d.drive.url&&!(S.drive&&S.drive.url))S.drive=d.drive;
  else if(d.drive&&d.drive.key&&!(S.drive&&S.drive.key))S.drive={...(S.drive||{}),key:d.drive.key};
  S.cur=S.stores.some(s=>s.id===d.cur)?d.cur:S.stores[0].id;
  migrate();saveLocal();applyUI();render();syncLine();
}
function backupDlg(){
  open('Backup & restore',`<p style="margin:0 0 6px"><b>Back up</b> saves all your stores, coolers, counts and History in one file.</p>
    <p style="margin:0 0 14px"><b>Restore</b> loads a backup file. Stores and History you already have here are kept.</p>
    <input type="file" id="bkF" accept=".json,application/json,text/plain" hidden>
    <details><summary class="note" style="min-height:44px;display:flex;align-items:center">Paste a backup instead</summary><textarea id="bkT" rows="4" style="width:100%;font-size:16px;border-radius:12px;border:1px solid var(--line);background:var(--soft);color:inherit;padding:8px"></textarea><button class="btn" id="bkP" style="width:100%;margin-top:6px">Restore pasted backup</button></details>
    <p class="msg" id="bkM"></p>`,
    '<button class="btn" id="dn">Close</button>'+(driveOK()?'<button class="btn" id="bkD">From Drive</button>':'')+'<button class="btn" id="bkR">Restore</button><button class="btn pri" id="bkS">Back up</button>');
  const msg=t=>$('#bkM').textContent=t;
  const go=text=>{try{const d=restoreFrom(text);applyRestore(d);msg('Restored '+d.stores.length+' stores and '+(d.visits||[]).length+' History entries.')}catch(e){msg(typeof e==='string'?e:'Couldn\u2019t read that backup.')}};
  $('#dn').onclick=()=>dlg.close();
  $('#bkS').onclick=()=>{try{dlText('Can counter backup '+today()+'.json',backupData(),'application/json');msg('Backup file saved.')}catch(e){copyText(backupData()).then(()=>msg('Backup copied. Paste it into Notes to keep it.'),()=>msg('Couldn\u2019t save a backup here.'))}};
  $('#bkR').onclick=()=>$('#bkF').click();
  $('#bkF').onchange=()=>{const f=$('#bkF').files[0];if(!f)return;const r=new FileReader();r.onload=()=>go(String(r.result));r.readAsText(f)};
  $('#bkP').onclick=()=>go($('#bkT').value);
  if($('#bkD'))$('#bkD').onclick=async()=>{msg('Getting your backup from Drive\u2026');
    try{const j=await driveCall({type:'getbackup'});if(!j.data)return msg('No backup in Drive yet.');go(j.data)}catch(e){msg(driveErr(e))}};
}

let toastT;
function toast(msg,btn,fn,ms){clearTimeout(toastT);$('#toastT').textContent=msg;const b=$('#toastB');
  b.hidden=!btn;if(btn){b.textContent=btn;b.onclick=()=>{fn();$('#toast').classList.remove('on')}}
  $('#toast').classList.add('on');toastT=setTimeout(()=>$('#toast').classList.remove('on'),ms||7000);}
$('#finish').onclick=()=>{
  const st=store(),v=snapshot();
  if(!v.total){toast('Nothing counted yet at '+st.name+'.');return}
  const parts=[driveOK()?'save it to Google Drive':''].filter(Boolean);
  open('Finish '+st.name+'?','<p style="margin:0"></p>','<button class="btn" id="dn">Keep counting</button><button class="btn pri" id="dy">Finish</button>');
  $('#dlgB p').textContent=v.total+' cans across '+st.coolers.length+(st.coolers.length===1?' cooler':' coolers')+'. This saves the list to History'+(parts.length?', '+parts.join(' and ').replace('download','downloads').replace('save it','saves it'):'')+' and clears the counts. You can reload it from History.';
  $('#dn').onclick=()=>dlg.close();
  $('#dy').onclick=()=>{dlg.close();finishNow()};
};
function finishNow(){
  const st=store(),v=snapshot();
  const before=clone(st.coolers);
  S.visits.push(v);saveLocal();
  st.coolers.forEach(c=>c.counts={});saveStore();render();window.scrollTo({top:0,behavior:'smooth'});
  let undone=false;
  const undo=()=>{undone=true;S.visits=S.visits.filter(x=>x!==v);st.coolers=before;saveStore();render();syncLine()};
  if(!driveOK()){toast(st.name+' finished: '+v.total+' cans, saved to History.','Undo',undo);return}
  toast(st.name+' finished: '+v.total+' cans. Sending to Google Drive\u2026','Undo',undo);
  setTimeout(()=>{if(undone)return;
    toDrive(v).then(()=>{if(!undone)toast(st.name+' saved to Google Drive.',null,null,3500);flushSoon()})
      .catch(e=>{if(!undone)toast(st.name+' saved on this phone. '+driveErr(e),null,null,8000);flushSoon()})},4000);
}

/* ---------- history ---------- */
function histDlg(){
  const vs=[...S.visits].sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  const dr=v=>v.drive?(/^https:\/\//.test(v.drive)?`<a class="sm" href="${esc(v.drive)}" target="_blank" rel="noopener" style="display:grid;place-items:center;text-decoration:none;color:var(--blue)">Sheet</a>`:'')
    :(driveOK()?`<button class="sm" data-drv="${esc(v.id)}">Drive</button>`:'');
  open('History',vs.length?'<p class="note" style="margin:0 0 4px">Tap Reload to put a list back into the counter.</p>'+vs.map(v=>`<div class="li"><button class="t" data-open="${esc(v.id)}" style="text-align:left;min-height:44px;padding:0"><b>${esc(v.store)}</b><small>${esc(v.date)} ${esc(v.time)} · ${v.total} cans${v.drive?' · in Drive':driveOK()?' · waiting for Drive':''}</small></button>
      <button class="sm" data-rl="${esc(v.id)}" style="background:var(--blue);color:#fff">Reload</button><button class="sm" data-open="${esc(v.id)}" aria-label="More">${I.dots}</button></div>`).join('')+'<p class="msg" id="hm"></p>'
    :'<p style="margin:0">Nothing yet. Tap <b>Finish</b> after a store and it shows up here.</p><p class="msg" id="hm"></p>',
    '<button class="btn" id="dn">Close</button>'+(vs.length?'<button class="btn" id="cpa">Copy all</button><button class="btn pri" id="dla">Download all</button>':''));
  $('#dn').onclick=()=>dlg.close();
  if(vs.length){$('#dla').onclick=()=>saveFile(vs,$('#hm'));$('#cpa').onclick=()=>copy(vs,$('#hm'));}
  $('#dlgB').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.rl)return reloadDlg(S.visits.find(v=>v.id===b.dataset.rl));
    if(b.dataset.open)return visitDlg(S.visits.find(v=>v.id===b.dataset.open));
    if(b.dataset.dlv)saveFile([S.visits.find(v=>v.id===b.dataset.dlv)],$('#hm'));
    if(b.dataset.drv){const v=S.visits.find(x=>x.id===b.dataset.drv);b.disabled=true;$('#hm').textContent='Saving to Google Drive…';
      toDrive(v).then(()=>histDlg()).catch(e=>{b.disabled=false;$('#hm').textContent=driveErr(e)})}
    if(b.dataset.rmv){const v=S.visits.find(x=>x.id===b.dataset.rmv);
      ask('Delete this entry?',v.store+', '+v.date+'. This can’t be undone.','Delete',()=>{S.visits=S.visits.filter(x=>x!==v);push('v:'+v.id);histDlg()});}};
}
$('#hist').onclick=histDlg;

/* ---------- reload a list from history ---------- */
function visitDlg(v){
  const by={};v.rows.forEach(r=>{if(r.cans)(by[r.cooler]=by[r.cooler]||[]).push(r)});
  const body=Object.keys(by).length?Object.entries(by).map(([c,rs])=>`<p style="margin:10px 0 4px;font-weight:900">${esc(c)} · ${rs.reduce((a,r)=>a+r.cans,0)}</p>`
    +rs.map(r=>`<div class="li" style="padding:6px 0"><span class="t">${esc(r.flavor)}</span><b>${r.cans}</b></div>`).join('')).join(''):'<p>No cans in this list.</p>';
  const drv=v.drive?(/^https:\/\//.test(v.drive)?`<a class="btn" href="${esc(v.drive)}" target="_blank" rel="noopener" style="display:grid;place-items:center;text-decoration:none;color:inherit">Open Sheet</a>`:'')
    :(driveOK()?'<button class="btn" id="vDrv">Save to Drive</button>':'');
  open(v.store+' · '+v.date+' '+v.time,body+'<p class="msg" id="hm"></p>',
    '<button class="btn" id="vBack">Back</button><button class="btn" id="vDel" style="color:var(--red)">Delete</button><button class="btn" id="vCsv">CSV</button>'+drv+'<button class="btn pri" id="vRl">Reload</button>');
  $('#vBack').onclick=histDlg;
  $('#vRl').onclick=()=>reloadDlg(v);
  $('#vCsv').onclick=()=>saveFile([v],$('#hm'));
  if($('#vDrv'))$('#vDrv').onclick=()=>{$('#hm').textContent='Saving to Google Drive…';toDrive(v).then(()=>visitDlg(v)).catch(e=>{$('#hm').textContent=driveErr(e)})};
  $('#vDel').onclick=()=>ask('Delete this entry?',v.store+', '+v.date+'. This can’t be undone.','Delete',()=>{S.visits=S.visits.filter(x=>x!==v);push('v:'+v.id);histDlg()});
}
function reloadDlg(v){
  let st=S.stores.find(s=>s.name===v.store)||store();
  const has=st.coolers.some(c=>sum(c));
  open('Reload this list?','<p style="margin:0"></p>',
    '<button class="btn" id="dn">Cancel</button><button class="btn" id="rlKeep">Reload, keep in History</button><button class="btn pri" id="rlMove">Reload &amp; remove from History</button>');
  $('#dlgB p').textContent='Puts '+v.total+' cans back into '+st.name+(has?'. The counts there now get replaced.':'.')+' Pick “remove from History” if you hit Finish by mistake.';
  $('#dn').onclick=()=>visitDlg(v);
  const go=rm=>{
    const fl=n=>S.flavors.find(f=>f.name===n);
    let missing=0;
    st.coolers.forEach(c=>c.counts={});
    v.rows.forEach(r=>{
      let c=st.coolers.find(x=>x.name===r.cooler);
      if(!c){if(!r.cans)return;c={id:nid(),name:r.cooler,counts:{}};st.coolers.push(c)}
      if(!r.cans)return;
      const f=fl(r.flavor);if(!f){missing+=r.cans;return}
      c.counts[f.id]=(c.counts[f.id]||0)+r.cans;
    });
    st.coolers.forEach(c=>c.min=false);
    S.cur=st.id;push('settings');push('s:'+st.id);
    if(rm){S.visits=S.visits.filter(x=>x!==v);push('v:'+v.id)}
    dlg.close();render();window.scrollTo({top:0});
    toast('Reloaded '+v.total+' cans into '+st.name+'.'+(missing?' '+missing+' cans were for flavors you no longer have.':''));
  };
  $('#rlKeep').onclick=()=>go(false);$('#rlMove').onclick=()=>go(true);
}

/* ---------- flavors ---------- */
function flEditor(){
  let fl=S.flavors.map(f=>({...f}));
  const draw=()=>{$('#dlgB').innerHTML=fl.map((f,i)=>`<div class="fe"><input type="color" value="${esc(f.color)}" data-i="${i}" data-k="color" aria-label="Can color"><input type="color" value="${esc(f.color2||f.color)}" data-i="${i}" data-k="color2" aria-label="Second can color">
     <input type="text" value="${esc(f.name)}" data-i="${i}" aria-label="Flavor name"><button class="ib" data-up="${i}" aria-label="Move up">${I.up}</button><button class="ib" data-rm="${i}" aria-label="Remove">✕</button></div>`).join('')
     +'<button class="btn pri" id="flAdd" style="width:100%;margin-top:4px">+ Add flavor</button><p class="note">Each flavor has two colors: the can’s main color and its second tone (silver on Original and Sugarfree). Set both the same for a solid can. Flavors are shared by every store.</p>';};
  open('Flavors','','<button class="btn" id="dn">Cancel</button><button class="btn pri" id="dy">Save</button>');draw();
  $('#dlgB').oninput=e=>{const i=e.target.dataset.i;if(i==null)return;if(e.target.type==='color'){fl[i][e.target.dataset.k]=e.target.value}else fl[i].name=e.target.value};
  $('#dlgB').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='flAdd'){fl.push({id:nid(),name:'New flavor',color:'#94a3b8'});draw();const ins=$('#dlgB').querySelectorAll('input[type=text]');ins[ins.length-1].select();}
    else if(b.dataset.rm){fl.splice(+b.dataset.rm,1);draw()}
    else if(b.dataset.up&&+b.dataset.up>0){const i=+b.dataset.up;[fl[i-1],fl[i]]=[fl[i],fl[i-1]];draw()}};
  $('#dn').onclick=()=>dlg.close();
  $('#dy').onclick=()=>{S.flavors=fl.map(f=>({...f,name:f.name.trim()||'Flavor'}));dlg.close();render();push('settings')};
}

applyUI();render();syncLine();flushSoon();
}
