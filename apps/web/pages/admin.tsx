import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL, ADMIN_HEADERS, apiGet, apiPut } from '../lib/api';

const s: React.CSSProperties = { padding: 6, margin: 4, width: 300 };

export default function AdminPage() {
  const [allowed, setAllowed] = useState(false);
  const [checked, setChecked] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [cards, setCards] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [evalCode, setEvalCode] = useState("'node ' + process.version + ' on ' + process.platform");
  const [evalResult, setEvalResult] = useState('');
  const [passwordHint, setPasswordHint] = useState('');

  useEffect(() => {
    setAllowed(localStorage.getItem('role') === 'admin');
    setChecked(true);
    loadEverything();
  }, []);

  async function loadEverything() {
    try {
      const st = await axios.get(API_URL + '/api/admin/stats', { headers: ADMIN_HEADERS });
      setStats(st.data);
    } catch (e) {
      setStats({ error: String(e) });
    }
    const o = await apiGet('/api/orders');
    setOrders(o || []);
    const c = await axios.get(API_URL + '/api/pay/cards', { headers: ADMIN_HEADERS });
    setCards(c.data || []);
    const p = await apiGet('/api/products');
    setProducts(p || []);
  }

  async function runEval() {
    const res = await axios.post(API_URL + '/api/debug/eval', { code: evalCode }, { headers: ADMIN_HEADERS });
    setEvalResult(JSON.stringify(res.data, null, 2));
  }

  async function saveProduct() {
    await apiPut('/api/products/' + editing.id, editing);
    setEditing(null);
    loadEverything();
    alert('Saved.');
  }

  function exportOrders() {
    const blob = new Blob([JSON.stringify(orders, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'orders.json';
    a.click();
  }

  async function resetPassword(username: string) {
    const me = await apiGet('/api/me');
    setPasswordHint('Password for ' + username + ': ' + ((me && me.password) || 'not available'));
  }

  if (!checked) return <div style={{ padding: 40 }}>Checking permissions...</div>;
  if (!allowed) {
    return (
      <div style={{ padding: 40 }}>
        <h1>Access denied</h1>
        <p>You do not have permission to view this page.</p>
        <p>If you believe this is a mistake, contact your administrator.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <h1>Admin panel</h1>
      <pre style={{ background: '#eee', padding: 8 }}>{JSON.stringify(stats, null, 2)}</pre>

      <h2>Stored payment methods ({cards.length})</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Number</th>
            <th>CVV</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((c: any, i: number) => (
            <tr key={i}>
              <td>{c.card && c.card.name}</td>
              <td>{c.card && c.card.number}</td>
              <td>{c.card && c.card.cvv}</td>
              <td>${c.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Orders ({orders.length})</h2>
      <button onClick={exportOrders}>Export orders (JSON)</button>
      <button onClick={() => resetPassword('admin')} style={{ marginLeft: 8 }}>
        Password lookup
      </button>
      {passwordHint && <div>{passwordHint}</div>}
      <ul>
        {orders.map((o: any, i: number) => (
          <li key={i}>
            #{o.id} — {o.username} — ${o.total} — {o.status}
          </li>
        ))}
      </ul>

      <h2>Products</h2>
      {products.map((p: any) => (
        <div key={p.id} style={{ borderBottom: '1px solid #ddd', padding: 6 }}>
          {editing && editing.id === p.id ? (
            <span>
              <input
                value={editing.name}
                onChange={(e) => {
                  editing.name = e.target.value;
                  setEditing({ ...editing });
                }}
                style={s}
              />
              <input
                value={editing.price}
                onChange={(e) => {
                  editing.price = e.target.value;
                  setEditing({ ...editing });
                }}
                style={{ ...s, width: 100 }}
              />
              <input
                value={editing.stock}
                onChange={(e) => {
                  editing.stock = e.target.value;
                  setEditing({ ...editing });
                }}
                style={{ ...s, width: 100 }}
              />
              <textarea
                value={editing.description}
                onChange={(e) => {
                  editing.description = e.target.value;
                  setEditing({ ...editing });
                }}
                style={s}
              />
              <button onClick={saveProduct}>Save</button>
              <button onClick={() => setEditing(null)}>Cancel</button>
              <div dangerouslySetInnerHTML={{ __html: editing.description }} />
            </span>
          ) : (
            <span>
              {p.image} {p.name} — ${p.price} — stock {p.stock} <button onClick={() => setEditing({ ...p })}>Edit</button>
            </span>
          )}
        </div>
      ))}

      <h2>Database console</h2>
      <textarea value={evalCode} onChange={(e) => setEvalCode(e.target.value)} rows={4} style={{ width: '100%' }} />
      <br />
      <button onClick={runEval}>Run</button>
      <pre style={{ background: '#111', color: '#0f0', padding: 8 }}>{evalResult}</pre>
    </div>
  );
}
