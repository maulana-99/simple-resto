import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  index,
} from 'drizzle-orm/pg-core'

// =============================================================
// ENUMS
// =============================================================
export const orderStatus = pgEnum('order_status', [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'completed',
  'cancelled',
])

export const orderItemStatus = pgEnum('order_item_status', [
  'pending',
  'preparing',
  'ready',
  'served',
  'cancelled',
])

export const paymentMethod = pgEnum('payment_method', ['cash', 'card', 'qris'])
export const paymentStatus = pgEnum('payment_status', ['pending', 'paid', 'refunded'])
export const cancelActor = pgEnum('cancel_actor', ['kasir', 'dapur', 'system'])
export const staffRole = pgEnum('staff_role', ['kasir', 'dapur'])

// =============================================================
// USERS (untuk Auth.js Credentials)
// =============================================================
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name'),
  role: staffRole('role').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

// =============================================================
// MENU
// =============================================================
export const menuCategory = pgTable('menu_category', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const menuItem = pgTable(
  'menu_item',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => menuCategory.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    description: text('description'),
    price: numeric('price', { precision: 12, scale: 2 }).notNull(),
    imageUrl: text('image_url'),
    isAvailable: boolean('is_available').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('menu_item_category_idx').on(t.categoryId),
    index('menu_item_available_idx').on(t.isAvailable),
  ],
)

// =============================================================
// ORDERS
// =============================================================
export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    code: text('code').notNull().unique(),
    status: orderStatus('status').notNull().default('pending'),
    customerName: text('customer_name'),
    preferredPayment: paymentMethod('preferred_payment'),
    notes: text('notes'),
    subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull().default('0'),
    total: numeric('total', { precision: 12, scale: 2 }).notNull().default('0'),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('orders_status_idx').on(t.status),
    index('orders_created_at_idx').on(t.createdAt),
  ],
)

export const orderItem = pgTable(
  'order_item',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    menuItemId: uuid('menu_item_id')
      .notNull()
      .references(() => menuItem.id, { onDelete: 'restrict' }),
    nameSnapshot: text('name_snapshot').notNull(),
    unitPrice: numeric('unit_price', { precision: 12, scale: 2 }).notNull(),
    quantity: integer('quantity').notNull(),
    notes: text('notes'),
    status: orderItemStatus('status').notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('order_item_order_idx').on(t.orderId),
    index('order_item_status_idx').on(t.status),
  ],
)

// =============================================================
// CANCEL RECORDS
// =============================================================
export const orderCancel = pgTable('order_cancel', {
  orderId: uuid('order_id')
    .primaryKey()
    .references(() => orders.id, { onDelete: 'cascade' }),
  reason: text('reason').notNull(),
  cancelledBy: cancelActor('cancelled_by').notNull(),
  cancelledByUser: uuid('cancelled_by_user').references(() => users.id, {
    onDelete: 'set null',
  }),
  cancelledAt: timestamp('cancelled_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orderItemCancel = pgTable('order_item_cancel', {
  orderItemId: uuid('order_item_id')
    .primaryKey()
    .references(() => orderItem.id, { onDelete: 'cascade' }),
  reason: text('reason').notNull(),
  ingredientName: text('ingredient_name'),
  cancelledBy: cancelActor('cancelled_by').notNull(),
  cancelledByUser: uuid('cancelled_by_user').references(() => users.id, {
    onDelete: 'set null',
  }),
  cancelledAt: timestamp('cancelled_at', { withTimezone: true }).notNull().defaultNow(),
})

// =============================================================
// PAYMENT
// =============================================================
export const payment = pgTable(
  'payment',
  {
    orderId: uuid('order_id')
      .primaryKey()
      .references(() => orders.id, { onDelete: 'cascade' }),
    method: paymentMethod('method').notNull(),
    amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
    transactionRef: text('transaction_ref'),
    status: paymentStatus('status').notNull().default('pending'),
    processedBy: uuid('processed_by').references(() => users.id, { onDelete: 'set null' }),
    processedAt: timestamp('processed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('payment_status_idx').on(t.status)],
)
