import { db } from '@/lib/db'
import { orders } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { apiResponse, apiError } from '@/lib/api/response'
import { getOrderWithItems } from '@/lib/api/utils'

// GET /api/orders/[orderId] - Get specific order with items and totals
export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    const orderWithItems = await getOrderWithItems(orderId)
    return apiResponse(orderWithItems || order)
  } catch (error) {
    return apiError(error as Error)
  }
}

// PUT /api/orders/[orderId] - Update order (notes, preferredPayment)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { notes, preferredPayment } = body

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    // Prevent updates to completed/cancelled orders
    if (['completed', 'cancelled'].includes(order.status)) {
      return apiError(new Error(`Cannot update ${order.status} order`), 400)
    }

    const updateData: any = {}
    if (notes !== undefined) updateData.notes = notes
    if (preferredPayment !== undefined) updateData.preferredPayment = preferredPayment
    updateData.updatedAt = new Date()

    const [updated] = await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, orderId))
      .returning()

    const orderWithItems = await getOrderWithItems(orderId)
    return apiResponse(orderWithItems || updated)
  } catch (error) {
    return apiError(error as Error)
  }
}
