'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function DevUltraLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/dev-ultra/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        router.refresh();
      } else {
        setError(data.error ?? 'Invalid password');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#1e1e1e',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Courier New', Courier, monospace",
    }}>
      <div style={{
        background: '#252526',
        border: '1px solid #3c3c3c',
        borderRadius: '6px',
        padding: '2.5rem 3rem',
        width: '100%',
        maxWidth: '380px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            fontSize: '0.65rem',
            letterSpacing: '0.3em',
            color: '#4ec94e',
            textTransform: 'uppercase',
            fontWeight: 700,
            marginBottom: '0.5rem',
          }}>
            DEV-ULTRA
          </div>
          <div style={{ fontSize: '0.8rem', color: '#858585' }}>
            Engineering workspace — restricted access
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.75rem',
              color: '#cccccc',
              marginBottom: '0.4rem',
              letterSpacing: '0.05em',
            }}>
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoFocus
              style={{
                width: '100%',
                background: '#1e1e1e',
                border: `1px solid ${error ? '#f44747' : '#3c3c3c'}`,
                borderRadius: '3px',
                color: '#d4d4d4',
                fontFamily: "'Courier New', Courier, monospace",
                fontSize: '0.9rem',
                padding: '0.6rem 0.75rem',
                outline: 'none',
              }}
              placeholder="Enter workspace password"
            />
          </div>

          {error && (
            <div style={{
              fontSize: '0.75rem',
              color: '#f44747',
              marginBottom: '1rem',
              padding: '0.4rem 0.5rem',
              background: 'rgba(244,71,71,0.1)',
              borderRadius: '3px',
              border: '1px solid rgba(244,71,71,0.2)',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            style={{
              width: '100%',
              background: loading || !password ? '#2d4a2d' : '#3c5e3c',
              border: 'none',
              borderRadius: '3px',
              color: loading || !password ? '#5a7a5a' : '#4ec94e',
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: '0.8rem',
              letterSpacing: '0.1em',
              fontWeight: 700,
              padding: '0.65rem',
              cursor: loading || !password ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
            }}
          >
            {loading ? 'AUTHENTICATING...' : 'UNLOCK WORKSPACE'}
          </button>
        </form>

        <div style={{
          marginTop: '1.5rem',
          borderTop: '1px solid #3c3c3c',
          paddingTop: '1rem',
          fontSize: '0.7rem',
          color: '#585858',
          textAlign: 'center',
        }}>
          Sapient Scholars · Team 11 · EXCEPTIONS 2026
        </div>
      </div>
    </div>
  );
}
