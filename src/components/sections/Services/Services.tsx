import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Section from "../../ui/Section";
import SectionHeader from "../../ui/SectionHeader";
import { pricing } from "../Pricing/pricing.data";
import serviceContent from "../../../seo/service-content.json";

import ServiceCard from "./ServiceCard";
import { services } from "./services.data";
import styles from "./Services.module.css";

export default function Services() {
  const extras = pricing.find((category) => category.id === "extras");
  const { hash } = useLocation();
  const carpetDetails = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (hash === "#carpet-details" && carpetDetails.current) {
      carpetDetails.current.open = true;
      carpetDetails.current.scrollIntoView({ block: "start" });
    }
  }, [hash]);

  return (
    <Section id="services" className={styles.section} background="default">
      <SectionHeader
        title="Our Cleaning Services in Winchester"
        description="Choose a service, view prices or request a free quote."
      />

      <div className={styles.grid} role="list" aria-label="Professional cleaning services in Winchester">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>

      <details id="carpet-details" ref={carpetDetails} className={styles.extras}>
        <summary className={styles.priceToggle}>Carpet cleaning in Winchester – more information</summary>
        <div className={styles.carpetDetails}>
          <p>{serviceContent.carpet.intro}</p>
          {serviceContent.carpet.faq.map((item) => (
            <div key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
          <h3>How long do carpets take to dry after cleaning?</h3>
          <p>Drying time depends on carpet fibre, ventilation, room temperature and the level of cleaning required. We use professional extraction equipment and provide practical after-care advice.</p>
          <h3>Can you remove stains and pet odours?</h3>
          <p>We treat many common stains and pet-related odours with appropriate professional products. Complete removal cannot always be guaranteed.</p>
          <h3>Do I need to move furniture?</h3>
          <p>Please remove small and fragile belongings before the appointment. We can discuss larger furniture during your quotation.</p>
        </div>
      </details>

      {extras && (
        <details className={styles.extras}>
          <summary className={styles.priceToggle}>Optional extras</summary>
          <div className={styles.extrasGrid}>
            {extras.items.map((item) => (
              <div className={styles.extraItem} key={item.label}>
                <span>{item.label}</span>
                <strong>{item.price}</strong>
              </div>
            ))}
          </div>
        </details>
      )}

      <p className={styles.minimum}>£50 minimum booking · No Call-Out Charge</p>
    </Section>
  );
}
