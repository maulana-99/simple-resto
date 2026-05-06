import { db } from '@/lib/db'
import { orders, orderItem as orderItemTable, orderCancel, orderItemCancel } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { apiResponse, apiError, validateRequired } from '@/lib/api/response'
import { getOrderWithItems } from '@/lib/api/utils'

// POST /api/orders/[orderId]/cancel - Cancel entire order or specific item
export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { reason, cancelledBy, itemId, ingredientName } = body

    validateRequired({ reason }, ['reason'])

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    // Cancel specific item
    if (itemId) {
      const [item] = await db
        .select()
        .from(orderItemTable)
        .where(and(eq(orderItemTable.id, itemId), eq(orderItemTable.orderId, orderId)))
        .limit(1)

      if (!item) {
        return apiError(new Error('Item not found in this order'), 404)
      }

      if (item.status === 'cancelled') {
        return apiError(new Error('Item is already cancelled'), 400)
      }

      // Record cancellation
      await db.insert(orderItemCancel).values({
        orderItemId: itemId,
        reason,
        cancelledBy: cancelledBy || 'system',
        ingredientName: ingredientName || null,
      })

      // Update item status
      await db
        .update(orderItemTable)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(eq(orderItemTable.id, itemId))

      const orderWithItems = await getOrderWithItems(orderId)
      return apiResponse(orderWithItems)
    }

    // Cancel entire order
    if (order.status === 'cancelled') {
      return apiError(new Error('Order is already cancelled'), 400)
    }

    // Record order cancellation
    await db.insert(orderCancel).values({
      orderId,
      reason,
      cancelledBy: cancelledBy || 'system',
    })

    // Update order status
    await db
      .update(orders)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(orders.id, orderId))

    // Also cancel all items
    await db
      .update(orderItemTable)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(orderItemTable.orderId, orderId))

    const orderWithItems = await getOrderWithItems(orderId)
    return apiResponse(orderWithItems)
  } catch (error) {
    return apiError(error as Error)
  }
}
