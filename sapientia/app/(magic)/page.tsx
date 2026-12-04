import type { Metadata } from 'next';
import { LandingPage } from '@/features/landing/components/LandingPage';

export const metadata: Metadata = {
  title: 'Sapientia • Warta Sapientia',
  // Bahasa Melayu first, as the page opens in it; search results then show what Sapientia is.
  description: 'Sapientia ialah aplikasi penyelarasan sekolah di Malaysia yang mengambil kira beban kerja guru, dengan papan pelajar '
    + 'bertemakan permainan. A workload-aware coordination app for Malaysian schools.',
};

/** The front page: what Sapientia is, told as a newspaper, with the way in to the one sign-in page for every role. */
export default function Home() {
  return <LandingPage />;
}
