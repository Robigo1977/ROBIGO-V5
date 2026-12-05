import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const base=new URL("../dist/",import.meta.url);
const content=JSON.parse(await readFile(new URL("../src/seo/service-content.json",import.meta.url),"utf8"));
const sitemap=await readFile(new URL("sitemap.xml",base),"utf8");
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(urls.length,12);
assert.ok(!urls.includes("https://robigo.co.uk/carpet-cleaning-winchester"));
const redirects=await readFile(new URL("_redirects",base),"utf8");
for(const path of ["/carpet-cleaning-winchester","/carpet-cleaning-winchester/","/carpet-cleaning-winchester.html"]) assert.ok(redirects.split(/\r?\n/).includes(path+" / 301"),"Missing permanent redirect: "+path);
await assert.rejects(readFile(new URL("carpet-cleaning-winchester.html",base)),{code:"ENOENT"});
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
    for(const service of Object.values(content)) assert.ok(html.includes(service.path===content.carpet.path?'href="/#carpet-details"':'href="/'+service.path+'"'),"Missing home service link "+service.path);
    assert.ok(html.includes('id="carpet-details"'));
    assert.ok(html.includes(content.carpet.intro));
    for(const faq of content.carpet.faq) assert.ok(html.includes(faq.answer));
  }
  console.log("PASS "+url);
}
console.log("Verified "+urls.length+" indexable HTML pages.");
