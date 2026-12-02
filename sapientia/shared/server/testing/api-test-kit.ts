import { hashPassword } from '@/features/auth/server/password.service';
import { getPool } from '@/shared/server/database.service';
import type { PoolClient } from 'pg';

/**
 * Helpers for integration tests: build real Requests, call route handlers directly (no server), and set up fictional
 * schools and staff. Only *.integration.test.ts files import this.
 */

export const TEST_ORIGIN = 'http://localhost:3000';
export const TEST_PASSWORD = 'correct-horse-battery';

/** Every application table, children first. pg-boss keeps its own schema and is cleared separately when needed. */
const APP_TABLES = [
  'api_tokens', 'digest_sends', 'ai_requests', 'mfa_challenges', 'user_mfa_recovery_codes', 'user_mfa', 'battle_runs', 'pupil_purchases', 'pupil_board_choices', 'homework_comments', 'meeting_requests', 'guardian_sessions', 'guardian_links', 'guardians', 'homework_status', 'homework', 'student_sessions', 'class_enrolments', 'students', 'materials', 'private_hours_shares', 'private_hours_log', 'lesson_records', 'stored_files', 'event_notice_sends', 'relief_assignments', 'extension_requests', 'timetable_slots', 'task_types', 'classes', 'subjects',
  'notification_sends', 'push_subscriptions', 'calendar_events', 'school_settings', 'idempotency_keys', 'audit_logs', 'task_comments', 'task_assignments', 'tasks',
  'auth_throttle', 'invites', 'sessions', 'users', 'schools',
];

export async function resetDatabase(extraTables: readonly string[] = []): Promise<void> {
  await getPool().query(`TRUNCATE ${[...extraTables, ...APP_TABLES].join(', ')} RESTART IDENTITY CASCADE`);
}

/** Removes queued delivery and notify jobs, so a test can count the ones it created. */
export async function clearQueuedJobs(): Promise<void> {
  await getPool().query(`DELETE FROM pgboss.job WHERE name IN ('deliver-task', 'notify-task-delivered', 'notify-event')`);
}

let passwordHash: Promise<string> | undefined;

export async function createSchool(code: string, name = `Sekolah ${code}`): Promise<string> {
  const { rows } = await getPool().query<{ id: string }>('INSERT INTO schools (code, name) VALUES ($1, $2) RETURNING id', [code, name]);
  return rows[0].id;
}

export async function createUser(
  schoolId: string,
  email: string,
  role: 'admin' | 'sender' | 'teacher',
  status: 'active' | 'invited' | 'disabled' = 'active',
): Promise<string> {
  passwordHash ??= hashPassword(TEST_PASSWORD);
  const { rows } = await getPool().query<{ id: string }>(
    `INSERT INTO users (school_id, email, name, role, status, password_hash) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [schoolId, email, email.split('@')[0], role, status, status === 'invited' ? null : await passwordHash],
  );
  return rows[0].id;
}

export interface CallOptions {
  method?: string;
  body?: unknown;
  /** A multipart form instead of a JSON body, sent with its length as a browser sends it. */
  form?: FormData;
  cookie?: string | null;
  headers?: Record<string, string>;
  /** Dynamic route segments, passed the way Next.js passes them (a promise). */
  params?: Record<string, string>;
}

type Handler = (request: Request, context: { params: Promise<Record<string, string>> }) => Promise<Response>;

/** Calls a route handler as a same-origin browser would: Origin set, JSON body or multipart form, cookie if given. */
export async function call(handler: unknown, path: string, options: CallOptions = {}): Promise<Response> {
  const headers: Record<string, string> = { origin: TEST_ORIGIN, ...options.headers };
  if (options.cookie) headers.cookie = options.cookie;
  let body: BodyInit | undefined;
  if (options.form) {
    const encoded = new Response(options.form);
    const bytes = new Uint8Array(await encoded.arrayBuffer());
    headers['content-type'] = encoded.headers.get('content-type') ?? '';
    headers['content-length'] = String(bytes.byteLength);
    body = bytes;
  } else if (options.body !== undefined) {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const request = new Request(`${TEST_ORIGIN}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body,
  });
  return (handler as Handler)(request, { params: Promise.resolve(options.params ?? {}) });
}

/** The name=value part of a Set-Cookie header, ready to send back. */
export function cookieFrom(response: Response): string {
  const header = response.headers.get('set-cookie');
  if (!header) throw new Error(`No Set-Cookie on a ${response.status} response.`);
  return header.split(';')[0];
}

export async function errorCode(response: Response): Promise<string> {
  const body = (await response.json()) as { error?: { code?: string } };
  return body.error?.code ?? '(no error body)';
}

/** How long raceAgainstOpenTransaction waits to see the request blocked before committing anyway. */
const RACE_WAIT_MS = 3000;
const RACE_POLL_MS = 20;

/**
 * Plays another request caught part-way through a limited change: `setUp` runs in a transaction on its own connection (take
 * the lock the service takes, then insert the row that reaches the limit) and stays open while `request` runs. It commits
 * once the request is waiting on a lock, or has finished without waiting. A service that counts under the lock then sees
 * the committed row; one that does not counts too few and lets the request through, so the test fails every time rather
 * than only when two requests happen to interleave.
 */
export async function raceAgainstOpenTransaction<T>(
  setUp: (client: PoolClient) => Promise<unknown>,
  request: () => Promise<T>,
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await setUp(client);
    let settled = false;
    const pending = request().finally(() => {
      settled = true;
    });
    const commitOnceBlocked = async () => {
      const deadline = Date.now() + RACE_WAIT_MS;
      while (!settled && Date.now() < deadline) {
        const { rows } = await getPool().query<{ waiting: number }>(
          `SELECT count(*)::int AS waiting FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'`,
        );
        if (rows[0].waiting > 0) break;
        await new Promise((resolve) => setTimeout(resolve, RACE_POLL_MS));
      }
      await client.query('COMMIT');
    };
    const [result] = await Promise.all([pending, commitOnceBlocked()]);
    return result;
  } catch (error) {
    // The original failure is what the test should report; a failed rollback on a broken connection would only hide it.
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
