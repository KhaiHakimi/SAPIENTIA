'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { MONSTERS, PLAYER_CHARACTER } from '@/features/characters';
import { NEWSPAPER_FONT_CLASSES } from '@/shared/fonts/newspaper-fonts';
import { useLanguage, useMessages } from '@/shared/i18n/useLanguage';
import { SIGN_IN_PATH } from '@/shared/services/sign-in-page.service';
import { toggleTheme } from '@/shared/theme/theme.store';
import { useActiveSection } from '../hooks/useActiveSection';
import { LANDING_MESSAGES } from '../i18n/landing.messages';
import type { LandingNav } from '../i18n/landing-messages.interface';
import styles from '../styles/Landing.module.css';
import { AboutSapientia } from './AboutSapientia';
import { MovingFigure } from './MovingFigure';
import { Paragraphs, StoryHead } from './StoryParts';

const NAGA_LAUT = MONSTERS[1];

/** Each section's anchor, in page order; the navigation bar lists them in this order. */
const SECTIONS = [
  { id: 'tentang', label: 'about' },
  { id: 'berita-utama', label: 'lead' },
  { id: 'cara-log-masuk', label: 'door' },
  { id: 'akaun-baharu', label: 'newHere' },
  { id: 'keluarga', label: 'families' },
  { id: 'papan-pelajar', label: 'quest' },
  { id: 'notis', label: 'notices' },
] as const satisfies readonly { id: string; label: Exclude<keyof LandingNav, 'label'> }[];
const SECTION_IDS = SECTIONS.map((section) => section.id);
const [ABOUT, LEAD, DOOR, NEW_HERE, FAMILIES, QUEST, NOTICES] = SECTION_IDS;

/** Scroll the bar's own list sideways (narrow screens) so the marked link is in view. Instant, so the page's own glide goes on. */
function revealMarkedLink(list: HTMLUListElement | null): void {
  const link = list?.querySelector('[aria-current]');
  if (!list || !link) return;
  const box = list.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  if (item.left < box.left) list.scrollLeft -= box.left - item.left + 16;
  else if (item.right > box.right) list.scrollLeft += item.right - box.right + 16;
}

/** The bar under the masthead: a link to every section, the one being read marked, and the way in always in reach. */
function SectionBar({ nav, signIn }: { nav: LandingNav; signIn: string }) {
  const { active, choose } = useActiveSection(SECTION_IDS);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => revealMarkedLink(list.current), [active]);

  return (
    <div className={styles.sectionBar}>
      <nav aria-label={nav.label} className={styles.sectionNav}>
        <ul ref={list}>
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined} onClick={() => choose(section.id)}>
                {nav[section.label]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <Link href={SIGN_IN_PATH} className={styles.signInSmall}>{signIn}</Link>
    </div>
  );
}

/**
 * The front page: Sapientia told as an enchanted newspaper that fills the screen, with moving photographs, a section bar that
 * stays in view, and one way in for pupils, guardians and staff alike (the sign-in page tells them apart by what they type).
 * Every animation stops for reduced motion, and the reader can pause the pictures (WCAG 2.2.2).
 */
export function LandingPage() {
  const text = useMessages(LANDING_MESSAGES);
  const { toggleLang } = useLanguage();
  const [moving, setMoving] = useState(true);

  return (
    <div className={`${styles.desk} ${NEWSPAPER_FONT_CLASSES}`} data-still={moving ? undefined : ''}>
      <div className={styles.paper}>
        <header className={styles.pageHead}>
          <div className={styles.topBar}>
            <p className={styles.editionNote}>{text.edition} · {text.issue}</p>
            <div className={styles.tools}>
              <button type="button" onClick={toggleLang}>
                BM | EN <span className="sr-only">{text.switchLanguage}</span>
              </button>
              <button type="button" onClick={toggleTheme}>{text.theme}</button>
              <button type="button" onClick={() => setMoving((now) => !now)}>{moving ? text.pausePictures : text.playPictures}</button>
            </div>
          </div>

          <div className={styles.mastheadRow}>
            <p className={styles.ear}>{text.leftEar}</p>
            <h1 className={styles.masthead}>
              <Image src="/brand/sapientia-logo.jpg" alt="" width={72} height={72} className={styles.crest} priority />
              <span>{text.masthead}</span>
            </h1>
            <p className={`${styles.ear} ${styles.earRight}`}>{text.rightEar}</p>
          </div>
          <p className={styles.dateline}>
            <span>{text.edition}</span>
            <span>{text.tagline}</span>
            <span>{text.issue}</span>
          </p>
        </header>

        <SectionBar nav={text.nav} signIn={text.signIn} />

        <main className={styles.front}>
          <AboutSapientia about={text.about} id={ABOUT} />

          <article id={LEAD} className={`${styles.lead} ${styles.anchor}`} aria-labelledby="story-lead">
            <StoryHead story={text.lead} id="story-lead" />
            <figure className={styles.figureBlock}>
              <div className={`${styles.photo} ${styles.classroom}`}>
                <Image src="/scenes/classroom.jpg" alt="" fill sizes="(max-width: 900px) 100vw, 66vw" priority />
              </div>
              <figcaption>{text.lead.caption}</figcaption>
            </figure>
            <Paragraphs paragraphs={text.lead.paragraphs} className={`${styles.columns} ${styles.dropCap}`} />
          </article>

          <aside className={styles.sidebar}>
            <section id={DOOR} className={`${styles.door} ${styles.anchor}`} aria-labelledby="door-title">
              <h2 id="door-title" className={styles.boxTitle}>{text.door.title}</h2>
              <p>{text.door.intro}</p>
              <dl className={styles.roles}>
                {text.door.roles.map((role) => (
                  <div key={role.who}>
                    <dt>{role.who}</dt>
                    <dd>{role.how} <span className={styles.example}>{role.example}</span></dd>
                  </div>
                ))}
              </dl>
              <Link href={SIGN_IN_PATH} className={styles.signIn}>{text.signIn}</Link>
            </section>

            <section id={NEW_HERE} className={`${styles.sideStory} ${styles.anchor}`} aria-labelledby="new-here-title">
              <h2 id="new-here-title" className={styles.sideHeadline}>{text.newHere.title}</h2>
              <Paragraphs paragraphs={text.newHere.paragraphs} />
            </section>

            <article id={FAMILIES} className={`${styles.sideStory} ${styles.anchor}`} aria-labelledby="story-guardians">
              <p className={styles.kicker}>{text.guardians.kicker}</p>
              <h2 id="story-guardians" className={styles.sideHeadline}>{text.guardians.headline}</h2>
              <Paragraphs paragraphs={text.guardians.paragraphs} />
            </article>
          </aside>

          <article id={QUEST} className={`${styles.quest} ${styles.anchor}`} aria-labelledby="story-quest">
            <figure className={styles.figureBlock}>
              <div className={`${styles.photo} ${styles.battle}`}>
                <MovingFigure character={PLAYER_CHARACTER} idleRounds={3} moving={moving} className={styles.hero} />
                <MovingFigure character={NAGA_LAUT} idleRounds={2} delayMs={1600} moving={moving} className={styles.monster} />
              </div>
              <figcaption>{text.quest.caption}</figcaption>
            </figure>
            <div>
              <StoryHead story={text.quest} id="story-quest" />
              <Paragraphs paragraphs={text.quest.paragraphs} className={styles.columns} />
            </div>
          </article>

          <section id={NOTICES} className={`${styles.notices} ${styles.anchor}`} aria-labelledby="notices-title">
            <h2 id="notices-title" className={styles.noticesTitle}>{text.noticesTitle}</h2>
            <ul>
              {text.notices.map((notice) => (
                <li key={notice.title}>
                  <h3>{notice.title}</h3>
                  <p>{notice.body}</p>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className={styles.imprint}>
          <p>{text.imprint}</p>
          <p>{text.disclaimer}</p>
        </footer>
      </div>
    </div>
  );
}
