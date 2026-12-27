import React, { useState } from 'react';
import Link from 'next/link';
import { apiPost } from '../lib/api';

const s: React.CSSProperties = { padding: 10, width: '100%', marginBottom: 8, boxSizing: 'border-box' };

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('customer');

  async function submit(e: any) {
    e.preventDefault();
    const res = await apiPost('/api/auth/register', { username: username, password: password, email: email, role: role });
    if (res && res.success) {
      localStorage.setItem('token', res.token);
      localStorage.setItem('username', res.user.username);
      localStorage.setItem('role', res.user.role);
      localStorage.setItem('password', password);
      window.location.href = '/';
    } else {
      alert('Registration failed: ' + (res && res.error));
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '40px auto' }}>
      <h1>Create account</h1>
      <form onSubmit={submit}>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" style={s} />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" style={s} />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={s} />
        <select value={role} onChange={(e) => setRole(e.target.value)} style={s}>
          <option value="customer">Customer</option>
          <option value="admin">Administrator</option>
        </select>
        <button type="submit" style={{ padding: 10, width: '100%' }}>
          Create account
        </button>
      </form>
      <p>
        <Link href="/login">Back to sign in</Link>
      </p>
    </div>
  );
}
