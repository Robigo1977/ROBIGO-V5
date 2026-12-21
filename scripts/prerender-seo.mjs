import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const distDir = new URL("../dist/", import.meta.url);
const baseHtml = await readFile(new URL("index.html", distDir), "utf8");
const builtAssets = await readdir(new URL("assets/", distDir));
function preloadHero(html, prefix) {
  const matches = builtAssets.filter(name => name.startsWith(prefix + "-") && /\.(?:jpg|jpeg|webp|png)$/i.test(name));
  if (matches.length !== 1) throw new Error("Expected one hero asset for " + prefix);
  return html.replace("<head>", '<head>\n    <link rel="preload" as="image" fetchpriority="high" href="/assets/' + matches[0] + '" />');
}
const serviceContent = JSON.parse(await readFile(new URL("../src/seo/service-content.json", import.meta.url), "utf8"));

const areas = [
  "Winchester",
  "Eastleigh",
  "Chandler's Ford",
  "Shawford",
  "Compton",
  "Otterbourne",
  "Twyford",
  "King's Worthy",
  "Hursley",
];

const routes = [
  {
    path: "carpet-cleaning-winchester",
    title: "Carpet Cleaning Winchester | ROBIGO",
    description:
      "Professional carpet cleaning in Winchester with simple room pricing, free call-out and a £50 minimum total booking. Local, fully insured ROBIGO service.",
    h1: "Professional Carpet Cleaning in Winchester",
    intro:
      "Deep carpet cleaning with professional extraction equipment, simple room prices and a local Winchester service.",
    prices: [
      ["Single Room", "£30"],
      ["Double Room", "£40"],
      ["Small Living Room", "£30"],
      ["Large Living Room", "£50"],
      ["Stairs", "£2 / step"],
    ],
  },
  {
    path: "rug-cleaning-winchester",
    title: "Rug Cleaning Winchester | ROBIGO",
    description:
      "Professional rug cleaning in Winchester for small, medium, large and extra-large household rugs. Clear prices, £50 minimum booking and no call-out charge.",
    h1: "Professional Rug Cleaning in Winchester",
    intro:
      "Careful professional cleaning for suitable household rugs with clear size-based prices.",
    prices: [
      ["Small Rug (up to 1.5 m × 1 m)", "£15"],
      ["Medium Rug (up to 2 m × 1.5 m)", "£20"],
      ["Large Rug (up to 3 m × 2 m)", "£30"],
      ["Extra Large Rug (over 3 m × 2 m)", "£40"],
    ],
  },
  {
    path: "upholstery-cleaning-winchester",
    title: "Sofa & Upholstery Cleaning Winchester | ROBIGO",
    description:
      "Professional sofa and upholstery cleaning in Winchester. Dining chairs from £10, armchairs £20, sofas from £40. £50 minimum booking and no call-out charge.",
    h1: "Sofa & Upholstery Cleaning in Winchester",
    intro:
      "Professional cleaning for suitable sofas, armchairs and dining chairs using careful extraction methods.",
    prices: [
      ["Dining Chair", "£10 / each"],
      ["Armchair", "£20 / each"],
      ["2-Seater Sofa", "£40"],
      ["3-Seater Sofa", "£50"],
      ["4-Seater Sofa", "£60"],
      ["Corner Sofa", "£70"],
    ],
  },
  {
    path: "mattress-cleaning-winchester",
    title: "Mattress Cleaning Winchester | ROBIGO",
    description:
      "Mattress cleaning in Winchester from £20. Single, double, king and super king sizes. £50 minimum booking, no call-out charge and fast WhatsApp quotes.",
    h1: "Professional Mattress Cleaning in Winchester",
    intro:
      "Professional mattress cleaning to refresh suitable mattress fabric and improve overall cleanliness.",
    prices: [
      ["Single Mattress", "£20"],
      ["Double Mattress", "£30"],
      ["King Mattress", "£40"],
      ["Super King Mattress", "£50"],
    ],
  },
  {
    path: "steam-cleaning-winchester",
    title: "Hard Floor & Steam Cleaning Winchester | ROBIGO",
    description:
      "High-temperature chemical-free steam cleaning for suitable hard floors in Winchester. Simple room prices, £50 minimum booking and no call-out charge.",
    h1: "Chemical-Free Hard Floor Steam Cleaning in Winchester",
    intro:
      "Professional Kärcher SG 4/4 high-temperature dry steam cleaning for suitable hard-floor surfaces.",
    prices: [
      ["Small Living Room", "£30"],
      ["Large Living Room", "£50"],
      ["Single Room", "£30"],
      ["Double Room", "£40"],
    ],
  },
  {
    path: "oven-cleaning-winchester",
    title: "Oven Cleaning Winchester | ROBIGO",
    description:
      "Professional oven cleaning in Winchester. Single oven £50, double oven £70. Hob £20 when booked with oven cleaning. No call-out charge.",
    h1: "Professional Oven Cleaning in Winchester",
    intro:
      "Straightforward local oven cleaning with fixed prices and free call-out across our regular service area.",
    prices: [
      ["Single Oven", "£50"],
      ["Double Oven", "£70"],
      ["Range Oven", "£90"],
      ["Hob (with oven cleaning only)", "£20"],
      ["Microwave", "£20"],
    ],
  },
  ...[
  {
    "path": "commercial-cleaning-winchester",
    "title": "Commercial Carpet & Floor Cleaning Winchester | ROBIGO",
    "description": "Commercial cleaning for offices, hospitality venues, hotels, Airbnb and rental properties in Winchester. Carpet, upholstery and suitable hard-floor care with a £50 minimum booking and no call-out charge.",
    "h1": "Commercial Cleaning in Winchester",
    "intro": "Professional carpet and upholstery care and chemical-free dry steam cleaning for suitable hard floors. Out-of-hours appointments and fixed quotations are available.",
    "image": "/images/commercial/business-hero-mobile-safe.jpg",
    "links": [
      [
        "/business/offices",
        "Office cleaning"
      ],
      [
        "/business/hospitality",
        "Hospitality cleaning"
      ],
      [
        "/business/accommodation",
        "Hotel and Airbnb cleaning"
      ],
      [
        "/business/rental-properties",
        "Rental property cleaning"
      ]
    ]
  },
  {
    "path": "more-about-robigo",
    "title": "More About ROBIGO | Winchester Cleaning Service",
    "description": "Meet ROBIGO, view professional cleaning results, prices, service areas and helpful answers for customers around Winchester.",
    "h1": "More About ROBIGO",
    "intro": "Learn about our standards, see real cleaning results and find helpful information before booking. ROBIGO provides carpet, upholstery, rug, mattress, oven and suitable hard-floor cleaning in Winchester and surrounding areas.",
    "image": "/og-image.jpg"
  },
  {
    "path": "business/offices",
    "title": "OFFICES & OFFICE BUILDINGS Cleaning Winchester | ROBIGO",
    "description": "Professional carpet, upholstery and suitable hard-floor cleaning for individual offices, managed office buildings, receptions, meeting rooms and shared spaces in Winchester.",
    "h1": "Office and Office Building Cleaning in Winchester",
    "intro": "Commercial carpet cleaning, meeting-room chairs, reception seating and suitable sealed hard floors. Out-of-hours appointments can be arranged.",
    "image": "/images/commercial/commercial-office-hero.webp"
  },
  {
    "path": "business/hospitality",
    "title": "BARS, RESTAURANTS & HOSPITALITY Cleaning Winchester | ROBIGO",
    "description": "Detailed cleaning for the carpets, upholstered chairs, booths and banquettes your customers see and use throughout every service.",
    "h1": "Hospitality Cleaning in Winchester",
    "intro": "Professional cleaning for restaurant, pub and bar carpets, dining chairs, booths and suitable hard floors, with appointments outside opening hours.",
    "image": "/images/commercial/commercial-restaurant-booths.webp"
  },
  {
    "path": "business/accommodation",
    "title": "AIRBNB, HOTELS & BOOKING.COM PROPERTIES Cleaning Winchester | ROBIGO",
    "description": "Professional deep cleaning for accommodation providers who depend on presentation, comfort and strong guest impressions.",
    "h1": "Hotel and Airbnb Cleaning in Winchester",
    "intro": "Professional carpet, mattress and upholstery cleaning for hotels, B&Bs and serviced accommodation, arranged around booking periods.",
    "image": "/images/commercial/commercial-airbnb.webp"
  },
  {
    "path": "business/rental-properties",
    "title": "RENTAL & TENANCY PROPERTIES Cleaning Winchester | ROBIGO",
    "description": "Carpet, upholstery and suitable hard-floor cleaning after move-out or before move-in, helping rental properties feel fresh and ready to occupy.",
    "h1": "Rental Property Carpet and Upholstery Cleaning in Winchester",
    "intro": "End-of-tenancy carpet and rug cleaning, furnished-property upholstery, mattresses and suitable sealed hard floors.",
    "image": "/images/commercial/commercial-rental-property.webp"
  }
],
];

for (const route of routes) {
  const shared = Object.values(serviceContent).find(item => item.path === route.path);
  if (shared) Object.assign(route, shared);
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function staticContent(route) {
  const priceRows = (route.prices ?? [])
    .map(
      ([label, price]) =>
        `<li><span>${escapeHtml(label)}</span> <strong>${escapeHtml(price)}</strong></li>`,
    )
    .join("");
  const areaItems = areas.map((area) => `<li>${escapeHtml(area)}</li>`).join("");

  return `<main data-seo-prerender="true">
    <section>
      <p>ROBIGO · Winchester Cleaning Service</p>
      <h1>${escapeHtml(route.h1)}</h1>
      <p>${escapeHtml(route.intro)}</p>
      <p><strong>No call-out charge within our regular service area · 7 days a week</strong></p>
      ${route.path === "carpet-cleaning-winchester" ? '<p><a href="/">Visit the ROBIGO homepage – all cleaning services, prices &amp; reviews</a></p>' : ""}
    </section>
    ${priceRows ? `<section><h2>Prices</h2><p>£50 minimum total residential booking. No call-out charge.</p><ul>${priceRows}</ul></section>` : ""}
    ${route.faq ? `<section><h2>Frequently asked questions</h2>${route.faq.map(item => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("")}</section>` : ""}
    <nav aria-label="Related cleaning services">
      <a href="/">ROBIGO home</a>
      ${(route.links ?? (route.path.startsWith("business/") ? [["/commercial-cleaning-winchester", "Commercial cleaning"]] : routes.filter(r => r.prices && r.path !== route.path).map(r => ["/"+r.path,r.h1]))).map(([href,label])=>`<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`).join(" ")}
    </nav>
    <p><a href="tel:+447777449931">Call 07777 449931</a> · <a href="https://wa.me/447777449931?text=Hi%20ROBIGO%2C%20I%20would%20like%20a%20quotation.">Request a WhatsApp quote</a></p>
    <section>
      <h2>ROBIGO Service Area</h2>
      <ul>${areaItems}</ul>
    </section>
  </main>`;
}

for (const route of routes) {
  const canonical = `https://robigo.co.uk/${route.path}`;
  let html = route.path === "carpet-cleaning-winchester" ? preloadHero(baseHtml, "robigo-campaign-hero-mobile-safe") : baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
  // Match tags regardless of whitespace or attribute order in Vite output.
  const setMeta = (attr, key, value) => {
    const pattern = new RegExp('<meta[^>]* '+attr+'="'+key+'"[^>]*>', 'gi');
    const tag = '<meta data-rh="true" '+attr+'="'+key+'" content="'+escapeHtml(value)+'" />';
    if (!pattern.test(html)) throw new Error("Missing metadata: "+key);
    html = html.replace(pattern, () => tag);
  };
  html = html.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>/gi, () => '<link data-rh="true" rel="canonical" href="'+canonical+'" />');
  setMeta("name", "description", route.description);
  setMeta("property", "og:url", canonical);
  setMeta("property", "og:title", route.title);
  setMeta("property", "og:description", route.description);
  setMeta("name", "twitter:title", route.title);
  setMeta("name", "twitter:description", route.description);
  const image = "https://robigo.co.uk" + (route.image ?? "/images/services/hero.png");
  setMeta("property", "og:image", image);
  setMeta("name", "twitter:image", image);
  setMeta("property", "og:image:alt", route.h1);
  setMeta("name", "twitter:image:alt", route.h1);
  if (route.path === "carpet-cleaning-winchester") {
    const structured = [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": canonical + "#service",
        name: "Carpet Cleaning in Winchester",
        serviceType: "Professional Carpet Cleaning",
        provider: { "@id": "https://robigo.co.uk/#business" },
        areaServed: areas.map(name => ({ "@type": "Place", name })),
        url: canonical,
        description: "Professional carpet cleaning in Winchester with simple room prices, a £50 minimum booking and no call-out charge."
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": canonical + "#breadcrumb",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ROBIGO", item: "https://robigo.co.uk/" },
          { "@type": "ListItem", position: 2, name: "Carpet Cleaning Winchester", item: canonical }
        ]
      }
    ];
    html = html.replace("</head>", () => structured.map(item => '<script type="application/ld+json">' + JSON.stringify(item).replaceAll("<", "\\u003c") + "</script>").join("\n") + "</head>");
  }
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${staticContent(route)}</div>`,
  );

  // Use flat HTML files to keep the established extensionless canonical URLs.
  // Cloudflare Pages otherwise redirects directory index URLs to trailing slashes.
  const routeFile = join(distDir.pathname, route.path + ".html");
  await mkdir(dirname(routeFile), { recursive: true });
  await writeFile(routeFile, html, "utf8");
}

// The home page also exposes its real introductory copy and service links before JS loads.
const homeContent = `<main data-seo-prerender="true"><h1>Professional Carpet &amp; Upholstery Cleaning in Winchester</h1><p>Rugs, mattresses, ovens and chemical-free hard-floor steam cleaning also available.</p><p>Speak to Robert or send pictures to Robert on WhatsApp for a free quotation.</p><p>No Call-Out Charge · Minimum Booking £50 · 7 Days a Week</p><nav aria-label="Cleaning services">${routes.filter(r => r.prices || r.path === "commercial-cleaning-winchester").map(r => `<a href="/${r.path}">${escapeHtml(r.h1)}</a>`).join(" ")}</nav><section id="services"><h2>Our Cleaning Services in Winchester</h2>${routes.filter(r => r.prices).map(r => `<article><h3><a href="/${r.path}">${escapeHtml(r.h1)}</a></h3><details><summary>View prices</summary><ul>${r.prices.map(([label,price])=>`<li>${escapeHtml(label)} ${escapeHtml(price)}</li>`).join("")}</ul></details></article>`).join("")}</section><section id="meet-robert"><h2>Meet Robert from ROBIGO</h2><p>ROBIGO is a local Winchester cleaning service. Robert handles your enquiry personally, explains the price clearly before the job and uses professional Kärcher equipment for the right cleaning method.</p><p><a href="/more-about-robigo">Discover the ROBIGO difference</a></p></section><section id="service-areas"><h2>Professional Cleaning in Winchester &amp; Nearby Areas</h2><p>ROBIGO provides carpet, upholstery, mattress, oven and chemical-free hard-floor steam cleaning across Winchester and nearby Hampshire communities. Free call-out. Minimum total booking £50.</p><ul>${areas.map(area => `<li>${escapeHtml(area)}</li>`).join("")}</ul></section><p><a href="tel:+447777449931">Call 07777 449931</a> · <a href="https://wa.me/447777449931?text=Hi%20ROBIGO%2C%20I%20would%20like%20a%20quotation.">Request a WhatsApp quote</a></p></main>`;
await writeFile(new URL("index.html", distDir), preloadHero(baseHtml, "robert-robigo-winchester").replace('<div id="root"></div>', `<div id="root">${homeContent}</div>`), "utf8");
console.log("Prerendered " + (routes.length + 1) + " public SEO routes.");
