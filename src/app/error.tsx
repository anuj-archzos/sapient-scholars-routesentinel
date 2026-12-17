'use client';

import { useEffect } from 'react';
import Image from 'next/image';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Schrute Logistics] Error:', error);
  }, [error]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--qp-paper, #FBF8F2)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)',
      color: 'var(--qp-charcoal, #3D3530)',
      textAlign: 'center',
    }}>
      <Image
        src="/assets/branding/quillmont-mark.svg"
        alt="Quillmont Paper Co."
        width={64}
        height={64}
        style={{ opacity: 0.2, marginBottom: '2rem' }}
      />

      <div style={{
        fontSize: '4rem',
        marginBottom: '0.5rem',
      }}>
        ⚠
      </div>

      <h1 style={{
        fontSize: '1.4rem',
        fontWeight: 700,
        margin: '0 0 0.75rem',
      }}>
        Dispatch Error
      </h1>

      <p style={{
        fontSize: '0.95rem',
        color: '#777',
        maxWidth: '400px',
        lineHeight: 1.65,
        marginBottom: '2rem',
      }}>
        Something went wrong in the operations centre.
        {error.digest && (
          <span style={{ display: 'block', marginTop: '0.5rem', fontSize: '0.78rem', fontFamily: 'monospace', color: '#aaa' }}>
            Error ID: {error.digest}
          </span>
        )}
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={reset}
          style={{
            background: 'var(--qp-green, #5E7D5A)',
            color: '#fff',
            padding: '0.65rem 1.5rem',
            borderRadius: '7px',
            border: 'none',
            fontWeight: 600,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          Try Again
        </button>
        <a
          href="/"
          style={{
            display: 'inline-block',
            background: '#fff',
            color: 'var(--qp-charcoal, #3D3530)',
            border: '1.5px solid var(--qp-beige, #E8DDD0)',
            padding: '0.65rem 1.5rem',
            borderRadius: '7px',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          Go Home
        </a>
      </div>
    </div>
  );
}
