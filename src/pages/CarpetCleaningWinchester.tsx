import Hero from "../components/seo-pages/carpet-cleaning/Hero";
import Benefits from "../components/seo-pages/carpet-cleaning/Benefits";
import CarpetPrices from "../components/seo-pages/carpet-cleaning/CarpetPrices";
import FAQ from "../components/seo-pages/carpet-cleaning/FAQ";
import CTA from "../components/seo-pages/carpet-cleaning/CTA";
import SEO from "../seo/SEO";
import serviceContent from "../seo/service-content.json";
import businessSchema from "../seo/schema";
import { site } from "../config/site";

const carpetServiceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://robigo.co.uk/carpet-cleaning-winchester#service",
  name: "Carpet Cleaning in Winchester",
  serviceType: "Professional Carpet Cleaning",
  provider: { "@id": "https://robigo.co.uk/#business" },
  areaServed: site.location.serviceAreas.map((name) => ({
    "@type": "Place",
    name,
  })),
  url: "https://robigo.co.uk/carpet-cleaning-winchester",
  description:
    "Professional carpet cleaning in Winchester with simple room prices, a £50 minimum booking and no call-out charge.",
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": "https://robigo.co.uk/carpet-cleaning-winchester#breadcrumb",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "ROBIGO",
      item: "https://robigo.co.uk/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Carpet Cleaning Winchester",
      item: "https://robigo.co.uk/carpet-cleaning-winchester",
    },
  ],
};

export default function CarpetCleaningWinchester() {
  return (
    <main>
      <SEO
        config={{
          title: serviceContent.carpet.title,
          description:
            serviceContent.carpet.description,
          canonical: "https://robigo.co.uk/carpet-cleaning-winchester",
          ogTitle: serviceContent.carpet.title,
          ogDescription:
            serviceContent.carpet.description,
          ogImage: "https://robigo.co.uk/images/services/hero.png",
          twitterTitle: serviceContent.carpet.title,
          twitterDescription:
            serviceContent.carpet.description,
          twitterImage: "https://robigo.co.uk/images/services/hero.png",
        }}
        schema={[businessSchema, carpetServiceSchema, breadcrumbSchema]}
      />
      <Hero />
      <CarpetPrices />
      <Benefits />
      <FAQ />
      <CTA />
    </main>
  );
}
