import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const base=new URL("../dist/",import.meta.url);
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
  if(path!=="/") assert.ok(html.includes('data-seo-prerender="true"')&&html.includes("<h1>"),url+" static content");
  console.log("PASS "+url);
}
console.log("Verified "+urls.length+" indexable HTML pages.");
