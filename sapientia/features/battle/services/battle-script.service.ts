import { SCHOOL_SUBJECTS } from '@/shared/data/school-subjects';
import type { LocalizedText } from '@/shared/interfaces/localized-text.interface';
import { BATTLE_BONUS_COINS, BATTLE_BONUS_XP, FOE_DAMAGE } from '../constants/battle.constants';
import { VILLAIN_LINES } from '../data/villain-lines';
import type { AskedQuestion, BattleFinish, BattleStart } from '../interfaces/battle-api.interface';
import { BattleCancelled, type BattleContext, type BattleView } from '../interfaces/battle-view.interface';
import type { VillainLines } from '../interfaces/villain-lines.interface';

const oneOf = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** The monster's own line for this moment, quoted after its name; empty for a monster with no lines. */
function villainSays(context: BattleContext, line: (lines: VillainLines) => LocalizedText): string {
  const lines = VILLAIN_LINES[context.monster.id];
  return lines ? context.messages().speaks(context.pick(context.monster.name), context.pick(line(lines))) : '';
}

/** Text pieces joined with a space, skipping empty ones. */
const joined = (...parts: string[]) => parts.filter(Boolean).join(' ');

/**
 * The fight as a short script of awaited steps: type a line, wait, animate, move an HP bar. It talks to the screen only through
 * BattleView and to the server only through BattleContext, which scores every answer; the script never knows an answer before
 * the pupil gives theirs. It stops quietly when the view cancels (the dialog closed), and says so when the server cannot be
 * reached, since the fight cannot be scored without it.
 */
export async function runBattle(view: BattleView, context: BattleContext): Promise<void> {
  try {
    await playFight(view, context);
  } catch (error) {
    if (error instanceof BattleCancelled) return;
    console.error('The battle stopped: a request to the server failed.', error);
    try {
      view.setTopic('');
      await view.say(context.messages().serverError);
      await view.choose([context.messages().leave]);
      view.close();
    } catch (shown) {
      if (!(shown instanceof BattleCancelled)) throw shown;
    }
  }
}

async function newRun(context: BattleContext, view: BattleView): Promise<BattleStart> {
  const start = await context.start();
  view.resetArena();
  view.setRecord(start.record);
  view.setHp('foe', start.foeHp, start.foeMax, true);
  view.setHp('me', start.heroHp, start.heroMax, true);
  return start;
}

async function playFight(view: BattleView, context: BattleContext): Promise<void> {
  const text = context.messages;
  const foe = () => context.pick(context.monster.name);
  let run = await newRun(context, view);

  await Promise.all([view.slideIn(), view.say(text().appeared(foe())).then(() => view.wait(700))]);
  const entrance = villainSays(context, (lines) => lines.entrance);
  if (entrance) {
    await view.say(entrance);
    await view.waitForMore();
  }
  await view.say(text().go(context.heroName()));
  await view.wait(600);

  for (; ;) {
    const { finish, won } = await fightRun(view, context, run);
    const choice = await finishRun(view, context, finish, won);
    if (choice === 1) {
      view.close();
      return;
    }
    run = await newRun(context, view);
    await view.say(text().go(context.heroName()));
    await view.wait(400);
  }
}

/** Asks the run's questions until the server says it has ended, and whether it was won. */
async function fightRun(view: BattleView, context: BattleContext, run: BattleStart): Promise<{ finish: BattleFinish; won: boolean }> {
  const text = context.messages;
  const foe = () => context.pick(context.monster.name);
  let asked: AskedQuestion = run.question;
  for (; ;) {
    const { chapter } = context.stage;
    view.setTopic(text().chapterTag(context.pick(SCHOOL_SUBJECTS[chapter.subject].name), chapter.number));
    await view.say(context.pick(asked.question));
    const picked = await view.choose(asked.options.map((option) => context.pick(option.text)));
    const result = await context.answer(run.runId, { questionId: asked.id, choice: asked.options[picked].choice });
    view.setTopic('');

    const why = context.pick(result.why);
    if (result.correct) {
      await view.say(text().rightMove(context.heroName()));
      await view.heroAttacks();
      view.setHp('foe', result.foeHp, run.foeMax);
      await view.foeHurt();
      await view.wait(500);
      await view.say(joined(villainSays(context, (lines) => oneOf(lines.pain)), text().foeHit(foe(), FOE_DAMAGE), why));
    } else {
      const right = context.pick(asked.options.find((option) => option.choice === result.rightChoice)?.text ?? '');
      await view.say(text().wrongMove(foe()));
      await view.foeAttacks();
      view.setHp('me', result.heroHp, run.heroMax);
      await view.heroHurt();
      await view.wait(500);
      await view.say(joined(
        villainSays(context, (lines) => oneOf(lines.taunts)),
        text().heroHurt(context.heroName(), context.monster.hit),
        `${text().answerWas} ${right}.`,
        why,
      ));
    }
    await view.waitForMore();
    if (result.finish) return { finish: result.finish, won: result.outcome === 'win' };
    if (result.next) asked = result.next;
  }
}

/** Returns the index picked in the closing menu: 0 to fight again, 1 to leave. */
async function finishRun(view: BattleView, context: BattleContext, finish: BattleFinish, won: boolean): Promise<number> {
  const text = context.messages;
  const foe = context.pick(context.monster.name);
  const hero = context.heroName();
  view.setRecord(finish.record);
  // The server has already recorded the result and paid any reward; show the new totals now, or closing the dialog during the
  // lines below would leave the board showing the old ones.
  context.finished(finish);

  if (won) {
    // Last words while it still stands, then it falls.
    const defeat = villainSays(context, (lines) => lines.defeat);
    if (defeat) {
      await view.say(defeat);
      await view.waitForMore();
    }
    await view.foeFalls();
    await view.heroCheers();
    await view.say(`${text().foeFainted(foe)} ${text().winStats(finish.right, finish.wrong)}`);
    await view.waitForMore();
    if (finish.firstWin) {
      context.celebrate();
      await view.say(text().reward(hero, BATTLE_BONUS_XP, BATTLE_BONUS_COINS));
    } else {
      await view.say(text().practiceOnly);
    }
    await view.waitForMore();
    if (finish.unlocked) {
      await view.say(text().unlocked(text().levels[finish.unlocked]));
      await view.waitForMore();
    }
  } else {
    await view.heroFalls();
    await view.wait(700);
    const victory = villainSays(context, (lines) => lines.victory);
    if (victory) {
      await view.say(victory);
      await view.waitForMore();
    }
    await view.say(text().heroFainted(hero));
    await view.waitForMore();
  }

  if (finish.wrong > 0) {
    const { chapter } = context.stage;
    await view.say(text().revisit(text().chapter(chapter.number, context.pick(chapter.title)), finish.wrong));
    await view.waitForMore();
  }
  if (won) {
    await view.say('');
  } else {
    await view.say(text().retryHint);
    await view.wait(300);
  }
  return view.choose([won ? text().again : text().retry, text().leave]);
}
