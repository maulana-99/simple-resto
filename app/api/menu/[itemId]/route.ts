import { db } from '@/lib/db'
import { menuItem } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { apiResponse, apiError } from '@/lib/api/response'

// GET /api/menu/[itemId] - Get specific menu item
export async function GET(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> },
) {
  try {
    const { itemId } = await params

    const [item] = await db.select().from(menuItem).where(eq(menuItem.id, itemId)).limit(1)

    if (!item) {
      return apiError(new Error('Menu item not found'), 404)
    }

    return apiResponse(item)
  } catch (error) {
    return apiError(error as Error)
  }
}
