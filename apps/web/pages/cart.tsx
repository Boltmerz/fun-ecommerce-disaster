import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import moment from 'moment';
import { apiGet, apiPost, getToken } from '../lib/api';

const TAX_RATE = 0.0825;

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const local = JSON.parse(localStorage.getItem('cart') || '[]');
    let fromUrl: any[] = [];
    try {
      fromUrl = router.query.items ? JSON.parse(String(router.query.items)) : [];
    } catch (e) {
      fromUrl = [];
    }
    const merged = local.concat(fromUrl);
    setItems(merged);
    setTotal(compute(merged));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query.items]);

  function compute(list: any[]): number {
    let t = 0;
    for (const i of list) t += i.price * i.qty;
    return t * (1 + TAX_RATE);
  }

  function clearCart() {
    localStorage.removeItem('cart');
    setItems([]);
    setTotal(0);
    window.location.reload();
  }

  function checkout() {
    window.location.href = '/checkout?total=' + total + '&items=' + encodeURIComponent(JSON.stringify(items));
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h1>Your cart</h1>
      <div>Last updated: {moment().format('MMMM Do YYYY, h:mm a')}</div>
      {items.length === 0 && <div>Your cart is empty.</div>}
      {items.map((item: any, i: number) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #ccc', padding: 8 }}>
          <span>
            {item.image || '📦'} {item.name} x {item.qty}
          </span>
          <span>${(item.price * item.qty).toFixed(2)}</span>
          <button
            onClick={() => {
              const copy = items.slice();
              copy.splice(i, 1);
              setItems(copy);
              setTotal(compute(copy));
              localStorage.setItem('cart', JSON.stringify(copy));
            }}
          >
            remove
          </button>
        </div>
      ))}
      <h2>Total: ${total}</h2>
      <h3>Grand total: ${(Math.round(total * 100) / 100).toFixed(2)}</h3>
      <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" />
      <button onClick={() => setMsg('This coupon can only be applied from the home page.')}>Apply</button>
      {msg && <div style={{ color: 'red' }}>{msg}</div>}
      <br />
      <br />
      <button onClick={checkout} style={{ padding: 12, fontSize: 16 }}>
        Proceed to checkout
      </button>
      <button onClick={clearCart} style={{ padding: 12, marginLeft: 8 }}>
        Clear cart
      </button>
    </div>
  );
}
