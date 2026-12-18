'use client';

import { useState, useEffect, useCallback } from 'react';
import { Shipment, DashboardStats, Vehicle } from '@/types';
import StatsBar from './StatsBar';
import ShipmentTable from './ShipmentTable';
import ShipmentModal from './ShipmentModal';
import CreateShipmentModal from './CreateShipmentModal';
import LiveMap from './LiveMap';
import KpiCard from './KpiCard';
import RecentActivity from './RecentActivity';
import SearchFilterBar from './SearchFilterBar';
import AnalyticsPanel from './AnalyticsPanel';
import NotificationBell from './NotificationBell';
import LogoutButton from './LogoutButton';
import StockroomSection from './inventory/StockroomSection';
import SupplierSection from './suppliers/SupplierSection';
import SmartWarehouseSection from './warehouse/SmartWarehouseSection';
import RouteOptimizerSection from './routes/RouteOptimizerSection';
import Link from 'next/link';
import { useDevLens } from '@/lib/devlens/context';
import HackathonInsightPanel from './HackathonInsightPanel';
import DemoScenarioChooser from './DemoScenarioChooser';

type Section = 'reception' | 'bullpen' | 'manager' | 'conference' | 'warehouse' | 'dispatch' | 'tracking' | 'stockroom' | 'procurement' | 'smart_warehouse' | 'route_plan';

const NAV: { id: Section; label: string; icon: string; desc: string; emoji: string }[] = [
  { id: 'reception', label: 'Reception', icon: '/assets/icons/reception.svg', desc: 'Home & daily overview', emoji: '🏠' },
  { id: 'bullpen', label: 'Bullpen', icon: '/assets/icons/bullpen.svg', desc: 'Team workspace', emoji: '🗂️' },
  { id: 'manager', label: "Manager's Office", icon: '/assets/icons/manager-office.svg', desc: 'Operations report', emoji: '📋' },
  { id: 'conference', label: 'Conference Room', icon: '/assets/icons/conference-room.svg', desc: 'Analytics', emoji: '📊' },
  { id: 'warehouse', label: 'Warehouse', icon: '/assets/icons/warehouse.svg', desc: 'Inventory & stock', emoji: '🏭' },
  { id: 'stockroom', label: 'Stockroom', icon: '/assets/icons/warehouse.svg', desc: 'Inventory Predictor', emoji: '📦' },
  { id: 'dispatch', label: 'Dispatch', icon: '/assets/icons/dispatch.svg', desc: 'Shipment operations', emoji: '🚚' },
  { id: 'tracking', label: 'Live Tracking', icon: '/assets/icons/map-pin.svg', desc: 'Map & vehicles', emoji: '📍' },
  { id: 'procurement', label: 'Procurement', icon: '/assets/icons/clipboard.svg', desc: 'Supplier scorecards', emoji: '🏆' },
  { id: 'smart_warehouse', label: 'Smart Warehouse', icon: '/assets/icons/warehouse.svg', desc: 'Automated monitoring CP4', emoji: '🔬' },
  { id: 'route_plan', label: 'Route Planner', icon: '/assets/icons/route.svg', desc: 'Delivery route optimizer CP4', emoji: '🗺️' },
];

export default function Dashboard() {
  const { startTour } = useDevLens();
  const [section, setSection] = useState<Section>('reception');
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Listen for tour navigation events
  useEffect(() => {
    const handler = (e: Event) => {
      const section = (e as CustomEvent<{ section: string }>).detail.section;
      if (section) setSection(section as Section);
    };
    window.addEventListener('devlens:navigate', handler);
    return () => window.removeEventListener('devlens:navigate', handler);
  }, []);

  const fetchData = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search) params.set('search', search);
    const [s, st, v] = await Promise.all([
      fetch(`/api/shipments?${params}`).then(r => r.json()),
      fetch('/api/stats').then(r => r.json()),
      fetch('/api/vehicles').then(r => r.json()),
    ]);
    setShipments(s); setStats(st); setVehicles(v); setLoading(false);
  }, [statusFilter, search]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    const t = setInterval(fetchData, 10000);
    return () => clearInterval(t);
  }, [fetchData]);

  const handleStatusUpdate = async (id: string, status: string) => {
    await fetch(`/api/shipments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--qp-paper)' }}>
      <HackathonInsightPanel section={section} />
      <DemoScenarioChooser />
      {/* Header — two rows: brand bar + nav tab bar */}
      <header style={{ backgroundColor: 'var(--qp-green-dark)', color: 'white', position: 'sticky', top: 0, zIndex: 50 }}>
        {/* Row 1: Brand + utility actions */}
        <div className="max-w-screen-xl mx-auto flex items-center px-4 py-2.5 gap-3">
          <button
            onClick={() => setSection('reception')}
            style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}
            title="Go to Home"
          >
            <img src="/assets/branding/quillmont-logo-horizontal-dark.svg" alt="Quillmont Paper Co." style={{ height: 26 }} />
            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.08em', marginTop: 1 }}>
              THE SCHRUTE LOGISTICS · Bears. Beets. Deliveries.
            </span>
          </button>
          {/* Tour buttons */}
          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={() => startTour('cp1')}
              style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
                fontSize: 11, color: '#fff', cursor: 'pointer', fontWeight: 700,
                background: 'rgba(127,200,122,0.25)', border: '1px solid rgba(127,200,122,0.5)',
              }}
              title="Guided tour of Checkpoint 1"
            >
              CP1 Tour
            </button>
            <button
              onClick={() => startTour('cp2')}
              style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
                fontSize: 11, color: '#fff', cursor: 'pointer', fontWeight: 700,
                background: 'rgba(96,165,250,0.25)', border: '1px solid rgba(96,165,250,0.5)',
              }}
              title="Guided tour of Checkpoint 2"
            >
              CP2 Tour
            </button>
            <button
              onClick={() => startTour('cp3')}
              style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
                fontSize: 11, color: '#fff', cursor: 'pointer', fontWeight: 700,
                background: 'rgba(245,200,66,0.25)', border: '1px solid rgba(245,200,66,0.5)',
              }}
              title="Guided tour of Checkpoint 3"
            >
              CP3 Tour
            </button>
            <button
              onClick={() => startTour('cp4')}
              style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
                fontSize: 11, color: '#fff', cursor: 'pointer', fontWeight: 700,
                background: 'rgba(255,100,50,0.25)', border: '1px solid rgba(255,100,50,0.5)',
              }}
              title="Guided tour of Checkpoint 4"
            >
              CP4 Tour
            </button>
            <button
              onClick={() => startTour('platform')}
              style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
                fontSize: 11, color: '#fff', cursor: 'pointer', fontWeight: 700,
                background: 'rgba(233,69,96,0.3)', border: '1px solid rgba(233,69,96,0.6)',
              }}
              title="5 end-to-end use case walkthroughs for judges"
            >
              Demo Tour
            </button>
          </div>

          {/* Utility links — desktop */}
          <div className="hidden md:flex items-center gap-1">
            <Link href="/team" style={{
              display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
              fontSize: 12, color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontWeight: 500,
              background: 'rgba(255,255,255,0.08)',
              transition: 'background 0.15s',
            }}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              War Room
            </Link>
            <Link href="/about" style={{
              display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
              fontSize: 12, color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontWeight: 500,
              background: 'rgba(255,255,255,0.08)',
            }}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              About
            </Link>
            <Link href="/settings" data-tour="settings-link" style={{
              display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 6,
              fontSize: 12, color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontWeight: 500,
              background: 'rgba(255,255,255,0.08)',
            }}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              Settings
            </Link>
          </div>
          <div className="flex items-center gap-1.5">
            <span data-tour="notification-bell"><NotificationBell /></span>
            <span data-tour="logout-btn"><LogoutButton /></span>
          </div>
          {/* Mobile hamburger */}
          <button className="md:hidden text-white p-1" onClick={() => setMobileNavOpen(o => !o)}>
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><line x1="2" y1="5" x2="18" y2="5"/><line x1="2" y1="10" x2="18" y2="10"/><line x1="2" y1="15" x2="18" y2="15"/></svg>
          </button>
        </div>

        {/* Row 2: Section tab bar — desktop */}
        <div className="hidden md:block" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div data-tour="nav-tabs" className="max-w-screen-xl mx-auto flex items-center px-4 gap-0.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {NAV.map(n => (
              <button
                key={n.id}
                onClick={() => setSection(n.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '7px 14px',
                  fontSize: 12.5, fontWeight: section === n.id ? 700 : 400,
                  color: section === n.id ? 'white' : 'rgba(255,255,255,0.65)',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: section === n.id ? '2px solid #7FC87A' : '2px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  whiteSpace: 'nowrap',
                  borderRadius: 0,
                }}
              >
                <span style={{ fontSize: 14 }}>{n.emoji}</span>
                {n.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile nav dropdown */}
        {mobileNavOpen && (
          <div className="md:hidden" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#1A2B1A' }}>
            {NAV.map(n => (
              <button key={n.id} onClick={() => { setSection(n.id); setMobileNavOpen(false); }}
                className="flex items-center gap-3 w-full px-4 py-3 text-sm text-white"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', backgroundColor: section === n.id ? 'rgba(127,200,122,0.15)' : 'transparent' }}>
                <span style={{ fontSize: 18 }}>{n.emoji}</span>
                <div className="text-left">
                  <div style={{ fontWeight: section === n.id ? 700 : 500 }}>{n.label}</div>
                  <div style={{ opacity: 0.6, fontSize: 11 }}>{n.desc}</div>
                </div>
              </button>
            ))}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '0.5rem' }}>
              <Link href="/team" style={{ display: 'block', padding: '10px 12px', color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: 13 }} onClick={() => setMobileNavOpen(false)}>War Room →</Link>
              <Link href="/settings" style={{ display: 'block', padding: '10px 12px', color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: 13 }} onClick={() => setMobileNavOpen(false)}>Settings →</Link>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-screen-xl mx-auto px-4 py-6">
        {section === 'reception' && <ReceptionSection stats={stats} loading={loading} onNavigate={setSection} />}
        {section === 'bullpen' && <BullpenSection />}
        {section === 'manager' && <ManagerSection stats={stats} shipments={shipments} />}
        {section === 'conference' && <ConferenceSection stats={stats} shipments={shipments} />}
        {section === 'warehouse' && <WarehouseSection shipments={shipments} />}
        {section === 'dispatch' && (
          <DispatchSection
            shipments={shipments} vehicles={vehicles} stats={stats}
            search={search} setSearch={setSearch}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            loading={loading}
            onSelect={setSelectedShipment}
            onStatusUpdate={handleStatusUpdate}
            onNewShipment={() => setShowCreate(true)}
            onRefresh={fetchData}
          />
        )}
        {section === 'tracking' && <LiveMap shipments={shipments} vehicles={vehicles} onSelectShipment={setSelectedShipment} />}
        {section === 'stockroom' && <StockroomSection />}
        {section === 'procurement' && <SupplierSection />}
        {section === 'smart_warehouse' && <SmartWarehouseSection onNavigateToProcurement={() => setSection('procurement')} />}
        {section === 'route_plan' && <RouteOptimizerSection />}
      </main>

      {selectedShipment && (
        <ShipmentModal
          shipmentId={selectedShipment.id}
          onClose={() => setSelectedShipment(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
      {showCreate && (
        <CreateShipmentModal
          vehicles={vehicles}
          onClose={() => setShowCreate(false)}
          onCreate={() => { setShowCreate(false); fetchData(); }}
        />
      )}
    </div>
  );
}

/* ── RECEPTION ── */
function ReceptionSection({ stats, loading, onNavigate }: { stats: DashboardStats | null; loading: boolean; onNavigate: (s: Section) => void }) {
  return (
    <div>
      <div className="qp-card overflow-hidden mb-6">
        <img src="/assets/backgrounds/branch-exterior-hero.svg" alt="Quillmont Scranton Branch" className="scene-hero" style={{ maxHeight: 260, width: '100%', objectFit: 'cover' }} />
        <div className="p-6">
          <h1 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 26, color: 'var(--qp-green-dark)', marginBottom: 4 }}>
            Welcome to Quillmont Paper Co.
          </h1>
          <p style={{ color: 'var(--qp-charcoal-2)', fontSize: 14 }}>Quillmont Paper Co. — Scranton Branch · <strong>The Schrute Logistics</strong></p>
          <p style={{ color: 'var(--qp-charcoal-2)', fontSize: 12, marginTop: 2, fontStyle: 'italic' }}>Bears. Beets. Deliveries.</p>
        </div>
      </div>

      {stats && !loading && (
        <>
          <div data-tour="kpi-cards" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
            <KpiCard value={stats.total ?? 0} label="Total Shipments" icon="/assets/icons/clipboard.svg" color="var(--qp-charcoal)" />
            <KpiCard value={stats.active ?? 0} label="Active" icon="/assets/icons/truck.svg" color="var(--qp-blue)" trend="neutral" />
            <KpiCard value={stats.in_transit ?? 0} label="In Transit" icon="/assets/icons/route.svg" color="var(--qp-mustard)" trend="up" />
            <KpiCard value={stats.delivered ?? 0} label="Delivered" icon="/assets/icons/delivered.svg" color="var(--qp-green)" trend="up" />
            <KpiCard value={stats.delayed ?? 0} label="Delayed" icon="/assets/icons/delay.svg" color="var(--qp-red)" trend={(stats.delayed ?? 0) > 0 ? 'down' : 'neutral'} />
            <KpiCard value={stats.vehicles_active ?? 0} label="Vehicles Out" icon="/assets/icons/van.svg" color="var(--qp-wood)" />
          </div>
          {(stats as any).recent && (stats as any).recent.length > 0 && (
            <div className="qp-card mb-6 p-5">
              <h3 style={{ fontWeight: 600, fontSize: 14, color: 'var(--qp-charcoal)', marginBottom: 10 }}>Recent Activity</h3>
              <RecentActivity items={(stats as any).recent} />
            </div>
          )}
        </>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {NAV.slice(1).map(n => (
          <button key={n.id} onClick={() => onNavigate(n.id as Section)}
            className="qp-card p-4 flex items-center gap-4 text-left hover:shadow-md transition-shadow w-full">
            <div style={{ width: 48, height: 48, borderRadius: 10, backgroundColor: 'var(--qp-green-wash)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <img src={n.icon} alt="" style={{ width: 24, height: 24 }} />
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--qp-charcoal)' }}>{n.label}</div>
              <div style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{n.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── BULLPEN ── */
const STAFF = [
  { name: 'Michael Scott', role: 'Regional Manager', avatar: '/assets/office/bullpen/avatars/regional-manager.svg' },
  { name: 'Dwight Schrute', role: 'Asst. Regional Manager', avatar: '/assets/office/bullpen/avatars/assistant-manager.svg' },
  { name: 'Pam Beesly', role: 'Receptionist', avatar: '/assets/office/bullpen/avatars/receptionist.svg' },
  { name: 'Jim Halpert', role: 'Sales Representative', avatar: '/assets/office/bullpen/avatars/sales-rep.svg' },
  { name: 'Darryl Philbin', role: 'Warehouse Manager', avatar: '/assets/office/bullpen/avatars/warehouse-manager.svg' },
  { name: 'Ryan Howard', role: 'Logistics Coordinator', avatar: '/assets/office/bullpen/avatars/logistics-coordinator.svg' },
];

function BullpenSection() {
  return (
    <div>
      <div className="qp-card overflow-hidden mb-6">
        <img src="/assets/office/bullpen/bullpen-open-plan-desks.svg" alt="Office Bullpen" className="scene-hero" />
        <div className="p-4" style={{ borderTop: '1px solid var(--qp-beige-2)' }}>
          <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 20, color: 'var(--qp-green-dark)' }}>Scranton Office — Team Directory</h2>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAFF.map(s => (
          <div key={s.name} className="qp-card p-4 text-center">
            <img src={s.avatar} alt={s.role} style={{ width: 72, height: 72, margin: '0 auto 12px', display: 'block' }} />
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--qp-charcoal)' }}>{s.name}</div>
            <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{s.role}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 qp-card overflow-hidden">
        <img src="/assets/office/bullpen/notice-board.svg" alt="Notice Board" style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto' }} />
      </div>
    </div>
  );
}

/* ── MANAGER ── */
function ManagerSection({ stats, shipments }: { stats: DashboardStats | null; shipments: Shipment[] }) {
  const urgent = shipments.filter(s => s.priority === 'urgent' || s.priority === 'high');
  return (
    <div>
      <div className="qp-card overflow-hidden mb-6">
        <img src="/assets/office/manager-office/regional-manager-office.svg" alt="Manager's Office" className="scene-hero" />
        <div className="p-4"><h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 20, color: 'var(--qp-green-dark)' }}>Daily Operations Report</h2></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="qp-card p-5">
          <h3 style={{ fontWeight: 600, color: 'var(--qp-charcoal)', marginBottom: 12 }}>Today&apos;s Summary</h3>
          {stats ? (
            <table style={{ width: '100%', fontSize: 14 }}>
              <tbody>
                {[['Total Shipments', stats.total], ['Active', stats.active], ['In Transit', stats.in_transit], ['Delivered Today', stats.delivered], ['Delayed', stats.delayed], ['Vehicles Out', stats.vehicles_active]].map(([k, v]) => (
                  <tr key={k as string} style={{ borderBottom: '1px solid var(--qp-beige)' }}>
                    <td style={{ padding: '6px 0', color: 'var(--qp-charcoal-2)' }}>{k}</td>
                    <td style={{ padding: '6px 0', fontWeight: 700, textAlign: 'right' }}>{v as number}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p style={{ color: 'var(--qp-charcoal-2)' }}>Loading...</p>}
        </div>
        <div className="qp-card p-5">
          <h3 style={{ fontWeight: 600, color: 'var(--qp-charcoal)', marginBottom: 12 }}>High Priority Shipments</h3>
          {urgent.length === 0 ? (
            <p style={{ color: 'var(--qp-charcoal-2)', fontSize: 14 }}>No urgent shipments. All good, Michael.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {urgent.slice(0, 5).map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--qp-beige)', fontSize: 13 }}>
                  <div>
                    <span style={{ fontFamily: 'var(--qp-font-mono)', color: 'var(--qp-blue)', fontSize: 12 }}>{s.tracking_number}</span>
                    <span style={{ marginLeft: 8, color: 'var(--qp-charcoal)' }}>{s.product}</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4, backgroundColor: s.priority === 'urgent' ? 'var(--qp-red)' : 'var(--qp-mustard)', color: 'white' }}>{s.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── CONFERENCE ── */
function ConferenceSection({ stats, shipments }: { stats: DashboardStats | null; shipments: Shipment[] }) {
  const byStatus: Record<string, number> = {};
  shipments.forEach(s => { byStatus[s.status] = (byStatus[s.status] || 0) + 1; });
  return (
    <div>
      <div className="qp-card overflow-hidden mb-6">
        <img src="/assets/office/conference-room/conference-room-whiteboard.svg" alt="Conference Room" className="scene-hero" />
        <div className="p-4"><h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 20, color: 'var(--qp-green-dark)' }}>Conference Room — Performance Analytics</h2></div>
      </div>
      <AnalyticsPanel />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="qp-card p-5">
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Shipments by Status</h3>
          {Object.entries(byStatus).map(([status, count]) => {
            const pct = stats?.total ? Math.round((count / stats.total) * 100) : 0;
            return (
              <div key={status} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 3 }}>
                  <span style={{ textTransform: 'capitalize' }}>{status.replace(/_/g, ' ')}</span>
                  <span style={{ fontWeight: 600 }}>{count}</span>
                </div>
                <div style={{ height: 6, backgroundColor: 'var(--qp-beige-2)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, backgroundColor: 'var(--qp-green)', borderRadius: 3, transition: 'width 0.5s' }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="qp-card p-5">
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>On-Time Performance</h3>
          {stats ? (
            <div style={{ textAlign: 'center', paddingTop: 16 }}>
              <div style={{ fontSize: 48, fontWeight: 700, color: 'var(--qp-green)' }}>
                {stats.total > 0 ? Math.round(((stats.total - stats.delayed) / stats.total) * 100) : 100}%
              </div>
              <div style={{ color: 'var(--qp-charcoal-2)', fontSize: 13, marginTop: 4 }}>Shipments on time</div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 24 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--qp-green)' }}>{stats.delivered}</div>
                  <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>Delivered</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--qp-red)' }}>{stats.delayed}</div>
                  <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>Delayed</div>
                </div>
              </div>
            </div>
          ) : <p>Loading...</p>}
        </div>
      </div>
    </div>
  );
}

/* ── WAREHOUSE ── */
function WarehouseSection({ shipments }: { shipments: Shipment[] }) {
  const products = shipments.reduce((acc, s) => {
    if (!acc[s.product]) acc[s.product] = { qty: 0, count: 0 };
    acc[s.product].qty += s.quantity;
    acc[s.product].count += 1;
    return acc;
  }, {} as Record<string, { qty: number; count: number }>);

  return (
    <div>
      <div className="qp-card overflow-hidden mb-6">
        <img src="/assets/office/warehouse/warehouse-paper-racks.svg" alt="Warehouse" className="scene-hero" />
        <div className="p-4"><h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 20, color: 'var(--qp-green-dark)' }}>Warehouse — Paper Inventory</h2></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="qp-card p-5">
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Stock in Transit</h3>
          {Object.entries(products).map(([prod, data]) => (
            <div key={prod} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--qp-beige)', fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <img src="/assets/icons/paper-ream.svg" alt="" style={{ width: 20, height: 20, opacity: 0.7 }} />
                <span style={{ color: 'var(--qp-charcoal)' }}>{prod}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700 }}>{data.qty.toLocaleString()} units</div>
                <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>{data.count} shipment{data.count !== 1 ? 's' : ''}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="qp-card p-5 flex flex-col items-center justify-center gap-4">
          <img src="/assets/logistics/paper-boxes/ream-shelf-stack.svg" alt="Paper stock" style={{ width: 180 }} />
          <img src="/assets/logistics/packaging/pallet-shrink-wrapped.svg" alt="Pallets ready" style={{ width: 160 }} />
          <p style={{ fontSize: 13, color: 'var(--qp-charcoal-2)', textAlign: 'center' }}>All pallets staged for dispatch</p>
        </div>
      </div>
    </div>
  );
}

/* ── DISPATCH ── */
function DispatchSection({ shipments, vehicles, stats, search, setSearch, statusFilter, setStatusFilter, loading, onSelect, onStatusUpdate, onNewShipment, onRefresh }: {
  shipments: Shipment[]; vehicles: Vehicle[]; stats: DashboardStats | null;
  search: string; setSearch: (s: string) => void;
  statusFilter: string; setStatusFilter: (s: string) => void;
  loading: boolean;
  onSelect: (s: Shipment) => void;
  onStatusUpdate: (id: string, status: string) => void;
  onNewShipment: () => void;
  onRefresh: () => void;
}) {
  return (
    <div>
      <div className="qp-card overflow-hidden mb-6">
        <img src="/assets/logistics/delivery/loading-dock-dispatch.svg" alt="Loading Dock" className="scene-hero" />
        <div className="p-4 flex items-center justify-between flex-wrap gap-3" style={{ borderTop: '1px solid var(--qp-beige-2)' }}>
          <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 20, color: 'var(--qp-green-dark)' }}>Dispatch — Shipment Operations</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onRefresh} style={{ padding: '6px 14px', fontSize: 13, border: '1px solid var(--qp-beige-2)', borderRadius: 6, backgroundColor: 'white', cursor: 'pointer' }}>Refresh</button>
            <button onClick={onNewShipment} style={{ padding: '6px 14px', fontSize: 13, backgroundColor: 'var(--qp-green)', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>+ New Shipment</button>
          </div>
        </div>
      </div>
      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onClear={() => { setSearch(''); setStatusFilter('all'); }}
        totalResults={shipments.length}
      />
      {loading ? <p style={{ textAlign: 'center', color: 'var(--qp-charcoal-2)', padding: 32 }}>Loading shipments...</p>
        : <div data-tour="shipment-table"><ShipmentTable shipments={shipments} onSelect={onSelect} onStatusUpdate={onStatusUpdate} /></div>}
    </div>
  );
}
