import { db } from '@/lib/db'
import { orders, orderItem as orderItemTable } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { apiResponse, apiError, APIError, validateRequired } from '@/lib/api/response'
import { getOrderWithItems } from '@/lib/api/utils'

const validOrderStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']
const validItemStatuses = ['pending', 'preparing', 'ready', 'served', 'cancelled']

// PUT /api/orders/[orderId]/status - Update order or item status
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { status, itemId } = body

    validateRequired({ status }, ['status'])

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    // Update specific item status
    if (itemId) {
      if (!validItemStatuses.includes(status)) {
        return apiError(
          new Error(
            `Invalid item status. Must be one of: ${validItemStatuses.join(', ')}`,
          ),
          400,
        )
      }

      const [item] = await db
        .select()
        .from(orderItemTable)
        .where(and(eq(orderItemTable.id, itemId), eq(orderItemTable.orderId, orderId)))
        .limit(1)

      if (!item) {
        return apiError(new Error('Item not found in this order'), 404)
      }

      await db
        .update(orderItemTable)
        .set({ status, updatedAt: new Date() })
        .where(eq(orderItemTable.id, itemId))

      const orderWithItems = await getOrderWithItems(orderId)
      return apiResponse(orderWithItems)
    }

    // Update order status
    if (!validOrderStatuses.includes(status)) {
      return apiError(
        new Error(
          `Invalid order status. Must be one of: ${validOrderStatuses.join(', ')}`,
        ),
        400,
      )
    }

    const [updated] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning()

    const orderWithItems = await getOrderWithItems(orderId)
    return apiResponse(orderWithItems || updated)
  } catch (error) {
    if (error instanceof APIError) {
      return apiError(error, error.statusCode)
    }
    return apiError(error as Error)
  }
}
