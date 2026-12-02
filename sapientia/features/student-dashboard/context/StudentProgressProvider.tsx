'use client';

import { useQuery } from '@tanstack/react-query';
import { createContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { fetchPupilHomework, PUPIL_HOMEWORK_KEY } from '@/features/homework/services/homework.client';
import { usePupilProgress, useSetPupilProgress } from '@/features/pupil-progress/hooks/usePupilProgress';
import type { PupilProgress } from '@/features/pupil-progress/interfaces/pupil-progress.interface';
import { SAMPLE_RELICS } from '../data/sample-relics';
import { SAMPLE_MASTERY } from '../data/sample-student';
import { useSchoolClock } from '../hooks/useSchoolClock';
import type { CelebrationLog } from '../interfaces/celebration.interface';
import type { QuestToggleResult, StudentProgress } from '../interfaces/progress.interface';
import type { Quest, QuestDoneMap, QuestsStatus } from '../interfaces/quest.interface';
import type { ProgressBaseline, Student } from '../interfaces/student.interface';
import { createCelebrationLog } from '../services/celebration.service';
import {
  currentStreak,
  guardianHpPercent,
  isGuardianDefeated,
  isQuestDone,
  isRelicEarned,
  isTodayLit,
  levelOf,
  xpIntoLevel,
} from '../services/progress.service';
import { questFromHomework } from '../services/quest.service';

export const StudentProgressContext = createContext<StudentProgress | null>(null);

const relics = SAMPLE_RELICS;
const NO_QUESTS: readonly Quest[] = [];

interface StudentProgressProviderProps {
  student: Student;
  baseline: ProgressBaseline;
  children: ReactNode;
}

/**
 * The board's progress. The quests are the class's real homework (plan Sprint 12). XP, coins, fight records and the shop come
 * from the server (features/pupil-progress), which scores the fights and counts the teacher-recorded hand-ins, so they survive
 * a reload and cannot be raised from the browser. The pupil's own ticks are this visit's checklist only and pay nothing.
 */
export function StudentProgressProvider({ student, baseline, children }: StudentProgressProviderProps) {
  const homework = useQuery({ queryKey: PUPIL_HOMEWORK_KEY, queryFn: fetchPupilHomework });
  const server = usePupilProgress();
  const setServerProgress = useSetPupilProgress();
  const clock = useSchoolClock(student.timeZone);
  const [done, setDone] = useState<QuestDoneMap>({});
  // Only read and updated in the handlers below, never during render.
  const celebrationLog = useRef<CelebrationLog | null>(null);
  const celebrated = () => (celebrationLog.current ??= createCelebrationLog());

  const quests = useMemo(() => homework.data?.items.map(questFromHomework) ?? NO_QUESTS, [homework.data]);
  const questsStatus: QuestsStatus = homework.data ? 'ready' : homework.isError ? 'error' : 'loading';

  const level = levelOf(server.xp);
  const todayLit = isTodayLit(quests, done, server.wonToday);
  const earnedRelicIds = relics.filter((relic) => isRelicEarned(relic, quests, done, clock.today)).map((relic) => relic.id);

  const toggleQuest = (questId: string): QuestToggleResult | null => {
    const quest = quests.find((candidate) => candidate.id === questId);
    // The teacher's record of a hand-in is not the pupil's to undo.
    if (!quest || quest.handedIn) return null;
    const nowDone = !isQuestDone(quest, done);
    const next: QuestDoneMap = { ...done, [questId]: nowDone };
    setDone(next);
    const newlyEarned = relics.filter((relic) => !earnedRelicIds.includes(relic.id) && isRelicEarned(relic, quests, next, clock.today));
    return {
      quest,
      nowDone,
      firstTick: nowDone && celebrated().firstTick(questId),
      freshRelics: celebrated().freshRelics(newlyEarned),
    };
  };

  const applyProgress = (next: PupilProgress): number | null => {
    setServerProgress(next);
    return celebrated().levelUp(level, levelOf(next.xp));
  };

  const value: StudentProgress = {
    student,
    baseline,
    clock,
    quests,
    questsStatus,
    classGoal: homework.data?.classGoal ?? null,
    done,
    relics,
    mastery: SAMPLE_MASTERY,
    xp: server.xp,
    level,
    xpInLevel: xpIntoLevel(server.xp),
    coins: server.coins,
    streak: currentStreak(baseline.streak, todayLit),
    todayLit,
    guardianDefeated: isGuardianDefeated(quests, done),
    guardianHpPercent: guardianHpPercent(quests, done),
    earnedRelicIds,
    battleStats: server.stages,
    toggleQuest,
    applyProgress,
  };

  return <StudentProgressContext.Provider value={value}>{children}</StudentProgressContext.Provider>;
}
