import Container from "../../ui/Container";
import serviceContent from "../../../seo/service-content.json";

import styles from "./CarpetCleaningPage.module.css";

const questions = serviceContent.carpet.faq;

export default function FAQ() {
  return (
    <section
      className={`${styles.section} ${styles.alternate}`}
      aria-labelledby="carpet-cleaning-faq"
    >
      <Container>
        <header className={styles.sectionHeader}>
          <h2 id="carpet-cleaning-faq">Carpet Cleaning Questions</h2>

          <p>
            Helpful answers about professional carpet cleaning in Winchester
            and the surrounding Hampshire area.
          </p>
        </header>

        <div className={styles.faqList}>
          {questions.map((item) => (
            <details className={styles.faqItem} key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
