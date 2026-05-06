import { db } from '@/lib/db'
import { menuCategory, menuItem } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { apiResponse, apiError } from '@/lib/api/response'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const onlyAvailable = searchParams.get('onlyAvailable') === 'true'

    // Get all categories
    const categories = await db
      .select()
      .from(menuCategory)
      .where(eq(menuCategory.isActive, true))
      .orderBy(menuCategory.sortOrder)

    // Get items for each category (or specific category if provided)
    let itemsQuery = db.select().from(menuItem)

    if (categoryId) {
      itemsQuery = itemsQuery.where(eq(menuItem.categoryId, categoryId))
    }

    if (onlyAvailable) {
      itemsQuery = itemsQuery.where(eq(menuItem.isAvailable, true))
    }

    const items = await itemsQuery

    // Group items by category
    const itemsByCategory = categories.map((cat) => ({
      ...cat,
      items: items.filter((item) => item.categoryId === cat.id),
    }))

    return apiResponse({ categories: itemsByCategory, totalItems: items.length })
  } catch (error) {
    return apiError(error as Error)
  }
}
