import type { Metadata } from 'next';
import { VT323 } from 'next/font/google';
import { LanguageSync } from '@/shared/i18n/LanguageSync';
import { ThemeSync } from '@/shared/theme/ThemeSync';
import { ToastProvider } from '@/shared/feedback/ToastProvider';
import './globals.css';

const vt323 = VT323({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-vt323',
});

export const metadata: Metadata = {
  title: 'Sapientia',
  description: 'Sapientia: papan pelajar dan penyelarasan tugasan sekolah.',
  // Listed here because an explicit icons entry overrides the app/apple-icon file convention. Files: scripts/make-app-icons.mjs.
  icons: { icon: '/brand/sapientia-logo.jpg', apple: '/icons/apple-touch-icon.png' },
};

/**
 * Runs before the page is drawn, so a saved light theme or English does not flash dark / Bahasa Melayu first. Same keys and
 * accepted values as shared/theme/theme.store.ts and shared/i18n/language.store.ts. Blocked storage (private mode) throws;
 * the defaults then stand, exactly as the stores do.
 */
const APPLY_SAVED_CHOICES = `try {
  var root = document.documentElement;
  if (localStorage.getItem('sapientia.theme') === 'light') root.dataset.theme = 'light';
  if (localStorage.getItem('sapientia.lang') === 'en') root.lang = 'en';
} catch (error) {}`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // Theme and language default to dark and Bahasa Melayu; the script above and the client stores apply the saved choice.
    // suppressHydrationWarning on <html> covers those changes; on <body> it covers browser extensions (Grammarly and the
    // like) that add attributes before React loads. It reaches one level only, so mismatches inside the app still show.
    <html lang="ms" data-theme="dark" data-skin="stone" data-frame="bracket" className={vt323.variable} suppressHydrationWarning>
      <head>
        {/* A plain inline script, not next/script: beforeInteractive still waits for Next's own JavaScript to load. */}
        <script dangerouslySetInnerHTML={{ __html: APPLY_SAVED_CHOICES }} />
      </head>
      <body suppressHydrationWarning>
        <LanguageSync />
        <ThemeSync />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
