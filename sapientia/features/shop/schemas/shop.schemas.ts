import { z } from 'zod';

/** POST /api/student/shop/purchases and PUT /api/student/shop/equipped: a catalogue id such as `skin-royal`. */
export const shopItemSchema = z.strictObject({
  itemId: z.string({ error: 'invalid_item' }).regex(/^[a-z]{1,20}-[a-z]{1,20}$/, { error: 'invalid_item' }),
});
