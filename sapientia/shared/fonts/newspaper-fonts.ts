import { EB_Garamond, IM_Fell_English, UnifrakturMaguntia } from 'next/font/google';

/**
 * The "enchanted newspaper" look of the front page and the sign-in pages (plan D8, magic scope): a blackletter masthead, an
 * old-style face for headlines and EB Garamond for reading text (plan section 14, rule 5). next/font serves them from this site.
 */
export const masthead = UnifrakturMaguntia({ weight: '400', subsets: ['latin'], variable: '--font-masthead' });
export const headline = IM_Fell_English({ weight: '400', style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-headline' });
export const body = EB_Garamond({ subsets: ['latin'], variable: '--font-body' });

/** All three variables, for the class list of a page's root element. */
export const NEWSPAPER_FONT_CLASSES = `${masthead.variable} ${headline.variable} ${body.variable}`;
