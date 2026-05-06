import { db } from '@/lib/db'
import { orders, orderItem, menuItem } from '@/db/schema'
import { eq, sum } from 'drizzle-orm'

/**
 * Generate unique order code in format: ORD-YYYYMMDDHHMM-XXXX
 */
export function generateOrderCode(): string {
  const now = new Date()
  const date = now.toISOString().slice(0, 16).replace(/[-:]/g, '')
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `ORD-${date}-${random}`
}

/**
 * Calculate order totals (subtotal and total)
 */
export async function calculateOrderTotals(orderId: string) {
  const items = await db
    .select({
      quantity: orderItem.quantity,
      unitPrice: orderItem.unitPrice,
    })
    .from(orderItem)
    .where(eq(orderItem.orderId, orderId))

  let subtotal = 0
  for (const item of items) {
    subtotal += Number(item.unitPrice) * item.quantity
  }

  return {
    subtotal: subtotal.toFixed(2),
    total: subtotal.toFixed(2), // Same for now, can add tax/discount later
  }
}

/**
 * Format numeric value as decimal with 2 places
 */
export function formatPrice(value: string | number): string {
  return Number(value).toFixed(2)
}

/**
 * Get order with all items and relationships
 */
export async function getOrderWithItems(orderId: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1)

  if (!order) {
    return null
  }

  const items = await db
    .select()
    .from(orderItem)
    .where(eq(orderItem.orderId, orderId))

  const totals = await calculateOrderTotals(orderId)

  return {
    ...order,
    items,
    subtotal: totals.subtotal,
    total: totals.total,
  }
}
