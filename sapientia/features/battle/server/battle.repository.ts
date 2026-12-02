import 'server-only';
import type { Queryable } from '@/shared/server/database.service';
import type { AnswerOutcome, BattleRun } from '../interfaces/battle-run.interface';

/** Every function takes schoolId first and filters on it. */

export interface ActiveRunRow {
  id: string;
  stage_key: string;
  queue: string[];
  foe_hp: number;
  foe_max: number;
  hero_hp: number;
  right_count: number;
  wrong_count: number;
}

/** Ends any fight the pupil left open (a closed dialog, a lost connection): it counts as neither a win nor a loss. */
export async function abandonActiveRuns(db: Queryable, schoolId: string, studentId: string, now: Date): Promise<void> {
  await db.query(
    `UPDATE battle_runs SET status = 'abandoned', finished_at = $3
      WHERE school_id = $1 AND student_id = $2 AND status = 'active'`,
    [schoolId, studentId, now],
  );
}

/** The question order of the pupil's last run at this stage, if any. */
export async function lastQuestionOrder(db: Queryable, schoolId: string, studentId: string, stageKey: string): Promise<string[] | null> {
  const { rows } = await db.query<{ question_order: string[] }>(
    `SELECT question_order FROM battle_runs
      WHERE school_id = $1 AND student_id = $2 AND stage_key = $3
      ORDER BY started_at DESC LIMIT 1`,
    [schoolId, studentId, stageKey],
  );
  return rows[0]?.question_order ?? null;
}

export async function insertRun(
  db: Queryable, schoolId: string, studentId: string, stageKey: string, run: BattleRun, now: Date,
): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO battle_runs (school_id, student_id, stage_key, question_order, queue, foe_hp, foe_max, hero_hp, started_at)
     VALUES ($1, $2, $3, $4, $4, $5, $6, $7, $8) RETURNING id`,
    [schoolId, studentId, stageKey, run.queue, run.foeHp, run.foeMax, run.heroHp, now],
  );
  return rows[0].id;
}

/** The pupil's own active run, held until the transaction ends so two answers to it cannot both be scored. */
export async function lockActiveRun(db: Queryable, schoolId: string, studentId: string, runId: string): Promise<ActiveRunRow | null> {
  const { rows } = await db.query<ActiveRunRow>(
    `SELECT id, stage_key, queue, foe_hp, foe_max, hero_hp, right_count, wrong_count FROM battle_runs
      WHERE school_id = $1 AND student_id = $2 AND id = $3 AND status = 'active'
      FOR UPDATE`,
    [schoolId, studentId, runId],
  );
  return rows[0] ?? null;
}

/** Saves the run after an answer; a win or loss also ends it. */
export async function saveRun(
  db: Queryable, schoolId: string, runId: string, run: BattleRun, outcome: AnswerOutcome, now: Date,
): Promise<void> {
  const status = outcome === 'win' ? 'won' : outcome === 'lose' ? 'lost' : 'active';
  await db.query(
    `UPDATE battle_runs
        SET queue = $3, foe_hp = $4, hero_hp = $5, right_count = $6, wrong_count = $7, status = $8::battle_run_status,
            finished_at = CASE WHEN $8::battle_run_status = 'active' THEN NULL ELSE $9::timestamptz END
      WHERE school_id = $1 AND id = $2`,
    [schoolId, runId, run.queue, run.foeHp, run.heroHp, run.right, run.wrong, status, now],
  );
}

/** Wins at a stage before this run, to tell the first win (the one that pays) from practice. */
export async function countEarlierWins(
  db: Queryable, schoolId: string, studentId: string, stageKey: string, runId: string,
): Promise<number> {
  const { rows } = await db.query<{ count: number }>(
    `SELECT count(*)::int AS count FROM battle_runs
      WHERE school_id = $1 AND student_id = $2 AND stage_key = $3 AND status = 'won' AND id <> $4`,
    [schoolId, studentId, stageKey, runId],
  );
  return rows[0].count;
}
