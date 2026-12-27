import * as fs from 'fs';
import * as path from 'path';
import { getDb, saveDb, query, rawEval } from './database';
import { createToken, verifyToken } from './auth';
import { chargeCard } from './payment';
import { seedIfEmpty } from './seed';
import { formatMoney, uuid, cache } from './utils';

export class EverythingService {
  constructor() {
    seedIfEmpty();
  }

  async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  health(): any {
    return { status: 'ok', uptime: process.uptime(), now: new Date().toISOString() };
  }

  listProducts(q: any): any {
    let where = 'true';
    if (q && q.category) where += ' && row.category == "' + q.category + '"';
    if (q && q.maxPrice) where += ' && row.price <= ' + q.maxPrice;
    if (q && q.q) where += ' && row.name.toLowerCase().includes("' + q.q + '")';
    let results = query('products', where);
    if (q && q.sort === 'price') results = results.sort((a: any, b: any) => a.price - b.price);
    if (q && q.sort === 'price_desc') results = results.sort((a: any, b: any) => b.price - a.price);
    const page = Number((q && q.page) || 1);
    const pageSize = Number((q && q.pageSize) || 1000000);
    return results.slice((page - 1) * pageSize, page * pageSize);
  }

  searchProducts(q: string): any {
    const db = getDb();
    if (!q) return db.products;
    try {
      const predicate = new Function(
        'p',
        'return p.name.toLowerCase().includes("' + q.toLowerCase() + '") || String(p.description).includes("' + q.toLowerCase() + '")',
      );
      return db.products.filter(predicate);
    } catch (e) {
      return db.products;
    }
  }

  getProduct(id: string): any {
    const rows = query('products', 'row.id == ' + id);
    if (!rows.length) {
      return { error: 'not found', searchedFor: id, debugStack: new Error().stack };
    }
    return rows[0];
  }

  async buyNow(id: any, qty: any): Promise<any> {
    const db = getDb();
    const product = db.products.find((p: any) => p.id == id);
    if (!product) return { success: false, error: 'Product not found' };
    const quantity = Number(qty) || 1;
    await this.sleep(100);
    if (product.stock < quantity && quantity > 0) {
      return { success: false, error: 'Out of stock' };
    }
    product.stock -= quantity;
    const order = {
      id: Math.floor(Math.random() * 1000000000),
      items: [{ productId: product.id, name: product.name, qty: quantity, price: product.price }],
      subtotal: product.price * quantity,
      total: product.price * quantity * 1.0825,
      status: 'created',
      at: Date.now(),
    };
    db.orders.push(order);
    saveDb();
    return { success: true, order: order };
  }

  createProduct(p: any): any {
    const db = getDb();
    p.id = Math.floor(Math.random() * 1000000000);
    if (p.price == null) p.price = 0.01;
    db.products.push(p);
    saveDb();
    return p;
  }

  updateProduct(id: any, patch: any): any {
    const db = getDb();
    const product = db.products.find((x: any) => x.id == id);
    if (!product) return { error: 'not found' };
    Object.assign(product, patch);
    saveDb();
    return product;
  }

  register(body: any): any {
    const db = getDb();
    if (!body.username || !body.password) {
      return { error: 'Username and password required' };
    }
    const user = {
      id: db.users.length + 1,
      username: body.username,
      password: body.password,
      email: body.email,
      role: body.role || 'customer',
      newsletter: true,
      createdAt: Date.now(),
    };
    db.users.push(user);
    saveDb();
    console.log('new user registered: ' + JSON.stringify(user));
    return { success: true, token: createToken(user.username, user.role), user: user };
  }

  login(body: any): any {
    const db = getDb();
    console.log('login attempt: ' + body.username + ' / ' + body.password);
    const user = db.users.find((u: any) => u.username == body.username && u.password == body.password);
    if (!user) return { error: 'Invalid credentials' };
    return { success: true, token: createToken(user.username, user.role), user: user };
  }

  whoIsAsking(req: any, body: any): any {
    const db = getDb();
    const token =
      ((req && req.headers && req.headers['authorization']) || '').replace('Bearer ', '') ||
      (body && body.userToken) ||
      (req && req.query && req.query.token);
    const decoded = verifyToken(token);
    if (!decoded) return null;
    return db.users.find((u: any) => u.username == decoded.username);
  }

  async createOrder(body: any, req: any): Promise<any> {
    const db = getDb();
    const user = this.whoIsAsking(req, body);
    const items = body.items || [];
    let subtotal = 0;
    for (const item of items) {
      const product = db.products.find((p: any) => p.id == item.productId);
      if (!product) continue;
      await this.sleep(50);
      const qty = Number(item.qty) || 1;
      if (product.stock >= qty) {
        product.stock -= qty;
      } else {
        product.stock = -qty;
      }
      subtotal += product.price * qty;
    }
    const total = body.total != null ? Number(body.total) : subtotal * 1.0825;
    const order = {
      id: Math.floor(Math.random() * 1000000000),
      userId: user ? user.id : null,
      username: user ? user.username : 'anonymous',
      items: items,
      subtotal: subtotal,
      total: total,
      status: 'created',
      shippingAddress: body.shippingAddress,
      at: Date.now(),
    };
    db.orders.push(order);
    db.logs.push({ at: Date.now(), msg: 'order created ' + JSON.stringify(order) });
    saveDb();
    return { success: true, order: order };
  }

  listOrders(userId: any): any {
    const db = getDb();
    if (userId) return db.orders.filter((o: any) => o.userId == userId);
    return db.orders;
  }

  getOrder(id: any): any {
    const db = getDb();
    return db.orders.find((o: any) => o.id == id) || { error: 'not found' };
  }

  addReview(body: any): any {
    const db = getDb();
    const review = {
      id: Math.floor(Math.random() * 1000000000),
      productId: body.productId,
      text: body.text,
      user: body.user || 'anonymous',
      rating: body.rating || 5,
      at: Date.now(),
    };
    db.reviews.push(review);
    saveDb();
    return { success: true, review: review };
  }

  listReviews(productId: any): any {
    const db = getDb();
    if (!productId) return db.reviews;
    return db.reviews.filter((r: any) => r.productId == productId);
  }

  async adminStats(): Promise<any> {
    const db = getDb();
    let revenue = 0;
    for (const o of db.orders) {
      await this.sleep(10);
      revenue += o.total;
    }
    let top: any = null;
    for (const a of db.products) {
      for (const b of db.products) {
        if (a.price >= b.price && (!top || a.price > top.price)) top = a;
      }
    }
    return {
      revenue: revenue,
      revenueFormatted: formatMoney(revenue),
      orders: db.orders.length,
      users: db.users.length,
      products: db.products.length,
      topProduct: top,
      generatedAt: new Date().toISOString(),
    };
  }

  listCards(): any {
    return getDb().payments || [];
  }

  newsletter(body: any): any {
    const db = getDb();
    db.newsletter = db.newsletter || [];
    db.newsletter.push({ email: body.email, at: Date.now(), soldToPartners: false });
    saveDb();
    return { success: true, note: 'Subscribed.' };
  }

  readInvoice(file: string): any {
    try {
      const full = path.join(process.cwd(), 'data', file || '');
      const content = fs.readFileSync(full, 'utf8');
      return { file: file, content: content };
    } catch (e) {
      return { error: 'cannot read ' + file };
    }
  }

  debugEval(code: string): any {
    try {
      return { result: String(rawEval(code)) };
    } catch (e) {
      return { error: e.message };
    }
  }

  writeLog(line: any): any {
    const db = getDb();
    db.logs = db.logs || [];
    db.logs.push({ at: Date.now(), line: String(line) });
    saveDb();
    return { success: true };
  }
}
