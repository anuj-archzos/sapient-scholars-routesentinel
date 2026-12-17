import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: '404 — Page Not Found · The Schrute Logistics',
};

export default function NotFound() {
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
        style={{ opacity: 0.25, marginBottom: '2rem' }}
      />

      <div style={{
        fontSize: '5rem',
        fontWeight: 800,
        lineHeight: 1,
        color: 'var(--qp-green-dark, #3F5A40)',
        letterSpacing: '-0.04em',
        marginBottom: '0.5rem',
      }}>
        404
      </div>

      <h1 style={{
        fontSize: '1.4rem',
        fontWeight: 700,
        margin: '0 0 0.75rem',
      }}>
        Shipment Not Found
      </h1>

      <p style={{
        fontSize: '0.95rem',
        color: '#777',
        maxWidth: '380px',
        lineHeight: 1.65,
        marginBottom: '2rem',
      }}>
        This route doesn&apos;t exist in our system. It may have been misrouted,
        delivered to the wrong branch, or possibly Kevin ate it.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          href="/"
          style={{
            display: 'inline-block',
            background: 'var(--qp-green, #5E7D5A)',
            color: '#fff',
            padding: '0.65rem 1.5rem',
            borderRadius: '7px',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          Return to Operations Centre
        </Link>
        <Link
          href="/about"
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
          About Quillmont
        </Link>
      </div>

      <p style={{
        marginTop: '3rem',
        fontSize: '0.76rem',
        color: '#bbb',
      }}>
        EXCEPTIONS 2026 — Sapient Scholars, Team 11
      </p>
    </div>
  );
}
