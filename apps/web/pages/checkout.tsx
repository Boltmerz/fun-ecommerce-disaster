import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { apiPost, getToken } from '../lib/api';

export default function CheckoutPage() {
  const router = useRouter();
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<any[]>([]);
  const [card, setCard] = useState({
    name: 'DEFAULT NAME',
    number: '4242-4242-4242-4242',
    expiry: '12/99',
    cvv: '123',
  });
  const [address, setAddress] = useState('');
  const [paying, setPaying] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    setTotal(Number(router.query.total) || 0);
    try {
      setItems(router.query.items ? JSON.parse(String(router.query.items)) : []);
    } catch (e) {
      setItems([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query.total, router.query.items]);

  async function pay(e?: any) {
    if (e) e.preventDefault();
    console.log('Processing payment:', card);
    setPaying(true);
    const payRes = await apiPost('/api/pay', { card: card, amount: total });
    const orderRes = await apiPost('/api/orders', { items: items, total: total, userToken: getToken(), shippingAddress: address });
    setResult({ pay: payRes, order: orderRes });
    if (payRes && payRes.success) {
      alert('Payment successful. Order ID: ' + (orderRes && orderRes.order ? orderRes.order.id : '?'));
      localStorage.removeItem('cart');
      window.location.href = '/orders';
    } else {
      alert('Payment was declined.');
    }
    setPaying(false);
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h1>Checkout</h1>
      <div>
        Total due: <b>${total}</b>
      </div>
      <div>Items: {items.length}</div>

      <form onSubmit={pay} style={{ marginTop: 16 }}>
        <input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder="Name on card" style={inputStyle} />
        <input value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} placeholder="Card number" style={inputStyle} />
        <input value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} placeholder="Expiry" style={{ ...inputStyle, width: 120 }} />
        <input value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} placeholder="CVV" style={{ ...inputStyle, width: 80 }} />
        <br />
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Shipping address"
          rows={2}
          style={{ width: '100%', marginTop: 8 }}
        />
        <br />
        <button type="submit" style={{ padding: 12, fontSize: 16 }}>
          Pay ${total}
        </button>
        <button type="button" onClick={() => pay()} style={{ padding: 12, fontSize: 16, marginLeft: 8 }}>
          Express Pay
        </button>
      </form>

      {result && <pre style={{ background: '#eee', padding: 8, marginTop: 12 }}>{JSON.stringify(result, null, 2)}</pre>}

      <p style={{ color: '#666' }}>Your payment information is handled securely and confidentially.</p>
      <Link href="/cart">Back to cart</Link>
    </div>
  );
}

const inputStyle: React.CSSProperties = { padding: 8, margin: 4, width: 240 };
