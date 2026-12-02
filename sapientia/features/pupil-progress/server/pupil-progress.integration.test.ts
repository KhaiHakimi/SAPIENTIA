import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST as login } from '@/app/api/auth/login/route';
import { POST as studentLogin } from '@/app/api/auth/student-login/route';
import { POST as answer } from '@/app/api/student/battles/[id]/answers/route';
import { POST as startBattle } from '@/app/api/student/battles/route';
import { PUT as saveHero } from '@/app/api/student/hero/route';
import { PUT as changePassword } from '@/app/api/student/password/route';
import { GET as progressRoute } from '@/app/api/student/progress/route';
import { PUT as equip } from '@/app/api/student/shop/equipped/route';
import { POST as buy } from '@/app/api/student/shop/purchases/route';
import { POST as addStudents } from '@/app/api/students/route';
import { BATTLE_BONUS_COINS, BATTLE_BONUS_XP } from '@/features/battle/constants/battle.constants';
import type { AnswerResult, AskedQuestion, BattleStart } from '@/features/battle/interfaces/battle-api.interface';
import { questionById } from '@/features/battle/server/quiz-bank';
import { QUEST_COINS, QUEST_XP } from '@/features/student-dashboard/constants/board.constants';
import type { AddStudentsResult } from '@/features/students/interfaces/student.interface';
import { fixedClock, setTestClock } from '@/shared/server/clock.service';
import { closePool, getPool } from '@/shared/server/database.service';
import { call, cookieFrom, createSchool, createUser, errorCode, resetDatabase, TEST_PASSWORD } from '@/shared/server/testing/api-test-kit';
import { STARTING_COINS, STARTING_XP } from '../constants/pupil-progress.constants';
import type { PupilProgress } from '../interfaces/pupil-progress.interface';

// Wednesday 2 December 2026, 10:00 at the school (Asia/Kuala_Lumpur).
const NOW = new Date('2026-12-02T02:00:00Z');

describe('pupil progress on the server (student board review)', () => {
  let schoolA: string;
  let classA: string;
  let guruId: string;
  let aisyah: { id: string; cookie: string };
  let daniel: { id: string; cookie: string };

  const progress = async (cookie: string) =>
    (await (await call(progressRoute, '/api/student/progress', { cookie })).json()) as PupilProgress;
  const start = (cookie: string, stageKey: string) =>
    call(startBattle, '/api/student/battles', { method: 'POST', cookie, body: { stageKey } });
  const send = (cookie: string, runId: string, body: unknown) =>
    call(answer, `/api/student/battles/${runId}/answers`, { method: 'POST', cookie, params: { id: runId }, body });
  /** The option the bank marks right (or the first wrong one), found through the server's own bank: the browser never has it. */
  const choiceFor = (asked: AskedQuestion, right: boolean) => {
    const rightChoice = questionById(asked.id)!.answer;
    return asked.options.find((option) => (option.choice === rightChoice) === right)!.choice;
  };
  /** Answers every question right until the monster falls. */
  const win = async (cookie: string, stageKey: string): Promise<AnswerResult> => {
    const begun = (await (await start(cookie, stageKey)).json()) as BattleStart;
    let asked: AskedQuestion | null = begun.question;
    let result: AnswerResult | null = null;
    while (asked) {
      result = (await (await send(cookie, begun.runId, { questionId: asked.id, choice: choiceFor(asked, true) })).json()) as AnswerResult;
      asked = result.next;
    }
    return result!;
  };

  /** Adds pupils through the administrator's API; each one signs in and sets a password of their own. */
  const pupilsIn = async (names: string[]) => {
    const admin = cookieFrom(await call(login, '/api/auth/login', { method: 'POST', body: { email: 'admin@a.test', password: TEST_PASSWORD } }));
    const added = (await (await call(addStudents, '/api/students', {
      method: 'POST', cookie: admin, body: { classId: classA, students: names.map((name) => ({ name })) },
    })).json()) as AddStudentsResult;
    return Promise.all(added.slips.map(async (slip, index) => {
      const first = cookieFrom(await call(studentLogin, '/api/auth/student-login', {
        method: 'POST', body: { username: slip.username, password: slip.startingPassword },
      }));
      const changed = await call(changePassword, '/api/student/password', {
        method: 'PUT', cookie: first, body: { currentPassword: slip.startingPassword, newPassword: 'my-own-secret' },
      });
      return { id: added.students[index].id, cookie: cookieFrom(changed) };
    }));
  };

  beforeEach(async () => {
    setTestClock(fixedClock(NOW));
    await resetDatabase();
    schoolA = await createSchool('A001');
    await createUser(schoolA, 'admin@a.test', 'admin');
    guruId = await createUser(schoolA, 'guru@a.test', 'teacher');
    const { rows } = await getPool().query<{ id: string }>('INSERT INTO classes (school_id, name) VALUES ($1, $2) RETURNING id', [schoolA, '4 Bestari']);
    classA = rows[0].id;
    [aisyah, daniel] = await pupilsIn(['Aisyah binti Rahman', 'Daniel Lim']);
  });

  afterEach(() => setTestClock(null));
  afterAll(closePool);

  it('starts every pupil at the starting grant, with the default look', async () => {
    expect(await progress(aisyah.cookie)).toEqual({
      xp: STARTING_XP, coins: STARTING_COINS, stages: {}, wonToday: false,
      shop: { owned: [], equipped: { skin: 'stone', frame: 'bracket', avatar: 'squire' } },
      hero: { name: '', outfit: { clothes: 'black', sampin: 'red' } },
    });
  });

  describe('fights', () => {
    it('never sends an answer before it is given', async () => {
      const response = await start(aisyah.cookie, 'math-1:1');
      expect(response.status).toBe(201);
      const body = await response.text();
      const begun = JSON.parse(body) as BattleStart;
      expect(begun).toMatchObject({ foeHp: 30, foeMax: 30, heroHp: 100, heroMax: 100, record: { attempts: 0, wins: 0 } });
      expect(begun.question.options).toHaveLength(4);
      expect(body).not.toMatch(/"answer"|"why"|"correct"/);
    });

    it('scores a wrong answer on the server: the pupil loses HP and the question comes back', async () => {
      const begun = (await (await start(aisyah.cookie, 'math-1:1')).json()) as BattleStart;
      const wrong = (await (await send(aisyah.cookie, begun.runId, {
        questionId: begun.question.id, choice: choiceFor(begun.question, false),
      })).json()) as AnswerResult;
      expect(wrong).toMatchObject({ correct: false, rightChoice: questionById(begun.question.id)!.answer, heroHp: 85, foeHp: 30, outcome: 'next' });
      expect(wrong.next?.id).not.toBe(begun.question.id);
    });

    it('refuses an answer to a question no longer being asked, so a double click scores once', async () => {
      const begun = (await (await start(aisyah.cookie, 'math-1:1')).json()) as BattleStart;
      const body = { questionId: begun.question.id, choice: choiceFor(begun.question, true) };
      expect((await send(aisyah.cookie, begun.runId, body)).status).toBe(200);
      const again = await send(aisyah.cookie, begun.runId, body);
      expect(again.status).toBe(409);
    });

    it('pays only the first win at a level, opens the next level, and keeps it all after a reload', async () => {
      const first = await win(aisyah.cookie, 'math-1:1');
      expect(first.outcome).toBe('win');
      expect(first.finish).toMatchObject({ firstWin: true, unlocked: 2, record: { attempts: 1, wins: 1 }, right: 3, wrong: 0 });
      expect(first.finish!.progress).toMatchObject({
        xp: STARTING_XP + BATTLE_BONUS_XP, coins: STARTING_COINS + BATTLE_BONUS_COINS, wonToday: true,
      });

      const replay = await win(aisyah.cookie, 'math-1:1');
      expect(replay.finish).toMatchObject({ firstWin: false, unlocked: null, record: { attempts: 2, wins: 2 } });
      expect(replay.finish!.progress.xp).toBe(STARTING_XP + BATTLE_BONUS_XP);

      expect(await progress(aisyah.cookie)).toMatchObject({
        xp: STARTING_XP + BATTLE_BONUS_XP, coins: STARTING_COINS + BATTLE_BONUS_COINS, stages: { 'math-1:1': { attempts: 2, wins: 2 } },
      });
      expect((await progress(daniel.cookie)).xp).toBe(STARTING_XP);
    });

    it('refuses a locked level and an unknown one', async () => {
      const locked = await start(aisyah.cookie, 'math-1:2');
      expect(locked.status).toBe(409);
      expect((await start(aisyah.cookie, 'math-9:1')).status).toBe(404);
      expect(await errorCode(await start(aisyah.cookie, 'not a stage'))).toBe('validation');
      await win(aisyah.cookie, 'math-1:1');
      expect((await start(aisyah.cookie, 'math-1:2')).status).toBe(201);
    });

    it("keeps one pupil's fight away from another, and ends a fight left open when a new one starts", async () => {
      const begun = (await (await start(aisyah.cookie, 'math-1:1')).json()) as BattleStart;
      const body = { questionId: begun.question.id, choice: choiceFor(begun.question, true) };
      expect((await send(daniel.cookie, begun.runId, body)).status).toBe(404);

      await start(aisyah.cookie, 'bm-1:1');
      expect((await send(aisyah.cookie, begun.runId, body)).status).toBe(404);
      const { rows } = await getPool().query('SELECT status FROM battle_runs WHERE id = $1', [begun.runId]);
      expect(rows[0].status).toBe('abandoned');
    });
  });

  describe('the shop', () => {
    it('buys and wears an item, and refuses what the pupil cannot afford or already has', async () => {
      const bought = await call(buy, '/api/student/shop/purchases', { method: 'POST', cookie: aisyah.cookie, body: { itemId: 'skin-royal' } });
      expect(bought.status).toBe(201);
      expect(await bought.json()).toMatchObject({ coins: STARTING_COINS - 80, shop: { owned: ['skin-royal'], equipped: { skin: 'royal' } } });

      const tooDear = await call(buy, '/api/student/shop/purchases', { method: 'POST', cookie: aisyah.cookie, body: { itemId: 'skin-ember' } });
      expect(tooDear.status).toBe(409);
      expect(((await tooDear.json()) as { error: { fields: Record<string, string> } }).error.fields.itemId).toBe('not_enough_coins');
      const twice = await call(buy, '/api/student/shop/purchases', { method: 'POST', cookie: aisyah.cookie, body: { itemId: 'skin-royal' } });
      expect(twice.status).toBe(409);
      expect((await call(buy, '/api/student/shop/purchases', { method: 'POST', cookie: aisyah.cookie, body: { itemId: 'skin-stone' } })).status).toBe(404);
    });

    it('lets two purchases at once spend the coins only once', async () => {
      // 120 coins: either item alone is affordable, both together are not.
      const [first, second] = await Promise.all([
        call(buy, '/api/student/shop/purchases', { method: 'POST', cookie: aisyah.cookie, body: { itemId: 'skin-royal' } }),
        call(buy, '/api/student/shop/purchases', { method: 'POST', cookie: aisyah.cookie, body: { itemId: 'frame-banner' } }),
      ]);
      expect([first.status, second.status].sort()).toEqual([201, 409]);
      expect((await progress(aisyah.cookie)).coins).toBeGreaterThanOrEqual(0);
    });

    it('wears only owned items', async () => {
      const notOwned = await call(equip, '/api/student/shop/equipped', { method: 'PUT', cookie: aisyah.cookie, body: { itemId: 'frame-crown' } });
      expect(notOwned.status).toBe(409);
      const free = await call(equip, '/api/student/shop/equipped', { method: 'PUT', cookie: aisyah.cookie, body: { itemId: 'avatar-squire' } });
      expect(free.status).toBe(200);
    });
  });

  describe('the pahlawan', () => {
    it('saves a cleaned name and known colours, and refuses unknown colours', async () => {
      const saved = await call(saveHero, '/api/student/hero', {
        method: 'PUT', cookie: aisyah.cookie, body: { name: '  <Laksamana> Hang Tuah ', outfit: { clothes: 'blue', sampin: 'white' } },
      });
      expect(saved.status).toBe(200);
      expect(((await saved.json()) as PupilProgress).hero).toEqual({ name: 'Laksamana Ha', outfit: { clothes: 'blue', sampin: 'white' } });
      const bad = await call(saveHero, '/api/student/hero', {
        method: 'PUT', cookie: aisyah.cookie, body: { name: 'Tuah', outfit: { clothes: 'gold', sampin: 'red' } },
      });
      expect(bad.status).toBe(400);
      expect((await progress(daniel.cookie)).hero.name).toBe('');
    });
  });

  it('pays for homework once the teacher records the hand-in', async () => {
    const subject = (await getPool().query<{ id: string }>('INSERT INTO subjects (school_id, name) VALUES ($1, $2) RETURNING id', [schoolA, 'Matematik'])).rows[0].id;
    const homework = (await getPool().query<{ id: string }>(
      `INSERT INTO homework (school_id, class_id, subject_id, set_by, title, due_on) VALUES ($1, $2, $3, $4, 'Latihan', '2026-12-03') RETURNING id`,
      [schoolA, classA, subject, guruId],
    )).rows[0].id;
    await getPool().query(
      'INSERT INTO homework_status (homework_id, student_id, school_id, handed_in_at, recorded_by) VALUES ($1, $2, $3, $4, $5)',
      [homework, aisyah.id, schoolA, NOW, guruId],
    );
    expect(await progress(aisyah.cookie)).toMatchObject({ xp: STARTING_XP + QUEST_XP, coins: STARTING_COINS + QUEST_COINS });
    expect((await progress(daniel.cookie)).xp).toBe(STARTING_XP);
  });

  it('needs a pupil session', async () => {
    expect((await call(progressRoute, '/api/student/progress')).status).toBe(401);
    expect((await call(startBattle, '/api/student/battles', { method: 'POST', body: { stageKey: 'math-1:1' } })).status).toBe(401);
  });
});
