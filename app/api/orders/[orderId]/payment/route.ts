import { db } from '@/lib/db'
import { orders, payment } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { apiResponse, apiError, validateRequired, validateNumeric } from '@/lib/api/response'
import { getOrderWithItems } from '@/lib/api/utils'

const validPaymentMethods = ['cash', 'card', 'qris']
const validPaymentStatuses = ['pending', 'paid', 'refunded']

// GET /api/orders/[orderId]/payment - Get payment record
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

    const [pay] = await db.select().from(payment).where(eq(payment.orderId, orderId)).limit(1)

    if (!pay) {
      return apiError(new Error('Payment record not found'), 404)
    }

    return apiResponse(pay)
  } catch (error) {
    return apiError(error as Error)
  }
}

// POST /api/orders/[orderId]/payment - Create payment record
export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { method, amount, transactionRef } = body

    validateRequired({ method, amount }, ['method', 'amount'])

    if (!validPaymentMethods.includes(method)) {
      return apiError(
        new Error(`Invalid payment method. Must be one of: ${validPaymentMethods.join(', ')}`),
        400,
      )
    }

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)

    if (!order) {
      return apiError(new Error('Order not found'), 404)
    }

    const orderWithItems = await getOrderWithItems(orderId)
    const orderTotal = parseFloat(orderWithItems?.total || order.total || '0')
    const paymentAmount = validateNumeric(amount, 'amount')

    if (paymentAmount < orderTotal) {
      return apiError(
        new Error(
          `Payment amount (${paymentAmount}) must be >= order total (${orderTotal})`,
        ),
        400,
      )
    }

    // Check if payment already exists
    const [existingPayment] = await db
      .select()
      .from(payment)
      .where(eq(payment.orderId, orderId))
      .limit(1)

    if (existingPayment) {
      return apiError(new Error('Payment already exists for this order'), 400)
    }

    const [newPayment] = await db
      .insert(payment)
      .values({
        orderId,
        method,
        amount: paymentAmount.toString(),
        transactionRef: transactionRef || null,
        status: 'pending',
      })
      .returning()

    return apiResponse(newPayment, 201)
  } catch (error) {
    return apiError(error as Error)
  }
}

// PUT /api/orders/[orderId]/payment - Update payment status
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const { orderId } = await params
    const body = await request.json()
    const { status, transactionRef } = body

    validateRequired({ status }, ['status'])

    if (!validPaymentStatuses.includes(status)) {
      return apiError(
        new Error(`Invalid status. Must be one of: ${validPaymentStatuses.join(', ')}`),
        400,
      )
    }

    const [pay] = await db.select().from(payment).where(eq(payment.orderId, orderId)).limit(1)

    if (!pay) {
      return apiError(new Error('Payment record not found'), 404)
    }

    const updateData: any = { status, updatedAt: new Date() }
    if (transactionRef !== undefined) {
      updateData.transactionRef = transactionRef
    }

    const [updated] = await db
      .update(payment)
      .set(updateData)
      .where(eq(payment.orderId, orderId))
      .returning()

    // Auto-confirm order when payment is marked as paid
    if (status === 'paid') {
      await db
        .update(orders)
        .set({ status: 'confirmed', updatedAt: new Date() })
        .where(eq(orders.id, orderId))
    }

    return apiResponse(updated)
  } catch (error) {
    return apiError(error as Error)
  }
}
