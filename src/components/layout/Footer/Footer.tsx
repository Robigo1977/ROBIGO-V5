import Container from "../../ui/Container/Container";
import Button from "../../ui/Button/Button";
import { site } from "../../../config/site";

import styles from "./Footer.module.css";

const services = [
  ["Carpet Cleaning", "/carpet-cleaning-winchester"],
  ["Upholstery & Sofa Cleaning", "/upholstery-cleaning-winchester"],
  ["Oven Cleaning", "/oven-cleaning-winchester"],
  ["Rug Cleaning", "/rug-cleaning-winchester"],
  ["Mattress Cleaning", "/mattress-cleaning-winchester"],
  ["Hard-Floor Steam Cleaning", "/steam-cleaning-winchester"],
  ["Commercial Cleaning", "/commercial-cleaning-winchester"],
];

export default function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <Container>
        <div className={styles.top}>
          <section className={styles.brand}>
            <h2>{site.business.name}</h2>

            <p>
              Professional carpet, upholstery, mattress and chemical-free steam
              cleaning throughout Winchester and surrounding Hampshire.
            </p>

            <Button href={site.whatsappMessage()} target="_blank" rel="noopener noreferrer">
              {site.cta.primary}
            </Button>
          </section>

          <section className={styles.column}>
            <h3>Services</h3>

            <ul className={styles.serviceLinks}>
              {services.map(([label, href]) => (
                <li key={href}><a href={href}>{label}</a></li>
              ))}
            </ul>
          </section>

          <section className={styles.column}>
            <h3>Contact</h3>

            <ul>
              <li>
                <a href={site.tel()}>{site.business.phone}</a>
              </li>

              <li>
                <a href={site.mailto()}>{site.business.email}</a>
              </li>

              <li>
                {site.location.city}, {site.location.county}
              </li>

              <li>Every day • 8:00 AM – 8:00 PM</li>
            </ul>
          </section>
        </div>

        <div className={styles.bottom}>
          <p>
            © {new Date().getFullYear()} {site.business.name}. All rights
            reserved.
          </p>

          <p>No Call-Out Charge • Card Payments Accepted</p>
        </div>
      </Container>
    </footer>
  );
}