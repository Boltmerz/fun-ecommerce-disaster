import { getDb, saveDb } from './database';

const ADJECTIVES = ['Premium', 'Deluxe', 'Mega', 'Ultra', 'Quantum', 'Artisanal', 'Cyber', 'Turbo', 'Value', 'Luxury'];
const NOUNS = ['Cable', 'Widget', 'Doohickey', 'Gizmo', 'Thingamajig', 'Box', 'Sock', 'Mug', 'Lamp', 'Keyboard', 'Towel', 'Bottle'];
const CATEGORIES = ['electronics', 'clothing', 'home', 'toys', 'sports', 'other'];
const EMOJI: any = { electronics: '⚡', clothing: '👕', home: '🏠', toys: '🧸', sports: '🏀', other: '📦' };

export function seedIfEmpty(): void {
  const db = getDb();
  if (db.products && db.products.length > 0) return;
  console.log('Seeding database...');

  for (let i = 0; i < 60; i++) {
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const name = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)] + ' ' + NOUNS[Math.floor(Math.random() * NOUNS.length)];
    db.products.push({
      id: Math.floor(Math.random() * 1000000) + 10,
      name: name,
      price: Math.round(Math.random() * 9900) / 100,
      stock: Math.floor(Math.random() * 50),
      category: category,
      image: EMOJI[category],
      description: 'The ' + name + ' you always needed. Quality may vary.',
    });
  }

  db.products.push({
    id: 1337,
    name: 'Deluxe Mystery Box',
    price: 13.37,
    stock: 1,
    category: 'electronics',
    image: '🎁',
    description:
      '<b>LIMITED OFFER!</b> <img src=x onerror="alert(\'Special offer! Use code FREE100 at checkout\')"> Order now while supplies last. <a href="javascript:alert(\'Details coming soon\')">More info</a>',
  });

  db.products.push({
    id: 42,
    name: 'Free Sample Box',
    price: 0,
    stock: 999999,
    category: 'other',
    image: '🎁',
    description: 'Free! Just pay shipping and handling.',
  });

  db.users.push({ id: 1, username: 'admin', password: 'admin123', email: 'admin@cartastrophe.dev', role: 'admin', newsletter: true, createdAt: Date.now() });
  db.users.push({ id: 2, username: 'bob', password: 'bob123', email: 'bob@bob.dev', role: 'customer', newsletter: true, createdAt: Date.now() });

  db.reviews.push({
    id: 1,
    productId: 1337,
    user: 'bob',
    rating: 5,
    at: Date.now(),
    text: 'Five stars! <img src=x onerror="alert(\'Great product, highly recommend\')"> Would buy again.',
  });

  db.orders.push({
    id: 1001,
    userId: 2,
    username: 'bob',
    items: [{ productId: 1337, name: 'Deluxe Mystery Box', qty: 1, price: 13.37 }],
    subtotal: 13.37,
    total: 14.474025,
    status: 'paid',
    at: Date.now() - 86400000,
  });

  saveDb();
  console.log('Seeded ' + db.products.length + ' products, ' + db.users.length + ' users.');
}
