'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { CurrentGuardian } from '@/features/guardians/interfaces/guardian.interface';
import type { CurrentStudent } from '@/features/students/interfaces/student.interface';
import { NEWSPAPER_FONT_CLASSES } from '@/shared/fonts/newspaper-fonts';
import { useVisitKey } from '@/shared/hooks/useVisitKey';
import { useLanguage, useMessages } from '@/shared/i18n/useLanguage';
import { toggleTheme } from '@/shared/theme/theme.store';
import { OPEN_BOARD_DELAY_MS } from '../constants/login.constants';
import type { SessionUser } from '../interfaces/session-user.interface';
import { LOGIN_MESSAGES } from '../i18n/login.messages';
import styles from '../styles/Login.module.css';
import { LoginForm } from './LoginForm';

/**
 * The one sign-in page for every role, styled as a coupon cut from the front page's newspaper. Once signed in, everyone sees
 * the access slip; a pupil is then taken to /student, a guardian to /guardian (each asks for a password of their own while
 * still on the slip's) and staff to /staff.
 *
 * Every visit starts fresh: a kept-alive copy still "signed in" would open the board again by itself on return, and the board,
 * finding no session, would send it back here (a sign-in, sign-out loop). It would also show the last person's email.
 */
export function LoginPage() {
  return <LoginScreen key={useVisitKey()} />;
}

function LoginScreen() {
  const text = useMessages(LOGIN_MESSAGES);
  const { toggleLang } = useLanguage();
  const [staff, setStaff] = useState<SessionUser | null>(null);
  const [pupil, setPupil] = useState<CurrentStudent | null>(null);
  const [guardian, setGuardian] = useState<CurrentGuardian | null>(null);
  const router = useRouter();
  const destination = staff ? '/staff' : pupil ? '/student' : guardian ? '/guardian' : null;
  const signedIn = Boolean(destination);

  useEffect(() => {
    if (!destination) return;
    router.prefetch(destination);
    const timer = setTimeout(() => router.replace(destination), OPEN_BOARD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [destination, router]);

  return (
    <div className={`${styles.page} ${NEWSPAPER_FONT_CLASSES}`}>
      <div className={styles.tools}>
        <button type="button" onClick={toggleLang}>
          BM | EN <span className="sr-only">{text.switchLanguage}</span>
        </button>
        <button type="button" onClick={toggleTheme}>
          {text.theme}
        </button>
      </div>

      <div className={`${styles.stage} ${signedIn ? styles.opening : ''}`}>
        <main className={styles.pane} inert={signedIn}>
          <Link href="/" className={styles.masthead}>{text.masthead}</Link>
          <p className={styles.mastheadNote}>{text.portalSubtitle}</p>

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h1>{text.title}</h1>
              <p>{text.subtitle}</p>
            </div>

            <LoginForm text={text} onStaffSignedIn={setStaff} onStudentSignedIn={setPupil} onGuardianSignedIn={setGuardian} />

            <p className={styles.demoBadge}>{text.demoBadge}</p>
          </div>

          <Link href="/" className={styles.back}>{text.backToFront}</Link>
        </main>

        {signedIn && (
          <div className={styles.banner} role="status">
            <span className={styles.bannerSeal}>
              <Image src="/brand/sapientia-logo.jpg" alt="" width={72} height={72} />
            </span>
            <h2>{text.successTitle}</h2>
            <p>
              {staff ? text.staffOpening(staff.name)
                : pupil ? text.studentOpening(pupil.student.name)
                  : guardian ? text.guardianOpening(guardian.guardian.name) : null}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
