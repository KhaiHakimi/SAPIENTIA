import 'server-only';
import type { Queryable } from '@/shared/server/database.service';

/** Every function takes schoolId first and filters on it. */

export interface StageResultRow {
  stage_key: string;
  attempts: number;
  wins: number;
}

/** Finished fights per stage; abandoned and active runs do not count. */
export async function listStageResults(db: Queryable, schoolId: string, studentId: string): Promise<StageResultRow[]> {
  const { rows } = await db.query<StageResultRow>(
    `SELECT stage_key, count(*)::int AS attempts, count(*) FILTER (WHERE status = 'won')::int AS wins
       FROM battle_runs
      WHERE school_id = $1 AND student_id = $2 AND status IN ('won', 'lost')
      GROUP BY stage_key`,
    [schoolId, studentId],
  );
  return rows;
}

/** Whether a fight was won on this school date. */
export async function hasWinOn(db: Queryable, schoolId: string, studentId: string, onDate: string, timeZone: string): Promise<boolean> {
  const { rows } = await db.query<{ won: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM battle_runs
        WHERE school_id = $1 AND student_id = $2 AND status = 'won' AND (finished_at AT TIME ZONE $4)::date = $3::date
     ) AS won`,
    [schoolId, studentId, onDate, timeZone],
  );
  return rows[0].won;
}

/** Hand-ins the teacher recorded for this pupil. */
export async function countHandIns(db: Queryable, schoolId: string, studentId: string): Promise<number> {
  const { rows } = await db.query<{ count: number }>(
    'SELECT count(*)::int AS count FROM homework_status WHERE school_id = $1 AND student_id = $2',
    [schoolId, studentId],
  );
  return rows[0].count;
}

export async function listPurchases(db: Queryable, schoolId: string, studentId: string): Promise<{ item_id: string; price: number }[]> {
  const { rows } = await db.query<{ item_id: string; price: number }>(
    'SELECT item_id, price FROM pupil_purchases WHERE school_id = $1 AND student_id = $2 ORDER BY bought_at, item_id',
    [schoolId, studentId],
  );
  return rows;
}

export async function insertPurchase(
  db: Queryable, schoolId: string, studentId: string, purchase: { itemId: string; price: number }, now: Date,
): Promise<void> {
  await db.query(
    'INSERT INTO pupil_purchases (school_id, student_id, item_id, price, bought_at) VALUES ($1, $2, $3, $4, $5)',
    [schoolId, studentId, purchase.itemId, purchase.price, now],
  );
}

export interface BoardChoicesRow {
  skin: string;
  frame: string;
  avatar: string;
  hero_name: string;
  outfit_clothes: string;
  outfit_sampin: string;
}

export async function loadBoardChoices(db: Queryable, schoolId: string, studentId: string): Promise<BoardChoicesRow | null> {
  const { rows } = await db.query<BoardChoicesRow>(
    `SELECT skin, frame, avatar, hero_name, outfit_clothes, outfit_sampin
       FROM pupil_board_choices WHERE school_id = $1 AND student_id = $2`,
    [schoolId, studentId],
  );
  return rows[0] ?? null;
}

export async function saveBoardChoices(db: Queryable, schoolId: string, studentId: string, row: BoardChoicesRow, now: Date): Promise<void> {
  await db.query(
    `INSERT INTO pupil_board_choices (school_id, student_id, skin, frame, avatar, hero_name, outfit_clothes, outfit_sampin, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (student_id) DO UPDATE SET skin = EXCLUDED.skin, frame = EXCLUDED.frame, avatar = EXCLUDED.avatar,
       hero_name = EXCLUDED.hero_name, outfit_clothes = EXCLUDED.outfit_clothes, outfit_sampin = EXCLUDED.outfit_sampin,
       updated_at = EXCLUDED.updated_at
     WHERE pupil_board_choices.school_id = EXCLUDED.school_id`,
    [schoolId, studentId, row.skin, row.frame, row.avatar, row.hero_name, row.outfit_clothes, row.outfit_sampin, now],
  );
}

/**
 * Holds the pupil's row until the transaction ends, so two purchases (or a purchase and a fight) for the same pupil run one
 * after the other and the balance each one checks is the real one.
 */
export async function lockPupil(db: Queryable, schoolId: string, studentId: string): Promise<void> {
  await db.query('SELECT id FROM students WHERE school_id = $1 AND id = $2 FOR UPDATE', [schoolId, studentId]);
}
