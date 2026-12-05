import Container from "../../ui/Container";
import serviceContent from "../../../seo/service-content.json";
import Button from "../../ui/Button";
import { site } from "../../../config/site";

import carpetCleaningImage from "../../../assets/optimized/hero/robigo-campaign-hero-mobile-safe.jpg";

import styles from "./CarpetCleaningPage.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroImageWrapper} aria-hidden="true">
        <img
          className={styles.heroImage}
          src={carpetCleaningImage}
          alt=""
          decoding="async"
          fetchPriority="high"
        />
      </div>

      <Container>
        <div className={styles.heroInner}>
          <span className={styles.eyebrow}>
            Winchester Carpet Cleaning Specialists
          </span>

          <h1 className={styles.heroTitle}>
            Professional Carpet Cleaning in Winchester
          </h1>

          <p className={styles.heroLead}>
            {serviceContent.carpet.intro}
          </p>

          <Button href={site.whatsappMessage("Hi ROBIGO, I would like a free quotation for carpet cleaning.")} target="_blank" rel="noopener noreferrer" size="lg">
            Get My Free Quote
          </Button>
          <a className={styles.homeLink} href="/">Visit the ROBIGO homepage – all cleaning services, prices &amp; reviews</a>
        </div>
      </Container>
    </section>
  );
}
