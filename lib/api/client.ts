/**
 * API Client Examples
 * Quick reference for testing the REST APIs
 */

const API_BASE = 'http://localhost:3000/api'

// ========================================================
// MENU APIs
// ========================================================

export async function getMenuWithItems() {
  const response = await fetch(`${API_BASE}/menu`)
  return response.json()
}

export async function getMenuItemById(itemId: string) {
  const response = await fetch(`${API_BASE}/menu/${itemId}`)
  return response.json()
}

// ========================================================
// ORDERS APIs
// ========================================================

export async function listOrders(status?: string, limit = 50, offset = 0) {
  const params = new URLSearchParams()
  if (status) params.append('status', status)
  params.append('limit', limit.toString())
  params.append('offset', offset.toString())

  const response = await fetch(`${API_BASE}/orders?${params}`)
  return response.json()
}

export async function createOrder(items: Array<{ menuItemId: string; quantity: number; notes?: string }>, notes?: string) {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, notes }),
  })
  return response.json()
}

export async function getOrder(orderId: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}`)
  return response.json()
}

export async function updateOrder(orderId: string, updates: { notes?: string; preferredPayment?: string }) {
  const response = await fetch(`${API_BASE}/orders/${orderId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  })
  return response.json()
}

// ========================================================
// ORDER STATUS APIs
// ========================================================

export async function updateOrderStatus(orderId: string, status: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  return response.json()
}

export async function updateItemStatus(orderId: string, itemId: string, status: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ itemId, status }),
  })
  return response.json()
}

// ========================================================
// CANCEL APIs
// ========================================================

export async function cancelOrder(orderId: string, reason: string, cancelledBy = 'system') {
  const response = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason, cancelledBy }),
  })
  return response.json()
}

export async function cancelOrderItem(orderId: string, itemId: string, reason: string, ingredientName?: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ itemId, reason, ingredientName }),
  })
  return response.json()
}

// ========================================================
// ORDER ITEMS APIs
// ========================================================

export async function getOrderItems(orderId: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/items`)
  return response.json()
}

export async function addOrderItem(orderId: string, menuItemId: string, quantity: number, notes?: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ menuItemId, quantity, notes }),
  })
  return response.json()
}

export async function updateOrderItem(orderId: string, itemId: string, quantity?: number, notes?: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/items/${itemId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity, notes }),
  })
  return response.json()
}

export async function deleteOrderItem(orderId: string, itemId: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/items/${itemId}`, {
    method: 'DELETE',
  })
  return response.json()
}

// ========================================================
// PAYMENT APIs
// ========================================================

export async function getPayment(orderId: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/payment`)
  return response.json()
}

export async function createPayment(orderId: string, method: string, amount: number, transactionRef?: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ method, amount, transactionRef }),
  })
  return response.json()
}

export async function updatePaymentStatus(orderId: string, status: string, transactionRef?: string) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/payment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, transactionRef }),
  })
  return response.json()
}

// ========================================================
// EXAMPLE WORKFLOW
// ========================================================

export async function exampleCompleteOrder() {
  try {
    console.log('1. Get menu...')
    const menuRes = await getMenuWithItems()
    console.log('Menu:', menuRes)

    if (!menuRes.data?.categories?.[0]?.items?.[0]) {
      console.error('No menu items available')
      return
    }

    const itemId = menuRes.data.categories[0].items[0].id

    console.log('\n2. Create order with 1 item...')
    const orderRes = await createOrder([{ menuItemId: itemId, quantity: 2 }], 'For testing')
    console.log('Order created:', orderRes)

    const orderId = orderRes.data?.id
    if (!orderId) {
      console.error('Failed to create order')
      return
    }

    console.log('\n3. Create payment...')
    const paymentRes = await createPayment(orderId, 'cash', 90000)
    console.log('Payment created:', paymentRes)

    console.log('\n4. Mark payment as paid (auto-confirms order)...')
    const paidRes = await updatePaymentStatus(orderId, 'paid')
    console.log('Payment updated:', paidRes)

    console.log('\n5. Update order status to preparing...')
    const prepareRes = await updateOrderStatus(orderId, 'preparing')
    console.log('Order status updated:', prepareRes)

    console.log('\n6. Update first item status to ready...')
    const items = prepareRes.data?.items || []
    if (items.length > 0) {
      const itemStatusRes = await updateItemStatus(orderId, items[0].id, 'ready')
      console.log('Item status updated:', itemStatusRes)
    }

    console.log('\n7. Get final order state...')
    const finalRes = await getOrder(orderId)
    console.log('Final order:', finalRes)
  } catch (error) {
    console.error('Error:', error)
  }
}
