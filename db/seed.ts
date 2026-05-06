import { config } from 'dotenv'
config({ path: '.env.local' })

import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, menuCategory, menuItem } from '@/db/schema'
import { eq } from 'drizzle-orm'

async function upsertUser(email: string, password: string, fullName: string, role: 'kasir' | 'dapur') {
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  const passwordHash = await bcrypt.hash(password, 10)

  if (existing) {
    await db.update(users).set({ passwordHash, fullName, role }).where(eq(users.id, existing.id))
    console.log(`updated user ${email} (${role})`)
  } else {
    await db.insert(users).values({ email, passwordHash, fullName, role })
    console.log(`inserted user ${email} (${role})`)
  }
}

async function seedMenuCategories() {
  const categories = [
    { name: 'Makanan Utama', sortOrder: 0 },
    { name: 'Minuman', sortOrder: 1 },
    { name: 'Dessert', sortOrder: 2 },
  ]

  for (const cat of categories) {
    const [existing] = await db.select().from(menuCategory).where(eq(menuCategory.name, cat.name)).limit(1)
    if (!existing) {
      await db.insert(menuCategory).values(cat)
      console.log(`inserted category: ${cat.name}`)
    }
  }
}

async function seedMenuItems() {
  // Get categories
  const categories = await db.select().from(menuCategory)
  const foodCat = categories.find((c) => c.name === 'Makanan Utama')
  const drinkCat = categories.find((c) => c.name === 'Minuman')
  const dessertCat = categories.find((c) => c.name === 'Dessert')

  const items = [
    // Makanan Utama
    { categoryId: foodCat?.id, name: 'Nasi Goreng', price: '45000', description: 'Nasi goreng dengan telur, sayuran, dan bumbu rempah' },
    { categoryId: foodCat?.id, name: 'Soto Ayam', price: '35000', description: 'Sup ayam dengan kunyit, laos, dan rempah tradisional' },
    { categoryId: foodCat?.id, name: 'Sate Ayam', price: '50000', description: 'Daging ayam tusuk dengan bumbu kacang' },
    { categoryId: foodCat?.id, name: 'Gado-Gado', price: '30000', description: 'Sayuran dengan saus kacang' },
    // Minuman
    { categoryId: drinkCat?.id, name: 'Es Teh', price: '8000', description: 'Teh icing segar' },
    { categoryId: drinkCat?.id, name: 'Jeruk Nipis', price: '10000', description: 'Air jeruk nipis segar' },
    { categoryId: drinkCat?.id, name: 'Kopi Tubruk', price: '12000', description: 'Kopi tradisional Indonesia' },
    // Dessert
    { categoryId: dessertCat?.id, name: 'Es Krim', price: '15000', description: 'Es krim vanila premium' },
    { categoryId: dessertCat?.id, name: 'Lumpia Goreng', price: '20000', description: 'Lumpia dengan daging dan sayuran' },
  ]

  for (const item of items) {
    if (!item.categoryId) continue
    const [existing] = await db.select().from(menuItem).where(eq(menuItem.name, item.name)).limit(1)
    if (!existing) {
      await db.insert(menuItem).values({
        categoryId: item.categoryId,
        name: item.name,
        price: item.price,
        description: item.description,
        isAvailable: true,
      })
      console.log(`inserted menu item: ${item.name}`)
    }
  }
}

async function main() {
  console.log('=== Seeding users ===')
  await upsertUser('kasir@resto.local', 'password123', 'Kasir Demo', 'kasir')
  await upsertUser('dapur@resto.local', 'password123', 'Dapur Demo', 'dapur')

  console.log('\n=== Seeding menu ===')
  await seedMenuCategories()
  await seedMenuItems()

  console.log('\n=== Seed selesai ===')
  console.log('Coba login dengan:')
  console.log('  kasir@resto.local / password123')
  console.log('  dapur@resto.local / password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => process.exit(0))
