import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base="https://robigo.co.uk";
const sitemapFile=await readFile(new URL("../public/sitemap.xml", import.meta.url),"utf8");
const expected=[...sitemapFile.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
const agents={
  mobile:"Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  desktop:"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
};
const errors=[];
async function check(label,fn){
  try{await fn();console.log("PASS "+label);}
  catch(e){errors.push(label+": "+e.message);console.error("FAIL "+label+": "+e.message);}
}
async function request(url,agent=agents.mobile,redirect="manual"){
  return fetch(url,{redirect,signal:AbortSignal.timeout(20000),headers:{"User-Agent":agent,"Cache-Control":"no-cache","Accept":"text/html,application/xml,text/plain,*/*"}});
}
function canonical(html){
  return [...html.matchAll(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)].map(x=>x[1]);
}
function title(html){return html.match(/<title>([^<]+)<\/title>/i)?.[1];}
await Promise.all(expected.map(url=>check(url,async()=>{
  for(const agent of Object.keys(agents)){
    const response=await request(url,agents[agent]);
    assert.equal(response.status,200,agent+" status");
    assert.ok(!/noindex|nofollow/i.test(response.headers.get("x-robots-tag")??""),agent+" blocked by X-Robots-Tag");
    const html=await response.text();
    const head=html.slice(0,html.indexOf("</head>")+7);
    assert.deepEqual(canonical(head),[url],agent+" canonical");
    const robots=head.match(/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/gi)??[];
    assert.equal(robots.length,1,agent+" robots tag count");
    assert.ok(!/noindex|nofollow/i.test(robots[0]),agent+" robots restrictions");
    assert.ok(title(head),agent+" title");
    assert.ok(html.includes('data-seo-prerender="true"'),agent+" static content");
    if(url===base+"/"||url===base+"/carpet-cleaning-winchester") {
      console.log(JSON.stringify({url,agent,status:response.status,title:title(head),bodyBytes:Buffer.byteLength(html),cache:response.headers.get("cf-cache-status"),etag:response.headers.get("etag"),heroPreload:/<link rel="preload" as="image"/.test(head),updatedHomeContent:html.includes('id="services"'),updatedCarpetLink:html.includes('Visit the ROBIGO homepage')}));
    }
  }
})));
await check("robots.txt",async()=>{
  const r=await request(base+"/robots.txt");
  assert.equal(r.status,200);
  const s=await r.text();assert.match(s,/Sitemap:\s*https:\/\/robigo\.co\.uk\/sitemap\.xml/i);
  console.log("Public robots.txt:\n"+s);
  // Cloudflare may inject separate restrictions for AI crawlers.
  // Evaluate the applicable robots group, rather than unrelated user-agents.
  const groups=[];let group=null;let hasRules=false;
  for(const line of s.split(/\r?\n/)){
    const match=line.replace(/#.*$/,"").trim().match(/^([\w-]+):\s*(.*)$/);
    if(!match)continue;
    const key=match[1].toLowerCase(),value=match[2].trim();
    if(key==="user-agent"){
      if(!group||hasRules){group={agents:[],rules:[]};groups.push(group);hasRules=false;}
      group.agents.push(value.toLowerCase());
    }else if(group&&(key==="allow"||key==="disallow")){
      hasRules=true;group.rules.push({key,value});
    }
  }
  for(const agent of ["googlebot","bingbot"]){
    const specific=groups.filter(g=>g.agents.includes(agent));
    const relevant=specific.length?specific:groups.filter(g=>g.agents.includes("*"));
    console.log(JSON.stringify({agent,rules:relevant.flatMap(g=>g.rules)}));
    for(const url of expected){
      const pathname=new URL(url).pathname;
      const matches=relevant.flatMap(g=>g.rules).filter(r=>{
        if(!r.value)return false;
        const exact=r.value.endsWith("$");
        const pattern=(exact?r.value.slice(0,-1):r.value).split("*").map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\  assert.ok(!/^Disallow:\s*\/\s*$/mi.test(s),"whole site disallowed");")).join(".*");
        return new RegExp("^"+pattern+(exact?"$":"")).test(pathname);
      }).sort((a,b)=>b.value.length-a.value.length || (a.key==="allow"?-1:1));
      assert.notEqual(matches[0]?.key,"disallow",agent+" blocked at "+pathname);
    }
  }
});
await check("sitemap.xml",async()=>{
  const r=await request(base+"/sitemap.xml");
  assert.equal(r.status,200);
  assert.deepEqual([...((await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g))].map(x=>x[1]),expected);
});
for(const url of ["https://www.robigo.co.uk/","https://www.robigo.co.uk/carpet-cleaning-winchester","https://winchestercarpetcleaning.uk/","https://www.winchestercarpetcleaning.uk/"]){
  await check("redirect "+url,async()=>{
    const r=await request(url);
    assert.ok([301,308].includes(r.status),"expected permanent redirect, got "+r.status);
    const target=new URL(r.headers.get("location"),url);
    const expectedTarget=url.includes("www.robigo.co.uk/carpet-cleaning-winchester")?base+"/carpet-cleaning-winchester":base+"/";
    assert.equal(target.href,expectedTarget);
  });
}
console.log(JSON.stringify({checks:expected.length+6,errors},null,2));
assert.equal(errors.length,0,"Public SEO audit failures");
