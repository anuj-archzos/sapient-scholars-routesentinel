'use client';

import { useState, useRef, useEffect } from 'react';
import { useDevLens } from '@/lib/devlens/context';
import { getEntry } from '@/lib/devlens/registry';

interface Props {
  id: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
}

export default function Inspectable({ id, children, style, className, as: Tag = 'div' }: Props) {
  const { enabled, setActiveEntry } = useDevLens();
  const [hovered, setHovered] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const entry = enabled ? getEntry(id) : undefined;

  useEffect(() => {
    if (!enabled) setHovered(false);
  }, [enabled]);

  if (!enabled) {
    return (
      <div style={{ display: 'contents' }} className={className}>
        {children}
      </div>
    );
  }

  const handleMouseEnter = (e: React.MouseEvent) => {
    setHovered(true);
    setTooltipPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    setTooltipPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseLeave = () => setHovered(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveEntry(id);
    setHovered(false);
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        position: 'relative',
        display: 'contents',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div
        style={{
          position: 'relative',
          outline: hovered ? '2px solid rgba(94,125,90,0.7)' : '2px solid transparent',
          outlineOffset: 2,
          borderRadius: 4,
          transition: 'outline-color 0.15s',
          cursor: 'pointer',
        }}
      >
        {children}
      </div>

      {hovered && entry && (
        <div
          style={{
            position: 'fixed',
            left: Math.min(tooltipPos.x + 12, window.innerWidth - 280),
            top: Math.min(tooltipPos.y + 16, window.innerHeight - 100),
            zIndex: 99999,
            background: 'var(--qp-green-dark, #3F5A40)',
            color: '#fff',
            borderRadius: 8,
            padding: '0.6rem 0.9rem',
            maxWidth: 260,
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            pointerEvents: 'none',
            fontSize: '0.78rem',
            lineHeight: 1.5,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 3, fontSize: '0.82rem' }}>
            {entry.name}
          </div>
          <div style={{ opacity: 0.9 }}>{entry.shortDesc}</div>
          <div style={{ marginTop: 6, fontSize: '0.72rem', opacity: 0.7, fontStyle: 'italic' }}>
            Click to inspect engineering details →
          </div>
        </div>
      )}
    </div>
  );
}
