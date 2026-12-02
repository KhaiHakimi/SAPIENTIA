import { shopItemSchema } from '@/features/shop/schemas/shop.schemas';
import { equipShopItem } from '@/features/shop/server/shop.service';
import { requireStudent } from '@/features/students/server/current-student.service';
import { readJson, withApi } from '@/shared/server/api-handler';
import { appClock } from '@/shared/server/clock.service';

/** PUT /api/student/shop/equipped { itemId }: wears an item the pupil owns. 404 unknown item, 409 not_owned. Pupils only. */
export const PUT = withApi(async (request) => {
  const student = await requireStudent(request, appClock());
  const { itemId } = await readJson(request, shopItemSchema);
  return Response.json(await equipShopItem(student, itemId, appClock()));
});
