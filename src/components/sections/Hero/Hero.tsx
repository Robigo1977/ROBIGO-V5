import HeroButtons from "./HeroButtons";
import styles from "./Hero.module.css";

import heroImage from "../../../assets/optimized/approved/robert-robigo-winchester.webp";

const places = [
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

export default function Hero() {
  return (
    <section id="home" className={styles.hero} aria-labelledby="hero-title">
      <p className={styles.slogan}>QUICK <span>&amp; CHEAP!</span></p>
      <img
        className={styles.heroPhoto}
        src={heroImage}
        alt="Robert, owner of ROBIGO Carpet & Upholstery Cleaning in Winchester"
        width="560"
        height="560"
        fetchPriority="high"
        decoding="async"
      />

      <div className={styles.heroContent}>
        <div className={styles.contactPanel}>
          <h1 id="hero-title">Professional Carpet & Upholstery Cleaning in Winchester</h1>
          <HeroButtons />
          <p className={styles.heroText}>
            <span>Rugs • Mattresses • Ovens</span>
            <span>Chemical-Free Hard-Floor Steam Cleaning</span>
          </p>
          <p className={styles.heroText}>Free quotes by phone or WhatsApp.</p>
          <div className={styles.heroTrust} aria-label="ROBIGO booking information">
            <span>✓ No Call-Out Charge</span>
            <span>✓ Minimum Booking £50</span>
            <span>✓ 7 Days a Week</span>
          </div>
        </div>
      </div>

      <div className={styles.ticker} aria-label={`Areas we cover: ${places.join(", ")}`}>
        <strong className={styles.tickerLabel}>📍 We cover:</strong>
        <div className={styles.tickerViewport}>
          <div className={styles.tickerTrack}>
            {[0, 1].map((copy) => (
              <div className={styles.tickerRun} key={copy} aria-hidden={copy === 1}>
                {places.map((place) => (
                  <span key={`${copy}-${place}`}>{place}<b>•</b></span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
