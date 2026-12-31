/**
 * Sample Mall data for local development: one supplier, categories,
 * products and delivery zones. Every value is a placeholder an admin replaces
 * in the dashboard; none of it is used in production (the script refuses).
 * Safe to run more than once.
 *
 *   npm run db:seed
 *   ADMIN_PHONE=0788123456 npm run db:seed   # also makes that account an admin
 *   DRIVER_PHONE=0788654321 npm run db:seed  # and that one a driver
 */
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { normalizeRwandaPhone } from './common/phone.js';
import { PrismaClient } from './generated/prisma/client.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to load sample data into a production database.');
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const categories = [
  { slug: 'fruit-veg', name: 'Fruit & vegetables', sortOrder: 1 },
  { slug: 'dairy-eggs', name: 'Dairy & eggs', sortOrder: 2 },
  { slug: 'pantry', name: 'Pantry', sortOrder: 3 },
  { slug: 'household', name: 'Household', sortOrder: 4 },
];

const products: {
  slug: string;
  name: string;
  unit: string;
  priceRwf: number;
  category: string;
}[] = [
  {
    slug: 'avocado',
    name: 'Avocados',
    unit: '1 kg',
    priceRwf: 1500,
    category: 'fruit-veg',
  },
  {
    slug: 'banana-sweet',
    name: 'Sweet bananas',
    unit: 'bunch',
    priceRwf: 1200,
    category: 'fruit-veg',
  },
  {
    slug: 'tomato',
    name: 'Tomatoes',
    unit: '1 kg',
    priceRwf: 1000,
    category: 'fruit-veg',
  },
  {
    slug: 'irish-potato',
    name: 'Irish potatoes',
    unit: '5 kg',
    priceRwf: 3500,
    category: 'fruit-veg',
  },
  {
    slug: 'fresh-milk',
    name: 'Fresh milk',
    unit: '1 L',
    priceRwf: 800,
    category: 'dairy-eggs',
  },
  {
    slug: 'eggs-tray',
    name: 'Eggs',
    unit: 'tray of 30',
    priceRwf: 4500,
    category: 'dairy-eggs',
  },
  {
    slug: 'rice-local',
    name: 'Rice',
    unit: '5 kg',
    priceRwf: 7500,
    category: 'pantry',
  },
  {
    slug: 'beans-red',
    name: 'Red beans',
    unit: '1 kg',
    priceRwf: 1300,
    category: 'pantry',
  },
  {
    slug: 'cooking-oil',
    name: 'Cooking oil',
    unit: '3 L',
    priceRwf: 8000,
    category: 'pantry',
  },
  {
    slug: 'laundry-soap',
    name: 'Laundry soap',
    unit: 'bar',
    priceRwf: 600,
    category: 'household',
  },
];

const zones = [
  // Delivery days are ISO weekdays: 1 = Monday ... 7 = Sunday.
  { name: 'Kigali: Gasabo', feeRwf: 1500, sortOrder: 1, deliveryDays: [2, 5] },
  {
    name: 'Kigali: Kicukiro',
    feeRwf: 1500,
    sortOrder: 2,
    deliveryDays: [3, 6],
  },
  {
    name: 'Kigali: Nyarugenge',
    feeRwf: 1500,
    sortOrder: 3,
    deliveryDays: [2, 4, 6],
  },
];

async function main() {
  const supplier =
    (await prisma.supplier.findFirst({ where: { name: 'Sample supplier' } })) ??
    (await prisma.supplier.create({
      data: { name: 'Sample supplier', slug: 'sample-supplier' },
    }));

  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      create: c,
      update: {},
    });
    categoryIds.set(c.slug, row.id);
  }

  for (const { category, ...p } of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      create: {
        ...p,
        categoryId: categoryIds.get(category)!,
        supplierId: supplier.id,
      },
      update: {},
    });
  }

  for (const z of zones) {
    await prisma.deliveryZone.upsert({
      where: { name: z.name },
      create: z,
      update: {},
    });
    // Zones seeded before phase 3 have no days yet; never overwrite an admin's.
    await prisma.deliveryZone.updateMany({
      where: { name: z.name, deliveryDays: { isEmpty: true } },
      data: { deliveryDays: z.deliveryDays },
    });
  }

  const adminPhone = process.env.ADMIN_PHONE
    ? normalizeRwandaPhone(process.env.ADMIN_PHONE)
    : null;
  if (process.env.ADMIN_PHONE && !adminPhone) {
    throw new Error('ADMIN_PHONE is not a Rwandan mobile number.');
  }
  if (adminPhone) {
    await prisma.user.upsert({
      where: { phone: adminPhone },
      create: { phone: adminPhone, role: 'admin' },
      update: { role: 'admin' },
    });
  }

  const driverPhone = process.env.DRIVER_PHONE
    ? normalizeRwandaPhone(process.env.DRIVER_PHONE)
    : null;
  if (process.env.DRIVER_PHONE && !driverPhone) {
    throw new Error('DRIVER_PHONE is not a Rwandan mobile number.');
  }
  if (driverPhone) {
    if (driverPhone === adminPhone) {
      throw new Error(
        'ADMIN_PHONE and DRIVER_PHONE must be different numbers.',
      );
    }
    await prisma.user.upsert({
      where: { phone: driverPhone },
      create: { phone: driverPhone, name: 'Test driver', role: 'driver' },
      update: { role: 'driver' },
    });
  }

  console.log(
    `Sample data ready: ${categories.length} categories, ${products.length} products, ${zones.length} zones` +
      (adminPhone ? `, admin ${adminPhone}` : '') +
      (driverPhone ? `, driver ${driverPhone}` : ''),
  );
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
