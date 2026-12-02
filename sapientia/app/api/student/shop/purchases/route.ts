import { shopItemSchema } from '@/features/shop/schemas/shop.schemas';
import { buyShopItem } from '@/features/shop/server/shop.service';
import { requireStudent } from '@/features/students/server/current-student.service';
import { readJson, withApi } from '@/shared/server/api-handler';
import { appClock } from '@/shared/server/clock.service';

/**
 * POST /api/student/shop/purchases { itemId }: buys and wears a paid item, returning the pupil's progress. 404 for an unknown
 * or free item; 409 not_enough_coins or already_owned. Pupils only.
 */
export const POST = withApi(async (request) => {
  const student = await requireStudent(request, appClock());
  const { itemId } = await readJson(request, shopItemSchema);
  return Response.json(await buyShopItem(student, itemId, appClock()), { status: 201 });
});
