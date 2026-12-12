import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, renderDestination, renderPackage, renderReferencePackage, renderArticle, routes } from '../src/site.js';
import { locales } from '../src/content.js';
import { catalog } from '../src/catalog.js';
import { referencePackageRows } from '../src/reference-packages.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const attempts = new Map(); const WINDOW_MS=60_000; const LIMIT=5; const MAX_BODY=16_384;
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};

async function sendInquiry(data) {
  const {RESEND_API_KEY,INQUIRY_TO,EMAIL_FROM}=process.env;
  if (!RESEND_API_KEY || !INQUIRY_TO || !EMAIL_FROM) return {configured:false};
  const fields=['formType','name','email','travelDates','travellers','destinations','budget','interests','requirements','preferredLanguage','topic','message'];
  const text=fields.filter(k=>data[k]).map(k=>`${k}: ${String(data[k]).slice(0,1500)}`).join('\n');
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:EMAIL_FROM,to:[INQUIRY_TO],reply_to:data.email,subject:`TOPINDIATOURS inquiry: ${data.formType}`,text})});
  return {configured:true,ok:response.ok};
}

async function handleInquiry(req,res) {
  const requestOrigin=req.headers.origin;
  if(requestOrigin){try{if(new URL(requestOrigin).host!==req.headers.host)return json(res,403,{ok:false,error:'origin'});}catch{return json(res,403,{ok:false,error:'origin'});}}
  if(!String(req.headers['content-type']||'').includes('application/json'))return json(res,415,{ok:false,error:'content_type'});
  const forwarded=process.env.TRUST_PROXY==='1'?req.headers['x-forwarded-for']:null;
  const ip=(forwarded?String(forwarded).split(',')[0].trim():req.socket.remoteAddress)||'local'; const now=Date.now();
  if(attempts.size>5000)for(const [key,times] of attempts)if(!times.some(t=>now-t<WINDOW_MS))attempts.delete(key);
  const recent=(attempts.get(ip)||[]).filter(t=>now-t<WINDOW_MS);
  if (recent.length>=LIMIT) return json(res,429,{ok:false,error:'rate_limit'});
  recent.push(now);attempts.set(ip,recent);
  let raw=''; for await (const chunk of req) { raw+=chunk; if(raw.length>MAX_BODY) return json(res,413,{ok:false,error:'too_large'}); }
  let data; try { data=JSON.parse(raw); } catch { return json(res,400,{ok:false,error:'invalid'}); }
  const clean={}; for(const [k,v] of Object.entries(data)) clean[k]=typeof v==='string'?v.trim().slice(0,1500):v;
  if(clean.website) return json(res,200,{ok:true});
  if(!['tour-package','custom-trip','contact'].includes(clean.formType)||!['ja','en'].includes(clean.preferredLanguage)) return json(res,400,{ok:false,error:'invalid'});
  if(!clean.name||clean.name.length>120||!/^\S+@\S+\.\S+$/.test(clean.email||'')||clean.email.length>254||!clean.message||clean.message.length>3000) return json(res,422,{ok:false,error:'validation'});
  if(clean.travellers!==undefined&&clean.travellers!==''&&(!Number.isInteger(Number(clean.travellers))||Number(clean.travellers)<1||Number(clean.travellers)>50)) return json(res,422,{ok:false,error:'validation'});
  try { const result=await sendInquiry(clean); if(!result.configured) return json(res,503,{ok:false,error:'not_configured'}); if(!result.ok) return json(res,502,{ok:false,error:'delivery'}); return json(res,200,{ok:true}); }
  catch { return json(res,502,{ok:false,error:'delivery'}); }
}

http.createServer(async(req,res)=>{
  if(req.method==='POST'&&req.url==='/api/inquiries') return handleInquiry(req,res);
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
  try { const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=path.resolve(root,'.'+pathname);if(!file.startsWith(root+path.sep)&&file!==root)throw new Error('Invalid path');if(!(await stat(file)).isFile())file=path.join(file,'index.html');const body=await readFile(file);res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});res.end(req.method==='HEAD'?undefined:body); }
  catch {
    try {
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
      let body,type='text/html; charset=utf-8';
      if(pathname==='/assets/site.css')body=[await readFile(path.join(source,'assets/site.css'),'utf8'),await readFile(path.join(source,'assets/additions.css'),'utf8'),await readFile(path.join(source,'assets/design-reference.css'),'utf8')].join('\n'),type='text/css; charset=utf-8';
      else if(pathname==='/assets/site.js')body=await readFile(path.join(source,'src/site-client.js')),type='text/javascript; charset=utf-8';
      else {
        const [,locale,section,slug,...rest]=pathname.split('/');
        if(!locales.includes(locale))throw new Error('Unknown locale');
        if(!section)body=renderPage(locale,'home');
        else if(Object.entries(routes).some(([,route])=>route===section)&&!slug){const key=Object.entries(routes).find(([,route])=>route===section)?.[0];body=renderPage(locale,key);}
        else if(section===routes.destinations&&slug)body=renderDestination(locale,slug);
        else if(section===routes.tours&&slug)body=renderPackage(locale,slug);
        else if(section===routes.packages&&slug)body=renderReferencePackage(locale,slug);
        else if(section===routes.guide&&slug)body=renderArticle(locale,slug);
        else throw new Error('Page not found');
        if(!body)throw new Error('Page not found');
      }
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});res.end(req.method==='HEAD'?undefined:body);
    } catch { res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Not found'); }
  }
}).listen(Number(process.env.PORT)||4173,()=>console.log(`TOPINDIATOURS staging server listening on ${Number(process.env.PORT)||4173}`));
