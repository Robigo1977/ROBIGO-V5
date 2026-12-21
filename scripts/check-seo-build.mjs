import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const base=new URL("../dist/",import.meta.url);
const content=JSON.parse(await readFile(new URL("../src/seo/service-content.json",import.meta.url),"utf8"));
const sitemap=await readFile(new URL("sitemap.xml",base),"utf8");
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(urls.length,13);
assert.equal(new Set(urls).size,urls.length);
for(const url of urls){
  const path=new URL(url).pathname;
  const html=await readFile(new URL(path==="/"?"index.html":path.slice(1)+".html",base),"utf8");
  const c=[...html.matchAll(/<link\b(?=[^>]*\brel="canonical")[^>]*\bhref="([^"]+)"[^>]*>/gi)].map(m=>m[1]);
  assert.deepEqual(c,[url],url+" canonical");
  const og=[...html.matchAll(/<meta\b(?=[^>]*\bproperty="og:url")[^>]*\bcontent="([^"]+)"[^>]*>/gi)].map(m=>m[1]);
  assert.deepEqual(og,[url],url+" og:url");
  assert.ok(/<title>[^<]+<\/title>/i.test(html));
  assert.ok(/<meta\b(?=[^>]*\bname="description")[^>]*\bcontent="[^"]+"[^>]*>/i.test(html));
  assert.ok(html.includes('data-seo-prerender="true"')&&html.includes("<h1>"),url+" static content");
  const service=Object.values(content).find(item=>"/"+item.path===path);
  if(service){
    const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
    assert.ok(html.includes("<title>"+esc(service.title)+"</title>"),url+" shared title");
    assert.ok(html.includes(esc(service.description)),url+" shared description");
    assert.ok(html.includes(esc(service.intro)),url+" shared intro");
    for(const faq of service.faq) assert.ok(html.includes(esc(faq.answer)),url+" FAQ");
    assert.ok(html.includes("£50 minimum total residential booking"),url+" minimum booking");
  }
  if(path==="/") {
    for(const service of Object.values(content)) assert.ok(html.includes('href="/'+service.path+'"'),"Missing home service link "+service.path);
    assert.ok(html.includes('id="services"') && html.includes("Single Room £30") && html.includes("Stairs £2 / step"));
    assert.ok(html.includes('id="meet-robert"') && html.includes('id="service-areas"') && html.includes("Hursley"));
  }
  const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  assert.equal(schemas.filter(s=>s["@id"]==="https://robigo.co.uk/#business").length,1,url+" business identity");
  assert.ok(schemas.some(s=>s["@id"]==="https://robigo.co.uk/#business"&&s["@type"]==="LocalBusiness"),url+" business type");
  if(path==="/carpet-cleaning-winchester"){
    assert.ok(html.includes('href="/">Visit the ROBIGO homepage'));
    assert.ok(html.includes('Professional Carpet Cleaning in Winchester'));
    assert.equal(content.carpet.faq.length,6);
    assert.ok(schemas.some(s=>s["@id"]===url+"#service"&&s["@type"]==="Service"&&s.url===url));
    assert.ok(schemas.some(s=>s["@id"]===url+"#breadcrumb"&&s["@type"]==="BreadcrumbList"));
  }
  if(path==="/" || path==="/carpet-cleaning-winchester"){
    const match=html.match(/<link rel="preload" as="image" fetchpriority="high" href="([^"]+)" \/>/);
    assert.ok(match, url+" hero preload missing");
    const prefix=path==="/"?"robert-robigo-winchester":"robigo-campaign-hero-mobile-safe";
    assert.ok(match[1].startsWith("/assets/"+prefix+"-"),url+" incorrect hero preload");
    assert.ok((await readFile(new URL(match[1].slice(1),base))).length>0);
  }
  console.log("PASS "+url);
}
console.log("Verified "+urls.length+" indexable HTML pages.");
