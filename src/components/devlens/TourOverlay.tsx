'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useDevLens } from '@/lib/devlens/context';
import { TOURS } from '@/lib/devlens/tours';

function NavigateEvent({ section }: { section: string }) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent('devlens:navigate', { detail: { section } }));
  };
  return (
    <button
      onClick={handleClick}
      style={{
        marginTop: 8,
        padding: '5px 14px',
        borderRadius: 6,
        border: '1px solid rgba(255,255,255,0.3)',
        background: 'rgba(255,255,255,0.12)',
        color: '#fff',
        fontSize: 12,
        cursor: 'pointer',
        fontWeight: 600,
      }}
    >
      Navigate there →
    </button>
  );
}

export default function TourOverlay() {
  const { tourMode, tourStep, nextTourStep, prevTourStep, endTour } = useDevLens();
  const [spotRect, setSpotRect] = useState<DOMRect | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const tour = tourMode ? TOURS[tourMode] : null;
  const step = tour ? tour.steps[tourStep] : null;

  const updateRect = useCallback(() => {
    if (!step?.targetSelector) {
      setSpotRect(null);
      return;
    }
    const el = document.querySelector(step.targetSelector);
    if (el) {
      const rect = el.getBoundingClientRect();
      setSpotRect(rect);
    } else {
      setSpotRect(null);
    }
  }, [step]);

  useEffect(() => {
    updateRect();
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(updateRect, 300);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [updateRect]);

  useEffect(() => {
    if (!step?.navigateTo) return;
    const t = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('devlens:navigate', { detail: { section: step.navigateTo } }));
    }, 150);
    return () => clearTimeout(t);
  }, [step?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') nextTourStep();
      if (e.key === 'ArrowLeft') prevTourStep();
      if (e.key === 'Escape') endTour();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nextTourStep, prevTourStep, endTour]);

  if (!tour || !step) return null;

  const isCenter = step.position === 'center' || !spotRect;
  const PAD = 12;

  const cardW = 400;
  const cardH = 240;

  let cardStyle: React.CSSProperties = {
    position: 'fixed',
    width: cardW,
    background: tour.color,
    color: '#fff',
    borderRadius: 14,
    padding: '20px 22px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
    zIndex: 10001,
    fontFamily: 'inherit',
  };

  if (isCenter) {
    cardStyle = {
      ...cardStyle,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    };
  } else if (spotRect) {
    const below = spotRect.bottom + PAD + cardH < window.innerHeight;
    if (below) {
      cardStyle.top = spotRect.bottom + PAD;
    } else {
      cardStyle.top = Math.max(8, spotRect.top - cardH - PAD);
    }
    const centeredLeft = spotRect.left + spotRect.width / 2 - cardW / 2;
    cardStyle.left = Math.max(8, Math.min(centeredLeft, window.innerWidth - cardW - 8));
  }

  const totalSteps = tour.steps.length;
  const progress = ((tourStep + 1) / totalSteps) * 100;

  return (
    <>
      {/* Dark overlay */}
      <div
        style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(0,0,0,0.6)',
          pointerEvents: 'none',
        }}
      />

      {/* Spotlight highlight box */}
      {spotRect && (
        <div
          style={{
            position: 'fixed',
            top: spotRect.top - 4,
            left: spotRect.left - 4,
            width: spotRect.width + 8,
            height: spotRect.height + 8,
            borderRadius: 8,
            border: `2px solid ${tour.accent}`,
            boxShadow: `0 0 0 4px ${tour.accent}33, 0 0 20px ${tour.accent}66`,
            zIndex: 10000,
            pointerEvents: 'none',
            transition: 'all 0.2s ease',
          }}
        />
      )}

      {/* Step card */}
      <div style={cardStyle}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{
            background: tour.accent,
            color: '#000',
            fontSize: 10,
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: 4,
            letterSpacing: '0.08em',
          }}>
            {tour.badge} · {tourStep + 1}/{totalSteps}
          </span>
          <button
            onClick={endTour}
            style={{
              background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)',
              cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 0,
            }}
          >×</button>
        </div>

        {/* Progress bar */}
        <div style={{ height: 2, background: 'rgba(255,255,255,0.15)', borderRadius: 2, marginBottom: 14 }}>
          <div style={{
            height: '100%',
            width: `${progress}%`,
            background: tour.accent,
            borderRadius: 2,
            transition: 'width 0.3s ease',
          }} />
        </div>

        {/* Title */}
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, lineHeight: 1.3 }}>
          {step.title}
        </div>

        {/* Body */}
        <div style={{ fontSize: 12.5, lineHeight: 1.6, opacity: 0.9, marginBottom: step.subtext ? 8 : 0 }}>
          {step.body}
        </div>

        {/* Subtext */}
        {step.subtext && (
          <div style={{
            fontSize: 11, lineHeight: 1.5, opacity: 0.65,
            borderTop: '1px solid rgba(255,255,255,0.15)',
            paddingTop: 8, marginTop: 4,
            fontFamily: 'monospace',
          }}>
            {step.subtext}
          </div>
        )}

        {/* Navigate button */}
        {step.navigateTo && <NavigateEvent section={step.navigateTo} />}

        {/* Footer nav */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 14, paddingTop: 12,
          borderTop: '1px solid rgba(255,255,255,0.15)',
        }}>
          <button
            onClick={prevTourStep}
            disabled={tourStep === 0}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              color: tourStep === 0 ? 'rgba(255,255,255,0.3)' : '#fff',
              borderRadius: 6, padding: '6px 14px',
              fontSize: 12, cursor: tourStep === 0 ? 'default' : 'pointer',
              fontWeight: 500,
            }}
          >
            ← Back
          </button>

          <div style={{ display: 'flex', gap: 4 }}>
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span key={i} style={{
                width: i === tourStep ? 16 : 6,
                height: 6,
                borderRadius: 3,
                background: i === tourStep ? tour.accent : 'rgba(255,255,255,0.3)',
                display: 'inline-block',
                transition: 'width 0.2s ease',
              }} />
            ))}
          </div>

          <button
            onClick={nextTourStep}
            style={{
              background: tour.accent,
              border: 'none',
              color: '#000',
              borderRadius: 6, padding: '6px 16px',
              fontSize: 12, cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            {tourStep === totalSteps - 1 ? 'Done' : 'Next →'}
          </button>
        </div>
      </div>
    </>
  );
}
