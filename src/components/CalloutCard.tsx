import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Cpu, Sparkles, X } from 'lucide-react';
import { Callout } from '../engine/types';

interface CalloutCardProps {
  callout: Callout;
  tourActive: boolean;
  tourIndex: number;
  tourTotal: number;
  onPrevTour: () => void;
  onNextTour: () => void;
  onClose: () => void;
}

export const CalloutCard: React.FC<CalloutCardProps> = ({
  callout,
  tourActive,
  tourIndex,
  tourTotal,
  onPrevTour,
  onNextTour,
  onClose,
}) => {
  const [depthMode, setDepthMode] = useState<'explorer' | 'engineering'>('explorer');

  return (
    <aside
      className="parchment-card animate-in"
      style={{
        position: 'fixed',
        left: 20,
        bottom: 20,
        width: 'min(405px, calc(100vw - 40px))',
        padding: '16px 18px',
        zIndex: 35,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'var(--accent-dark)',
              color: '#fbf7ee',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12.5,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {callout.number}
          </span>
          <div>
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.09em',
                color: 'var(--accent-amber)',
              }}
            >
              {tourActive ? `Guided Tour · Stop ${tourIndex + 1} of ${tourTotal}` : callout.category}
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 21,
                fontWeight: 700,
                lineHeight: 1.15,
                color: 'var(--ink)',
              }}
            >
              {callout.title}
            </h3>
          </div>
        </div>
        <button
          onClick={onClose}
          title="Close"
          style={{
            padding: 4,
            borderRadius: 6,
            color: 'var(--ink-muted)',
          }}
        >
          <X size={16} />
        </button>
      </div>

      <p
        style={{
          fontFamily: 'var(--font-serif)',
          fontStyle: 'italic',
          fontSize: 14.5,
          color: 'var(--ink-muted)',
          marginTop: 4,
        }}
      >
        {callout.subtitle}
      </p>

      {callout.engineeringNote && (
        <div
          className="segmented-control"
          style={{ marginTop: 10, borderRadius: 6, display: 'inline-flex' }}
        >
          <button
            className={depthMode === 'explorer' ? 'active' : ''}
            onClick={() => setDepthMode('explorer')}
            style={{ padding: '4px 10px', fontSize: 11.5 }}
          >
            Explorer
          </button>
          <button
            className={depthMode === 'engineering' ? 'active' : ''}
            onClick={() => setDepthMode('engineering')}
            style={{ padding: '4px 10px', fontSize: 11.5 }}
          >
            <Cpu size={12} />
            <span>Deep Engineering</span>
          </button>
        </div>
      )}

      {depthMode === 'engineering' && callout.engineeringNote ? (
        <div
          style={{
            marginTop: 10,
            padding: '10px 12px',
            borderRadius: 7,
            background: 'rgba(63, 106, 109, 0.09)',
            border: '1px solid rgba(63, 106, 109, 0.3)',
            fontFamily: 'var(--font-serif)',
            fontSize: 15,
            lineHeight: 1.46,
            color: 'var(--ink)',
          }}
        >
          {callout.engineeringNote}
        </div>
      ) : (
        <p
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 15.5,
            lineHeight: 1.48,
            color: 'var(--ink)',
            marginTop: 10,
          }}
        >
          {callout.description}
        </p>
      )}

      <div
        style={{
          marginTop: 12,
          padding: '9px 11px',
          borderRadius: 7,
          background: 'rgba(184, 115, 51, 0.09)',
          border: '1px solid rgba(184, 115, 51, 0.28)',
          display: 'flex',
          gap: 8,
          alignItems: 'flex-start',
        }}
      >
        <Sparkles size={14} style={{ color: 'var(--accent-amber)', marginTop: 2, flexShrink: 0 }} />
        <p style={{ fontSize: 12.5, lineHeight: 1.4, color: 'var(--ink)' }}>
          <strong>Did you know?</strong> {callout.funFact}
        </p>
      </div>

      {tourActive && (
        <div
          style={{
            marginTop: 14,
            paddingTop: 10,
            borderTop: '1px solid var(--border-ink)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button className="btn-parchment" onClick={onPrevTour} style={{ padding: '5px 10px' }}>
            <ChevronLeft size={14} />
            <span>Previous</span>
          </button>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 500 }}>
            {tourIndex + 1} / {tourTotal}
          </span>
          <button className="btn-parchment active" onClick={onNextTour} style={{ padding: '5px 12px' }}>
            <span>Next Stop</span>
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </aside>
  );
};
