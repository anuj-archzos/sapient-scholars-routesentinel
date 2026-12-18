'use client';
import { useState } from 'react';
import { useDevLens } from '@/lib/devlens/context';

const SCENARIOS = [
  {
    num: 1,
    title: 'Morning Dispatch Check',
    role: 'dispatch_manager',
    icon: '🚚',
    color: '#16A34A',
    summary: 'Real-time KPIs, delayed shipment filter, lifecycle timeline',
    tourStep: 'demo-s1-intro',
  },
  {
    num: 2,
    title: 'Inventory Shortage Response',
    role: 'inventory_manager',
    icon: '📦',
    color: '#2563EB',
    summary: 'Smart Warehouse alerts → Stockroom forecast → Approve restock',
    tourStep: 'demo-s2-intro',
  },
  {
    num: 3,
    title: 'Route Optimization',
    role: 'dispatch_manager',
    icon: '🗺️',
    color: '#7C3AED',
    summary: 'Select stops → Nearest-Neighbour TSP → Distance savings',
    tourStep: 'demo-s3-intro',
  },
  {
    num: 4,
    title: 'Supplier Intelligence',
    role: 'inventory_manager',
    icon: '📊',
    color: '#D97706',
    summary: 'Scorecard tiers → Bayesian scoring → Detail drawer verdict',
    tourStep: 'demo-s4-intro',
  },
  {
    num: 5,
    title: 'End-of-Day Analytics',
    role: 'super_admin',
    icon: '📈',
    color: '#DC2626',
    summary: 'Conference analytics → Notifications → DevLens inspection',
    tourStep: 'demo-s5-intro',
  },
];

export default function DemoScenarioChooser() {
  const [open, setOpen] = useState(false);
  const { startTour } = useDevLens();

  const launch = (stepId: string) => {
    startTour('platform', stepId);
    setOpen(false);
  };

  return (
    <>
      {/* Trigger button — bottom right */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: 20, right: 20, zIndex: 1000,
          background: 'linear-gradient(135deg, #E94560 0%, #C0392B 100%)',
          color: '#fff', border: 'none', borderRadius: 10,
          padding: '10px 16px', fontSize: 12, fontWeight: 800,
          cursor: 'pointer', boxShadow: '0 4px 16px rgba(233,69,96,0.4)',
          display: 'flex', alignItems: 'center', gap: 7,
          transition: 'transform 0.15s',
          letterSpacing: 0.5,
        }}
        title="Demo Scenarios — 5 guided use-case walkthroughs"
      >
        <span style={{ fontSize: 16 }}>▶</span>
        {open ? 'Close Demos' : '5 Demo Scenarios'}
      </button>

      {/* Scenario chooser popup */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 68, right: 20, zIndex: 999,
          background: '#fff', borderRadius: 12,
          boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
          border: '1px solid #E5E7EB',
          width: 320, overflow: 'hidden',
        }}>
          <div style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)', padding: '14px 16px' }}>
            <div style={{ color: '#E94560', fontSize: 10, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 2 }}>Demo Scenarios</div>
            <div style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>Choose a guided walkthrough</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 2 }}>Launches the Demo Tour at the selected scenario</div>
          </div>
          <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {SCENARIOS.map(s => (
              <button
                key={s.num}
                onClick={() => launch(s.tourStep)}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
                  background: '#F9FAFB', border: '1px solid #E5E7EB',
                  borderLeft: `3px solid ${s.color}`,
                  borderRadius: 7, cursor: 'pointer', textAlign: 'left',
                  transition: 'background 0.1s',
                  width: '100%',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#F0FDF4')}
                onMouseLeave={e => (e.currentTarget.style.background = '#F9FAFB')}
              >
                <div style={{ fontSize: 20, flexShrink: 0, lineHeight: 1.2 }}>{s.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{ background: s.color, color: '#fff', fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 3 }}>{s.num}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#1F2937' }}>{s.title}</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#6B7280', lineHeight: 1.4 }}>{s.summary}</div>
                  <div style={{ fontSize: 9, color: s.color, fontWeight: 600, marginTop: 2, fontFamily: 'monospace' }}>{s.role}</div>
                </div>
              </button>
            ))}
          </div>
          <div style={{ padding: '8px 16px 12px', textAlign: 'center', fontSize: 10, color: '#9CA3AF', borderTop: '1px solid #F3F4F6' }}>
            Tip: Use the Demo Tour button in the header for the full guided tour
          </div>
        </div>
      )}
    </>
  );
}
