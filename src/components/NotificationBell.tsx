'use client';

import { useEffect, useState, useRef } from 'react';
import type { Notification } from '@/app/api/notifications/route';

const TYPE_COLORS = {
  delayed: '#C0392B',
  out_for_delivery: '#D4A017',
  delivered: '#5E7D5A',
  info: '#4A7FA5',
};

const TYPE_ICONS = {
  delayed: '!',
  out_for_delivery: '>',
  delivered: '✓',
  info: 'i',
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = () =>
      fetch('/api/notifications')
        .then(r => r.json())
        .then(d => {
          setNotifications(d.notifications ?? []);
          setUnread(d.unreadCount ?? 0);
        })
        .catch(() => {});
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const formatTime = (ts: string) => {
    try { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch { return ts; }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.4rem', position: 'relative', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'none')}
        title="Notifications"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unread > 0 && (
          <span style={{ position: 'absolute', top: 0, right: 0, background: '#C0392B', color: 'white', borderRadius: '50%', width: 16, height: 16, fontSize: '0.6rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #3F5A40' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 320, background: '#FBF8F2', border: '1px solid #D4C9B8', borderRadius: 10, boxShadow: '0 8px 32px rgba(63,90,64,0.15)', zIndex: 1000, overflow: 'hidden' }}>
          <div style={{ padding: '0.75rem 1rem', background: '#3F5A40', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Notifications</span>
            <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{unread} unread</span>
          </div>
          <div style={{ maxHeight: 380, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#6B5D52', fontSize: '0.85rem' }}>
                All quiet on the delivery front.
              </div>
            ) : notifications.map(n => (
              <div key={n.id} style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #EDE7DC', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', background: n.read ? 'transparent' : 'rgba(94,125,90,0.04)' }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: TYPE_COLORS[n.type] + '22', color: TYPE_COLORS[n.type], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', flexShrink: 0, fontWeight: 700 }}>
                  {TYPE_ICONS[n.type]}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.78rem', color: '#3F5A40', lineHeight: 1.4 }}>{n.message}</div>
                  <div style={{ fontSize: '0.7rem', color: '#B8A99A', marginTop: '0.2rem' }}>{formatTime(n.timestamp)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
