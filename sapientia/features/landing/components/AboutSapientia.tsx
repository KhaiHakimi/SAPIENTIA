import Image from 'next/image';
import type { LandingAbout } from '../i18n/landing-messages.interface';
import styles from '../styles/Landing.module.css';
import { Paragraphs, StoryHead } from './StoryParts';

/**
 * The editorial at the top of the paper: what Sapientia is, the problem it starts from, who it serves and what its name means,
 * then a box of plain facts and the design promises (README, Design principles). Before any single feature.
 */
export function AboutSapientia({ about, id }: { about: LandingAbout; id: string }) {
  return (
    <section id={id} className={`${styles.about} ${styles.anchor}`} aria-labelledby="about-title">
      <div className={styles.editorial}>
        <StoryHead story={about} id="about-title" />
        <Paragraphs paragraphs={about.paragraphs} className={`${styles.columns} ${styles.dropCap}`} />

        <h3 className={styles.promisesTitle}>{about.principlesTitle}</h3>
        <ol className={styles.promises}>
          {about.principles.map((principle) => (
            <li key={principle.title}>
              <strong>{principle.title}</strong>
              <span>{principle.body}</span>
            </li>
          ))}
        </ol>
      </div>

      <aside className={styles.glance} aria-labelledby="glance-title">
        <Image src="/brand/sapientia-logo.jpg" alt="" width={112} height={112} className={styles.glanceSeal} />
        <h3 id="glance-title" className={styles.boxTitle}>{about.glanceTitle}</h3>
        <dl>
          {about.glance.map((fact) => (
            <div key={fact.term}>
              <dt>{fact.term}</dt>
              <dd>{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </section>
  );
}
