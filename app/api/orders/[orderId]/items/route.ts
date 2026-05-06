import { db } from '@/lib/db'
import { orders, orderItem as orderItemTable, menuItem } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { apiResponse, apiError, validateRequired, validateNumeric } from '@/lib/api/response'
import { getOrderWithItems } from '@/lib/api/utils'

// GET /api/orders/[orderId]/items - List all items in order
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

    const items = await db
      .select()
      .from(orderItemTable)
      .where(eq(orderItemTable.orderId, orderId))

    return apiResponse(items)
  } catch (error) {
    return apiError(error as Error)
  }
}

// POST /api/orders/[orderId]/items - Add item to order
export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { menuItemId, quantity, notes } = body

    validateRequired({ menuItemId, quantity }, ['menuItemId', 'quantity'])

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    if (['completed', 'cancelled'].includes(order.status)) {
      return apiError(new Error(`Cannot add items to ${order.status} order`), 400)
    }

    const [item] = await db.select().from(menuItem).where(eq(menuItem.id, menuItemId)).limit(1)

    if (!item) {
      return apiError(new Error('Menu item not found'), 404)
    }

    if (!item.isAvailable) {
      return apiError(new Error('Menu item is not available'), 400)
    }

    const qty = validateNumeric(quantity, 'quantity')

    const [newItem] = await db
      .insert(orderItemTable)
      .values({
        orderId,
        menuItemId,
        nameSnapshot: item.name,
        unitPrice: item.price,
        quantity: qty,
        notes: notes || null,
        status: 'pending',
      })
      .returning()

    const orderWithItems = await getOrderWithItems(orderId)
    return apiResponse(orderWithItems, 201)
  } catch (error) {
    return apiError(error as Error)
  }
}
