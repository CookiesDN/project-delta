/* desktop app (Electron) bridge from desktop/preload.js; null in a browser */
const DESK=window.deltaDesktop||null;
const $=s=>document.querySelector(s),stage=$('#sq'),cv=$('#bg'),cx=cv.getContext('2d'),le=$('#le'),ol=$('#ol'),vp=$('#vp');
const FONTS=[['Neue Haas Grotesk','NHG,"Helvetica Neue",Helvetica,Arial,sans-serif'],['System sans','system-ui,Arial,sans-serif'],['System serif','Georgia,serif'],['System mono','ui-monospace,Menlo,Consolas,monospace'],['Inter','Inter,sans-serif','Inter'],['Space Grotesk','"Space Grotesk",sans-serif','Space+Grotesk'],['JetBrains Mono','"JetBrains Mono",monospace','JetBrains+Mono'],['Space Mono','"Space Mono",monospace','Space+Mono'],['IBM Plex Mono','"IBM Plex Mono",monospace','IBM+Plex+Mono'],['Orbitron','Orbitron,sans-serif','Orbitron'],['Rajdhani','Rajdhani,sans-serif','Rajdhani'],['Playfair Display','"Playfair Display",serif','Playfair+Display']];
const S={demo:false,sens:.6,rel:.93,dpulse:.8,bg:'#ffffff',dc:'#0038ff',dots:true,gspd:1,gloop:8,gmode:'diag',gsize:1,gtop:false,dg:'@X♡+=:-',bgo:1,gw:1,ar:'16:9',cw:1920,ch:1080,font:0,sfx:true,sfxv:1};
let H=562.5,HT=H,Z=1,zm=1,px=0,py=0,morph=0,edit=false,uid=0,gid=1,sel=null,els={},bgImg=null,env=0,pk=.001,pt=0,ft=0,exp=null,xr=null,groups=[{id:1,name:'Text',color:'#0038ff',open:true,vis:true}];
const grp=id=>groups.find(g=>g.id==id),esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const T=(text,x,y,size,o)=>Object.assign({id:++uid,type:'t',text,x,y,size,color:'#0038ff',grp:1,font:'',weight:700,align:'left',opacity:1,track:0,react:0},o);
let items=[T('SAMPLE TEXT 1',93.5,84.5,11.6,{align:'right',track:-.04}),T('sample text **2**',93.8,92.3,3.8,{weight:400,align:'right',opacity:.9})];
const BUILTIN=FONTS.length;let CF=[],trackName='',stemName='';
const fam=i=>FONTS[i===''?S.font:i][1],fopts=d=>(d?'<option value="">Default</option>':'')+FONTS.map((f,i)=>`<option value="${i}">${f[0]}</option>`).join('');
const fmt=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const tcol=it=>it.grp&&grp(it.grp)?grp(it.grp).color:it.color,hid=it=>it.vis===false||(it.grp&&grp(it.grp)&&!grp(it.grp).vis);
function flash(m){const f=$('#fl');f.textContent=m;f.classList.add('on');clearTimeout(flash.t);flash.t=setTimeout(()=>f.classList.remove('on'),2200)}
function ro(e){let v=e.nextElementSibling;if(!v||v.tagName!='B'){v=document.createElement('b');e.after(v)}const f=()=>{const d=(e.step.split('.')[1]||'').length;v.textContent=(+e.value).toFixed(d)};f();e.addEventListener('input',f);e.syn=f}
/* ---------- interface theme (UI colors only; artwork colors live in S.bg / S.dc / item colors) ---------- */
const PRE={Original:['#212121','#171717','#313131','#eeeeee','#7a5dc3','#1b00ff'],Pink:['#f6e3ec','#fbeef3','#ecd3df','#2a1a24','#ff3d9a','#1fbfa8'],Mono:['#0b0b0b','#000000','#1c1c1c','#f2f2f2','#8a8a8a','#ffffff'],Neon:['#0d0221','#1a0b2e','#2a1647','#f0e6ff','#ff2a6d','#05d9e8']};
const KEYS=['bg','pn','mt','fg','pu','bl'],CN=['BACKGROUND','PANEL','TRACK','TEXT','ACCENT 1','ACCENT 2'];
let cfg={c:PRE.Original.slice()},pals=[];try{pals=JSON.parse(localStorage.getItem('dpal')||'[]');const s=JSON.parse(localStorage.getItem('dviz')||'null');if(s&&s.c)cfg.c=s.c}catch(e){}
const store=()=>{try{localStorage.setItem('dviz',JSON.stringify({c:cfg.c}));localStorage.setItem('dpal',JSON.stringify(pals))}catch(e){}};
function paint(){KEYS.forEach((k,i)=>document.documentElement.style.setProperty('--'+k,cfg.c[i]));
 {const h=String(cfg.c[4]).replace('#',''),v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));document.documentElement.style.setProperty('--on',.2126*v[0]+.7152*v[1]+.0722*v[2]>.4?'#111':'#fff')}   /* readable text on accent 1 */
 $('#cl').querySelectorAll('input').forEach((el,i)=>el.value=cfg.c[i])}
$('#cl').innerHTML=CN.map((n,i)=>`<label><input type="color" data-i="${i}">${n}</label>`).join('');
$('#pre').innerHTML=Object.keys(PRE).map(k=>`<button class="g" data-p="${k}">${k.toUpperCase()}</button>`).join('');
const h2r=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),r2h=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');let palRaf=0;
function setPal(to,ms){cancelAnimationFrame(palRaf);to=to.slice();ms=ms??550;const from=cfg.c.map(h2r),tg=to.map(h2r),t0=performance.now();
 const step=n=>{const u=Math.min(1,(n-t0)/ms),k=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;if(u<1){cfg.c=from.map((f,i)=>r2h(f.map((v,j)=>v+(tg[i][j]-v)*k)));paint();palRaf=requestAnimationFrame(step)}else{cfg.c=to;paint();store()}};palRaf=requestAnimationFrame(step)}
$('#cl').oninput=e=>{cancelAnimationFrame(palRaf);cfg.c[+e.target.dataset.i]=e.target.value;paint();store()};
$('#pre').onclick=e=>{const k=e.target.dataset.p;if(k)setPal(PRE[k])};
const parsePal=(t,n)=>{const c=(t.match(/#?[0-9a-fA-F]{6}\b/g)||[]).map(s=>'#'+s.replace('#','').toLowerCase());return c.length>=6?{n:String(n||'IMPORTED').replace(/[<>&"']/g,'').slice(0,24),c:c.slice(0,6)}:null};
function drawPals(){$('#mp').innerHTML=pals.map((p,i)=>`<div class="pl"><span class="sw">${p.c.map(c=>`<i style="background:${c}"></i>`).join('')}</span><span class="pnm">${p.n}</span><button class="g" data-u="${i}">USE</button><button class="g" data-x="${i}">✕</button></div>`).join('')||'<div class="n">NO SAVED THEMES YET</div>'}
$('#ps').onclick=()=>{const n=($('#pnm').value.trim()||'THEME '+(pals.length+1)).replace(/[<>&"']/g,'').slice(0,24);pals.push({n,c:cfg.c.slice()});store();drawPals();$('#pnm').value='';flash('THEME SAVED · '+n.toUpperCase())};
$('#mp').onclick=e=>{const u=e.target.dataset.u,x=e.target.dataset.x;if(u!=null)setPal(pals[u].c);else if(x!=null){pals.splice(+x,1);store();drawPals()}};
$('#pi').onclick=()=>$('#pf').click();
$('#pf').onchange=async e=>{let n=0;for(const f of e.target.files){const p=parsePal(await f.text(),f.name.replace(/\.[^.]+$/,''));if(p){pals.push(p);setPal(p.c);n++}}if(n){store();drawPals();flash('IMPORTED '+n+' THEME'+(n>1?'S':''))}else flash('NO 6-COLOR THEME FOUND');e.target.value=''};
$('#pt').onchange=()=>{const p=parsePal($('#pt').value,'PASTED');p?(setPal(p.c),flash('THEME APPLIED · SAVE IT TO KEEP')):flash('NEED 6 HEX COLORS');$('#pt').value=''};
$('#pe').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({name:'theme',colors:cfg.c},null,1)],{type:'application/json'}));a.download='theme.json';a.click();flash('THEME EXPORTED')};
paint();drawPals();
/* ---------- viewport: zoom / pan / aspect ---------- */
const arv=()=>{const[a,b]=S.ar=='custom'?[S.cw||16,S.ch||9]:S.ar.split(':').map(Number);return b/a};
const gv=()=>({vw:innerWidth,vh:Math.max(200,innerHeight-68),z0:Math.min((innerWidth-24)/1000,(Math.max(200,innerHeight-68)-12)/H)});
/* the preview canvas has one pixel per screen pixel (long side capped at 3840), so glyphs stay sharp at any zoom */
function fitCanvas(){if(exp)return;const w=Math.max(320,Math.round(Math.min(1000*Z*(devicePixelRatio||1),3840000/Math.max(1000,H)))),h=Math.round(w*H/1000);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;buildDots()}}
function stageFit(){const{vw,vh,z0}=gv();Z=z0*zm;fitCanvas();$('#stw').style.transform=`translate(${(vw-1000*Z)/2+px}px,${(vh-H*Z)/2+py+4}px) scale(${Z})`;$('#zl').textContent=Math.round(Z*100)+'%'}
function zoomAt(mx,my,f){const{vw,vh,z0}=gv(),o=z0*zm,tx=(vw-1000*o)/2+px,ty=(vh-H*o)/2+py+4,sx=(mx-tx)/o,sy=(my-ty)/o;zm=Math.max(.2,Math.min(8,zm*f));const n=z0*zm;px=mx-sx*n-(vw-1000*n)/2;py=my-sy*n-(vh-H*n)/2-4;stageFit()}
const zc=f=>zoomAt(innerWidth/2,(innerHeight-68)/2,f),zfit=()=>{zm=1;px=py=0;stageFit()};
function sizeStage(){stage.style.height=H+'px';items.forEach(style);stageFit();buildDots()}
function setAR(imm){HT=1000*arv();cancelAnimationFrame(morph);const from=H,t0=performance.now(),ms=imm?0:450,step=n=>{const u=ms?Math.min(1,(n-t0)/ms):1,k=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;H=from+(HT-from)*k;sizeStage();if(u<1)morph=requestAnimationFrame(step)};step(t0)}
$('#zi').onclick=()=>zc(1.2);$('#zo').onclick=()=>zc(1/1.2);$('#zf').onclick=zfit;
vp.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.01));else{px-=e.deltaX;py-=e.deltaY;stageFit()}},{passive:false});
const ptrs=new Map();let pan=null,pinchL=0;
vp.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size==2){const[a,b]=[...ptrs.values()];pinchL=Math.hypot(a[0]-b[0],a[1]-b[1]);pan=null}else if(edit&&mod(e)){box={x:e.clientX,y:e.clientY,id:e.target.closest('.it')&&under(e.clientX,e.clientY).top.id};vp.setPointerCapture(e.pointerId)}
 else{pan={x:e.clientX,y:e.clientY,px,py};if(edit&&!e.target.closest('.it'))select(null)}});
vp.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const o=ptrs.get(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptrs.size==2){const[a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinchL)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinchL);pinchL=d;px+=(e.clientX-o[0])/2;py+=(e.clientY-o[1])/2;stageFit()}
 else if(pan&&!drag){px=pan.px+e.clientX-pan.x;py=pan.py+e.clientY-pan.y;stageFit()}});
const pUp=e=>{ptrs.delete(e.pointerId);pan=null;pinchL=0};vp.addEventListener('pointerup',pUp);vp.addEventListener('pointercancel',pUp);
addEventListener('resize',stageFit);
/* ---------- layers ---------- */
function style(it){const e=els[it.id];if(!e)return;const s=e.style;s.left=it.x+'%';s.top=it.y+'%';s.opacity=it.opacity;s.display=hid(it)?'none':'';
 if(it.type=='t'){s.fontSize=it.size/100*H+'px';s.color=tcol(it);s.fontFamily=fam(it.font);s.fontWeight=it.weight;s.textAlign=it.align;s.letterSpacing=it.track+'em';if(e._t!==it.text){e._t=it.text;e.firstChild.innerHTML=fmt(it.text)}}else s.width=it.w+'%'}
/* selection: multi holds every selected id, sel is the one last clicked */
let multi=new Set(),box=null;
const isSel=i=>multi.has(String(i.id)),picked=()=>items.filter(isSel),mod=e=>e.shiftKey||e.ctrlKey||e.metaKey;
function refresh(){multi=new Set(picked().map(i=>String(i.id)));if(!multi.has(String(sel)))sel=multi.size?[...multi].pop():null;
 document.querySelectorAll('.it').forEach(e=>e.classList.toggle('sel',multi.has(e.dataset.id)));renderOl();renderEd()}
function pickMany(ids,add){if(!add)multi.clear();ids.forEach(i=>multi.add(String(i)));if(ids.length)sel=ids[ids.length-1];refresh()}
function pickToggle(id){id=String(id);if(multi.has(id))multi.delete(id);else{multi.add(id);sel=id}refresh()}
function mount(){document.querySelectorAll('.it').forEach(e=>e.remove());els={};items.forEach(it=>{const e=document.createElement('div');e.className='it';e.dataset.id=it.id;e.innerHTML=(it.type=='i'?`<img src="${it.src}">`:'<span></span>')+'<i class="rz"></i><b class="xx">×</b>';stage.append(e);els[it.id]=e;style(it)});refresh()}
function select(id){sel=id;multi=new Set(id!=null?[String(id)]:[]);refresh()}
const cur=()=>items.find(i=>i.id==sel);
function setEdit(v){edit=v;stage.classList.toggle('edit',v);$('#edb').classList.toggle('on',v)}
$('#edb').onclick=()=>setEdit(!edit);
/* ---------- stacking order: items[0] is the back-most layer; the LAYERS list shows the front-most first ---------- */
const gkey=i=>i.grp&&grp(i.grp)?+i.grp:0,members=g=>items.filter(i=>i.grp==g),unit=i=>gkey(i)?members(i.grp):[i];
function renderOl(){const arrows=k=>`<u class="ar" data-mv="1" data-k2="${k}" title="Move forward">▲</u><u class="ar" data-mv="-1" data-k2="${k}" title="Move backward">▼</u>`,
 row=(it,ind)=>`<div class="lr ${isSel(it)?'on':''} ${ind?'in':''}" draggable="true" data-d="${it.id}" data-s="${it.id}"><i data-ie="${it.id}" class="eye ${it.vis===false?'off':''}"></i><b class="ic">${it.type=='t'?'T':'▣'}</b><span>${it.type=='t'?esc(it.text.replace(/\*|\n/g,' ').slice(0,18)||'Text'):'Image'}</span>${arrows(it.id)}</div>`,
 head=(g,top)=>`<div class="lr gr" data-gd="${g.id}" data-top="${top}"><i class="tag" style="background:${g.color}"></i><i data-ie="g${g.id}" class="eye ${g.vis?'':'off'}"></i><u data-gt="${g.id}">${g.open?'▾':'▸'}</u><b class="ic grip" draggable="true" data-d="g${g.id}" title="Drag to move the folder">⠿</b><input class="gn" data-gn="${g.id}" value="${esc(g.name)}"><input type="color" data-gc="${g.id}" value="${g.color}">${arrows('g'+g.id)}<u data-gx="${g.id}" title="Ungroup">✕</u></div>`;
 let h=groups.filter(g=>!members(g.id).length).map(g=>head(g,'')).join('');const st=[...items].reverse();
 /* a folder with another layer between its members is listed once for each part, so the list always matches the screen */
 for(let i=0;i<st.length;){const k=gkey(st[i]);if(!k){h+=row(st[i++],0);continue}const g=grp(k);h+=head(g,st[i].id);for(;i<st.length&&gkey(st[i])==k;i++)if(g.open)h+=row(st[i],1)}
 ol.innerHTML=h+'<div class="lr gh" data-end="1">DROP HERE TO SEND TO BACK</div>'}
function restack(){items.forEach(i=>stage.append(els[i.id]));renderOl()}
/* put a block of layers directly in front of (above) or behind the reference layers */
function place(b,ref,above){items=items.filter(i=>!b.includes(i));const at=ref.map(r=>items.indexOf(r));items.splice(above?Math.max(...at)+1:Math.min(...at),0,...b)}
function mvPicked(d){if(d>0){for(let i=items.length-2;i>=0;i--)if(isSel(items[i])&&!isSel(items[i+1]))[items[i],items[i+1]]=[items[i+1],items[i]]}
 else for(let i=1;i<items.length;i++)if(isSel(items[i])&&!isSel(items[i-1]))[items[i],items[i-1]]=[items[i-1],items[i]];restack()}
function mvLayer(id,d){if(multi.size>1&&multi.has(String(id)))return mvPicked(d);const i=items.findIndex(x=>x.id==id),n=items[i+d];if(i<0||!n)return;const it=items[i],g=grp(n.grp);
 if(g&&!g.open&&n.grp!=it.grp){let j=i+d;while(items[j+d]&&items[j+d].grp==n.grp)j+=d;items.splice(i,1);items.splice(j,0,it)}else{items[i]=n;items[i+d]=it}restack()}
function mvGroup(gi,d){const b=members(gi);if(!b.length)return;const e=items.indexOf(d>0?b[b.length-1]:b[0]),n=items[e+d];
 if(n)place(b,unit(n),d>0);else{const rest=items.filter(i=>!b.includes(i));items=d>0?[...rest,...b]:[...b,...rest]}restack()}
ol.onclick=e=>{let m;const t=e.target;
 if(m=t.closest('[data-mv]')){const k=m.dataset.k2,d=+m.dataset.mv;if(k[0]=='g')mvGroup(+k.slice(1),d);else{if(!multi.has(k))select(k);mvLayer(k,d)}return}
 if(m=t.closest('.grip')){const b=members(+m.dataset.d.slice(1));if(b.length){setEdit(true);pickMany(b.map(i=>i.id),mod(e))}return}
 if(m=t.closest('[data-ie]')){const id=m.dataset.ie;if(id[0]=='g'){const g=grp(id.slice(1));g.vis=!g.vis}else{const it=items.find(i=>i.id==id);it.vis=it.vis===false}items.forEach(style);renderOl();return}
 if(m=t.closest('[data-gt]')){const g=grp(m.dataset.gt);g.open=!g.open;renderOl();return}
 if(m=t.closest('[data-gx]')){const id=+m.dataset.gx;items.forEach(i=>{if(i.grp==id)i.grp=''});groups=groups.filter(g=>g.id!=id);items.forEach(style);renderOl();renderEd();return}
 if(m=t.closest('[data-s]')){const id=m.dataset.s;setEdit(true);
  if(e.ctrlKey||e.metaKey)pickToggle(id);else if(e.shiftKey){const r=[...ol.querySelectorAll('[data-s]')].map(x=>x.dataset.s),a=r.indexOf(String(sel)),b=r.indexOf(id);
   if(a<0)select(id);else{multi=new Set(r.slice(Math.min(a,b),Math.max(a,b)+1));refresh()}}else select(id)}};
ol.oninput=e=>{const t=e.target;if(t.dataset.gn){grp(t.dataset.gn).name=t.value;ol.querySelectorAll(`[data-gn="${t.dataset.gn}"]`).forEach(x=>{if(x!==t)x.value=t.value})}else if(t.dataset.gc){grp(t.dataset.gc).color=t.value;ol.querySelectorAll(`[data-gd="${t.dataset.gc}"]`).forEach(x=>{x.querySelector('.tag').style.background=t.value;x.querySelector('[data-gc]').value=t.value});items.forEach(style);if(cur())renderEd()}};
let dragKey=null;
const unmark=()=>ol.querySelectorAll('.da,.db').forEach(x=>x.classList.remove('da','db'));
const dropAt=e=>{const m=e.target.closest('[data-gd],[data-s],[data-end]');if(!m)return null;const r=m.getBoundingClientRect();return{m,above:e.clientY<r.top+r.height/2,edge:e.clientY<r.top+r.height*.35}};
ol.ondragstart=e=>{const r=e.target.closest('[data-d]');if(r){dragKey=r.dataset.d;e.dataTransfer.setData('text/plain',dragKey);sfx('pick')}};
ol.ondragend=()=>{dragKey=null;unmark()};
ol.ondragover=e=>{unmark();const t=dropAt(e);if(!t||dragKey==null)return;e.preventDefault();const d=t.m.dataset,line=d.end?'da':d.gd!=null&&dragKey[0]!='g'?(t.edge?'da':'db'):t.above?'da':'db';t.m.classList.add(line)};
ol.ondrop=e=>{e.preventDefault();const t=dropAt(e),k=dragKey;unmark();dragKey=null;if(!t||k==null)return;const d=t.m.dataset;
 if(k[0]=='g'){const b=members(+k.slice(1));if(!b.length)return;
  if(d.end)items=[...b,...items.filter(i=>!b.includes(i))];
  else{const x=items.find(i=>i.id==(d.s||d.top));if(!x||b.includes(x))return;place(b,unit(x),t.above)}}
 else{const it=items.find(i=>i.id==k);if(!it)return;const b=multi.size>1&&isSel(it)?picked():[it];
  if(d.end){b.forEach(i=>i.grp='');items=[...b,...items.filter(i=>!b.includes(i))]}
  else if(d.s){const x=items.find(i=>i.id==d.s);if(b.includes(x))return;place(b,[x],t.above)}   /* rows only reorder */
  else{const top=items.find(i=>i.id==d.top);if(!(t.edge&&top))b.forEach(i=>i.grp=+d.gd);   /* the folder row adds to the folder; its top edge places in front without adding */
   if(!top)items=[...items.filter(i=>!b.includes(i)),...b];else if(!b.includes(top))place(b,[top],true)}}
 sfx('snap');items.forEach(style);restack();renderEd()};
function renderEd(){const it=cur();if(multi.size>1){le.innerHTML=`<div class="n">${multi.size} LAYERS SELECTED. DRAG ONE ON THE SCREEN OR USE THE ARROW KEYS TO MOVE THEM TOGETHER. + GROUP PUTS THEM IN A FOLDER.</div>`;return}if(!it){le.innerHTML='';return}
 const F=(l,k,t,a='',v=it[k])=>`<label class="sl"><span>${l}</span><input data-f="${k}" type="${t}" ${a} value="${esc(v)}"></label>`,Sel=(l,k,o)=>`<label class="sl"><span>${l}</span><select data-f="${k}">${o}</select></label>`,
 O=(arr,c)=>arr.map(a=>`<option ${a==c?'selected':''}>${a}`).join('');
 le.innerHTML=(it.type=='t'?`<textarea data-f="text" rows="3">${esc(it.text)}</textarea>`+F('SIZE','size','range','min=".5" max="40" step=".1"')+F('COLOR','color','color','',tcol(it))+
 Sel('GROUP','grp','<option value="">None'+groups.map(g=>`<option value="${g.id}" ${g.id==it.grp?'selected':''}>${esc(g.name)}`).join(''))+Sel('WEIGHT','weight',O([300,400,500,700,900],it.weight))+Sel('ALIGN','align',O(['left','center','right'],it.align))+
 Sel('FONT','font',fopts(1).replace(`value="${it.font}"`,`value="${it.font}" selected`))+F('TRACKING','track','range','min="-.1" max=".6" step=".01"'):F('WIDTH','w','range','min="2" max="120" step=".5"'))+
 F('OPACITY','opacity','range','min="0" max="1" step=".01"')+F('BASS PULSE','react','range','min="0" max="1" step=".01"');le.querySelectorAll('input[type=range]').forEach(ro)}
le.addEventListener('input',e=>{const k=e.target.dataset.f,it=cur();if(!k||!it)return;const t=e.target.type,v=(t=='range'||t=='number'||k=='weight')?+e.target.value:e.target.value;
 if(k=='color'&&grp(it.grp)){grp(it.grp).color=v;items.forEach(style);renderOl();return}
 if(k=='grp'){it.grp=v?+v:'';style(it);renderOl();renderEd();return}
 it[k]=v;style(it);if(k=='text')renderOl()});
const addText=()=>{const c=cur();items.push(T('New text',50,50,6,{align:'center',weight:500,grp:c?c.grp:''}));mount();select(uid);setEdit(true)};
const addGroup=()=>{const b=picked(),tx=b.find(i=>i.type=='t'),g={id:++gid,name:'Group '+gid,color:tx?tcol(tx):'#0038ff',open:true,vis:true};groups.push(g);b.forEach(i=>i.grp=g.id);items.forEach(style);renderOl();renderEd()};
$('#at').onclick=$('#lat').onclick=()=>{addText();$('#addm').hidden=true};$('#ag').onclick=$('#lag').onclick=()=>{addGroup();$('#addm').hidden=true};
$('#ai2').onclick=$('#lai').onclick=()=>{$('#ai').click();$('#addm').hidden=true};
$('#ai').onchange=e=>{const f=e.target.files[0];if(!f)return;items.push({id:++uid,type:'i',src:URL.createObjectURL(f),x:30,y:50,w:30,opacity:1,react:0,grp:''});mount();select(uid);setEdit(true);e.target.value=''};
$('#adb').onclick=()=>{$('#addm').hidden=!$('#addm').hidden};
function del(){if(!multi.size)return;items=items.filter(i=>!isSel(i));multi.clear();sel=null;mount()}
$('#dl').onclick=del;
$('#fw').onclick=()=>mvLayer(sel,1);$('#bk').onclick=()=>mvLayer(sel,-1);
let drag=null;
/* layers under the pointer, front first. Nearly invisible ones (under 10% opacity) are clicked through when something solid is there too */
function under(x,y){const l=document.elementsFromPoint(x,y).map(e=>e.closest('.it')).filter(Boolean).map(e=>items.find(i=>i.id==e.dataset.id));return{all:l,top:l.find(i=>i.opacity>=.1)||l[0]}}
stage.addEventListener('pointerdown',e=>{if(!edit||exp||!e.target.closest('.it'))return;const own=items.find(i=>i.id==e.target.closest('.it').dataset.id),rz=!!e.target.closest('.rz');
 if(e.target.closest('.xx')){e.stopPropagation();select(own.id);del();return}
 if(mod(e))return;   /* Shift / Ctrl: add to the selection or draw a box, handled by the viewport */
 e.stopPropagation();const u=under(e.clientX,e.clientY),it=rz?own:u.top;
 const held=rz?isSel(own):u.all.some(isSel);   /* pressing anywhere on a selected layer drags the selection, even if another layer covers it */
 if(!held)select(it.id);else if(rz){sel=it.id;refresh()}
 drag={o:it,m:rz?'r':'m',sx:e.clientX,sy:e.clientY,all:picked().map(i=>({i,x:i.x,y:i.y})),s:it.size,w:it.w,bw:els[it.id].offsetWidth};stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!drag)return;const o=drag.o,dx=(e.clientX-drag.sx)/Z,dy=(e.clientY-drag.sy)/Z;
 if(drag.m=='m'){if(!drag.mv&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<=3)return;if(!drag.mv){drag.mv=1;sfx('pick')}
  drag.all.forEach(a=>{a.i.x=a.x+dx/10;a.i.y=a.y+dy/H*100;style(a.i)})}
 else{const k=Math.max(.1,(drag.bw+dx)/drag.bw);o.type=='t'?o.size=Math.max(.5,drag.s*k):o.w=Math.max(2,drag.w*k);style(o)}});
stage.addEventListener('pointerup',()=>{if(drag){const d=drag;drag=null;if(d.mv)sfx('snap');if(d.m=='m'&&!d.mv)select(d.o.id);else renderEd()}});
/* Shift / Ctrl + drag draws a selection box (picks layers whose centre is inside); Shift / Ctrl + click adds or removes one */
const mq=document.createElement('div');mq.id='mq';mq.hidden=true;document.body.append(mq);
vp.addEventListener('pointermove',e=>{if(!box)return;if(!box.mv&&Math.hypot(e.clientX-box.x,e.clientY-box.y)<=3)return;box.mv=1;mq.hidden=false;
 Object.assign(mq.style,{left:Math.min(box.x,e.clientX)+'px',top:Math.min(box.y,e.clientY)+'px',width:Math.abs(e.clientX-box.x)+'px',height:Math.abs(e.clientY-box.y)+'px'})});
const boxEnd=e=>{if(!box)return;const b=box;box=null;if(b.mv){const r=mq.getBoundingClientRect();mq.hidden=true;
  pickMany(items.filter(i=>{if(hid(i))return false;const q=els[i.id].getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}).map(i=>i.id),true)}
 else if(b.id&&e.type=='pointerup')pickToggle(b.id)};
vp.addEventListener('pointerup',boxEnd);vp.addEventListener('pointercancel',boxEnd);
/* ---------- windows / menu / toolbar ---------- */
function dragWin(w){const h=w.querySelector('.sh');let o=null;h.onpointerdown=e=>{if(e.target.closest('button'))return;const r=w.getBoundingClientRect();o={x:e.clientX-r.left,y:e.clientY-r.top};h.setPointerCapture(e.pointerId);w.classList.add('dragging');w.style.right='auto'};
 h.onpointermove=e=>{if(!o)return;w.style.left=Math.max(0,Math.min(innerWidth-60,e.clientX-o.x))+'px';w.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-o.y))+'px'};h.onpointerup=()=>{o=null;w.classList.remove('dragging')}}
dragWin($('#set'));dragWin($('#lw'));
const showMenu=()=>$('#mm').classList.remove('off'),hideMenu=()=>$('#mm').classList.add('off');
$('#mbp').onclick=()=>{hideMenu();if(buf){if(!playing)play()}else noMusic()};
$('#mbs').onclick=()=>{hideMenu();$('#set').hidden=false};$('#mnb').onclick=showMenu;$('#smm').onclick=()=>{$('#set').hidden=true;showMenu()};
$('#gr').onclick=()=>$('#set').hidden=!$('#set').hidden;$('#scl').onclick=()=>$('#set').hidden=true;
$('#lyb').onclick=()=>$('#lw').hidden=!$('#lw').hidden;$('#lcl').onclick=()=>$('#lw').hidden=true;
$('#rs').onclick=()=>{try{localStorage.clear()}catch(e){}location.reload()};
$('#bfb').onclick=()=>$('#bf').click();$('#bf').onchange=e=>{const f=e.target.files[0];if(!f)return;bgImg=new Image();bgImg.src=URL.createObjectURL(f)};$('#bc').onclick=()=>{bgImg=null;$('#bf').value=''};
/* ---------- fonts ---------- */
const useFont=i=>{const f=FONTS[i];if(f[2]&&!document.getElementById('gf'+i)){const l=document.createElement('link');l.id='gf'+i;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f[2]+':wght@400;700&display=swap';document.head.append(l)}document.fonts.load('700 20px '+f[1]).finally(()=>{buildDots();items.forEach(style)})};
$('#fu').onclick=()=>$('#ff').click();
$('#ff').onchange=async e=>{const f=e.target.files[0];if(!f)return;const ab=await f.arrayBuffer(),n='UF'+(++uid),ff=new FontFace(n,ab.slice(0));await ff.load();document.fonts.add(ff);CF.push({label:f.name.replace(/\.\w+$/,''),ab,ff});FONTS.push([f.name.replace(/\.\w+$/,''),`"${n}",sans-serif`]);S.font=FONTS.length-1;$('#fs').innerHTML=fopts();$('#fs').value=S.font;useFont(S.font);renderEd();flash('FONT · '+f.name.toUpperCase())};
/* ---------- settings binding ---------- */
$('#fs').innerHTML=fopts();
const syncK=()=>document.querySelectorAll('[data-k]').forEach(e=>{const v=S[e.dataset.k];e.type=='checkbox'?e.checked=v:e.value=v;e.syn&&e.syn()});
document.querySelectorAll('[data-k]').forEach(e=>{if(e.type=='range')ro(e);e.addEventListener('input',()=>{const k=e.dataset.k;S[k]=e.type=='checkbox'?e.checked:(e.type=='range'||e.type=='number')?+e.value:e.value;
 $('#cu').hidden=S.ar!='custom';if(/^(ar|cw|ch)$/.test(k))setAR();if(/^(dc|dg|gsize|gw)$/.test(k))buildDots();if(k=='font'){useFont(S.font);items.forEach(style)}})});
syncK();
/* ---------- audio ---------- */
let sg=null;const FADE=.02;let ac,an,md,fd,buf=null,rbuf=null,sn=null,rn=null,t0=0,off=0,playing=false;const tm=$('#tm'),sl=$('#sl'),sk=$('#sk'),pl=$('#pl'),mt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function initAudio(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=.6;md=ac.createMediaStreamDestination();const z0=ac.createGain();z0.gain.value=0;an.connect(z0);z0.connect(ac.destination);fd=new Uint8Array(an.frequencyBinCount)}
const pos=()=>buf?(playing?Math.min(ac.currentTime-t0,buf.duration):off):0;
function play(){if(!buf)return;initAudio();ac.resume();sn=ac.createBufferSource();sn.buffer=buf;sg=ac.createGain();sn.connect(sg);sg.connect(ac.destination);sg.connect(md);{const t=ac.currentTime;if(exp)sg.gain.value=1;else{sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(1,t+FADE)}}if(rbuf){rn=ac.createBufferSource();rn.buffer=rbuf;rn.connect(an)}else{rn=null;sn.connect(an)}
 sn.onended=()=>{if(playing&&pos()>=buf.duration-.05){playing=false;off=0}};t0=ac.currentTime-off;sn.start(0,off);if(rn)rn.start(0,Math.min(off,rbuf.duration-.01));playing=true}
function pause(){if(!playing)return;off=pos();const t=ac.currentTime,g=sg,s=sn;s.onended=null;
 if(g){try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+FADE)}catch(e){}}
 try{s.stop(t+FADE+.005)}catch(e){}
 if(g)setTimeout(()=>{try{g.disconnect()}catch(e){}},(FADE+.05)*1000);
 if(rn){try{rn.stop()}catch(e){}rn=null}playing=false}
const noMusic=()=>flash('NO MUSIC YET · LOAD IT IN SETTINGS OR DROP A SONG ON THE PAGE');
const toggle=()=>buf?(playing?pause():play()):noMusic();
function seek(t){const p=playing;if(p)pause();off=t;if(p)play()}
async function loadBuf(ab,auto,stem){initAudio();try{flash('DECODING…');const b=await ac.decodeAudioData(ab),p=playing;if(p)pause();if(stem){rbuf=b;sl.textContent='REACTION STEM: '+stem.toUpperCase()}else{buf=b;off=0}if(p||(auto&&!stem))play();flash(stem?'STEM LOADED':'MUSIC LOADED');return true}catch(e){flash('COULD NOT DECODE THIS FILE');return false}}
/* the original music / stem files are kept so SAVE can put them in the project (decoding empties the buffer, so copy it first) */
let trackFile=null,stemFile=null;
const load=async(f,stem,auto=true)=>{const ab=await f.arrayBuffer(),keep=new Blob([ab],{type:f.type});if(!await loadBuf(ab,auto,stem?f.name:0))return;
 if(stem){stemName=f.name;stemFile=keep}else{trackName=f.name;trackFile=keep}};
pl.onclick=toggle;sk.oninput=()=>buf&&seek(sk.value/1000*buf.duration);
$('#lm').onclick=()=>$('#af').click();$('#ls').onclick=()=>$('#rf').click();
$('#af').onchange=e=>{e.target.files[0]&&load(e.target.files[0]);hideMenu()};$('#rf').onchange=e=>e.target.files[0]&&load(e.target.files[0],1);
$('#rc').onclick=()=>{const p=playing;if(p)pause();rbuf=null;stemName='';stemFile=null;$('#rf').value='';sl.textContent='REACTION: FULL MIX';if(p)play()};
/* ---------- drag & drop screen: shown while a project file is dragged over the page, or by OPEN ---------- */
let dropStays=false,inner=false,dropT=0;
function showDrop(stay){if(exp)return;const d=$('#dz');if(d.hidden){d.hidden=false;dropStays=!!stay}else if(stay)dropStays=true}
function hideDrop(){clearTimeout(dropT);dropStays=false;$('#dz').hidden=true;$('#dz').classList.remove('over')}
const dragOut=()=>{$('#dz').classList.remove('over');if(!dropStays)hideDrop()};
addEventListener('dragstart',()=>{inner=true},true);addEventListener('dragend',()=>{inner=false},true);addEventListener('pointerdown',()=>{inner=false},true);
addEventListener('dragover',e=>{e.preventDefault();if(inner||!e.dataTransfer.types.includes('Files'))return;
 const i=e.dataTransfer.items[0];if($('#dz').hidden&&i&&i.type&&i.type!='application/json')return;   /* songs and pictures have a type, .delta files do not */
 showDrop();$('#dz').classList.add('over');clearTimeout(dropT);dropT=setTimeout(dragOut,900)});
addEventListener('dragleave',e=>{if(!e.relatedTarget){clearTimeout(dropT);dragOut()}});
addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0],shown=!$('#dz').hidden;if(!f)return dragOut();hideDrop();
 if(/\.(delta|json)$/i.test(f.name)){hideMenu();const h=DESK?(DESK.pathFor(f)?deskHandle({name:f.name,path:DESK.pathFor(f)}):null):e.dataTransfer.items[0]?.getAsFileSystemHandle?.();Promise.resolve(h).catch(()=>null).then(h=>openProject(f,h));return}
 if(/^(audio|video)/.test(f.type)){hideMenu();load(f,/stem|drum|kick|snare|bass|react/i.test(f.name));return}
 if(shown)flash('THAT IS NOT A .DELTA PROJECT FILE')});
$('#dzo').onclick=pickOpen;$('#dzx').onclick=hideDrop;$('#dz').onclick=e=>{if(e.target.id=='dz')hideDrop()};
/* inside a text box the browser's own undo / copy / paste apply */
function typing(t){return!!(t.matches&&t.matches('textarea,input:not([type]),input[type=text],input[type=number]')||t.isContentEditable)}
const q=new URLSearchParams(location.search).get('audio');if(q)fetch(q).then(r=>r.arrayBuffer()).then(b=>loadBuf(b,false)).catch(()=>{});
const band=(lo,hi)=>{const k=ac.sampleRate/2048;let s=0,n=0;for(let i=Math.floor(lo/k);i<=Math.ceil(hi/k);i++){s+=fd[i];n++}return s/n/255};
function react(dt,now){let x=0;
 if(S.demo)x=.5+.5*Math.sin(now/650)*Math.sin(now/2100+1);
 else if(playing){an.getByteFrequencyData(fd);const v=band(30,150);pk=Math.max(v,pk*Math.pow(.9996,dt*60));x=Math.min(1,v/(pk+.02)*(.4+S.sens*1.2))}
 env=x>env?env+(x-env)*Math.min(1,dt*18):env*Math.pow(S.rel,dt*60)}
addEventListener('keydown',e=>{if(!$('#dz').hidden){if(e.key=='Escape')hideDrop();return}if(e.key=='Escape'){$('#set').hidden=$('#lw').hidden=$('#rd').hidden=$('#addm').hidden=true;return}
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&(/^s$/i.test(e.key)||!e.shiftKey&&/^o$/i.test(e.key))){e.preventDefault();/^s$/i.test(e.key)?saveProject(e.shiftKey):showDrop(true);return}
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&!typing(e.target)){const k=e.key.toLowerCase();
  if(k=='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(k=='y'){e.preventDefault();redo();return}
  if(!e.shiftKey&&(k=='c'||k=='x')&&multi.size&&!String(getSelection())){e.preventDefault();k=='c'?copyLayers():cutLayers();return}
  if(!e.shiftKey&&k=='v'&&clip){e.preventDefault();pasteLayers();return}}
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
 if((e.ctrlKey||e.metaKey)&&edit&&/^a$/i.test(e.key)){e.preventDefault();pickMany(items.filter(i=>!hid(i)).map(i=>i.id));return}
 if(e.ctrlKey||e.metaKey)return;
 if(edit&&multi.size&&/^Arrow/.test(e.key)){e.preventDefault();const n=e.shiftKey?10:1,dx={ArrowLeft:-n,ArrowRight:n}[e.key]||0,dy={ArrowUp:-n,ArrowDown:n}[e.key]||0;picked().forEach(i=>{i.x+=dx/10;i.y+=dy/H*100;style(i)});return}
 if(e.code=='Space'){e.preventDefault();toggle()}else if(e.key=='+'||e.key=='=')zc(1.2);else if(e.key=='-')zc(1/1.2);else if(e.key=='0')zfit();else if(e.key=='Delete'||e.key=='Backspace')multi.size&&del()});
/* ---------- glyph smoke ---------- */
let sp=[],sw=0,cum=[];
const nh=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},sm=t=>t*t*(3-2*t);
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi),a=nh(xi,yi),b=nh(xi+1,yi),c=nh(xi,yi+1),d=nh(xi+1,yi+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
const gi=s=>{for(let i=0;i<cum.length;i++)if(s<=cum[i])return i;return cum.length-1};
function buildDots(){const cs=cv.height/(52/S.gsize),g=Array.from(S.dg||'@'),n=g.length;sw=Math.ceil(cs*1.3)+2;if(sw%2)sw++;   /* even size: the centre lands on a whole pixel */
 const wt=n==1?[1]:n==2?[.5,.5]:[.42,.36,...Array(n-2).fill(.22/(n-2))];let a=0;cum=wt.map(x=>a+=x);
 sp=g.map(ch=>{const c=document.createElement('canvas');c.width=c.height=sw;const x=c.getContext('2d'),m=sw/2,r=cs*.36;x.fillStyle=x.strokeStyle=S.dc;const base=cs*.085,W=S.gw;x.lineWidth=Math.max(.5,base*W);x.lineJoin='round';x.font=`400 ${cs*.95}px ${fam('')}`;
  if(ch=='♡'){x.beginPath();x.moveTo(m,m+r*.9);x.bezierCurveTo(m-r*1.5,m-r*.1,m-r*.8,m-r*1.1,m,m-r*.35);x.bezierCurveTo(m+r*.8,m-r*1.1,m+r*1.5,m-r*.1,m,m+r*.9);x.stroke()}
  else{x.textAlign='left';x.textBaseline='alphabetic';const t=x.measureText(ch),fa=t.fontBoundingBoxAscent!=null?t.fontBoundingBoxAscent:cs*.8,fd=t.fontBoundingBoxDescent!=null?t.fontBoundingBoxDescent:cs*.2;
   const tx=Math.round(m-t.width/2),ty=Math.round(m+(fa-fd)/2);x.fillText(ch,tx,ty);
   if(W!=1){x.lineWidth=base*Math.abs(W-1);if(W<1)x.globalCompositeOperation='destination-out';x.strokeText(ch,tx,ty)}}   /* thicker: add an outline; thinner: cut one away */
    /* same spot as the old centred text, but snapped to the pixel grid so edges stay crisp */
  return c})}
let ee=0,fx=0,fy=-1;
function shape(m,X,Y,A,W){const sc=x=>x<=0?0:x>=1?1:sm(x);fx=0;fy=-1;
 if(m=='radial'||m=='corners'){let ox=A/2,oy=.5;if(m=='corners'){ox=X<A/2?0:A;oy=Y<.5?0:1}
  const dx=X-ox,dy=Y-oy,r=Math.hypot(dx,dy),k=1/(r+.05);fx=dx*k;fy=dy*k;ee=m=='radial'?sc(1-Math.abs(r-.28)/(W*.65)):sc(1-r/(W*1.3))}
 else if(m=='edges'){const l=X,r=A-X,t=Y,b=1-Y,d=Math.min(l,r,t,b);ee=sc(1-d/(W*.65));fx=d==l?1:d==r?-1:0;fy=d==t?1:d==b?-1:0}
 else if(m=='bottom')ee=sc((Y-.15)/(W*1.3));
 else if(m=='column')ee=sc(1-Math.abs(X-A/2)/(W*.6))*Math.min(1,.35+.9*Y);
 else if(m=='full')ee=.85;
 else{const p=(X-A*.5)*.78+(Y-.55)*.62;fx=.27;fy=-.96;ee=sc(1-Math.abs(p+.06)/W)*Math.min(1,.35+.9*Y)}}
function smk(x,y,ph,c,s){const D=ph*1.4;x-=fx*D;y-=fy*D;
 const a=vn(x*1.3+c*.9,y*1.3+s*.9),b=vn(x*1.3+7.1-s*.9,y*1.3+3.7+c*.9),x2=x+(a-.5)*1.7,y2=y+(b-.5)*1.7,
 a2=vn(x2*2.3+3.3+s*.6,y2*2.3+c*.6),b2=vn(x2*2.3-4.1+c*.6,y2*2.3+8.2-s*.6),x3=x2+(a2-.5)*.8,y3=y2+(b2-.5)*.8,
 n1=vn(x3*2.4,y3*2.4),r=1-Math.abs(2*n1-1);return .6*vn(x2*1.2+11,y2*1.2)+.9*r*r}
function gl(){if(!S.dots||!sp.length)return;const w=cv.width,h=cv.height,R=52/S.gsize,cs=h/R,asp=w/h,tau=ft/S.gloop,pA=(tau%1+1)%1,pB=(pA+.5)%1,wA=1-Math.abs(2*pA-1),wB=1-wA,nm=Math.sqrt(wA*wA+wB*wB),c=Math.cos(tau*6.2832),s2=Math.sin(tau*6.2832);
 for(let j=0;j*cs<h+cs;j++)for(let i=0;i*cs<w+cs;i++){const X=i/R,Y=j/R;shape(S.gmode,X,Y,asp,.46);const e=ee;if(e<=.01)continue;
  const f=.6+(wA*(smk(X,Y,pA,c,s2)-.6)+wB*(smk(X,Y,pB,c,s2)-.6))/nm,d=e*(f*1.3-.2)+(nh(i+7,j+3)-.5)*.05;if(d<=.04)continue;
  cx.globalAlpha=.45*Math.min(1,d*6);cx.drawImage(sp[gi(1-Math.min(1,d))],Math.round(i*cs-sw/2),Math.round(j*cs-sw/2))}
 cx.globalAlpha=1}
/* ---------- canvas overlays (used for video render) ---------- */
function drawItems(c,w,h){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';items.forEach(it=>{if(hid(it))return;const sc=1+env*it.react*.08;c.save();c.globalAlpha=it.opacity;
 if(it.type=='i'){const im=els[it.id].firstChild;if(im&&im.naturalWidth){const iw=it.w/100*w,ih=iw*im.naturalHeight/im.naturalWidth;c.translate(it.x/100*w,it.y/100*h);c.scale(sc,sc);c.drawImage(im,-iw/2,-ih/2,iw,ih)}}
 else{const fs=it.size/100*h,lh=fs*1.05,ff=fam(it.font),lines=it.text.split('\n');c.fillStyle=tcol(it);c.textBaseline='middle';c.textAlign='left';try{c.letterSpacing=it.track*fs+'px'}catch(e){}
  const runs=lines.map(l=>l.split(/\*\*(.+?)\*\*/).map((t,i)=>({t,b:i%2}))),ms=r=>{c.font=`${r.b?700:it.weight} ${fs}px ${ff}`;return c.measureText(r.t).width},ws=runs.map(l=>l.reduce((a,r)=>a+ms(r),0)),ax=it.x/100*w,ay=it.y/100*h;
  c.translate(ax,ay);c.scale(sc,sc);c.translate(-ax,-ay);
  runs.forEach((l,i)=>{let x=it.align=='right'?ax-ws[i]:it.align=='center'?ax-ws[i]/2:ax;const y=ay-lines.length*lh/2+lh*(i+.5);l.forEach(r=>{const wd=ms(r);c.fillText(r.t,x,y);x+=wd})})}
 c.restore()})}
/* ---------- render to video ---------- */
/* optional ffmpeg helper (tools/delta-helper.mjs): turns the full colour render into a sharp, compatible H.264 file with x264 */
const HELPER=DESK?DESK.helperUrl:'http://127.0.0.1:8765',HH=DESK&&DESK.token?{'X-Delta-Token':DESK.token}:{};let helperOk=false,helperInfo=null,outTouched=false;
async function helperPing(){try{if(!HELPER)throw 0;const r=await fetch(HELPER+'/ping',{cache:'no-store',headers:HH,signal:AbortSignal.timeout(900)}),j=await r.json();helperOk=!!(j&&j.ok&&j.x264);helperInfo=j}catch(e){helperOk=false;helperInfo=null}syncOut();rsum()}
function syncOut(){const o=$('#rout');[...o.options].forEach(op=>{if(op.value!='vp9')op.disabled=!helperOk});if(!helperOk&&o.value!='vp9')o.value='vp9';
 if(helperOk&&DESK&&!outTouched&&o.value=='vp9')o.value='h264x2';   /* the desktop app ships its own ffmpeg, so compatible H.264 is the default there */
 $('#rouh').textContent=helperOk?(DESK?'BUNDLED ':'')+'FFMPEG '+String(helperInfo.ffmpeg).split('-')[0].toUpperCase()+' · THE RENDER IS CONVERTED WITH x264 WHEN IT FINISHES':DESK?'THE BUNDLED FFMPEG DID NOT START · ONLY THE FULL COLOUR VP9 OUTPUT IS AVAILABLE':'THE H.264 CHOICES NEED THE FFMPEG HELPER · SEE THE README · START IT, THEN REOPEN THIS WINDOW'}
async function viaFfmpeg(ab,x,q){const set=t=>{$('#ovt').textContent=t};set('SENDING TO FFMPEG…');let id;
 try{const r=await fetch(`${HELPER}/convert?mode=${q.mode}&maxrate=${Math.round(q.maxrate/1000)}&preset=${q.preset}&dur=${q.dur.toFixed(3)}`,{method:'POST',headers:HH,body:new Blob([ab])});if(!r.ok)throw new Error('helper said '+r.status);id=(await r.json()).id}catch(e){console.error(e);return null}
 for(;;){if(x.cancel){fetch(`${HELPER}/job/${id}/cancel`,{method:'POST',headers:HH}).catch(()=>{});return'cancel'}
  let j;try{j=await(await fetch(`${HELPER}/job/${id}`,{cache:'no-store',headers:HH})).json()}catch(e){return null}
  if(j.state=='error'){console.error('ffmpeg:',j.msg);return null}if(j.state=='done')break;
  set('CONVERTING TO H.264 · '+Math.round(j.pct*100)+'%'+(j.speed&&j.speed!='N/A'?' · '+j.speed.replace('x','×'):''));await new Promise(r=>setTimeout(r,400))}
 try{set('RECEIVING FILE…');const r=await fetch(`${HELPER}/job/${id}/file`,{headers:HH});if(!r.ok)return null;return await r.blob()}catch(e){return null}}
const rsum=()=>{const fast=$('#rmode').value=='fast'&&FAST;$('#rorow').hidden=!fast;const fps=($('#rfps').value=='custom'?+$('#rcf').value:+$('#rfps').value)||30,d=buf?buf.duration:0,sd=Math.round((($('#rres').value=='custom'?+$('#rcr').value:+$('#rres').value)||1080)/2)*2,a=arv();   /* sd = pixels on the short side: the height for landscape and square, the width for portrait */
 let wp,hp;if(a<=1){hp=sd;wp=Math.round(sd/a/2)*2}else{wp=sd;hp=Math.round(sd*a/2)*2}
 {const big=Math.max(wp,hp);if(big>4096){const k=4096/big;wp=Math.round(wp*k/2)*2;hp=Math.round(hp*k/2)*2}}

 rqSync(wp,hp,fps);$('#rsum').innerHTML=`<div><i>RESOLUTION</i><b>${wp} × ${hp} px · ${S.ar.toUpperCase()}${fast&&helperOk&&$('#rout').value=='h264x2'&&Math.max(wp,hp)*2<=4096?' → file '+wp*2+' × '+hp*2:''}</b></div><div><i>FRAME RATE</i><b>${fps} fps</b></div><div><i>LENGTH</i><b>${buf?mt(d)+(fast?' · high quality':' · quick, real time'):'no music'}</b></div><div><i>EST. SIZE</i><b>${buf?'≈ '+Math.round(fastBitrate(wp,hp,fps)*d/8e6)+' MB':'—'}</b></div><div><i>VIDEO BITRATE</i><b>≈ ${Math.round(fastBitrate(wp,hp,fps)/1e5)/10} Mbps</b></div>`+(!buf?'<p>LOAD YOUR MUSIC FIRST</p>':fast?'<p>HIGH QUALITY · FRAME BY FRAME, NO DROPPED FRAMES · CAN TAKE LONGER THAN THE SONG · KEEP THIS TAB OPEN</p>':wp*hp*fps>1920*1080*60?'<p>HEAVY SETTINGS · FRAMES MAY BE DROPPED</p>':'<p>QUICK · TAKES AS LONG AS THE SONG · KEEP THIS TAB VISIBLE</p>')+(buf&&!fast?'<p>QUICK USES STANDARD COLOUR · PICK HIGH QUALITY FOR FULL COLOUR</p>':'');
 $('#rgo').disabled=!buf;$('#rcr').hidden=$('#rres').value!='custom';$('#rcf').hidden=$('#rfps').value!='custom';return[wp,hp,fps]};
$('#rn').onclick=()=>{rsum();$('#rd').hidden=false;fnSync();helperPing()};$('#rout').addEventListener('change',()=>{outTouched=true});$('#rout').onchange=$('#rres').onchange=$('#rfps').onchange=$('#rmode').onchange=$('#rcr').oninput=$('#rcf').oninput=rsum;$('#rno').onclick=()=>$('#rd').hidden=true;
/* name of the finished video: typed in the render dialog (default: the project's file name), cleaned so any system accepts it */
let outBase='',outTyped=false;
const WINRES=/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
function cleanBase(n,fb){let b=String(n==null?'':n).replace(/[\u0000-\u001f\\/:*?"<>|]+/g,'').replace(/\.(mp4|webm|mkv|mov)$/i,'').replace(/^[\s.]+|[\s.]+$/g,'').slice(0,80).trim();if(WINRES.test(b))b+='_';return b||fb||''}
const outDefault=()=>cleanBase(typeof fileN==='string'&&fileN?fileN.replace(/\.(delta|json)$/i,''):'','project-delta');
const outName=ext=>cleanBase(outBase,'project-delta')+'.'+ext;
function fnHint(){const b=cleanBase($('#rfn').value,'project-delta');$('#rfnh').textContent='SAVED AS '+(b+($('#rmode').value=='rt'?'.mp4 (OR .webm, DEPENDING ON YOUR BROWSER)':'.mp4')).toUpperCase()}
function fnSync(){const i=$('#rfn');if(!outTyped)i.value=outDefault();fnHint()}
$('#rfn').addEventListener('input',()=>{outTyped=true;fnHint()});
$('#rfn').addEventListener('blur',()=>{if(!cleanBase($('#rfn').value)){outTyped=false;$('#rfn').value=outDefault()}else $('#rfn').value=cleanBase($('#rfn').value);fnHint()});
$('#rfn').addEventListener('keydown',e=>{if(e.key=='Enter'&&!$('#rgo').disabled){e.preventDefault();$('#rfn').blur();$('#rgo').click()}});
$('#rmode').addEventListener('change',fnHint);
$('#rgo').onclick=async()=>{outBase=$('#rfn').value;const[wp,hp,fps]=rsum();sfxStop();$('#rd').hidden=true;$('#set').hidden=$('#lw').hidden=$('#addm').hidden=true;
  if($('#rmode').value=='fast'){if(FAST&&await renderFast(wp,hp,fps))return;flash('HIGH QUALITY RENDER NOT AVAILABLE · USING QUICK REAL TIME')}if(FAST&&await renderLive(wp,hp,fps))return;renderRT(wp,hp,fps)};
function renderRT(wp,hp,fps){initAudio();
 const mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
 if(!mime){flash('VIDEO RECORDING IS NOT SUPPORTED HERE');return}
 pause();off=0;select(null);stage.classList.add('rec');document.body.classList.add('rendering');cv.width=wp;cv.height=hp;buildDots();cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
 const rec=new MediaRecorder(new MediaStream([...cv.captureStream(fps).getVideoTracks(),...md.stream.getAudioTracks()]),{mimeType:mime,videoBitsPerSecond:fastBitrate(wp,hp,fps)}),ch=[];
 rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
 rec.onstop=()=>{if(exp0.discard)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(ch,{type:mime.split(';')[0]}));a.download=outName(mime.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);const sec=(performance.now()-exp0.t0)/1000,mb=ch.reduce((s,b)=>s+b.size,0)*8/sec/1e6;flash('RENDER FINISHED · BROWSER RECORDER GAVE '+mb.toFixed(1)+' MBPS · IT MAY IGNORE THE BITRATE FADER');sfx('finish')};
 const exp0={rec,on:false,discard:false,t0:performance.now()};exp=exp0;$('#ov').hidden=false;rec.start(500);play();exp0.on=true}
function endRender(discard){const r=exp;if(!r)return;r.discard=!!discard;exp=null;$('#ov').hidden=true;stage.classList.remove('rec');document.body.classList.remove('rendering');
 if(r.live){pause();setAR(true);finishLive(r);return}
 if(r.rec.state!='inactive')r.rec.stop();r.rec.stream.getVideoTracks().forEach(t=>t.stop());pause();setAR(true)}
/* ---------- real time render with our own encoder: the song plays live and every frame goes to the same WebCodecs encoder fast render uses,
   so the bitrate fader is obeyed (the browser's MediaRecorder ignores it and starves the picture) ---------- */
const RANK={sw:0,hw:1,vp9:2};
async function renderLive(wp,hp,fps){
 const br=fastBitrate(wp,hp,fps);let cands=[],aud=null;
 try{cands=await videoCands(wp,hp,fps,br,'auto');aud=await pickAudio()}catch(e){}
 if(!buf||!cands.length||!aud)return false;
 cands.sort((a,b)=>RANK[a.label]-RANK[b.label]);const cand=cands[0],ss=+$('#rss').value==2&&Math.max(wp,hp)<=2600?2:1;   /* software H.264 first: hardware encoders often ignore the bitrate */
 const target=new Mp4Muxer.ArrayBufferTarget(),muxer=new Mp4Muxer.Muxer({target,video:{codec:cand.n,width:wp,height:hp,frameRate:fps},audio:{codec:aud.n,numberOfChannels:aud.ch,sampleRate:aud.sr},fastStart:'in-memory',firstTimestampBehavior:'offset'});
 const r={live:true,on:false,fps,wp,hp,last:-1,drops:0,bytes:0,kf:Math.max(1,Math.round(fps)),aud,muxer,target,err:null,label:cand.label,discard:false};
 r.venc=new VideoEncoder({output:(c,m)=>{r.bytes+=c.byteLength;muxer.addVideoChunk(c,m)},error:e=>{r.err=e}});r.venc.configure(cand.cfg);
 pause();off=0;select(null);stage.classList.add('rec');document.body.classList.add('rendering');
 cv.width=wp*ss;cv.height=hp*ss;buildDots();cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
 if(ss>1){r.oc=document.createElement('canvas');r.oc.width=wp;r.oc.height=hp;r.ox=r.oc.getContext('2d');r.ox.imageSmoothingEnabled=true;r.ox.imageSmoothingQuality='high'}
 exp=r;$('#ov').hidden=false;$('#ovt').textContent='RENDERING 0%';play();r.on=true;return true}
/* called from tick after the frame is drawn: one video frame per 1/fps of song time */
function liveFrame(){const r=exp;if(!r||!r.on||!playing)return;
 if(r.err){const e=r.err;r.err=null;flash('ENCODER ERROR · '+String(e.message||e).slice(0,50).toUpperCase());endRender(true);return}
 const idx=Math.floor(pos()*r.fps+1e-6);if(idx<=r.last)return;
 if(r.venc.encodeQueueSize>6){r.drops+=idx-r.last;r.last=idx;return}   /* encoder can't keep up: skip */
 const src=r.oc?(r.ox.drawImage(cv,0,0,r.wp,r.hp),r.oc):cv,us=i=>Math.round(i*1e6/r.fps),vf=new VideoFrame(src,{timestamp:us(idx),duration:us(1)});
 for(let i=Math.max(r.last+1,idx-7);i<=idx;i++){const f=i==idx?vf:new VideoFrame(vf,{timestamp:us(i),duration:us(1)});r.venc.encode(f,{keyFrame:i%r.kf==0});f.close()}   /* a late tick repeats the picture so the frame rate stays steady */
 r.last=idx}
async function finishLive(r){
 try{if(r.discard){try{r.venc.close()}catch(e){}flash('RENDER CANCELLED');return}
  flash('FINISHING VIDEO…');await r.venc.flush();if(r.err)throw r.err;
  const aud=r.aud,outS=Math.min(buf.duration,(r.last+1)/r.fps),src=aud.n=='opus'&&buf.sampleRate!=aud.sr?await resample(buf,aud.sr):buf,sr=aud.sr,ch=aud.ch,total=Math.min(src.length,Math.round(outS*sr)),CH=8192;
  const aenc=new AudioEncoder({output:(c,m)=>r.muxer.addAudioChunk(c,m),error:e=>{r.err=e}});aenc.configure(aud.cfg);
  for(let p=0;p<total&&!r.err;p+=CH){const n=Math.min(CH,total-p),d=new Float32Array(n*ch);for(let c=0;c<ch;c++)d.set(src.getChannelData(Math.min(c,src.numberOfChannels-1)).subarray(p,p+n),c*n);
   const ad=new AudioData({format:'f32-planar',sampleRate:sr,numberOfFrames:n,numberOfChannels:ch,timestamp:Math.round(p/sr*1e6),data:d});aenc.encode(ad);ad.close();
   while(aenc.encodeQueueSize>16&&!r.err)await Promise.race([new Promise(q=>aenc.addEventListener('dequeue',q,{once:true})),new Promise(q=>setTimeout(q,80))])}
  await aenc.flush();aenc.close();if(r.err)throw r.err;
  r.muxer.finalize();const mb=r.target.buffer.byteLength/1048576,a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.target.buffer],{type:'video/mp4'}));a.download=outName('mp4');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);
  flash('RENDER FINISHED · '+Math.round(mb)+' MB · '+(mb*8.388608/outS).toFixed(1)+' MBPS'+(r.label=='sw'?' · SOFTWARE ENCODER':'')+(r.drops?' · '+r.drops+' FRAMES DROPPED':''));sfx('finish')}
 catch(e){console.error(e);flash('RENDER FAILED · '+String(e.message||e).slice(0,60).toUpperCase())}
 finally{try{r.venc.state!='closed'&&r.venc.close()}catch(e){}}}
$('#ovs').onclick=()=>xr?xr.stop=true:endRender();$('#ovc').onclick=()=>xr?xr.cancel=true:endRender(true);
/* ---------- fast render: frame by frame, no waiting for playback (WebCodecs + mp4-muxer) ---------- */
/* video bitrate fader: 0.5 to 120 Mbps on a log scale. AUTO follows resolution and frame rate (about 0.375 bits per pixel per frame, so fine glyphs stay free of compression smearing); moving the fader fixes the value */
let rqAuto=true,rqMbps=20;
const RQ_MIN=.5,RQ_MAX=120,rqPos=m=>Math.round(1000*Math.log(m/RQ_MIN)/Math.log(RQ_MAX/RQ_MIN)),
 rqVal=p=>{const m=RQ_MIN*Math.pow(RQ_MAX/RQ_MIN,p/1000);return m<10?Math.round(m*10)/10:m<40?Math.round(m*2)/2:Math.round(m)},
 fastBitrate=(w,h,f)=>Math.round(Math.min(RQ_MAX,Math.max(RQ_MIN,rqAuto?w*h*f*.375/1e6:rqMbps))*1e6),
 REF=[[2160,'2160p',6,14],[1440,'1440p',3,8],[1080,'1080p',1.2,2.8],[720,'720p',.7,1.5],[480,'480p',.45,.8],[360,'360p',.27,.45],[0,'240p',.09,.2]];   /* typical streaming-site bitrates, low motion to high motion */
function rqSync(w,h,f){const m=fastBitrate(w,h,f)/1e6,r=REF.find(x=>Math.min(w,h)>=x[0]);
 if(rqAuto)$('#rq').value=rqPos(m);
 $('#rbv').textContent=(m<10?m.toFixed(1):String(Math.round(m*10)/10))+' MBPS'+(rqAuto?' · AUTO':'');$('#rqa').classList.toggle('on',rqAuto);
 $('#rqh').textContent='STREAMING SITES USE ABOUT '+r[2]+'–'+r[3]+' MBPS AT '+r[1].toUpperCase()+(m<r[2]?' · THIS IS LOWER: EXPECT BLOCKY GLYPHS':'')}
$('#rq').oninput=()=>{rqAuto=false;rqMbps=rqVal(+$('#rq').value);rsum()};$('#rqa').onclick=()=>{rqAuto=true;rsum()};
const FAST=!!(window.VideoEncoder&&window.AudioEncoder&&window.VideoFrame&&window.AudioData&&window.Mp4Muxer&&window.OfflineAudioContext);
if(!FAST){const m=$('#rmode');m.value='rt';m.querySelector('[value=fast]').disabled=true}
const sleep0=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)});
const avcLevel=(w,h,fps,br)=>{const mb=Math.ceil(w/16)*Math.ceil(h/16),mbs=mb*fps;for(const[l,fs,ps,bm]of[[0x1f,3600,108000,17.5e6],[0x28,8192,245760,25e6],[0x29,8192,245760,62.5e6],[0x2a,8704,522240,62.5e6],[0x32,22080,589824,168.75e6],[0x33,36864,983040,3e8],[0x34,36864,2073600,3e8]])if(mb<=fs&&mbs<=ps&&br<=bm)return l;return 0x34};
/* video encoders to try, best first. Some hardware encoders quietly ignore the requested bitrate, so the render checks what comes out and moves on to the software encoder if needed */
async function videoCands(wp,hp,fps,br,mode){
  const lv=avcLevel(wp,hp,fps,br).toString(16);
  for(const bm of['constant','variable']){
    const base={width:wp,height:hp,bitrate:br,framerate:fps,latencyMode:'quality',bitrateMode:bm},avc={codec:'avc1.6400'+lv,...base,avc:{format:'avc'}};
    const list=[];if(mode!='sw')list.push({n:'avc',label:'hw',cfg:avc});
    list.push({n:'avc',label:'sw',cfg:{...avc,hardwareAcceleration:'prefer-software'}},{n:'vp9',label:'vp9',cfg:{codec:wp*hp>2228224?'vp09.00.50.08':'vp09.00.40.08',...base}});
    const ok=[];for(const c of list){try{if((await VideoEncoder.isConfigSupported(c.cfg)).supported)ok.push(c)}catch(e){}}
    if(ok.length)return ok}
  return[]}
async function cands444(wp,hp,fps,br){
  for(const bm of['constant','variable']){const cfg={codec:wp*hp>2228224?'vp09.01.50.08.03':'vp09.01.40.08.03',width:wp,height:hp,bitrate:br,framerate:fps,latencyMode:'quality',bitrateMode:bm};
    try{if((await VideoEncoder.isConfigSupported(cfg)).supported)return[{n:'vp9',label:'444',cfg}]}catch(e){}}
  return[]}
async function pickAudio(){const ch=Math.min(2,buf.numberOfChannels);
  for(const o of[{n:'aac',c:'mp4a.40.2',sr:buf.sampleRate},{n:'opus',c:'opus',sr:48000}]){const cfg={codec:o.c,sampleRate:o.sr,numberOfChannels:ch,bitrate:192000};try{if((await AudioEncoder.isConfigSupported(cfg)).supported)return{n:o.n,cfg,sr:o.sr,ch}}catch(e){}}
  return null}
/* the same low-end reading the live preview uses (analyser, 30-150 Hz), but computed for every frame without playing the track */
async function bassBands(src,fps,frames){const sr=src.sampleRate,oc=new OfflineAudioContext(1,Math.max(1,Math.ceil(buf.duration*sr)),sr),bs=oc.createBufferSource();bs.buffer=src;
  const an2=oc.createAnalyser();an2.fftSize=2048;an2.smoothingTimeConstant=.6;bs.connect(an2);an2.connect(oc.destination);bs.start();
  const f=new Uint8Array(an2.frequencyBinCount),k=sr/2048,lo=Math.floor(30/k),hi=Math.ceil(150/k),out=new Float32Array(frames),q=128/sr;let i=0;
  const step=()=>{oc.suspend(Math.max(i/fps,q)).then(()=>{an2.getByteFrequencyData(f);let s=0;for(let j=lo;j<=hi;j++)s+=f[j];out[i]=s/(hi-lo+1)/255;i++;try{if(i<frames)step()}finally{oc.resume()}}).catch(()=>{})};
  step();await oc.startRendering();return out}
async function resample(b,sr){const oc=new OfflineAudioContext(Math.min(2,b.numberOfChannels),Math.ceil(b.duration*sr),sr),s=oc.createBufferSource();s.buffer=b;s.connect(oc.destination);s.start();return oc.startRendering()}
async function renderFast(wp,hp,fps){
  if(!FAST||!buf)return false;
  const outv=$('#rout').value,h264=helperOk&&outv!='vp9',x2=h264&&outv=='h264x2'&&Math.max(wp,hp)*2<=4096,fb=fastBitrate(wp,hp,fps),br=h264?Math.min(RQ_MAX*1e6,Math.round(fb*1.5)):fb,bw=wp,bh=hp;let cands=[],aud=null,note='';   /* for H.264 the render itself is a clean full colour source a little above the final bitrate */
if(h264&&outv=='h264x2'&&!x2)note='DOUBLED SIZE NEEDS A RENDER UP TO 1080P · USED SAME SIZE · ';
  try{cands=await cands444(wp,hp,fps,br);if(!cands.length){note='FULL COLOUR NOT AVAILABLE · USED STANDARD COLOUR · ';cands=await videoCands(bw,bh,fps,br,'auto')}aud=await pickAudio()}catch(e){}
  if(!cands.length||!aud)return false;
  pause();off=0;select(null);stage.classList.add('rec');document.body.classList.add('rendering');$('#ov').hidden=false;$('#ovt').textContent='PREPARING…';
  const dur=buf.duration,frames=Math.max(1,Math.ceil(dur*fps)),dt=1/fps,x={stop:false,cancel:false},sv={env,pk,ft};let venc=null,aenc=null,ok=false,fail=null,done=0,secs=0,sizeMB=0,used='',via=false;
  xr=x;exp={fast:true};
  /* one full pass with one encoder; returns 'retry' if the (hardware) encoder is clearly not honouring the bitrate */
  const pass=async(cand,probe,bands)=>{
    const target=new Mp4Muxer.ArrayBufferTarget(),muxer=new Mp4Muxer.Muxer({target,video:{codec:cand.n,width:bw,height:bh,frameRate:fps},audio:{codec:aud.n,numberOfChannels:aud.ch,sampleRate:aud.sr},fastStart:'in-memory',firstTimestampBehavior:'offset'});
    let err=null,bytes=0;venc=new VideoEncoder({output:(c,m)=>{bytes+=c.byteLength;muxer.addVideoChunk(c,m)},error:e=>{err=e}});venc.configure(cand.cfg);
    const ss=+$('#rss').value==2&&Math.max(wp,hp)<=2600?2:1,W=bw*ss,H=bh*ss,oc=ss>1?document.createElement('canvas'):null,ox=oc&&oc.getContext('2d');if(oc){oc.width=bw;oc.height=bh;ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high'}
    cv.width=W;cv.height=H;buildDots();cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
    const kf=Math.max(1,Math.round(fps)),probeN=Math.max(fps*2,24),doProbe=probe&&frames>probeN*2,t0=performance.now();let ly=t0,needKey=false;env=0;pk=.001;ft=0;done=0;
    for(let i=0;i<frames&&!x.stop&&!x.cancel;i++){
      if(err)throw err;
      let xx;if(S.demo)xx=.5+.5*Math.sin(i*dt*1000/650)*Math.sin(i*dt*1000/2100+1);
      else{const v=bands[i];pk=Math.max(v,pk*Math.pow(.9996,dt*60));xx=Math.min(1,v/(pk+.02)*(.4+S.sens*1.2))}
      env=xx>env?env+(xx-env)*Math.min(1,dt*18):env*Math.pow(S.rel,dt*60);ft+=dt*S.gspd*(1+env*S.dpulse*4);
      cx.fillStyle=S.bg;cx.fillRect(0,0,W,H);if(!S.gtop)gl();
      if(bgImg&&bgImg.complete&&bgImg.width){const s=Math.max(W/bgImg.width,H/bgImg.height),iw=bgImg.width*s,ih=bgImg.height*s;cx.globalAlpha=S.bgo;cx.drawImage(bgImg,(W-iw)/2,(H-ih)/2,iw,ih);cx.globalAlpha=1}
      if(S.gtop)gl();
      drawItems(cx,W,H);if(oc)ox.drawImage(cv,0,0,bw,bh);
      const vf=new VideoFrame(oc||cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});venc.encode(vf,{keyFrame:needKey||i%kf==0});needKey=false;vf.close();done=i+1;
      if(doProbe&&done==probeN){await venc.flush();if(err)throw err;needKey=true;
        if(bytes*8/(done/fps)<br*.55){try{venc.close()}catch(e){}venc=null;return'retry'}}
      while(venc.encodeQueueSize>8&&!err)await Promise.race([new Promise(r=>venc.addEventListener('dequeue',r,{once:true})),new Promise(r=>setTimeout(r,80))]);
      const n=performance.now();
      if(n-ly>60){ly=n;const el=(n-t0)/1000,rate=done/el,spd=done/fps/el;$('#ovt').textContent='RENDERING '+Math.round(done/frames*100)+'% · '+spd.toFixed(1)+'× · '+mt((frames-done)/rate)+' LEFT';await sleep0()}
    }
    if(err)throw err;
    if(x.cancel||!done)return'cancel';
    $('#ovt').textContent='FINISHING VIDEO…';await venc.flush();if(err)throw err;
    $('#ovt').textContent='ENCODING AUDIO…';
    const outS=x.stop?done/fps:dur,src=aud.n=='opus'&&buf.sampleRate!=aud.sr?await resample(buf,aud.sr):buf,sr=aud.sr,ch=aud.ch,total=Math.min(src.length,Math.round(outS*sr)),CH=8192;
    aenc=new AudioEncoder({output:(c,m)=>muxer.addAudioChunk(c,m),error:e=>{err=e}});aenc.configure(aud.cfg);
    for(let p=0;p<total&&!err;p+=CH){const n=Math.min(CH,total-p),d=new Float32Array(n*ch);for(let c=0;c<ch;c++)d.set(src.getChannelData(Math.min(c,src.numberOfChannels-1)).subarray(p,p+n),c*n);
      const ad=new AudioData({format:'f32-planar',sampleRate:sr,numberOfFrames:n,numberOfChannels:ch,timestamp:Math.round(p/sr*1e6),data:d});aenc.encode(ad);ad.close();
      while(aenc.encodeQueueSize>16&&!err)await Promise.race([new Promise(r=>aenc.addEventListener('dequeue',r,{once:true})),new Promise(r=>setTimeout(r,80))])}
    await aenc.flush();if(err)throw err;
    muxer.finalize();secs=(performance.now()-t0)/1000;sizeMB=target.buffer.byteLength/1048576;used=cand.label;
    let blob=new Blob([target.buffer],{type:'video/mp4'});
    if(h264){const o=await viaFfmpeg(target.buffer,x,{mode:x2?'2x':'same',maxrate:fb,preset:x2?'medium':'slow',dur:x.stop?done/fps:dur});
     if(o==='cancel')return'cancel';if(o){blob=o;sizeMB=o.size/1048576;via=true}else note+='FFMPEG HELPER FAILED · SAVED THE FULL COLOUR FILE INSTEAD · '}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=outName('mp4');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);
    return'done'};
  try{
    const bands=S.demo?null:await bassBands(rbuf||buf,fps,frames);
    for(let ci=0;ci<cands.length;ci++){
      const r=await pass(cands[ci],ci==0&&cands[0].label=='hw'&&cands.length>1,bands);
      if(r=='retry'){$('#ovt').textContent='ENCODER IGNORED THE BITRATE · SWITCHING TO SOFTWARE ENCODER…';await sleep0();continue}
      ok=r=='done';break}
  }catch(e){console.error(e);fail=e}
  finally{
    try{venc&&venc.state!='closed'&&venc.close()}catch(e){}try{aenc&&aenc.state!='closed'&&aenc.close()}catch(e){}
    xr=null;exp=null;env=sv.env;pk=sv.pk;ft=sv.ft;$('#ov').hidden=true;stage.classList.remove('rec');document.body.classList.remove('rendering');setAR(true)}
  if(ok){flash(note+'RENDER FINISHED · '+mt(secs)+' · '+(dur/secs).toFixed(1)+'× · '+Math.round(sizeMB)+' MB · '+(sizeMB*8.388608/(x.stop?done/fps:dur)).toFixed(1)+' MBPS'+(via?(x2?' · H.264 VIA FFMPEG, DOUBLED SIZE':' · H.264 VIA FFMPEG'):used=='sw'?' · SOFTWARE ENCODER':used=='444'?' · FULL COLOUR 4:4:4':''));sfx('finish')}
  else if(fail)flash('RENDER FAILED · '+String(fail.message||fail).slice(0,60).toUpperCase());
  else flash('RENDER CANCELLED');
  return true}
/* ---------- render loop ---------- */
function tick(now){if(xr){pt=now;requestAnimationFrame(tick);return}const dt=Math.min((now-pt)/1000,.1);pt=now;react(dt,now);ft+=dt*S.gspd*(1+env*S.dpulse*4);
 const c=cx,w=cv.width,hh=cv.height;c.fillStyle=S.bg;c.fillRect(0,0,w,hh);if(!S.gtop)gl();
 if(bgImg&&bgImg.complete&&bgImg.width){const s=Math.max(w/bgImg.width,hh/bgImg.height),iw=bgImg.width*s,ih=bgImg.height*s;c.globalAlpha=S.bgo;c.drawImage(bgImg,(w-iw)/2,(hh-ih)/2,iw,ih);c.globalAlpha=1}
 if(S.gtop)gl();
 items.forEach(it=>{const e=els[it.id];if(e)e.style.transform=`translate(${it.type=='t'?(it.align=='right'?'-100%':it.align=='center'?'-50%':'0'):'-50%'},-50%) scale(${1+env*it.react*.08})`});
 if(exp){drawItems(c,w,hh);if(exp.live)liveFrame();$('#ovt').textContent='RENDERING '+Math.round(pos()/buf.duration*100)+'%';if(exp.on&&!playing)endRender()}
 if(buf){const p=pos();tm.textContent=mt(p);if(!sk.matches(':active'))sk.value=p/buf.duration*1000}
 const l=playing?'❚❚ PAUSE':'▶ PLAY';if(pl.textContent!=l)pl.textContent=l;
 requestAnimationFrame(tick)}
stage.style.background='transparent';mount();setAR(true);requestAnimationFrame(tick);
Promise.all([300,400,500,700,900].map(w=>document.fonts.load(w+' 20px NHG'))).then(()=>{buildDots();items.forEach(style)});
/* ---------- projects: save / open (.delta file = JSON: layers, folders, colors, glyph settings, images, fonts) ---------- */
const ab2b64=ab=>{const u=new Uint8Array(ab);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const b642ab=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
const blobData=async u=>{const b=await(await fetch(u)).blob();return new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})};
const projName=()=>{const t=items.find(i=>i.type=='t'&&String(i.text).trim());return((t?String(t.text).split('\n')[0].replace(/\*\*/g,'').trim():'project').replace(/[\\/:*?"<>|]+/g,'').slice(0,40))||'project'};
/* desktop app (Electron): native file dialogs and the bundled ffmpeg come from desktop/preload.js. In a browser DESK is null and nothing below changes. */
function deskHandle(f){return{name:f.name,path:f.path,requestPermission:async()=>'granted',
 getFile:async()=>new File([await DESK.readFile(f.path)],f.name),
 createWritable:async()=>{let s='';return{write:async d=>{s+=d},close:async()=>{await DESK.writeFile(f.path,s)},abort:async()=>{}}}}}
if(DESK){
 window.showOpenFilePicker=async()=>{const f=await DESK.openDialog();if(!f)throw new DOMException('cancelled','AbortError');return[deskHandle(f)]};
 window.showSaveFilePicker=async o=>{const f=await DESK.saveDialog(o&&o.suggestedName);if(!f)throw new DOMException('cancelled','AbortError');return deskHandle(f)}}
let fileH=null,fileN='',saving=false;
const PICK=!!(window.showSaveFilePicker&&window.showOpenFilePicker);
function setFile(h,n){fileH=h;fileN=n;$('#pfn').textContent=n?'CURRENT FILE: '+n:'NOT SAVED YET';$('#svb').title=n?'Save over '+n+' (Ctrl+S)':'Save project (Ctrl+S)'}
const cleanName=n=>{const b=String(n).replace(/\.(delta|json)$/i,'').replace(/[\\/:*?"<>|]+/g,'').trim().slice(0,80);return b?b+'.delta':''};
async function projData(){
  const its=[];for(const it of items){const o={...it};if(it.type=='i'&&/^blob:/.test(it.src))o.src=await blobData(it.src);its.push(o)}
  const bg=bgImg&&bgImg.src?(/^blob:/.test(bgImg.src)?await blobData(bgImg.src):bgImg.src):null,{sfx:_a,sfxv:_b,demo:_c,...Sx}=S;
  return JSON.stringify({app:'project-delta',version:1,saved:new Date().toISOString(),S:Sx,groups,items:its,gid,uid,bgImage:bg,fonts:CF.map(f=>({label:f.label,data:ab2b64(f.ab)})),audio:{track:trackName,stem:stemName,trackData:trackFile?await dataUrl(trackFile):null,stemData:stemFile?await dataUrl(stemFile):null}})}
const dataUrl=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(b)});
async function openAudio(a){if(!a||typeof a.trackData!='string')return false;const file=d=>new Blob([b642ab(d.slice(d.indexOf(',')+1))]);
 pause();rbuf=null;stemFile=null;stemName='';sl.textContent='REACTION: FULL MIX';
 const t=file(a.trackData);if(!await loadBuf(await t.arrayBuffer(),false,0))return false;trackFile=t;trackName=String(a.track||'music');
 if(typeof a.stemData=='string'){const s=file(a.stemData),n=String(a.stem||'stem');if(await loadBuf(await s.arrayBuffer(),false,n)){stemFile=s;stemName=n}}
 return true}
/* SAVE writes over the current file; SAVE AS asks for a new name. Without the file picker API the browser can only download a copy */
async function saveProject(as){if(exp||saving)return;saving=true;
  try{let h=as?null:fileH,n=as?'':fileN;
    if(PICK){
      if(!h){h=await showSaveFilePicker({id:'delta',suggestedName:fileN||projName()+'.delta',types:[{description:'Project Delta',accept:{'application/json':['.delta']}}]});n=h.name}
      else if(h.requestPermission&&await h.requestPermission({mode:'readwrite'})!='granted'){flash('SAVE NOT ALLOWED · USE SAVE AS');return}
    }else if(!n){const r=prompt('Save project as:',fileN.replace(/\.(delta|json)$/i,'')||projName());if(r===null)return;n=cleanName(r);if(!n){flash('ENTER A FILE NAME');return}}
    flash('SAVING…');const data=await projData();
    if(h){const w=await h.createWritable();try{await w.write(data);await w.close()}catch(e){try{await w.abort()}catch(_){}throw e}}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
    setFile(h,n);flash((h?'SAVED · ':'DOWNLOADED · ')+n.toUpperCase())
  }catch(e){if(e.name!='AbortError'){console.error(e);flash('COULD NOT SAVE · TRY SAVE AS')}}
  finally{saving=false}}
async function pickOpen(){if(exp)return;if(!PICK){$('#pjf').click();return}
  try{const[h]=await showOpenFilePicker({id:'delta',types:[{description:'Project Delta',accept:{'application/json':['.delta','.json']}}]});const f=await h.getFile();hideMenu();openProject(f,h)}
  catch(e){if(e.name!='AbortError'){console.error(e);$('#pjf').click()}}}
async function openProject(file,handle){if(exp)return;hideDrop();
  try{const p=JSON.parse(await file.text());if(!p||p.app!='project-delta'||!Array.isArray(p.items))throw new Error('not a project');
    flash('OPENING…');
    CF.forEach(f=>{try{document.fonts.delete(f.ff)}catch(e){}});CF=[];FONTS.length=BUILTIN;
    for(const f of p.fonts||[]){const ab=b642ab(f.data),n='UF'+(++uid);let ff=null;try{ff=new FontFace(n,ab.slice(0));await ff.load();document.fonts.add(ff)}catch(e){ff=null}CF.push({label:String(f.label||'Font'),ab,ff});FONTS.push([String(f.label||'Font'),`"${n}",sans-serif`])}
    for(const k in p.S||{})if(k in S&&!/^(sfx|sfxv|demo)$/.test(k)&&typeof p.S[k]==typeof S[k])S[k]=p.S[k];
    if(typeof p.S?.gw!='number')S.gw=1;S.gw=Math.max(.4,Math.min(2,S.gw));
    if(typeof p.S?.bgo!='number')S.bgo=1;S.bgo=Math.max(0,Math.min(1,S.bgo));
    if(!(S.font>=0&&S.font<FONTS.length))S.font=0;if(!/^(16:9|9:16|1:1|4:3|3:4|custom)$/.test(S.ar))S.ar='16:9';
    const num=(v,d)=>Number.isFinite(+v)&&v!==''&&v!==null?+v:d,col=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
    groups=(Array.isArray(p.groups)?p.groups:[]).map(g=>({id:num(g.id,0),name:String(g.name||'Group'),color:col(g.color,'#0038ff'),open:g.open!==false,vis:g.vis!==false})).filter(g=>g.id);
    gid=Math.max(1,num(p.gid,1),...groups.map(g=>g.id));
    const fnt=v=>v===''||v==null?'':(Number.isInteger(+v)&&+v>=0&&+v<FONTS.length?+v:'');
    items=p.items.filter(o=>o&&(o.type=='t'||(o.type=='i'&&/^data:image\//.test(o.src||'')))).map(o=>{
      const g=groups.some(x=>x.id==o.grp)?o.grp:'',common={x:num(o.x,50),y:num(o.y,50),opacity:Math.max(0,Math.min(1,num(o.opacity,1))),react:Math.max(0,Math.min(1,num(o.react,0)))};
      let it;if(o.type=='t')it=T(String(o.text??''),common.x,common.y,Math.max(.5,num(o.size,6)),{color:col(o.color,'#0038ff'),grp:g,font:fnt(o.font),weight:[300,400,500,700,900].includes(+o.weight)?+o.weight:700,align:['left','center','right'].includes(o.align)?o.align:'left',opacity:common.opacity,track:num(o.track,0),react:common.react});
      else it={id:++uid,type:'i',src:o.src,x:common.x,y:common.y,w:Math.max(2,num(o.w,30)),opacity:common.opacity,react:common.react,grp:g};
      if(o.vis===false)it.vis=false;return it});
    uid=Math.max(uid,num(p.uid,0),...items.map(i=>i.id));
    multi.clear();bgImg=null;$('#bf').value='';if(typeof p.bgImage=='string'&&/^data:image\//.test(p.bgImage)){bgImg=new Image();bgImg.src=p.bgImage}
    $('#fs').innerHTML=fopts();syncK();$('#cu').hidden=S.ar!='custom';sel=null;mount();setAR(true);renderOl();renderEd();
    useFont(S.font);items.forEach(it=>{if(it.type=='t'&&it.font!=='')useFont(+it.font)});
    histReset();setFile(handle||null,file.name);flash('PROJECT OPENED');const tn=p.audio&&p.audio.track;
    if(await openAudio(p.audio))flash('PROJECT OPENED · MUSIC LOADED');else if(tn&&!buf)setTimeout(()=>flash('LOAD YOUR MUSIC ONCE, THEN SAVE · '+String(tn).toUpperCase()),2400)
  }catch(e){console.error(e);flash('NOT A VALID PROJECT FILE')}}
$('#svb').onclick=$('#sps').onclick=$('#mbv').onclick=()=>saveProject();$('#sva').onclick=$('#spa').onclick=$('#mba').onclick=()=>saveProject(true);$('#opb').onclick=$('#spo').onclick=$('#mbo').onclick=()=>showDrop(true);
$('#pjf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f){hideMenu();openProject(f)}};
/* ---------- UI sound effects (Web Audio; silent while rendering) ---------- */
const SFX_GAIN={hover:1.5,press:1.85,finish:2.25,pick:2.45,snap:1.5},sfxBuf={},sfxAct=new Set();let sfxCtx=null,sfxHoverT=0;
try{sfxCtx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
if(sfxCtx)Object.keys(SFX_DATA).forEach(k=>{const b=atob(SFX_DATA[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 try{const r=sfxCtx.decodeAudioData(u.buffer,x=>sfxBuf[k]=x,()=>{});if(r&&r.catch)r.catch(()=>{})}catch(e){}});
function sfxPlay(n){const c=sfxCtx,s=c.createBufferSource(),g=c.createGain();s.buffer=sfxBuf[n];g.gain.value=SFX_GAIN[n]*S.sfxv;s.connect(g);g.connect(c.destination);
 s.onended=()=>{sfxAct.delete(s);try{g.disconnect()}catch(e){}};sfxAct.add(s);s.start()}
function sfx(n){if(exp||!S.sfx||!sfxCtx||!sfxBuf[n]||sfxCtx.state!='running')return;
 if(n=='hover'){const t=performance.now();if(t-sfxHoverT<40)return;sfxHoverT=t}sfxPlay(n)}
function sfxStop(){sfxAct.forEach(s=>{try{s.stop()}catch(e){}});sfxAct.clear()}
const sfxBtn=e=>e.target.closest&&e.target.closest('button,.sup');
const sfxUnlock=then=>{const c=sfxCtx;if(!c||c.state=='running')return false;c.resume().then(then).catch(()=>{});return true};
document.addEventListener('pointerover',e=>{if(e.pointerType!='mouse')return;const b=sfxBtn(e);if(b&&!b.disabled&&!b.contains(e.relatedTarget))sfx('hover')});
document.addEventListener('pointerdown',e=>{const b=sfxBtn(e),go=b&&!b.disabled&&b.id!='rgo';if(!sfxUnlock(()=>{if(go)sfx('press')})&&go)sfx('press')},true);
document.addEventListener('keydown',()=>sfxUnlock(()=>{}),true);
/* ---------- loading screen ---------- */
(()=>{const ld=$('#ld'),bar=$('#ldb'),pc=$('#ldp'),t0=performance.now(),tot=6;let n=0;
 const step=()=>{n++;const v=Math.round(n/tot*100);bar.style.width=v+'%';pc.textContent=v+'%'};
 const jobs=[300,400,500,700,900].map(w=>document.fonts.load(w+' 20px NHG').catch(()=>{}).then(step));
 jobs.push(new Promise(r=>document.readyState=='complete'?r():addEventListener('load',r)).then(step));
 Promise.all(jobs).then(()=>setTimeout(()=>{ld.classList.add('off');setTimeout(()=>ld.remove(),600)},Math.max(250,1100-(performance.now()-t0))))})();
/* ---------- undo / redo: a snapshot of the artwork (layers, folders, glyph and colour settings, background) after each edit ---------- */
let hist=[],hi=-1,held=false,histT=0;
const snap=()=>{const{sfx:_a,sfxv:_b,demo:_c,...Sx}=S,st={items:items.map(i=>({...i})),groups:groups.map(g=>({...g})),S:Sx,bg:bgImg};
 st.key=JSON.stringify([st.items,st.groups,Sx],(k,v)=>k=='src'||k=='open'?undefined:v);return st};
const histBtns=()=>{$('#un').disabled=hi<=0;$('#re').disabled=hi>=hist.length-1};
function commit(){clearTimeout(histT);if(exp||held||!hist.length)return;const st=snap(),last=hist[hi];if(st.key==last.key&&st.bg===last.bg)return;
 hist.length=hi+1;hist.push(st);if(hist.length>100)hist.shift();hi=hist.length-1;histBtns()}
const commitSoon=ms=>{clearTimeout(histT);histT=setTimeout(commit,ms)};
function histReset(){clearTimeout(histT);hist=[snap()];hi=0;histBtns()}
function travel(d){if(exp||held)return;commit();const st=hist[hi+d];if(!st)return;hi+=d;const open=new Map(groups.map(g=>[g.id,g.open])),font=S.font;
 items=st.items.map(i=>({...i}));groups=st.groups.map(g=>({...g,open:open.has(g.id)?open.get(g.id):g.open}));Object.assign(S,st.S);bgImg=st.bg;$('#bf').value='';
 syncK();$('#cu').hidden=S.ar!='custom';mount();setAR(true);if(S.font!==font)useFont(S.font);histBtns();flash(d<0?'UNDO':'REDO')}
const undo=()=>travel(-1),redo=()=>travel(1);
addEventListener('pointerdown',()=>{held=true},true);
['pointerup','pointercancel','drop','dragend'].forEach(t=>addEventListener(t,()=>{held=false;commitSoon(0)},true));
['click','change'].forEach(t=>addEventListener(t,()=>commitSoon(0),true));
addEventListener('input',()=>commitSoon(500),true);   /* typing and sliders: one step per pause, not per keystroke */
addEventListener('keyup',e=>{if(!typing(e.target))commitSoon(0)},true);
/* ---------- cut / copy / paste (layers) ---------- */
let clip=null,pasteN=0;
function copyLayers(quiet){const b=picked();if(!b.length)return false;
 clip={items:b.map(i=>({...i})),groups:groups.filter(g=>b.some(i=>i.grp==g.id)).map(g=>({...g}))};pasteN=1;
 if(!quiet)flash('COPIED '+b.length+' LAYER'+(b.length>1?'S':''));return true}
function cutLayers(){const n=multi.size;if(exp||!copyLayers(true))return;commit();pasteN=0;del();commit();flash('CUT '+n+' LAYER'+(n>1?'S':''))}
function pasteLayers(){if(exp||!clip)return;commit();
 const folder=new Map(clip.groups.map(c=>{let g=groups.find(x=>x.name==c.name&&x.color==c.color);if(!g){g={...c,id:++gid};groups.push(g)}return[c.id,g.id]}));
 const add=clip.items.map(o=>({...o,id:++uid,x:o.x+pasteN*2,y:o.y+pasteN*2,grp:folder.get(o.grp)||'',font:o.font!==''&&o.font>=FONTS.length?'':o.font}));
 const at=Math.max(...clip.items.map(o=>items.findIndex(i=>i.id==o.id&&i.type==o.type)));   /* just in front of the originals, or at the very front */
 items.splice(at<0?items.length:at+1,0,...add);pasteN++;mount();setEdit(true);pickMany(add.map(i=>i.id));commit();flash('PASTED '+add.length+' LAYER'+(add.length>1?'S':''))}
$('#un').onclick=undo;$('#re').onclick=redo;$('#cpy').onclick=()=>copyLayers();$('#cut').onclick=cutLayers;$('#pst').onclick=pasteLayers;
histReset();
