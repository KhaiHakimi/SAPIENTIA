/** A front-page story: a small kicker above, the headline, a standfirst in italics, the body and a photograph's caption. */
export interface LandingStory {
  kicker: string;
  headline: string;
  standfirst: string;
  paragraphs: readonly string[];
  caption: string;
}

/** One kind of reader, and what they type to sign in. */
export interface LandingRole {
  who: string;
  how: string;
  example: string;
}

/** A short classified-style notice: one feature in a sentence. */
export interface LandingNotice {
  title: string;
  body: string;
}

/** One line of the "at a glance" box: a short term and what it means for Sapientia. */
export interface LandingFact {
  term: string;
  detail: string;
}

/** One of the design promises the project keeps (README, Design principles). */
export interface LandingPrinciple {
  title: string;
  body: string;
}

/** The editorial that says what Sapientia is, before any single feature. */
export interface LandingAbout {
  kicker: string;
  headline: string;
  standfirst: string;
  paragraphs: readonly string[];
  glanceTitle: string;
  glance: readonly LandingFact[];
  principlesTitle: string;
  principles: readonly LandingPrinciple[];
}

/** The sections the navigation bar jumps to, in page order. */
export interface LandingNav {
  label: string;
  about: string;
  lead: string;
  door: string;
  newHere: string;
  families: string;
  quest: string;
  notices: string;
}

export interface LandingMessages {
  masthead: string;
  edition: string;
  tagline: string;
  issue: string;
  leftEar: string;
  rightEar: string;

  signIn: string;
  nav: LandingNav;
  switchLanguage: string;
  theme: string;
  pausePictures: string;
  playPictures: string;

  about: LandingAbout;
  lead: LandingStory;
  quest: LandingStory;
  guardians: { kicker: string; headline: string; paragraphs: readonly string[] };

  door: { title: string; intro: string; roles: readonly LandingRole[] };
  newHere: { title: string; paragraphs: readonly string[] };

  noticesTitle: string;
  notices: readonly LandingNotice[];

  imprint: string;
  disclaimer: string;
}
