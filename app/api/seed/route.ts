import { db } from '@/lib/db'
import { users, menuCategory, menuItem } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { apiResponse, apiError } from '@/lib/api/response'
import bcrypt from 'bcryptjs'

// This is a temporary API endpoint for seeding data
// In production, this should be removed or protected
export async function POST(request: Request) {
  try {
    console.log('Starting seed...')

    // Seed users
    console.log('Seeding users...')
    const kasirPassword = await bcrypt.hash('password123', 10)
    const dapurPassword = await bcrypt.hash('password123', 10)

    // Check if users exist
    const [existingKasir] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'kasir@resto.local'))
      .limit(1)
    const [existingDapur] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'dapur@resto.local'))
      .limit(1)

    if (!existingKasir) {
      await db.insert(users).values({
        email: 'kasir@resto.local',
        passwordHash: kasirPassword,
        fullName: 'Kasir Demo',
        role: 'kasir',
      })
      console.log('Inserted kasir user')
    }

    if (!existingDapur) {
      await db.insert(users).values({
        email: 'dapur@resto.local',
        passwordHash: dapurPassword,
        fullName: 'Dapur Demo',
        role: 'dapur',
      })
      console.log('Inserted dapur user')
    }

    // Seed menu categories
    console.log('Seeding categories...')
    const categories = [
      { name: 'Makanan Utama', sortOrder: 0 },
      { name: 'Minuman', sortOrder: 1 },
      { name: 'Dessert', sortOrder: 2 },
    ]

    const seededCategories: any[] = []
    for (const cat of categories) {
      const [existing] = await db
        .select()
        .from(menuCategory)
        .where(eq(menuCategory.name, cat.name))
        .limit(1)

      if (!existing) {
        const [insertedCat] = await db.insert(menuCategory).values(cat).returning()
        seededCategories.push(insertedCat)
        console.log(`Inserted category: ${cat.name}`)
      } else {
        seededCategories.push(existing)
      }
    }

    // Seed menu items
    console.log('Seeding menu items...')
    const foodCat = seededCategories.find((c) => c.name === 'Makanan Utama')
    const drinkCat = seededCategories.find((c) => c.name === 'Minuman')
    const dessertCat = seededCategories.find((c) => c.name === 'Dessert')

    const items = [
      { categoryId: foodCat?.id, name: 'Nasi Goreng', price: 45000, description: 'Nasi goreng dengan telur, sayuran, dan bumbu rempah' },
      { categoryId: foodCat?.id, name: 'Soto Ayam', price: 35000, description: 'Sup ayam dengan kunyit, laos, dan rempah tradisional' },
      { categoryId: foodCat?.id, name: 'Sate Ayam', price: 50000, description: 'Daging ayam tusuk dengan bumbu kacang' },
      { categoryId: foodCat?.id, name: 'Gado-Gado', price: 30000, description: 'Sayuran dengan saus kacang' },
      { categoryId: drinkCat?.id, name: 'Es Teh', price: 8000, description: 'Teh icing segar' },
      { categoryId: drinkCat?.id, name: 'Jeruk Nipis', price: 10000, description: 'Air jeruk nipis segar' },
      { categoryId: drinkCat?.id, name: 'Kopi Tubruk', price: 12000, description: 'Kopi tradisional Indonesia' },
      { categoryId: dessertCat?.id, name: 'Es Krim', price: 15000, description: 'Es krim vanila premium' },
      { categoryId: dessertCat?.id, name: 'Lumpia Goreng', price: 20000, description: 'Lumpia dengan daging dan sayuran' },
    ]

    for (const item of items) {
      if (!item.categoryId) continue
      const [existing] = await db
        .select()
        .from(menuItem)
        .where(eq(menuItem.name, item.name))
        .limit(1)

      if (!existing) {
        await db.insert(menuItem).values({
          categoryId: item.categoryId,
          name: item.name,
          price: item.price.toString(),
          description: item.description,
          isAvailable: true,
        })
        console.log(`Inserted menu item: ${item.name}`)
      }
    }

    return apiResponse({
      message: 'Seed data created successfully',
      users: { kasir: 'kasir@resto.local', dapur: 'dapur@resto.local' },
      password: 'password123',
    })
  } catch (error) {
    console.error('Seed error:', error)
    return apiError(error as Error)
  }
}
