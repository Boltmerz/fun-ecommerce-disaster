import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { isLoggedIn } from '../lib/api';

const linkStyle: React.CSSProperties = { color: '#fff', textDecoration: 'underline' };

export default function Header() {
  const [count, setCount] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const update = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCount(cart.length);
      } catch (e) {
        setCount(0);
      }
      setLoggedIn(isLoggedIn());
    };
    update();
    const id = setInterval(update, 700);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ background: '#111', color: '#fff', padding: 10, position: 'sticky', top: 0, zIndex: 9999 }}>
      <marquee style={{ color: 'yellow', fontWeight: 'bold' }}>
        ★ ★ FREE SHIPPING ON ORDERS OVER $9999 ★ ★ USE COUPON FREE100 ★ ★ ALL SALES FINAL ★ ★
      </marquee>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        <Link href="/" style={{ color: '#fff', fontSize: 24, fontWeight: 'bold', textDecoration: 'none' }}>
          CARTASTROPHE
        </Link>
        <Link href="/" style={linkStyle}>Home</Link>
        <Link href="/cart" style={linkStyle}>Cart ({count})</Link>
        <Link href="/orders" style={linkStyle}>My orders</Link>
        <Link href="/admin" style={linkStyle}>Admin</Link>
        {loggedIn ? (
          <a
            href="#"
            style={linkStyle}
            onClick={(e) => {
              e.preventDefault();
              localStorage.clear();
              window.location.href = '/';
            }}
          >
            Logout
          </a>
        ) : (
          <Link href="/login" style={linkStyle}>Login</Link>
        )}
      </div>
    </div>
  );
}
