'use client';

import { useState, FormEvent } from 'react';
import Image from 'next/image';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
      } else {
        window.location.href = '/';
      }
    } catch {
      setError('Network error — please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--qp-paper, #FBF8F2)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        background: '#fff',
        border: '1px solid var(--qp-beige, #E8DDD0)',
        borderRadius: '12px',
        boxShadow: '0 4px 24px rgba(61,53,48,0.08)',
        padding: '2.5rem 2rem',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Image
            src="/assets/branding/quillmont-logo-horizontal.svg"
            alt="Quillmont Paper Co."
            width={180}
            height={48}
            style={{ objectFit: 'contain', marginBottom: '1.25rem' }}
          />
          <h1 style={{
            fontSize: '1.3rem',
            fontWeight: 700,
            color: 'var(--qp-charcoal, #3D3530)',
            margin: 0,
          }}>
            The Schrute Logistics
          </h1>
          <p style={{
            fontSize: '0.82rem',
            color: 'var(--qp-charcoal, #3D3530)',
            opacity: 0.6,
            margin: '0.3rem 0 0',
          }}>
            Quillmont Paper Co. — Operations Command Centre
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--qp-charcoal, #3D3530)',
              marginBottom: '0.35rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="your@quillmont.com"
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                border: '1.5px solid var(--qp-beige, #E8DDD0)',
                borderRadius: '7px',
                fontSize: '0.92rem',
                color: 'var(--qp-charcoal, #3D3530)',
                background: 'var(--qp-paper, #FBF8F2)',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--qp-green, #5E7D5A)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--qp-beige, #E8DDD0)'; }}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--qp-charcoal, #3D3530)',
              marginBottom: '0.35rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                border: '1.5px solid var(--qp-beige, #E8DDD0)',
                borderRadius: '7px',
                fontSize: '0.92rem',
                color: 'var(--qp-charcoal, #3D3530)',
                background: 'var(--qp-paper, #FBF8F2)',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--qp-green, #5E7D5A)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--qp-beige, #E8DDD0)'; }}
            />
          </div>

          {error && (
            <div style={{
              background: '#FEF2F2',
              border: '1px solid #FCA5A5',
              borderRadius: '6px',
              padding: '0.6rem 0.85rem',
              fontSize: '0.84rem',
              color: '#B91C1C',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              background: loading ? '#94A98E' : 'var(--qp-green, #5E7D5A)',
              color: '#fff',
              border: 'none',
              borderRadius: '7px',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
              marginTop: '0.25rem',
            }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div style={{
          marginTop: '2rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid var(--qp-beige, #E8DDD0)',
          textAlign: 'center',
        }}>
          <p style={{ fontSize: '0.74rem', color: '#888', margin: 0 }}>
            EXCEPTIONS 2026 — Sapient Scholars, Team 11
          </p>
          <p style={{ fontSize: '0.72rem', color: '#aaa', margin: '0.25rem 0 0' }}>
            Bears. Beets. Deliveries.
          </p>
        </div>
      </div>
    </div>
  );
}
