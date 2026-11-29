// Read-only HTTP audit of the production website and its alternate domain.
import { resolveNs } from 'node:dns/promises';
const origin = 'https://robigo.co.uk';
const alias = 'winchestercarpetcleaning.uk';
const errors = [];
const notes = [];
const fail = (message) => { errors.push(message); console.error('FAIL: '+message); };
const check = (condition,message) => { if (!condition) fail(message); else console.log('PASS: '+message); };
const get = async (url) => fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'user-agent':'ROBIGO-domain-audit/1.0'}});
async function chain(start) {
  let current = start;
  const hops = [];
  const visited = new Set();
  for(let i=0;i<8;i++){
    if(visited.has(current)) throw new Error('Redirect loop: '+current);
    visited.add(current);
    const r = await get(current);
    const location = r.headers.get('location');
    hops.push({url:current,status:r.status,location});
    if([301,302,303,307,308].includes(r.status)&&location){
      await r.body?.cancel();
      current = new URL(location,current).href;
      continue;
    }
    return {hops,final:current,status:r.status,body:await r.text(),headers:r.headers};
  }
  throw new Error('Too many redirects: '+start);
}
const attr = (tag,name) => tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*["\\\']([^"\\\']*)["\\\']','i'))?.[1];
const tags = (body,tag) => [...body.matchAll(new RegExp('<'+tag+'\\b[^>]*>','gi'))].map(x=>x[0]);
const canonicals = body => tags(body,'link').filter(t=>attr(t,'rel')?.toLowerCase()==='canonical').map(t=>attr(t,'href'));
const robotsMeta = body => tags(body,'meta').filter(t=>attr(t,'name')?.toLowerCase()==='robots').map(t=>attr(t,'content')).join(',');
async function inspect(url,expected,permanent=false){
  try{
    const r=await chain(url);
    console.log('CHAIN '+JSON.stringify(r.hops));
    check(r.status===200,url+' final HTTP 200');
    check(r.final===expected,url+' final URL '+expected+' (actual '+r.final+')');
    if(permanent) check(r.hops.length>1 && r.hops.slice(0,-1).every(h=>[301,308].includes(h.status)),url+' permanent redirects only (301/308)');
    return r;
  }catch(e){fail(url+': '+e.message);return null;}
}
try { const ns=(await resolveNs(alias)).sort(); console.log('NAMESERVERS '+JSON.stringify(ns)); check(ns.length===2 && ns.includes('clarissa.ns.cloudflare.com') && ns.includes('mitchell.ns.cloudflare.com'),'Cloudflare authoritative nameservers'); } catch(e) { fail('NS lookup: '+e.message); }
for(const scheme of ['http','https']) for(const host of [alias,'www.'+alias]){
  await inspect(scheme+'://'+host+'/',origin+'/',true);
}
await inspect('https://'+alias+'/?utm_source=domain-audit',origin+'/?utm_source=domain-audit',true);
await inspect('http://robigo.co.uk/',origin+'/',true);
await inspect('https://www.robigo.co.uk/',origin+'/',true);
await inspect('http://www.robigo.co.uk/',origin+'/',true);
const robots=await inspect(origin+'/robots.txt',origin+'/robots.txt');
if(robots){
  check(/^Sitemap:\s*https:\/\/robigo\.co\.uk\/sitemap\.xml\s*$/im.test(robots.body),'robots.txt declares canonical sitemap');
  // Parse agent groups rather than interpreting AI-specific restrictions as a Googlebot block.
  console.log('ROBOTS_TEXT\n'+robots.body);
  const groups=[];
  let group={agents:[],rules:[]};
  for (const raw of robots.body.split(/\r?\n/)) {
    const line=raw.split('#')[0].trim();
    const m=line.match(/^([^:]+):\s*(.*)$/);
    if (!m) continue;
    const key=m[1].trim().toLowerCase(), value=m[2].trim();
    if (key==='user-agent') {
      if (group.rules.length) {groups.push(group);group={agents:[],rules:[]};}
      group.agents.push(value.toLowerCase());
    } else if (group.agents.length && (key==='allow'||key==='disallow')) {
      group.rules.push({key,value});
    }
  }
  if(group.agents.length) groups.push(group);
  const specific=groups.filter(g=>g.agents.some(a=>a!=='*'&&'googlebot'.startsWith(a)));
  const bestLength=Math.max(0,...specific.flatMap(g=>g.agents.filter(a=>a!=='*'&&'googlebot'.startsWith(a)).map(a=>a.length)));
  const selected=bestLength?specific.filter(g=>g.agents.some(a=>a.length===bestLength&&'googlebot'.startsWith(a))):groups.filter(g=>g.agents.includes('*'));
  console.log('GOOGLEBOT_GROUPS '+JSON.stringify(selected));
  const rootRules=selected.flatMap(g=>g.rules).filter(r=>['/','/'+String.fromCharCode(36),'*'].includes(r.value));
  const rootBlock=rootRules.some(r=>r.key==='disallow')&&!rootRules.some(r=>r.key==='allow');
  check(!rootBlock,'robots.txt Googlebot root access (AI-specific groups ignored)');
}
const sitemap=await inspect(origin+'/sitemap.xml',origin+'/sitemap.xml');
let urls=[origin+'/'];
if(sitemap){
  const found=[...sitemap.body.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(x=>x[1].trim());
  check(found.length>0,'Sitemap contains URLs');
  check(found.every(u=>u.startsWith(origin+'/')),'All sitemap URLs use canonical HTTPS domain');
  check(new Set(found).size===found.length,'No duplicate sitemap URLs');
  urls=[...new Set([...urls,...found.filter(u=>u.startsWith(origin+'/'))])];
}
for(const url of urls){
  const r=await inspect(url,url);
  if(!r) continue;
  const canonical=canonicals(r.body);
  check(canonical.length===1 && canonical[0]===url,url+' single self-canonical (actual '+JSON.stringify(canonical)+')');
  check(!/noindex/i.test(robotsMeta(r.body)+' '+(r.headers.get('x-robots-tag')??'')),url+' no noindex directive');
  check(/<title>\s*[^<]+<\/title>/i.test(r.body),url+' HTML title');
}
console.log(JSON.stringify({failures:errors,notes,checkedSitemapUrls:urls.length},null,2));
if(errors.length) process.exitCode=1;
||r.value==='*');
  const rootBlock=rootRules.some(r=>r.key==='disallow')&&!rootRules.some(r=>r.key==='allow');
  check(!rootBlock,'robots.txt Googlebot root access (AI-specific groups ignored)');
}
const sitemap=await inspect(origin+'/sitemap.xml',origin+'/sitemap.xml');
let urls=[origin+'/'];
if(sitemap){
  const found=[...sitemap.body.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(x=>x[1].trim());
  check(found.length>0,'Sitemap contains URLs');
  check(found.every(u=>u.startsWith(origin+'/')),'All sitemap URLs use canonical HTTPS domain');
  check(new Set(found).size===found.length,'No duplicate sitemap URLs');
  urls=[...new Set([...urls,...found.filter(u=>u.startsWith(origin+'/'))])];
}
for(const url of urls){
  const r=await inspect(url,url);
  if(!r) continue;
  const canonical=canonicals(r.body);
  check(canonical.length===1 && canonical[0]===url,url+' single self-canonical (actual '+JSON.stringify(canonical)+')');
  check(!/noindex/i.test(robotsMeta(r.body)+' '+(r.headers.get('x-robots-tag')??'')),url+' no noindex directive');
  check(/<title>\s*[^<]+<\/title>/i.test(r.body),url+' HTML title');
}
console.log(JSON.stringify({failures:errors,notes,checkedSitemapUrls:urls.length},null,2));
if(errors.length) process.exitCode=1;
