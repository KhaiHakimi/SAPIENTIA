import { apiFetch } from '@/shared/api/api-client';
import type { AnswerRequest, AnswerResult, BattleStart, StartBattleRequest } from '../interfaces/battle-api.interface';

/** Starts a fight on the server; the answer carries the first question, without its answer. */
export function startBattle(stageKey: string): Promise<BattleStart> {
  const body: StartBattleRequest = { stageKey };
  return apiFetch('/api/student/battles', { method: 'POST', body });
}

/** Sends the option picked for the question being asked; the server scores it. */
export function answerBattle(runId: string, answer: AnswerRequest): Promise<AnswerResult> {
  return apiFetch(`/api/student/battles/${encodeURIComponent(runId)}/answers`, { method: 'POST', body: answer });
}
