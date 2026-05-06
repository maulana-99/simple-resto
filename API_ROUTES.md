# Restaurant App - API Documentation

**Base URL:** `http://localhost:3000/api`

All responses are JSON with the following structure:
```json
{
  "success": true/false,
  "data": {...} or "error": "error message"
}
```

---

## Menu APIs

### GET /menu
List all menu categories with items.

**Query Parameters:**
- `categoryId` (optional) - Filter items by category
- `onlyAvailable` (optional) - `true` to show only available items

**Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "uuid",
        "name": "Makanan Utama",
        "sortOrder": 0,
        "isActive": true,
        "items": [
          {
            "id": "uuid",
            "name": "Nasi Goreng",
            "description": "...",
            "price": "45000.00",
            "imageUrl": "...",
            "isAvailable": true
          }
        ]
      }
    ],
    "totalItems": 15
  }
}
```

### GET /menu/[itemId]
Get a specific menu item.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "categoryId": "uuid",
    "name": "Nasi Goreng",
    "price": "45000.00",
    "isAvailable": true,
    ...
  }
}
```

---

## Orders APIs

### GET /orders
List all orders with optional filtering.

**Query Parameters:**
- `status` (optional) - Filter by status: `pending`, `confirmed`, `preparing`, `ready`, `completed`, `cancelled`
- `limit` (optional, default: 50) - Number of results
- `offset` (optional, default: 0) - Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": "uuid",
        "code": "ORD-20260428-XYZW",
        "status": "pending",
        "subtotal": "125000.00",
        "total": "125000.00",
        "items": [
          {
            "id": "uuid",
            "menuItemId": "uuid",
            "nameSnapshot": "Nasi Goreng",
            "unitPrice": "45000.00",
            "quantity": 2,
            "status": "pending"
          }
        ],
        "createdAt": "2026-04-28T10:30:00Z"
      }
    ],
    "total": 42,
    "limit": 50,
    "offset": 0
  }
}
```

### POST /orders
Create a new order.

**Request Body:**
```json
{
  "items": [
    {
      "menuItemId": "uuid",
      "quantity": 2,
      "notes": "Pedas" // optional
    }
  ],
  "notes": "Order untuk meja 5", // optional
  "preferredPayment": "cash" // optional: cash | card | qris
}
```

**Response:** Returns complete order (201 Created)

### GET /orders/[orderId]
Get specific order with all items.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "code": "ORD-20260428-XYZW",
    "status": "pending",
    "items": [...],
    "subtotal": "125000.00",
    "total": "125000.00"
  }
}
```

### PUT /orders/[orderId]
Update order (notes, preferred payment).

**Request Body:**
```json
{
  "notes": "Updated notes",
  "preferredPayment": "card"
}
```

---

## Order Status APIs

### PUT /orders/[orderId]/status
Update order or order item status.

**Request Body - Update Order Status:**
```json
{
  "status": "confirmed" // pending, confirmed, preparing, ready, completed, cancelled
}
```

**Request Body - Update Item Status:**
```json
{
  "itemId": "uuid",
  "status": "preparing" // pending, preparing, ready, served, cancelled
}
```

**Valid Order Statuses:**
- `pending` - New order
- `confirmed` - Kasir confirmed payment
- `preparing` - Dapur started cooking
- `ready` - Food is ready
- `completed` - Customer received
- `cancelled` - Order cancelled

**Valid Item Statuses:**
- `pending` - Waiting to cook
- `preparing` - Cooking
- `ready` - Ready to serve
- `served` - Served to customer
- `cancelled` - Item cancelled

---

## Order Cancel APIs

### POST /orders/[orderId]/cancel
Cancel entire order or specific order item.

**Request Body - Cancel Entire Order:**
```json
{
  "reason": "Kehabisan bahan", // required
  "cancelledBy": "kasir" // kasir | dapur | system (default: system)
}
```

**Request Body - Cancel Specific Item:**
```json
{
  "itemId": "uuid", // specific item to cancel
  "reason": "Bahan habis",
  "ingredientName": "Nasi", // optional
  "cancelledBy": "dapur"
}
```

---

## Order Items APIs

### GET /orders/[orderId]/items
Get all items in an order.

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "orderId": "uuid",
        "menuItemId": "uuid",
        "nameSnapshot": "Nasi Goreng",
        "unitPrice": "45000.00",
        "quantity": 2,
        "status": "pending"
      }
    ],
    "total": 2
  }
}
```

### POST /orders/[orderId]/items
Add new item to order.

**Request Body:**
```json
{
  "menuItemId": "uuid", // required
  "quantity": 1, // required
  "notes": "Pedas extra" // optional
}
```

**Response:** Returns updated order

### PUT /orders/[orderId]/items/[itemId]
Update order item (quantity, notes).

**Request Body:**
```json
{
  "quantity": 3,
  "notes": "Updated notes"
}
```

**Response:** Returns updated order

### DELETE /orders/[orderId]/items/[itemId]
Remove item from order.

**Response:** Returns updated order

---

## Payment APIs

### GET /orders/[orderId]/payment
Get payment record for an order.

**Response:**
```json
{
  "success": true,
  "data": {
    "orderId": "uuid",
    "method": "cash", // cash | card | qris
    "amount": "125000.00",
    "status": "pending", // pending | paid | refunded
    "transactionRef": "TXN123456", // optional
    "processedAt": "2026-04-28T10:35:00Z"
  }
}
```

### POST /orders/[orderId]/payment
Create payment record for an order.

**Request Body:**
```json
{
  "method": "cash", // required: cash | card | qris
  "amount": "125000.00", // required, must be >= order total
  "transactionRef": "TXN123456" // optional
}
```

**Response:** Returns payment record (201 Created)

### PUT /orders/[orderId]/payment
Update payment status. **Auto-confirms order when status = "paid"**.

**Request Body:**
```json
{
  "status": "paid", // pending | paid | refunded
  "transactionRef": "TXN123456" // optional
}
```

**Response:** Returns updated payment record

---

## Error Responses

All errors return appropriate HTTP status codes:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

**Common Status Codes:**
- `200` - OK
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

**Common Error Codes:**
- `VALIDATION_ERROR` - Input validation failed
- `NOT_FOUND` - Resource not found
- `INVALID_STATUS` - Invalid status transition

---

## Example Usage

### 1. Create Order
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"menuItemId": "abc123", "quantity": 2},
      {"menuItemId": "def456", "quantity": 1}
    ]
  }'
```

### 2. Process Payment
```bash
curl -X POST http://localhost:3000/api/orders/ORDER_ID/payment \
  -H "Content-Type: application/json" \
  -d '{
    "method": "cash",
    "amount": "125000"
  }'
```

### 3. Update Payment Status
```bash
curl -X PUT http://localhost:3000/api/orders/ORDER_ID/payment \
  -H "Content-Type: application/json" \
  -d '{"status": "paid"}'
```

### 4. Update Order Status
```bash
curl -X PUT http://localhost:3000/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status": "confirmed"}'
```

### 5. Add Item to Order
```bash
curl -X POST http://localhost:3000/api/orders/ORDER_ID/items \
  -H "Content-Type: application/json" \
  -d '{"menuItemId": "xyz789", "quantity": 1}'
```

---

## API Route Structure

```
/api/
├── /menu
│   └── /[itemId]
├── /orders
│   └── /[orderId]
│       ├── /status (PUT)
│       ├── /cancel (POST)
│       ├── /payment
│       │   └── (GET, POST, PUT)
│       └── /items
│           ├── (GET, POST)
│           └── /[itemId] (PUT, DELETE)
└── /auth/[...nextauth]
```

---

**Last Updated:** April 28, 2026  
**Version:** 1.0.0
