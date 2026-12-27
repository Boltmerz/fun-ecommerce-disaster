import React, { useState } from 'react';
import Link from 'next/link';
import { apiPost } from '../lib/api';

const s: React.CSSProperties = { padding: 10, width: '100%', marginBottom: 8, boxSizing: 'border-box' };

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [remember, setRemember] = useState(true);

  async function submit(e: any) {
    e.preventDefault();
    const res = await apiPost('/api/auth/login', { username: username, password: password });
    if (res && res.success) {
      localStorage.setItem('token', res.token);
      localStorage.setItem('username', res.user.username);
      localStorage.setItem('role', res.user.role);
      if (remember) {
        localStorage.setItem('password', password);
      }
      window.location.href = '/';
    } else {
      alert('Login failed: ' + (res && res.error));
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '40px auto' }}>
      <h1>Sign in</h1>
      <form onSubmit={submit}>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" style={s} />
        <input
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          style={s}
        />
        <label style={{ display: 'block' }}>
          <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> Show password
        </label>
        <label style={{ display: 'block' }}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me
        </label>
        <button type="submit" style={{ padding: 10, width: '100%' }}>
          Sign in
        </button>
      </form>
      <p>
        No account? <Link href="/register">Register</Link> — Forgot your password? Contact support.
      </p>
    </div>
  );
}
