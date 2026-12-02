import type { BattleStats } from '@/features/battle/interfaces/battle-run.interface';
import type { PahlawanOutfit } from '@/features/pahlawan/interfaces/outfit.interface';
import type { EquippedLook, ShopState } from '@/features/shop/interfaces/shop-item.interface';

/** The pupil's pahlawan: the name they typed (empty until they choose one) and its outfit colours. */
export interface PupilHero {
  name: string;
  outfit: PahlawanOutfit;
}

/**
 * Body of GET /api/student/progress, and of every call that changes it. Worked out by the server from the fights it scored, the
 * teacher-recorded hand-ins and the purchases; nothing here comes from the browser.
 */
export interface PupilProgress {
  xp: number;
  /** Never below zero; a withdrawn hand-in can take the earned coins under what was spent, and buying then waits. */
  coins: number;
  stages: BattleStats;
  /** A fight won today (school time), which lights today's torch. */
  wonToday: boolean;
  shop: ShopState;
  hero: PupilHero;
}

/** What the server keeps for the look and the pahlawan; no saved row means the defaults. */
export interface BoardChoices {
  equipped: EquippedLook;
  hero: PupilHero;
}

/** What the totals are worked out from. */
export interface ProgressCounts {
  /** Levels won at least once: each pays once, on the first win. */
  levelsWon: number;
  /** Homework the teacher recorded as handed in. */
  handIns: number;
  /** Coins spent in the shop, at the prices paid. */
  spent: number;
}

/** PUT /api/student/hero */
export type SaveHeroRequest = PupilHero;

/** POST /api/student/shop/purchases and PUT /api/student/shop/equipped */
export interface ShopItemRequest {
  itemId: string;
}
