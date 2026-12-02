import { z } from 'zod';
import { OUTFIT_COLOUR_IDS } from '../data/outfit-colours';
import type { OutfitColourId } from '../interfaces/outfit.interface';

const colourSchema = z.enum(OUTFIT_COLOUR_IDS as [OutfitColourId, ...OutfitColourId[]], { error: 'invalid_colour' });

/**
 * PUT /api/student/hero: the pahlawan's name and outfit colours. The name is cleaned and cut to length on the server (the same
 * rule as the name box), so this only stops absurd input.
 */
export const saveHeroSchema = z.strictObject({
  name: z.string({ error: 'required' }).max(60, { error: 'too_long' }),
  outfit: z.strictObject({ clothes: colourSchema, sampin: colourSchema }),
});
