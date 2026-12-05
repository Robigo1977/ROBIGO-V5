import { useEffect } from "react";
import type { SEOConfig } from "./seoTypes";

interface SEOProps {
  config: SEOConfig;
  schema?: object | object[];
}

// Keep the prerendered HTML metadata and rendered metadata in agreement.
// Reuse the existing tags instead of creating a second canonical or robots tag.
function setHeadAttribute(selector: string, tag: "meta" | "link", attributes: Record<string, string>) {
  const nodes = Array.from(document.head.querySelectorAll(selector));
  const node = nodes[0] ?? document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  if (!node.parentNode) document.head.appendChild(node);
  for (const duplicate of nodes.slice(1)) duplicate.remove();
}

export default function SEO({ config, schema }: SEOProps) {
  useEffect(() => {
    const snapshots = Array.from(document.head.querySelectorAll('title, link[rel="canonical"], meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]'))
      .map(node => ({ node: node.cloneNode(true), original: node }));
    const setMeta = (attribute: "name" | "property", key: string, value: string) =>
      setHeadAttribute(`meta[${attribute}="${key}"]`, "meta", { [attribute]: key, content: value });

    document.title = config.title;
    setHeadAttribute('link[rel="canonical"]', "link", { rel: "canonical", href: config.canonical });
    setMeta("name", "description", config.description);
    setMeta("name", "robots", config.noIndex ? "noindex,nofollow" : "index,follow,max-image-preview:large");
    setMeta("property", "og:type", "website");
    setMeta("property", "og:url", config.canonical);
    setMeta("property", "og:title", config.ogTitle ?? config.title);
    setMeta("property", "og:description", config.ogDescription ?? config.description);
    if (config.ogImage) {
      setMeta("property", "og:image", config.ogImage);
      setMeta("property", "og:image:alt", config.ogTitle ?? config.title);
    }
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", config.twitterTitle ?? config.title);
    setMeta("name", "twitter:description", config.twitterDescription ?? config.description);
    if (config.twitterImage) {
      setMeta("name", "twitter:image", config.twitterImage);
      setMeta("name", "twitter:image:alt", config.twitterTitle ?? config.title);
    }
    const schemas = Array.isArray(schema) ? schema : schema ? [schema] : [];
    for (const item of schemas) {
      const id = (item as { "@id"?: string })["@id"];
      if (id && Array.from(document.head.querySelectorAll('script[type="application/ld+json"]')).some(node => {
        try { return JSON.parse(node.textContent ?? "")["@id"] === id; } catch { return false; }
      })) continue;
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.robigoSeo = "true";
      script.textContent = JSON.stringify(item);
      document.head.appendChild(script);
    }
    return () => {
      document.head.querySelectorAll('title, link[rel="canonical"], meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]').forEach(node => node.remove());
      for (const { node } of snapshots) document.head.appendChild(node);
    };
  }, [config, schema]);
  return null;
}
