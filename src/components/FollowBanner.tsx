import React from 'react';
import { Eye, SkipForward, X } from 'lucide-react';
import { Person } from '../engine/types';

interface FollowBannerProps {
  person: Person;
  onNextPerson: () => void;
  onStopFollowing: () => void;
}

export const FollowBanner: React.FC<FollowBannerProps> = ({
  person,
  onNextPerson,
  onStopFollowing,
}) => {
  return (
    <div
      className="parchment-card animate-in"
      style={{
        position: 'fixed',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(440px, calc(100vw - 32px))',
        padding: '12px 16px',
        zIndex: 35,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: person.coatColor,
              border: '1.5px solid var(--ink)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              flexShrink: 0,
            }}
          >
            <Eye size={12} />
          </span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, lineHeight: 1.1 }}>
              {person.name}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
              {person.role} · {person.location}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            className="btn-parchment"
            onClick={onNextPerson}
            title="Follow next person"
            style={{ padding: '4px 9px', fontSize: 12 }}
          >
            <SkipForward size={13} />
            <span>Next</span>
          </button>
          <button
            onClick={onStopFollowing}
            title="Stop following"
            style={{ padding: 5, color: 'var(--ink-muted)' }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div
        style={{
          fontFamily: 'var(--font-serif)',
          fontStyle: 'italic',
          fontSize: 14.5,
          color: 'var(--ink)',
          background: 'rgba(51, 40, 31, 0.05)',
          padding: '6px 10px',
          borderRadius: 6,
          borderLeft: '2.5px solid var(--accent-amber)',
        }}
      >
        “{person.thought}”
      </div>
    </div>
  );
};
