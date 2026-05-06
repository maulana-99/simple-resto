import { db } from '@/lib/db'
import { orderItem as orderItemTable, orders } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { apiResponse, apiError, validateNumeric } from '@/lib/api/response'
import { getOrderWithItems } from '@/lib/api/utils'

// PUT /api/orders/[orderId]/items/[itemId] - Update item quantity/notes
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ orderId: string; itemId: string }> },
) {
  try {
    const { orderId, itemId } = await params
    const body = await request.json()
    const { quantity, notes } = body

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    if (['completed', 'cancelled'].includes(order.status)) {
      return apiError(new Error(`Cannot modify items in ${order.status} order`), 400)
    }

    const [item] = await db
      .select()
      .from(orderItemTable)
      .where(and(eq(orderItemTable.id, itemId), eq(orderItemTable.orderId, orderId)))
      .limit(1)

    if (!item) {
      return apiError(new Error('Item not found in this order'), 404)
    }

    const updateData: any = {}
    if (quantity !== undefined) {
      const qty = validateNumeric(quantity, 'quantity')
      updateData.quantity = qty
    }
    if (notes !== undefined) {
      updateData.notes = notes
    }
    updateData.updatedAt = new Date()

    await db.update(orderItemTable).set(updateData).where(eq(orderItemTable.id, itemId))

    const orderWithItems = await getOrderWithItems(orderId)
    return apiResponse(orderWithItems)
  } catch (error) {
    return apiError(error as Error)
  }
}

// DELETE /api/orders/[orderId]/items/[itemId] - Remove item from order
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ orderId: string; itemId: string }> },
) {
  try {
    const { orderId, itemId } = await params

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    if (['completed', 'cancelled'].includes(order.status)) {
      return apiError(new Error(`Cannot modify items in ${order.status} order`), 400)
    }

    const [item] = await db
      .select()
      .from(orderItemTable)
      .where(and(eq(orderItemTable.id, itemId), eq(orderItemTable.orderId, orderId)))
      .limit(1)

    if (!item) {
      return apiError(new Error('Item not found in this order'), 404)
    }

    await db.delete(orderItemTable).where(eq(orderItemTable.id, itemId))

    const orderWithItems = await getOrderWithItems(orderId)
    return apiResponse(orderWithItems)
  } catch (error) {
    return apiError(error as Error)
  }
}
