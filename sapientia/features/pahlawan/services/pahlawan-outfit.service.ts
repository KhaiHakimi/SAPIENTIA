import { ORIGINAL_OUTFIT, OUTFIT_COLOUR_IDS } from '../data/outfit-colours';
import type { OutfitColourId, PahlawanOutfit } from '../interfaces/outfit.interface';

const isColour = (value: unknown): value is OutfitColourId => OUTFIT_COLOUR_IDS.includes(value as OutfitColourId);

/** Saved colours are checked against the palette list; anything unknown falls back to the drawn colours. */
export function outfitFrom(saved: { clothes?: unknown; sampin?: unknown } | null): PahlawanOutfit {
  return {
    clothes: isColour(saved?.clothes) ? saved.clothes : ORIGINAL_OUTFIT.clothes,
    sampin: isColour(saved?.sampin) ? saved.sampin : ORIGINAL_OUTFIT.sampin,
  };
}

export const isOriginalOutfit = (outfit: PahlawanOutfit): boolean =>
  outfit.clothes === ORIGINAL_OUTFIT.clothes && outfit.sampin === ORIGINAL_OUTFIT.sampin;
