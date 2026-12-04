import type { LandingStory } from '../i18n/landing-messages.interface';
import styles from '../styles/Landing.module.css';

/** A story's opening: the small kicker, the headline (labelling its section by id) and the italic standfirst. */
export function StoryHead({ story, id }: { story: Pick<LandingStory, 'kicker' | 'headline' | 'standfirst'>; id: string }) {
  return (
    <>
      <p className={styles.kicker}>{story.kicker}</p>
      <h2 id={id} className={styles.headline}>{story.headline}</h2>
      <p className={styles.standfirst}>{story.standfirst}</p>
    </>
  );
}

export function Paragraphs({ paragraphs, className }: { paragraphs: readonly string[]; className?: string }) {
  return (
    <div className={className}>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
}
