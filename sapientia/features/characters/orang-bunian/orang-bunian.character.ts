import type { Monster } from '../interfaces/character.interface';
import { MONSTER_HIT } from '../constants/monster-hit.constants';
import moves from './orang-bunian.module.css';

/** Level 1, Easy: a heavy, slow forest ogre whose club blow shakes the whole arena. */
export const orangBunian: Monster = {
  id: 'orang-bunian',
  name: { ms: 'Orang Bunian', en: 'Forest Ogre' },
  portrait: '/characters/orang-bunian/portrait.png',
  spriteSheet: {
    src: '/characters/orang-bunian/sprite-sheet.png',
    cellWidth: 299,
    cellHeight: 239,
    footLine: 0.9749,
    frames: { idle: { first: 0, count: 4 }, attack: { first: 4, count: 7 }, hit: { first: 11, count: 2 }, die: { first: 13, count: 4 } },
  },
  moves: { attack: moves.attack, impact: moves.impact },
  hit: MONSTER_HIT[1],
  level: 1,
};
