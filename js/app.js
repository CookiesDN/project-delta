const $=s=>document.querySelector(s),stage=$('#sq'),cv=$('#bg'),cx=cv.getContext('2d'),le=$('#le'),ol=$('#ol'),vp=$('#vp');
const FONTS=[['Neue Haas Grotesk','NHG,"Helvetica Neue",Helvetica,Arial,sans-serif'],['System sans','system-ui,Arial,sans-serif'],['System serif','Georgia,serif'],['System mono','ui-monospace,Menlo,Consolas,monospace'],['Inter','Inter,sans-serif','Inter'],['Space Grotesk','"Space Grotesk",sans-serif','Space+Grotesk'],['JetBrains Mono','"JetBrains Mono",monospace','JetBrains+Mono'],['Space Mono','"Space Mono",monospace','Space+Mono'],['IBM Plex Mono','"IBM Plex Mono",monospace','IBM+Plex+Mono'],['Orbitron','Orbitron,sans-serif','Orbitron'],['Rajdhani','Rajdhani,sans-serif','Rajdhani'],['Playfair Display','"Playfair Display",serif','Playfair+Display']];
const S={demo:false,sens:.6,rel:.93,dpulse:.8,bg:'#ffffff',dc:'#0038ff',dots:true,gspd:1,gloop:8,gmode:'diag',gsize:1,gtop:false,dg:'@X♡+=:-',ar:'16:9',cw:1920,ch:1080,font:0,sfx:true,sfxv:1};
let H=562.5,HT=H,Z=1,zm=1,px=0,py=0,morph=0,edit=false,uid=0,gid=1,sel=null,els={},bgImg=null,env=0,pk=.001,pt=0,ft=0,exp=null,groups=[{id:1,name:'Text',color:'#0038ff',open:true,vis:true}];
const grp=id=>groups.find(g=>g.id==id),esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const T=(text,x,y,size,o)=>Object.assign({id:++uid,type:'t',text,x,y,size,color:'#0038ff',grp:1,font:'',weight:700,align:'left',opacity:1,track:0,react:0},o);
let items=[T('SAMPLE TEXT 1',93.5,84.5,11.6,{align:'right',track:-.04}),T('sample text **2**',93.8,92.3,3.8,{weight:400,align:'right',opacity:.9})];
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
function paint(){KEYS.forEach((k,i)=>document.documentElement.style.setProperty('--'+k,cfg.c[i]));$('#cl').querySelectorAll('input').forEach((el,i)=>el.value=cfg.c[i])}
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
function stageFit(){const{vw,vh,z0}=gv();Z=z0*zm;$('#stw').style.transform=`translate(${(vw-1000*Z)/2+px}px,${(vh-H*Z)/2+py+4}px) scale(${Z})`;$('#zl').textContent=Math.round(Z*100)+'%'}
function zoomAt(mx,my,f){const{vw,vh,z0}=gv(),o=z0*zm,tx=(vw-1000*o)/2+px,ty=(vh-H*o)/2+py+4,sx=(mx-tx)/o,sy=(my-ty)/o;zm=Math.max(.2,Math.min(8,zm*f));const n=z0*zm;px=mx-sx*n-(vw-1000*n)/2;py=my-sy*n-(vh-H*n)/2-4;stageFit()}
const zc=f=>zoomAt(innerWidth/2,(innerHeight-68)/2,f),zfit=()=>{zm=1;px=py=0;stageFit()};
function sizeStage(){stage.style.height=H+'px';if(!exp){cv.width=1280;cv.height=Math.round(1280*H/1000)}items.forEach(style);buildDots();stageFit()}
function setAR(imm){HT=1000*arv();cancelAnimationFrame(morph);const from=H,t0=performance.now(),ms=imm?0:450,step=n=>{const u=ms?Math.min(1,(n-t0)/ms):1,k=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;H=from+(HT-from)*k;sizeStage();if(u<1)morph=requestAnimationFrame(step)};step(t0)}
$('#zi').onclick=()=>zc(1.2);$('#zo').onclick=()=>zc(1/1.2);$('#zf').onclick=zfit;
vp.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.01));else{px-=e.deltaX;py-=e.deltaY;stageFit()}},{passive:false});
const ptrs=new Map();let pan=null,pinchL=0;
vp.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size==2){const[a,b]=[...ptrs.values()];pinchL=Math.hypot(a[0]-b[0],a[1]-b[1]);pan=null}else{pan={x:e.clientX,y:e.clientY,px,py};if(edit&&!e.target.closest('.it'))select(null)}});
vp.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const o=ptrs.get(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptrs.size==2){const[a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinchL)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinchL);pinchL=d;px+=(e.clientX-o[0])/2;py+=(e.clientY-o[1])/2;stageFit()}
 else if(pan&&!drag){px=pan.px+e.clientX-pan.x;py=pan.py+e.clientY-pan.y;stageFit()}});
const pUp=e=>{ptrs.delete(e.pointerId);pan=null;pinchL=0};vp.addEventListener('pointerup',pUp);vp.addEventListener('pointercancel',pUp);
addEventListener('resize',stageFit);
/* ---------- layers ---------- */
function style(it){const e=els[it.id];if(!e)return;const s=e.style;s.left=it.x+'%';s.top=it.y+'%';s.opacity=it.opacity;s.display=hid(it)?'none':'';
 if(it.type=='t'){s.fontSize=it.size/100*H+'px';s.color=tcol(it);s.fontFamily=fam(it.font);s.fontWeight=it.weight;s.textAlign=it.align;s.letterSpacing=it.track+'em';if(e._t!==it.text){e._t=it.text;e.firstChild.innerHTML=fmt(it.text)}}else s.width=it.w+'%'}
function mount(){document.querySelectorAll('.it').forEach(e=>e.remove());els={};items.forEach(it=>{const e=document.createElement('div');e.className='it';e.dataset.id=it.id;e.innerHTML=(it.type=='i'?`<img src="${it.src}">`:'<span></span>')+'<i class="rz"></i><b class="xx">×</b>';stage.append(e);els[it.id]=e;style(it)});select(sel)}
function select(id){sel=id;document.querySelectorAll('.it').forEach(e=>e.classList.toggle('sel',id!=null&&e.dataset.id==id));renderOl();renderEd()}
const cur=()=>items.find(i=>i.id==sel);
function setEdit(v){edit=v;stage.classList.toggle('edit',v);$('#edb').classList.toggle('on',v)}
$('#edb').onclick=()=>setEdit(!edit);
function renderOl(){const row=(it,ind)=>`<div class="lr ${sel==it.id?'on':''} ${ind?'in':''}" draggable="true" data-d="${it.id}" data-s="${it.id}"><i data-ie="${it.id}" class="eye ${it.vis===false?'off':''}"></i><b class="ic">${it.type=='t'?'T':'▣'}</b><span>${it.type=='t'?esc(it.text.replace(/\*|\n/g,' ').slice(0,18)||'Text'):'Image'}</span></div>`;let h='';
 groups.forEach(g=>{h+=`<div class="lr gr" data-gd="${g.id}"><i class="tag" style="background:${g.color}"></i><i data-ie="g${g.id}" class="eye ${g.vis?'':'off'}"></i><u data-gt="${g.id}">${g.open?'▾':'▸'}</u><input class="gn" data-gn="${g.id}" value="${esc(g.name)}"><input type="color" data-gc="${g.id}" value="${g.color}"><u data-gx="${g.id}" title="Ungroup">✕</u></div>`;
  if(g.open)items.filter(i=>i.grp==g.id).forEach(i=>h+=row(i,1))});
 h+=`<div class="lr gh" data-gd="0">UNGROUPED</div>`+items.filter(i=>!i.grp||!grp(i.grp)).map(i=>row(i,0)).join('');ol.innerHTML=h}
ol.onclick=e=>{let m;const t=e.target;
 if(m=t.closest('[data-ie]')){const id=m.dataset.ie;if(id[0]=='g'){const g=grp(id.slice(1));g.vis=!g.vis}else{const it=items.find(i=>i.id==id);it.vis=it.vis===false}items.forEach(style);renderOl();return}
 if(m=t.closest('[data-gt]')){const g=grp(m.dataset.gt);g.open=!g.open;renderOl();return}
 if(m=t.closest('[data-gx]')){const id=+m.dataset.gx;items.forEach(i=>{if(i.grp==id)i.grp=''});groups=groups.filter(g=>g.id!=id);items.forEach(style);renderOl();renderEd();return}
 if(m=t.closest('[data-s]')){select(m.dataset.s);setEdit(true)}};
ol.oninput=e=>{const t=e.target;if(t.dataset.gn)grp(t.dataset.gn).name=t.value;else if(t.dataset.gc){grp(t.dataset.gc).color=t.value;t.closest('.lr').querySelector('.tag').style.background=t.value;items.forEach(style);if(cur())renderEd()}};
ol.ondragstart=e=>{const r=e.target.closest('[data-d]');if(r){e.dataTransfer.setData('text/plain',r.dataset.d);sfx('pick')}};
ol.ondragover=e=>{if(e.target.closest('[data-gd],[data-s]'))e.preventDefault()};
ol.ondrop=e=>{e.preventDefault();const it=items.find(i=>i.id==e.dataTransfer.getData('text/plain')),m=e.target.closest('[data-gd],[data-s]');if(!it||!m)return;sfx('snap');
 it.grp=m.dataset.gd!=null?(+m.dataset.gd||''):items.find(i=>i.id==m.dataset.s).grp;style(it);renderOl();renderEd()};
function renderEd(){const it=cur();if(!it){le.innerHTML='';return}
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
const addText=()=>{const c=cur();items.push(T('New text',50,50,6,{align:'center',weight:500,grp:c?c.grp:''}));sel=uid;mount();setEdit(true)};
const addGroup=()=>{const g={id:++gid,name:'Group '+gid,color:'#0038ff',open:true,vis:true};groups.push(g);const c=cur();if(c)c.grp=g.id;items.forEach(style);renderOl();renderEd()};
$('#at').onclick=$('#lat').onclick=()=>{addText();$('#addm').hidden=true};$('#ag').onclick=$('#lag').onclick=()=>{addGroup();$('#addm').hidden=true};
$('#ai2').onclick=$('#lai').onclick=()=>{$('#ai').click();$('#addm').hidden=true};
$('#ai').onchange=e=>{const f=e.target.files[0];if(!f)return;items.push({id:++uid,type:'i',src:URL.createObjectURL(f),x:30,y:50,w:30,opacity:1,react:0,grp:''});sel=uid;mount();setEdit(true);e.target.value=''};
$('#adb').onclick=()=>{$('#addm').hidden=!$('#addm').hidden};
function del(){const i=items.findIndex(x=>x.id==sel);if(i<0)return;items.splice(i,1);sel=null;mount()}
$('#dl').onclick=del;
function mv(d){const i=items.findIndex(x=>x.id==sel),j=i+d;if(i<0||j<0||j>=items.length)return;[items[i],items[j]]=[items[j],items[i]];mount()}
$('#fw').onclick=()=>mv(1);$('#bk').onclick=()=>mv(-1);
let drag=null;
stage.addEventListener('pointerdown',e=>{if(!edit||exp)return;const t=e.target.closest('.it');if(!t)return;e.stopPropagation();const it=items.find(i=>i.id==t.dataset.id);
 if(e.target.closest('.xx')){select(it.id);del();return}select(it.id);
 drag={o:it,m:e.target.closest('.rz')?'r':'m',sx:e.clientX,sy:e.clientY,x:it.x,y:it.y,s:it.size,w:it.w,bw:t.offsetWidth};stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.mv&&drag.m=='m'&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>3){drag.mv=1;sfx('pick')}const dx=(e.clientX-drag.sx)/Z,dy=(e.clientY-drag.sy)/Z,o=drag.o;
 if(drag.m=='m'){o.x=drag.x+dx/10;o.y=drag.y+dy/H*100}else{const k=Math.max(.1,(drag.bw+dx)/drag.bw);o.type=='t'?o.size=Math.max(.5,drag.s*k):o.w=Math.max(2,drag.w*k)}style(o)});
stage.addEventListener('pointerup',()=>{if(drag){if(drag.mv)sfx('snap');drag=null;renderEd()}});
/* ---------- windows / menu / toolbar ---------- */
function dragWin(w){const h=w.querySelector('.sh');let o=null;h.onpointerdown=e=>{if(e.target.closest('button'))return;const r=w.getBoundingClientRect();o={x:e.clientX-r.left,y:e.clientY-r.top};h.setPointerCapture(e.pointerId);w.classList.add('dragging');w.style.right='auto'};
 h.onpointermove=e=>{if(!o)return;w.style.left=Math.max(0,Math.min(innerWidth-60,e.clientX-o.x))+'px';w.style.top=Math.max(0,Math.min(innerHeight-40,e.clientY-o.y))+'px'};h.onpointerup=()=>{o=null;w.classList.remove('dragging')}}
dragWin($('#set'));dragWin($('#lw'));
const showMenu=()=>$('#mm').classList.remove('off'),hideMenu=()=>$('#mm').classList.add('off');
$('#mbp').onclick=()=>{hideMenu();if(buf){if(!playing)play()}else{flash('LOAD YOUR MUSIC TO BEGIN');$('#af').click()}};
$('#mbs').onclick=()=>{hideMenu();$('#set').hidden=false};$('#mnb').onclick=showMenu;$('#smm').onclick=()=>{$('#set').hidden=true;showMenu()};
$('#gr').onclick=()=>$('#set').hidden=!$('#set').hidden;$('#scl').onclick=()=>$('#set').hidden=true;
$('#lyb').onclick=()=>$('#lw').hidden=!$('#lw').hidden;$('#lcl').onclick=()=>$('#lw').hidden=true;
$('#rs').onclick=()=>{try{localStorage.clear()}catch(e){}location.reload()};
$('#bfb').onclick=()=>$('#bf').click();$('#bf').onchange=e=>{const f=e.target.files[0];if(!f)return;bgImg=new Image();bgImg.src=URL.createObjectURL(f)};$('#bc').onclick=()=>{bgImg=null;$('#bf').value=''};
/* ---------- fonts ---------- */
const useFont=i=>{const f=FONTS[i];if(f[2]&&!document.getElementById('gf'+i)){const l=document.createElement('link');l.id='gf'+i;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f[2]+':wght@400;700&display=swap';document.head.append(l)}document.fonts.load('700 20px '+f[1]).finally(()=>{buildDots();items.forEach(style)})};
$('#fu').onclick=()=>$('#ff').click();
$('#ff').onchange=async e=>{const f=e.target.files[0];if(!f)return;const n='UF'+(++uid),ff=new FontFace(n,await f.arrayBuffer());await ff.load();document.fonts.add(ff);FONTS.push([f.name.replace(/\.\w+$/,''),`"${n}",sans-serif`]);S.font=FONTS.length-1;$('#fs').innerHTML=fopts();$('#fs').value=S.font;useFont(S.font);renderEd();flash('FONT · '+f.name.toUpperCase())};
/* ---------- settings binding ---------- */
$('#fs').innerHTML=fopts();
const syncK=()=>document.querySelectorAll('[data-k]').forEach(e=>{const v=S[e.dataset.k];e.type=='checkbox'?e.checked=v:e.value=v;e.syn&&e.syn()});
document.querySelectorAll('[data-k]').forEach(e=>{if(e.type=='range')ro(e);e.addEventListener('input',()=>{const k=e.dataset.k;S[k]=e.type=='checkbox'?e.checked:(e.type=='range'||e.type=='number')?+e.value:e.value;
 $('#cu').hidden=S.ar!='custom';if(/^(ar|cw|ch)$/.test(k))setAR();if(/^(dc|dg|gsize)$/.test(k))buildDots();if(k=='font'){useFont(S.font);items.forEach(style)}})});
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
const toggle=()=>buf?(playing?pause():play()):$('#af').click();
function seek(t){const p=playing;if(p)pause();off=t;if(p)play()}
async function loadBuf(ab,auto,stem){initAudio();try{flash('DECODING…');const b=await ac.decodeAudioData(ab),p=playing;if(p)pause();if(stem){rbuf=b;sl.textContent='REACTION STEM: '+stem.toUpperCase()}else{buf=b;off=0}if(p||(auto&&!stem))play();flash(stem?'STEM LOADED':'MUSIC LOADED')}catch(e){flash('COULD NOT DECODE THIS FILE')}}
const load=async(f,stem)=>loadBuf(await f.arrayBuffer(),true,stem?f.name:0);
pl.onclick=toggle;sk.oninput=()=>buf&&seek(sk.value/1000*buf.duration);
$('#lm').onclick=()=>$('#af').click();$('#ls').onclick=()=>$('#rf').click();
$('#af').onchange=e=>{e.target.files[0]&&load(e.target.files[0]);hideMenu()};$('#rf').onchange=e=>e.target.files[0]&&load(e.target.files[0],1);
$('#rc').onclick=()=>{const p=playing;if(p)pause();rbuf=null;$('#rf').value='';sl.textContent='REACTION: FULL MIX';if(p)play()};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&/^(audio|video)/.test(f.type)){hideMenu();load(f,/stem|drum|kick|snare|bass|react/i.test(f.name))}});
const q=new URLSearchParams(location.search).get('audio');if(q)fetch(q).then(r=>r.arrayBuffer()).then(b=>loadBuf(b,false)).catch(()=>{});
const band=(lo,hi)=>{const k=ac.sampleRate/2048;let s=0,n=0;for(let i=Math.floor(lo/k);i<=Math.ceil(hi/k);i++){s+=fd[i];n++}return s/n/255};
function react(dt,now){let x=0;
 if(S.demo)x=.5+.5*Math.sin(now/650)*Math.sin(now/2100+1);
 else if(playing){an.getByteFrequencyData(fd);const v=band(30,150);pk=Math.max(v,pk*Math.pow(.9996,dt*60));x=Math.min(1,v/(pk+.02)*(.4+S.sens*1.2))}
 env=x>env?env+(x-env)*Math.min(1,dt*18):env*Math.pow(S.rel,dt*60)}
addEventListener('keydown',e=>{if(e.key=='Escape'){$('#set').hidden=$('#lw').hidden=$('#rd').hidden=$('#addm').hidden=true;return}
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||e.ctrlKey||e.metaKey)return;
 if(e.code=='Space'){e.preventDefault();toggle()}else if(e.key=='+'||e.key=='=')zc(1.2);else if(e.key=='-')zc(1/1.2);else if(e.key=='0')zfit();else if(e.key=='Delete'||e.key=='Backspace')sel&&del()});
/* ---------- glyph smoke ---------- */
let sp=[],sw=0,cum=[];
const nh=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},sm=t=>t*t*(3-2*t);
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi),a=nh(xi,yi),b=nh(xi+1,yi),c=nh(xi,yi+1),d=nh(xi+1,yi+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
const gi=s=>{for(let i=0;i<cum.length;i++)if(s<=cum[i])return i;return cum.length-1};
function buildDots(){const cs=cv.height/(52/S.gsize),g=Array.from(S.dg||'@'),n=g.length;sw=Math.ceil(cs)+2;
 const wt=n==1?[1]:n==2?[.5,.5]:[.42,.36,...Array(n-2).fill(.22/(n-2))];let a=0;cum=wt.map(x=>a+=x);
 sp=g.map(ch=>{const c=document.createElement('canvas');c.width=c.height=sw;const x=c.getContext('2d'),m=sw/2,r=cs*.36;x.fillStyle=x.strokeStyle=S.dc;x.lineWidth=cs*.07;x.textAlign='center';x.textBaseline='middle';x.font=`300 ${cs*.95}px ${fam('')}`;
  if(ch=='♡'){x.beginPath();x.moveTo(m,m+r*.9);x.bezierCurveTo(m-r*1.5,m-r*.1,m-r*.8,m-r*1.1,m,m-r*.35);x.bezierCurveTo(m+r*.8,m-r*1.1,m+r*1.5,m-r*.1,m,m+r*.9);x.stroke()}else x.fillText(ch,m,m);return c})}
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
function drawItems(c,w,h){items.forEach(it=>{if(hid(it))return;const sc=1+env*it.react*.08;c.save();c.globalAlpha=it.opacity;
 if(it.type=='i'){const im=els[it.id].firstChild;if(im&&im.naturalWidth){const iw=it.w/100*w,ih=iw*im.naturalHeight/im.naturalWidth;c.translate(it.x/100*w,it.y/100*h);c.scale(sc,sc);c.drawImage(im,-iw/2,-ih/2,iw,ih)}}
 else{const fs=it.size/100*h,lh=fs*1.05,ff=fam(it.font),lines=it.text.split('\n');c.fillStyle=tcol(it);c.textBaseline='middle';c.textAlign='left';try{c.letterSpacing=it.track*fs+'px'}catch(e){}
  const runs=lines.map(l=>l.split(/\*\*(.+?)\*\*/).map((t,i)=>({t,b:i%2}))),ms=r=>{c.font=`${r.b?700:it.weight} ${fs}px ${ff}`;return c.measureText(r.t).width},ws=runs.map(l=>l.reduce((a,r)=>a+ms(r),0)),ax=it.x/100*w,ay=it.y/100*h;
  c.translate(ax,ay);c.scale(sc,sc);c.translate(-ax,-ay);
  runs.forEach((l,i)=>{let x=it.align=='right'?ax-ws[i]:it.align=='center'?ax-ws[i]/2:ax;const y=ay-lines.length*lh/2+lh*(i+.5);l.forEach(r=>{c.fillText(r.t,x,y);x+=ms(r)})})}
 c.restore()})}
/* ---------- render to video ---------- */
const rsum=()=>{const wp=Math.round((($('#rres').value=='custom'?+$('#rcr').value:+$('#rres').value)||1080)/2)*2,fps=($('#rfps').value=='custom'?+$('#rcf').value:+$('#rfps').value)||30,hp=Math.round(wp*arv()/2)*2,d=buf?buf.duration:0;
 $('#rsum').innerHTML=`<div><i>RESOLUTION</i><b>${wp} × ${hp} px · ${S.ar.toUpperCase()}</b></div><div><i>FRAME RATE</i><b>${fps} fps</b></div><div><i>LENGTH</i><b>${buf?mt(d)+' · real time':'no music'}</b></div><div><i>EST. SIZE</i><b>${buf?'≈ '+Math.round(wp*hp*fps*.2*d/8e6)+' MB':'—'}</b></div>`+(!buf?'<p>LOAD YOUR MUSIC FIRST</p>':wp*hp*fps>1920*1080*60?'<p>HEAVY SETTINGS · FRAMES MAY BE DROPPED</p>':'<p>RENDERS IN REAL TIME · KEEP THIS TAB VISIBLE</p>');
 $('#rgo').disabled=!buf;$('#rcr').hidden=$('#rres').value!='custom';$('#rcf').hidden=$('#rfps').value!='custom';return[wp,hp,fps]};
$('#rn').onclick=()=>{rsum();$('#rd').hidden=false};$('#rres').onchange=$('#rfps').onchange=$('#rcr').oninput=$('#rcf').oninput=rsum;$('#rno').onclick=()=>$('#rd').hidden=true;
$('#rgo').onclick=()=>{const[wp,hp,fps]=rsum();sfxStop();$('#rd').hidden=true;$('#set').hidden=$('#lw').hidden=$('#addm').hidden=true;initAudio();
 const mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
 if(!mime){flash('VIDEO RECORDING IS NOT SUPPORTED HERE');return}
 pause();off=0;select(null);stage.classList.add('rec');document.body.classList.add('rendering');cv.width=wp;cv.height=hp;buildDots();
 const rec=new MediaRecorder(new MediaStream([...cv.captureStream(fps).getVideoTracks(),...md.stream.getAudioTracks()]),{mimeType:mime,videoBitsPerSecond:Math.round(wp*hp*fps*.2)}),ch=[];
 rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
 rec.onstop=()=>{if(exp0.discard)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(ch,{type:mime.split(';')[0]}));a.download='project-delta.'+(mime.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);flash('RENDER FINISHED');sfx('finish')};
 const exp0={rec,on:false,discard:false};exp=exp0;$('#ov').hidden=false;rec.start(500);play();exp0.on=true};
function endRender(discard){const r=exp;if(!r)return;r.discard=!!discard;exp=null;$('#ov').hidden=true;stage.classList.remove('rec');document.body.classList.remove('rendering');if(r.rec.state!='inactive')r.rec.stop();r.rec.stream.getVideoTracks().forEach(t=>t.stop());pause();setAR(true)}
$('#ovs').onclick=()=>endRender();$('#ovc').onclick=()=>endRender(true);
/* ---------- render loop ---------- */
function tick(now){const dt=Math.min((now-pt)/1000,.1);pt=now;react(dt,now);ft+=dt*S.gspd*(1+env*S.dpulse*4);
 const c=cx,w=cv.width,hh=cv.height;c.fillStyle=S.bg;c.fillRect(0,0,w,hh);if(!S.gtop)gl();
 if(bgImg&&bgImg.complete&&bgImg.width){const s=Math.max(w/bgImg.width,hh/bgImg.height),iw=bgImg.width*s,ih=bgImg.height*s;c.drawImage(bgImg,(w-iw)/2,(hh-ih)/2,iw,ih)}
 if(S.gtop)gl();
 items.forEach(it=>{const e=els[it.id];if(e)e.style.transform=`translate(${it.type=='t'?(it.align=='right'?'-100%':it.align=='center'?'-50%':'0'):'-50%'},-50%) scale(${1+env*it.react*.08})`});
 if(exp){drawItems(c,w,hh);$('#ovt').textContent='RENDERING '+Math.round(pos()/buf.duration*100)+'%';if(exp.on&&!playing)endRender()}
 if(buf){const p=pos();tm.textContent=mt(p);if(!sk.matches(':active'))sk.value=p/buf.duration*1000}
 const l=playing?'❚❚ PAUSE':'▶ PLAY';if(pl.textContent!=l)pl.textContent=l;
 requestAnimationFrame(tick)}
stage.style.background='transparent';mount();setAR(true);requestAnimationFrame(tick);
Promise.all([300,400,500,700,900].map(w=>document.fonts.load(w+' 20px NHG'))).then(()=>{buildDots();items.forEach(style)});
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
