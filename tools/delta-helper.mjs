#!/usr/bin/env node
/* Project Delta ffmpeg helper.
   A web page can't run programs, so this small local server lets the app hand a finished render to ffmpeg
   and get back an H.264 MP4 encoded with x264.
   - Run on its own (node delta-helper.mjs) it uses the ffmpeg installed on THIS computer: optional, for the browser version.
   - The desktop app starts it by itself with the ffmpeg it ships with.
   - Listens on 127.0.0.1 only; accepts requests only from the app opened as a file, from localhost, or from origins you list
     in DELTA_ORIGINS (comma separated). The desktop app also requires a secret token.
   - Runs ffmpeg with fixed arguments (the app only picks from a few safe values) and keeps files in a temporary folder that is deleted afterwards.
   - ffmpeg is not part of this file: it is a separate program with its own licence.
   Needs Node.js 18+ and, when run on its own, ffmpeg with libx264 on the PATH (or set FFMPEG to its full path). */
import http from 'node:http';
import {spawn,spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';

const PRESETS=['medium','slow','slower'],MAX_UPLOAD=16*1024**3;
const run=(c,a)=>{try{return spawnSync(c,a,{encoding:'utf8',maxBuffer:64*1024*1024})}catch(e){return{error:e}}};

export async function startHelper({ffmpeg='ffmpeg',port=8765,tries=1,host='127.0.0.1',origins=[],token=''}={}){
  const v=run(ffmpeg,['-version']);
  if(v.error||v.status!==0)throw new Error('Could not run ffmpeg ('+ffmpeg+').');
  const version=(/ffmpeg version (\S+)/.exec(v.stdout)||[])[1]||'?';
  const x264=/libx264/.test(run(ffmpeg,['-hide_banner','-encoders']).stdout||'');
  if(!x264)throw new Error('This ffmpeg build has no libx264 encoder.');

  const jobs=new Map();
  const okOrigin=o=>!o||o==='null'||/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(o)||origins.includes(o);
  const rm=d=>{try{fs.rmSync(d,{recursive:true,force:true})}catch(e){}};
  const drop=j=>{if(!j||j.gone)return;j.gone=true;try{j.proc&&j.proc.kill()}catch(e){}rm(j.dir);setTimeout(()=>jobs.delete(j.id),60000)};
  const busy=()=>[...jobs.values()].some(j=>!j.gone&&(j.state==='running'||j.state==='uploading'));
  const send=(res,code,obj)=>{const b=JSON.stringify(obj);res.writeHead(code,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(b),'Cache-Control':'no-store'});res.end(b)};

  function startJob(j,q){
    const mode=q.get('mode')==='2x'?'2x':'same',
          maxrate=Math.min(200000,Math.max(500,Math.round(+q.get('maxrate'))||20000)),
          crf=Math.min(30,Math.max(10,Math.round(+q.get('crf'))||14)),
          preset=PRESETS.includes(q.get('preset'))?q.get('preset'):'slow',
          dur=Math.max(0,+q.get('dur')||0);
    const inp=path.join(j.dir,'in.mp4'),out=path.join(j.dir,'out.mp4'),guard=['-protocol_whitelist','file','-f','mov'];
    const aac=/Audio: aac/.test(run(ffmpeg,['-hide_banner',...guard,'-i',inp]).stderr||'');   /* copy AAC as it is, turn anything else (Opus) into AAC */
    const flags='lanczos+accurate_rnd+full_chroma_int';
    /* the app's full colour file is 4:4:4 full range. Going up 2x first keeps all of its colour detail when the chroma is halved for 4:2:0. */
    const vf=(mode==='2x'?`scale=iw*2:ih*2:flags=${flags},`:'')+`scale=out_range=limited:out_color_matrix=bt709:flags=${flags},format=yuv420p`;
    const args=['-hide_banner','-nostdin','-y',...guard,'-i',inp,'-map','0:v:0','-map','0:a?','-vf',vf,
      '-c:v','libx264','-preset',preset,'-crf',String(crf),'-maxrate',maxrate+'k','-bufsize',maxrate*2+'k','-profile:v','high','-pix_fmt','yuv420p',
      '-c:a',aac?'copy':'aac',...(aac?[]:['-b:a','256k']),'-movflags','+faststart','-progress','pipe:1','-nostats',out];
    j.proc=spawn(ffmpeg,args,{stdio:['ignore','pipe','pipe'],windowsHide:true});
    let buf='',err='';
    j.proc.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);const m=/^([a-z_0-9]+)=(.*)$/.exec(l);if(!m)continue;
      if(m[1]==='out_time_us'&&dur>0){const s=+m[2]/1e6;if(s>=0)j.pct=Math.min(.99,s/dur)}if(m[1]==='speed')j.speed=m[2].trim()}});
    j.proc.stderr.on('data',d=>{err=(err+d).slice(-1500)});
    j.proc.on('error',e=>{j.state='error';j.msg=String(e.message||e)});
    j.proc.on('close',code=>{if(j.gone)return;if(code===0&&fs.existsSync(out)){j.state='done';j.pct=1;j.out=out}else{j.state='error';j.msg=err.split('\n').filter(Boolean).slice(-3).join(' | ')||('ffmpeg exited with '+code)}fs.rmSync(inp,{force:true})});
  }

  const server=http.createServer((req,res)=>{
    const o=req.headers.origin;
    if(!okOrigin(o)){res.writeHead(403);return res.end('origin not allowed')}
    if(o)res.setHeader('Access-Control-Allow-Origin',o);
    res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type,X-Delta-Token');res.setHeader('Access-Control-Allow-Private-Network','true');
    if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
    if(token&&req.headers['x-delta-token']!==token){res.writeHead(401);return res.end('token needed')}
    const u=new URL(req.url,'http://x'),p=u.pathname;
    if(req.method==='GET'&&p==='/ping')return send(res,200,{ok:true,app:'delta-helper',version:1,ffmpeg:version,x264});
    if(req.method==='POST'&&p==='/convert'){
      if(busy())return send(res,409,{error:'busy'});
      const len=+req.headers['content-length']||0;if(len>MAX_UPLOAD)return send(res,413,{error:'too large'});
      const id=crypto.randomBytes(8).toString('hex'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'delta-')),j={id,dir,t:Date.now(),state:'uploading',pct:0,speed:'',msg:''};jobs.set(id,j);
      const w=fs.createWriteStream(path.join(dir,'in.mp4'));let n=0,bad=false;
      req.on('data',c=>{n+=c.length;if(n>MAX_UPLOAD&&!bad){bad=true;req.destroy();drop(j)}});
      req.pipe(w);
      w.on('finish',()=>{if(bad)return;j.state='running';try{startJob(j,u.searchParams)}catch(e){j.state='error';j.msg=String(e.message||e)}send(res,200,{id})});
      req.on('aborted',()=>drop(j));
      return}
    const m=/^\/job\/([0-9a-f]{16})(\/file|\/cancel)?$/.exec(p),j=m&&jobs.get(m[1]);
    if(m&&!j)return send(res,404,{error:'unknown job'});
    if(m&&req.method==='GET'&&!m[2])return send(res,200,{state:j.state,pct:j.pct,speed:j.speed,msg:j.msg});
    if(m&&req.method==='POST'&&m[2]==='/cancel'){drop(j);return send(res,200,{ok:true})}
    if(m&&req.method==='GET'&&m[2]==='/file'){
      if(j.state!=='done'||!j.out)return send(res,409,{error:'not ready'});
      const st=fs.statSync(j.out);res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':st.size});
      const s=fs.createReadStream(j.out);s.pipe(res);res.on('close',()=>drop(j));return}
    res.writeHead(404);res.end();
  });
  const sweep=setInterval(()=>{for(const j of jobs.values())if(!j.gone&&Date.now()-j.t>3600e3)drop(j)},600e3);sweep.unref();   /* forget jobs nobody collected */
  const listen=p=>new Promise((ok,no)=>{const onErr=e=>no(e);server.once('error',onErr);server.listen(p,host,()=>{server.off('error',onErr);ok(p)})});
  let got=0,last;for(let i=0;i<tries&&!got;i++){try{got=await listen(port+i)}catch(e){last=e;if(e.code!=='EADDRINUSE')throw e}}
  if(!got)throw last||new Error('No free port.');
  return{server,port:got,host,version,close:()=>{for(const j of jobs.values())drop(j);server.close()}};
}

/* run on its own */
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  startHelper({ffmpeg:process.env.FFMPEG||'ffmpeg',port:+process.env.DELTA_PORT||8765,origins:(process.env.DELTA_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean)})
    .then(h=>console.log(`\nProject Delta ffmpeg helper is running on http://${h.host}:${h.port}\nffmpeg ${h.version} with libx264 found. Leave this window open while you render; press Ctrl+C to stop.\n`))
    .catch(e=>{console.error('\n'+e.message+'\nInstall ffmpeg (Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Linux: your package manager), open a new terminal and try again.\nYou can also set FFMPEG=C:\\path\\to\\ffmpeg.exe . Use a standard full build with libx264.\n');process.exit(1)});
}
