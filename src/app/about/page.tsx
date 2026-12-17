import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About — Quillmont Paper Co. · The Schrute Logistics',
  description: 'The story behind Quillmont Paper Co. and The Schrute Logistics operational platform.',
};

const DEPARTMENTS = [
  { name: 'Reception', icon: '/assets/icons/reception.svg', desc: 'Daily overview, welcome briefing, and team status.' },
  { name: 'Bullpen', icon: '/assets/icons/bullpen.svg', desc: 'The main workspace — active shipment table and operations.' },
  { name: "Manager's Office", icon: '/assets/icons/manager-office.svg', desc: 'Executive operations report and KPI summary.' },
  { name: 'Conference Room', icon: '/assets/icons/conference-room.svg', desc: 'Analytics panels, delivery rates, and route intelligence.' },
  { name: 'Warehouse', icon: '/assets/icons/warehouse.svg', desc: 'Physical stock overview and inventory management.' },
  { name: 'Stockroom', icon: '/assets/icons/warehouse.svg', desc: 'AI-powered inventory predictor and restock recommendations.' },
  { name: 'Dispatch', icon: '/assets/icons/dispatch.svg', desc: 'Shipment creation, dispatch operations, and vehicle management.' },
  { name: 'Live Tracking', icon: '/assets/icons/map-pin.svg', desc: 'Real-time vehicle positions and delivery progress on the map.' },
];

const PRINCIPLES = [
  {
    title: 'Efficiency is non-negotiable.',
    body: 'Every restock alert is calculated. Every route is logged. Dwight personally reviews each sub-optimal delivery path at 5:30 AM. This is not optional.',
  },
  {
    title: 'The bears get fed. The beets get delivered.',
    body: "Quillmont's mascot is a beet. Our delivery record is impeccable. If a shipment is late, it is because a lesser company handled it. We do not have lesser shipments.",
  },
  {
    title: 'Data first. Feelings never.',
    body: "Our inventory predictor doesn't feel — it calculates. If the system says you are 3.2 days from stockout, you are 3.2 days from stockout. Act accordingly.",
  },
];

export default function AboutPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--qp-paper, #FBF8F2)',
      fontFamily: 'var(--font-geist-sans, system-ui, sans-serif)',
      color: 'var(--qp-charcoal, #3D3530)',
    }}>
      {/* Header */}
      <header style={{
        background: 'var(--qp-green-dark, #3F5A40)',
        color: '#fff',
        padding: '0.85rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
      }}>
        <Link href="/" style={{ color: 'rgba(255,255,255,0.75)', textDecoration: 'none', fontSize: '0.82rem' }}>
          ← Operations Centre
        </Link>
        <span style={{ color: 'rgba(255,255,255,0.3)' }}>|</span>
        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>About Quillmont</span>
        <span style={{ marginLeft: 'auto' }}>
          <Link href="/team" style={{ color: 'rgba(255,255,255,0.75)', textDecoration: 'none', fontSize: '0.82rem' }}>
            War Room →
          </Link>
        </span>
      </header>

      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>

        {/* Logo + Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <Image
            src="/assets/branding/quillmont-logo-horizontal.svg"
            alt="Quillmont Paper Co."
            width={220}
            height={58}
            style={{ objectFit: 'contain', marginBottom: '1.25rem' }}
          />
          <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 0.5rem', letterSpacing: '-0.02em' }}>
            Quillmont Paper Co.
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#666', maxWidth: 540, margin: '0 auto', lineHeight: 1.6 }}>
            Scranton, Pennsylvania. Est. 1949. The finest paper products in the mid-Atlantic region.
            Possibly the world. Dwight would say definitely the world.
          </p>
        </div>

        {/* Our Business */}
        <section style={{ marginBottom: '2.5rem' }}>
          <div style={{
            background: '#fff',
            border: '1px solid var(--qp-beige, #E8DDD0)',
            borderRadius: '10px',
            padding: '2rem',
            boxShadow: '0 2px 12px rgba(61,53,48,0.05)',
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: 0, marginBottom: '1rem' }}>
              Our Business
            </h2>
            <p style={{ lineHeight: 1.75, color: '#555', marginBottom: '0.9rem' }}>
              Quillmont Paper Co. manufactures and distributes premium paper products to businesses,
              government agencies, and select private clients across the northeastern United States.
              Our Scranton branch operates as the regional logistics hub, managing inbound raw material
              shipments and outbound product delivery across seventeen active routes.
            </p>
            <p style={{ lineHeight: 1.75, color: '#555', margin: 0 }}>
              We produce A4 standard, A4 premium, legal pads, cardstock, envelopes, photo paper,
              recycled bond, and executive letterhead. Each product line serves a distinct market
              segment. Each segment is tracked. Every single one.
            </p>
          </div>
        </section>

        {/* The Problem */}
        <section style={{ marginBottom: '2.5rem' }}>
          <div style={{
            background: '#fff',
            border: '1px solid #FCA5A5',
            borderLeft: '4px solid #DC2626',
            borderRadius: '10px',
            padding: '2rem',
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: 0, marginBottom: '1rem', color: '#B91C1C' }}>
              The Problem (Before The Schrute Logistics)
            </h2>
            <ul style={{ lineHeight: 1.85, color: '#555', paddingLeft: '1.25rem', margin: 0 }}>
              <li>Shipments went missing between Scranton and Bangalore hubs with no audit trail.</li>
              <li>Inventory was managed via a whiteboard. The whiteboard was occasionally erased by Kevin.</li>
              <li>Restock orders were placed "when it felt right" — which was reliably after stockout.</li>
              <li>Vehicle positions were tracked by calling drivers on their personal cell phones.</li>
              <li>The delivery analytics report was produced in Excel by Ryan, who also deleted it twice.</li>
            </ul>
          </div>
        </section>

        {/* Departments */}
        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
            Our Departments
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '0.9rem',
          }}>
            {DEPARTMENTS.map(dept => (
              <div key={dept.name} style={{
                background: '#fff',
                border: '1px solid var(--qp-beige, #E8DDD0)',
                borderRadius: '8px',
                padding: '1.1rem 1.25rem',
                display: 'flex',
                gap: '0.9rem',
                alignItems: 'flex-start',
              }}>
                <div style={{
                  width: 36,
                  height: 36,
                  background: 'var(--qp-green, #5E7D5A)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <img src={dept.icon} alt="" style={{ width: 20, height: 20, filter: 'invert(1)' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{dept.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#777', lineHeight: 1.5 }}>{dept.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* The Schrute Logistics */}
        <section style={{ marginBottom: '2.5rem' }}>
          <div style={{
            background: 'var(--qp-green, #5E7D5A)',
            color: '#fff',
            borderRadius: '10px',
            padding: '2rem',
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: 0, marginBottom: '1rem' }}>
              The Schrute Logistics
            </h2>
            <p style={{ lineHeight: 1.75, opacity: 0.9, marginBottom: '0.9rem' }}>
              Built for EXCEPTIONS 2026 by Sapient Scholars (Team 11), The Schrute Logistics transforms
              Quillmont&apos;s operational chaos into a real-time intelligence platform. Every shipment
              is tracked, every stock level is monitored, and every restock decision is backed by
              30-day consumption data.
            </p>
            <p style={{ lineHeight: 1.75, opacity: 0.9, margin: 0 }}>
              Checkpoint 1 delivered full shipment tracking with live maps and delivery analytics.
              Checkpoint 2 added the Inventory Predictor — calculating daily consumption rates,
              reorder points, and stockout forecasts for every product in the Scranton warehouse.
            </p>
          </div>
        </section>

        {/* System Architecture */}
        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
            System Checkpoints
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{
              background: '#fff',
              border: '1px solid var(--qp-beige, #E8DDD0)',
              borderTop: '3px solid var(--qp-green, #5E7D5A)',
              borderRadius: '8px',
              padding: '1.5rem',
            }}>
              <div style={{ fontWeight: 700, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--qp-green, #5E7D5A)', marginBottom: '0.5rem' }}>
                Checkpoint 1
              </div>
              <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Shipment Tracking</div>
              <ul style={{ fontSize: '0.82rem', color: '#666', paddingLeft: '1.1rem', margin: 0, lineHeight: 1.75 }}>
                <li>Real-time shipment status lifecycle</li>
                <li>Vehicle assignment and tracking</li>
                <li>Live map with position simulation</li>
                <li>Delivery analytics and route reporting</li>
                <li>Notification system for status changes</li>
              </ul>
            </div>
            <div style={{
              background: '#fff',
              border: '1px solid var(--qp-beige, #E8DDD0)',
              borderTop: '3px solid #2563EB',
              borderRadius: '8px',
              padding: '1.5rem',
            }}>
              <div style={{ fontWeight: 700, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#2563EB', marginBottom: '0.5rem' }}>
                Checkpoint 2
              </div>
              <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Inventory Intelligence</div>
              <ul style={{ fontSize: '0.82rem', color: '#666', paddingLeft: '1.1rem', margin: 0, lineHeight: 1.75 }}>
                <li>8-product inventory across warehouse zones</li>
                <li>Reorder Point (ROP) forecasting algorithm</li>
                <li>Days-to-stockout calculation per SKU</li>
                <li>Automated restock recommendations</li>
                <li>Movement audit trail with consumption rates</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
            Company Philosophy
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {PRINCIPLES.map((p, i) => (
              <div key={i} style={{
                background: '#fff',
                border: '1px solid var(--qp-beige, #E8DDD0)',
                borderLeft: '3px solid var(--qp-green, #5E7D5A)',
                borderRadius: '8px',
                padding: '1.1rem 1.4rem',
              }}>
                <div style={{ fontWeight: 700, marginBottom: '0.4rem' }}>{p.title}</div>
                <div style={{ fontSize: '0.88rem', color: '#666', lineHeight: 1.65 }}>{p.body}</div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link
            href="/"
            style={{
              display: 'inline-block',
              background: 'var(--qp-green, #5E7D5A)',
              color: '#fff',
              padding: '0.85rem 2.5rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '1rem',
              letterSpacing: '0.01em',
            }}
          >
            Enter the Operations Centre
          </Link>
          <p style={{ fontSize: '0.78rem', color: '#aaa', marginTop: '1rem' }}>
            EXCEPTIONS 2026 — Sapient Scholars, Team 11
          </p>
        </div>
      </main>
    </div>
  );
}
