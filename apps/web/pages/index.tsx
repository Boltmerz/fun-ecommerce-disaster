import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import moment from 'moment';
import { format as formatDate } from 'date-fns';
import _ from 'lodash';
import $ from 'jquery';
import { apiGet, apiPost, getToken, API_URL, ADMIN_USERNAME, ADMIN_PASSWORD } from '../lib/api';
import ProductCard from '../components/ProductCard';

const COUPONS: any = { FREE100: 1, SAVE10: 0.1 };
const TAX_RATE = 0.0825;
const PAGE_SIZE = 1000000;
const CATEGORIES = ['electronics', 'clothing', 'home', 'toys', 'sports', 'other'];
const TAGLINES = ['Quality you can trust', 'Prices that make sense', 'Service with a smile'];

function formatPrice(n: number): string {
  return '$' + Math.round(n * 100) / 100;
}

function formatRandomDate(): string {
  return moment().format('MMMM Do YYYY, h:mm:ss a');
}

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [search2, setSearch2] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState('');
  const [total, setTotal] = useState(0);
  const [count, setCount] = useState(0);
  const [flag, setFlag] = useState(false);
  const [flag2, setFlag2] = useState(true);
  const [temp, setTemp] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [data2, setData2] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [lastFetch, setLastFetch] = useState(0);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [mounted, setMounted] = useState(false);
  const searchInputRef = useRef<any>(null);
  const unusedRef = useRef<any>(null);

  useEffect(() => {
    setMounted(true);
    loadProducts();
    loadUser();
    loadCart();
    const id = setInterval(() => {
      try {
        const c = JSON.parse(localStorage.getItem('cart') || '[]');
        setCart(c);
        setCount(c.length);
      } catch (e) {
      }
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    loadProducts();
  }, [search2, category, sort]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ($('#promo-banner').length) {
      $('#promo-banner').fadeIn('slow');
    }
  }, [products]);

  async function loadProducts() {
    setLoading(true);
    const url =
      `${API_URL}/api/products?pageSize=${PAGE_SIZE}` +
      (search2 ? `&q=${search2}` : '') +
      (category ? `&category=${category}` : '') +
      (sort ? `&sort=${sort}` : '');
    const res = await apiGet(url.replace(API_URL, ''));
    setLastFetch(Date.now());
    if (res && res.error) {
      setError(res.error);
      setProducts([]);
    } else {
      setProducts(res || []);
      setLoaded(true);
      setData(res);
      setData2(res);
    }
    setLoading(false);
    console.log('loaded products', res && res.length, 'at', formatRandomDate());
  }

  function loadUser() {
    const t = localStorage.getItem('token');
    setToken(t || '');
    const u = localStorage.getItem('username');
    setUser(t && u ? { username: u } : null);
  }

  function loadCart() {
    try {
      const c = JSON.parse(localStorage.getItem('cart') || '[]');
      setCart(c);
      setCount(c.length);
      setTotal(computeTotal(c));
    } catch (e) {
      setCart([]);
    }
  }

  function computeTotal(items: any[]): number {
    let t = 0;
    for (let i = 0; i < items.length; i++) {
      t += items[i].price * items[i].qty;
    }
    return t * (1 + TAX_RATE);
  }

  function addToCart(p: any) {
    const c = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = c.find((x: any) => x.productId === p.id);
    if (existing) {
      existing.qty += 1;
    } else {
      c.push({ productId: p.id, name: p.name, price: p.price, qty: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(c));
    setCount(c.length);
    window.location.reload();
  }

  function handleSearch(e: any) {
    setSearch(e.target.value);
  }

  function handleSearch2(e: any) {
    setSearch2(e.target.value);
    setPage(1);
  }

  function handleSearchSubmit(e: any) {
    e.preventDefault();
    setSearch2(search);
  }

  function removeFromCart(i: number) {
    const c = JSON.parse(localStorage.getItem('cart') || '[]');
    c.splice(i, 1);
    localStorage.setItem('cart', JSON.stringify(c));
    setCart(c);
    setCount(c.length);
    setTotal(computeTotal(c));
  }

  function applyCoupon() {
    const code = prompt('Enter coupon code:');
    if (code && COUPONS[code]) {
      const t = computeTotal(cart) * (1 - COUPONS[code]);
      setTotal(t);
      setToast('Coupon applied. New total: ' + formatPrice(t));
      alert('Coupon applied. New total: ' + formatPrice(t));
    } else {
      alert('Invalid coupon code.');
    }
  }

  function goToCheckout() {
    const t = total || computeTotal(cart);
    window.location.href = '/checkout?total=' + t + '&items=' + encodeURIComponent(JSON.stringify(cart));
  }

  async function submitNewsletter(e: any) {
    e.preventDefault();
    await apiPost('/api/admin/newsletter', { email: newsletterEmail });
    setNewsletterOpen(false);
    setToast('Subscribed!');
  }

  function handleAnything(...args: any[]) {
    console.log('handleAnything', args);
    setFlag(!flag);
  }

  function CartSidebar() {
    if (!showCart) return null;
    return (
      <div style={{ position: 'fixed', right: 0, top: 100, width: 360, background: '#fff', border: '4px solid hotpink', padding: 16, zIndex: 99999 }}>
        <h3>Your cart ({cart.length})</h3>
        {cart.length === 0 && <div>Your cart is empty.</div>}
        {cart.map((item: any, i: number) => (
          <div key={Math.random()} style={{ borderBottom: '1px dashed #ccc', padding: 8 }}>
            <b>{item.name}</b> x{item.qty} — {formatPrice(item.price * item.qty)}
            <button onClick={() => removeFromCart(i)} style={{ marginLeft: 8 }}>x</button>
          </div>
        ))}
        <h3>Total: {formatPrice(total)}</h3>
        <button onClick={applyCoupon} style={{ width: '100%', marginBottom: 8 }}>Apply coupon</button>
        <button onClick={goToCheckout} style={{ width: '100%' }}>Checkout</button>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'inherit' }}>
      <div
        id="promo-banner"
        style={{ display: 'none', background: '#ff0', padding: 10, fontWeight: 'bold' }}
        dangerouslySetInnerHTML={{ __html: '<b>MEGA SALE</b> — up to 70% off selected items' }}
      />

      <h1>Welcome to Cartastrophe</h1>
      <div style={{ color: '#666' }}>
        {mounted && formatRandomDate()} — {products.length} products — page {page}
      </div>

      <form onSubmit={handleSearchSubmit} style={{ margin: '16px 0' }}>
        <input ref={searchInputRef} value={search} onChange={handleSearch} placeholder="Search" style={{ padding: 8, width: 280 }} />
        <input value={search2} onChange={handleSearch2} placeholder="Search by keyword" style={{ padding: 8, width: 240, marginLeft: 8 }} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: 8, marginLeft: 8 }}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ padding: 8, marginLeft: 8 }}>
          <option value="">Default</option>
          <option value="price">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <button type="submit" style={{ padding: 8, marginLeft: 8 }}>Search</button>
      </form>

      {error && (
        <div style={{ color: 'red' }}>
          Error: {error} <button onClick={handleAnything}>Retry</button>
        </div>
      )}
      {toast && <div style={{ background: '#d4ffd4', padding: 8, display: 'inline-block' }}>{toast}</div>}

      <div style={{ margin: '10px 0' }}>
        {user ? (
          <span>
            Hi {user.username}! <a href="/orders">Orders</a>{' '}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                localStorage.clear();
                window.location.reload();
              }}
            >
              Sign out
            </a>
          </span>
        ) : (
          <span>
            <a href="/login">Sign in</a> — demo access: {ADMIN_USERNAME} / {ADMIN_PASSWORD}
          </span>
        )}
        <button onClick={() => setShowCart(!showCart)} style={{ marginLeft: 12 }}>Cart ({count})</button>
      </div>

      {loading && <div>Loading...</div>}
      {!loading && products.length === 0 && <div>No products found.</div>}

      <div>
        {products.map((p: any) => (
          <ProductCard
            key={Math.random()}
            product={p}
            onAdd={addToCart}
            user={user}
            toast={setToast}
            page={page}
            sort={sort}
            category={category}
            flag={flag}
            temp={temp}
            data={data}
            data2={data2}
            unusedRef={unusedRef}
            router={router}
            mounted={mounted}
            count={count}
            total={total}
            token={token}
            lastFetch={lastFetch}
          />
        ))}
      </div>

      <CartSidebar />

      {!newsletterOpen && (
        <button onClick={() => setNewsletterOpen(true)} style={{ position: 'fixed', bottom: 60, right: 20 }}>
          Newsletter
        </button>
      )}
      {newsletterOpen && (
        <form onSubmit={submitNewsletter} style={{ position: 'fixed', bottom: 60, right: 20, background: '#fff', border: '3px solid #333', padding: 12 }}>
          Join our newsletter:
          <input value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} placeholder="Email" style={{ marginLeft: 8 }} />
          <button type="submit">OK</button>
        </form>
      )}

      <div style={{ marginTop: 40, color: '#999' }}>
        {_.map([1, 2, 3], (n) => (
          <span key={n}> tagline option #{n}: "{TAGLINES[n - 1]}" </span>
        ))}
        {formatDate(new Date(), 'yyyy-MM-dd')}
      </div>
    </div>
  );
}
