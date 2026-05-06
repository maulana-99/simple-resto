import { db } from '@/lib/db'
import { orders, orderItem as orderItemTable, menuItem } from '@/db/schema'
import { eq, desc, and, inArray } from 'drizzle-orm'
import { apiResponse, apiError, APIError, validateRequired, validateNumeric } from '@/lib/api/response'
import { generateOrderCode, getOrderWithItems } from '@/lib/api/utils'

// GET /api/orders - List orders with optional filters
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = validateNumeric(searchParams.get('limit') || '50', 'limit')
    const offset = validateNumeric(searchParams.get('offset') || '0', 'offset')

    let query = db.select().from(orders)

    if (status && status !== 'all') {
      query = query.where(eq(orders.status, status as any))
    }

    const ordersList = await query
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset)

    // Get total count - use a simple select without limit/offset
    let countQuery = db.select().from(orders)
    if (status && status !== 'all') {
      countQuery = countQuery.where(eq(orders.status, status as any))
    }
    const allOrders = await countQuery
    const total = allOrders.length

    // Enrich with items
    const enriched = await Promise.all(
      ordersList.map(async (order) => {
        const orderFull = await getOrderWithItems(order.id)
        return orderFull || order
      }),
    )

    return apiResponse({ orders: enriched, total, limit, offset })
  } catch (error) {
    if (error instanceof APIError) {
      return apiError(error, error.statusCode)
    }
    return apiError(error as Error)
  }
}

// POST /api/orders - Create new order
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { items, notes, preferredPayment, customerName } = body

    validateRequired({ items }, ['items'])

    if (!Array.isArray(items) || items.length === 0) {
      throw new APIError('Order must contain at least one item', 400, 'VALIDATION_ERROR')
    }

    // Validate all items exist and get their prices
    const menuIds = items.map((item: any) => item.menuItemId)
    const menuItems = await db
      .select()
      .from(menuItem)
      .where(inArray(menuItem.id, menuIds))

    if (menuItems.length !== items.length) {
      throw new APIError('Some menu items not found', 404, 'NOT_FOUND')
    }

    const menuItemMap = new Map(menuItems.map((m) => [m.id, m]))

    // Create order
    const orderCode = generateOrderCode()
    const [order] = await db
      .insert(orders)
      .values({
        code: orderCode,
        status: 'pending',
        customerName: customerName || null,
        notes: notes || null,
        preferredPayment: preferredPayment || null,
        subtotal: '0',
        total: '0',
      })
      .returning()

    if (!order) {
      throw new APIError('Failed to create order', 500)
    }

    // Create order items
    let subtotal = 0
    for (const item of items) {
      const menuData = menuItemMap.get(item.menuItemId)
      if (!menuData) continue

      const quantity = validateNumeric(item.quantity, 'quantity')
      const unitPrice = menuData.price
      const itemTotal = Number(unitPrice) * quantity

      await db.insert(orderItemTable).values({
        orderId: order.id,
        menuItemId: menuData.id,
        nameSnapshot: menuData.name,
        unitPrice: unitPrice,
        quantity,
        notes: item.notes || null,
        status: 'pending',
      })

      subtotal += itemTotal
    }

    // Update order totals
    await db
      .update(orders)
      .set({
        subtotal: subtotal.toFixed(2),
        total: subtotal.toFixed(2),
      })
      .where(eq(orders.id, order.id))

    // Return complete order
    const fullOrder = await getOrderWithItems(order.id)

    return apiResponse(fullOrder, 201)
  } catch (error) {
    if (error instanceof APIError) {
      return apiError(error, error.statusCode)
    }
    return apiError(error as Error)
  }
}
