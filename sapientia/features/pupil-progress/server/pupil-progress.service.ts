import 'server-only';
import type { BattleStats } from '@/features/battle/interfaces/battle-run.interface';
import { outfitFrom } from '@/features/pahlawan/services/pahlawan-outfit.service';
import { cleanPahlawanName } from '@/features/pahlawan/services/pahlawan-name.service';
import { shopStateFrom } from '@/features/shop/services/shop.service';
import type { SessionStudent } from '@/features/students/interfaces/student.interface';
import type { Clock } from '@/shared/interfaces/clock.interface';
import type { Queryable } from '@/shared/server/database.service';
import { schoolNow } from '@/shared/services/school-clock.service';
import type { BoardChoices, ProgressCounts, PupilProgress } from '../interfaces/pupil-progress.interface';
import { coinBalance, totalXp } from '../services/progress-totals.service';
import {
  countHandIns, hasWinOn, listPurchases, listStageResults, loadBoardChoices, saveBoardChoices, type BoardChoicesRow,
} from './pupil-progress.repository';

/** The pupil whose board this is: the session's pupil, never an id from the request. */
export type ProgressPupil = Pick<SessionStudent, 'id' | 'schoolId' | 'timeZone'>;

/**
 * The pupil's progress, worked out from what the server recorded: fights it scored, hand-ins the teacher recorded and purchases.
 * Pass the transaction's client when called inside one, so the totals include what it has just written.
 */
export async function getPupilProgress(db: Queryable, pupil: ProgressPupil, clock: Clock): Promise<PupilProgress> {
  const today = schoolNow(clock.now(), pupil.timeZone).today;
  // One after another, not Promise.all: db may be a transaction's client, which runs one query at a time.
  const stages = await loadStageStats(db, pupil);
  const handIns = await countHandIns(db, pupil.schoolId, pupil.id);
  const purchases = await listPurchases(db, pupil.schoolId, pupil.id);
  const choicesRow = await loadBoardChoices(db, pupil.schoolId, pupil.id);
  const wonToday = await hasWinOn(db, pupil.schoolId, pupil.id, today, pupil.timeZone);
  const counts: ProgressCounts = {
    levelsWon: Object.values(stages).filter((record) => record.wins > 0).length,
    handIns,
    spent: purchases.reduce((sum, row) => sum + row.price, 0),
  };
  const choices = boardChoicesFrom(choicesRow, purchases.map((row) => row.item_id));
  return {
    xp: totalXp(counts),
    coins: Math.max(0, coinBalance(counts)),
    stages,
    wonToday,
    shop: { owned: purchases.map((row) => row.item_id), equipped: choices.equipped },
    hero: choices.hero,
  };
}

/** Finished fights per stage, won and lost. */
export async function loadStageStats(db: Queryable, pupil: ProgressPupil): Promise<BattleStats> {
  const rows = await listStageResults(db, pupil.schoolId, pupil.id);
  return Object.fromEntries(rows.map((row) => [row.stage_key, { attempts: row.attempts, wins: row.wins }]));
}

/**
 * Saves a change to the look or the pahlawan, keeping whatever else was saved. Callers check the values (owned items, known
 * colours) first; the name is cleaned here as well, as the last step before the database.
 */
export async function updateBoardChoices(
  db: Queryable, pupil: ProgressPupil, change: Partial<BoardChoices>, ownedIds: readonly string[], now: Date,
): Promise<void> {
  const current = boardChoicesFrom(await loadBoardChoices(db, pupil.schoolId, pupil.id), ownedIds);
  const next: BoardChoices = { ...current, ...change };
  const row: BoardChoicesRow = {
    skin: next.equipped.skin,
    frame: next.equipped.frame,
    avatar: next.equipped.avatar,
    hero_name: cleanPahlawanName(next.hero.name),
    outfit_clothes: next.hero.outfit.clothes,
    outfit_sampin: next.hero.outfit.sampin,
  };
  await saveBoardChoices(db, pupil.schoolId, pupil.id, row, now);
}

/** A saved row read defensively: unknown or no-longer-owned values fall back to the defaults. */
function boardChoicesFrom(row: BoardChoicesRow | null, ownedIds: readonly string[]): BoardChoices {
  const shop = shopStateFrom(ownedIds, row ? { skin: row.skin, frame: row.frame, avatar: row.avatar } : {});
  return {
    equipped: shop.equipped,
    hero: {
      name: cleanPahlawanName(row?.hero_name),
      outfit: outfitFrom(row ? { clothes: row.outfit_clothes, sampin: row.outfit_sampin } : null),
    },
  };
}
