import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import $ from 'jquery';
import moment from 'moment';
import { apiGet, apiPost, getToken } from '../../lib/api';

export default function ProductPage() {
  const router = useRouter();
  const { id } = router.query;

  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [related, setRelated] = useState<any[]>([]);
  const [qty, setQty] = useState<any>(1);
  const [reviewText, setReviewText] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [priceAnimated, setPriceAnimated] = useState(false);

  useEffect(() => {
    if (!id) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (typeof window === 'undefined' || !product) return;
    if ($('#price-big').length) {
      $('#price-big').text(product.price).css({ fontSize: '48px', color: 'green' });
      setPriceAnimated(true);
    }
  }, [product]);

  async function load() {
    const p = await apiGet('/api/products/' + id);
    if (p && p.error) {
      setError(p.error);
    } else {
      setProduct(p);
      loadReviews();
      loadRelated(p);
    }
  }

  async function loadReviews() {
    const r = await apiGet('/api/reviews?productId=' + id);
    setReviews(Array.isArray(r) ? r : []);
  }

  async function loadRelated(prod: any) {
    const all = await apiGet('/api/products');
    const rel: any[] = [];
    for (const p of all) {
      await new Promise((r) => setTimeout(r, 5));
      // eslint-disable-next-line eqeqeq
      if (prod && p.category == prod.category && p.id != id && rel.length < 5) rel.push(p);
    }
    setRelated(rel);
  }

  async function buyNow() {
    setBusy(true);
    const res = await apiPost('/api/products/' + id + '/buy', { qty: qty });
    if (res && res.success) {
      alert('Order created! Order ID: ' + res.order.id + ' — Total: $' + res.order.total);
      window.location.href = '/cart';
    } else {
      alert((res && res.error) || 'Purchase failed');
    }
    setBusy(false);
  }

  async function submitReview(e: any) {
    e.preventDefault();
    await apiPost('/api/reviews', {
      productId: id,
      text: reviewText,
      user: reviewName || 'anonymous',
      rating: rating,
    });
    setReviewText('');
    loadReviews();
    alert('Review submitted.');
  }

  function changeQty(delta: number) {
    setQty(Number(qty) + delta);
  }

  if (error) {
    return (
      <div style={{ padding: 40 }}>
        Error: {error} — <Link href="/">Back to store</Link>
      </div>
    );
  }
  if (!product) return <div style={{ padding: 40 }}>Loading product...</div>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <Link href="/">← Back to store</Link>
      <h1>{product.name}</h1>
      <div style={{ display: 'flex', gap: 40 }}>
        <div style={{ fontSize: 200, lineHeight: '200px' }}>{product.image || '📦'}</div>
        <div>
          <div id="price-big" style={{ fontWeight: 'bold' }}>${product.price}</div>
          <div>In stock: {product.stock}</div>
          <div>Category: {product.category}</div>
          <div style={{ border: '2px dashed hotpink', padding: 12, margin: '12px 0' }} dangerouslySetInnerHTML={{ __html: product.description }} />
          <div>
            Qty:{' '}
            <button onClick={() => changeQty(-1)}>-</button>
            <input value={qty} onChange={(e) => setQty(e.target.value)} style={{ width: 60, textAlign: 'center' }} />
            <button onClick={() => changeQty(1)}>+</button>
          </div>
          <button onClick={buyNow} style={{ padding: 12, fontSize: 16, marginTop: 8 }}>
            Buy Now
          </button>
        </div>
      </div>

      <h2>Reviews</h2>
      {reviews.map((r: any, i: number) => (
        <div key={i} style={{ border: '1px solid #ccc', padding: 8, margin: 8 }}>
          <b>{r.user}</b> — {'★'.repeat(Number(r.rating) || 5)}
          <div dangerouslySetInnerHTML={{ __html: r.text }} />
        </div>
      ))}
      <form onSubmit={submitReview} style={{ marginTop: 12 }}>
        <input value={reviewName} onChange={(e) => setReviewName(e.target.value)} placeholder="Your name" style={{ marginRight: 8 }} />
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} star{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>
        <br />
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Write a review..."
          rows={3}
          style={{ width: '100%', marginTop: 8 }}
        />
        <button type="submit">Submit review</button>
      </form>

      <h2>Related products</h2>
      {related.length === 0 && <div>No related products.</div>}
      <div>
        {related.map((p: any) => (
          <Link key={Math.random()} href={'/product/' + p.id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ border: '2px solid #333', padding: 8, margin: 4, display: 'inline-block', width: 160 }}>
              <div style={{ fontSize: 48, textAlign: 'center' }}>{p.image}</div>
              <div>{String(p.name).toLowerCase()}</div>
              <div>${p.price}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
