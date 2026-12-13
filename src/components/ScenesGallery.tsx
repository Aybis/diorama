import React from 'react';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import { SceneDefinition, SceneId } from '../engine/types';

interface ScenesGalleryProps {
  scenes: SceneDefinition[];
  activeSceneId: SceneId;
  onSelectScene: (id: SceneId) => void;
  onClose: () => void;
}

const SceneEmblem: React.FC<{ id: SceneId }> = ({ id }) => {
  if (id === 'tower-bridge') {
    return (
      <svg viewBox="0 0 180 90" width="100%" height="90" style={{ display: 'block' }}>
        <rect x="0" y="72" width="180" height="18" fill="#a8bab4" />
        <line x1="0" y1="72" x2="180" y2="72" stroke="#33281f" strokeWidth="1.2" />
        {/* Side suspension chains */}
        <path d="M0 64 Q22 58 46 34" fill="none" stroke="#5c4e41" strokeWidth="2.2" />
        <path d="M180 64 Q158 58 134 34" fill="none" stroke="#5c4e41" strokeWidth="2.2" />
        {/* Walkways */}
        <rect x="58" y="34" width="64" height="8" fill="#d8cbb2" stroke="#33281f" strokeWidth="1.2" />
        {/* Raising bascules */}
        <line x1="60" y1="65" x2="84" y2="47" stroke="#6f5b48" strokeWidth="3.5" />
        <line x1="120" y1="65" x2="96" y2="47" stroke="#6f5b48" strokeWidth="3.5" />
        {/* Two Gothic Towers */}
        <rect x="44" y="24" width="18" height="58" fill="#d5c7ad" stroke="#33281f" strokeWidth="1.4" />
        <polygon points="42,24 53,10 64,24" fill="#7c8785" stroke="#33281f" strokeWidth="1.3" />
        <rect x="118" y="24" width="18" height="58" fill="#d5c7ad" stroke="#33281f" strokeWidth="1.4" />
        <polygon points="116,24 127,10 138,24" fill="#7c8785" stroke="#33281f" strokeWidth="1.3" />
      </svg>
    );
  }
  if (id === 'colosseum') {
    return (
      <svg viewBox="0 0 180 90" width="100%" height="90" style={{ display: 'block' }}>
        <rect x="0" y="68" width="180" height="22" fill="#a88d6c" />
        {/* Outer wings */}
        <rect x="22" y="20" width="34" height="48" fill="#dfd0b4" stroke="#33281f" strokeWidth="1.4" />
        <rect x="124" y="20" width="34" height="48" fill="#dfd0b4" stroke="#33281f" strokeWidth="1.4" />
        {/* Bowl */}
        <polygon points="56,28 74,64 106,64 124,28" fill="#e8dcc4" stroke="#33281f" strokeWidth="1.2" />
        {/* Hypogeum */}
        <rect x="64" y="68" width="52" height="17" fill="#6f5a46" stroke="#33281f" strokeWidth="1.2" />
        <rect x="83" y="54" width="14" height="22" fill="#b48a53" stroke="#33281f" strokeWidth="1.1" />
        {/* Velarium */}
        <path d="M35 16 Q60 24 80 20" fill="none" stroke="#33281f" strokeWidth="2" />
        <path d="M145 16 Q120 24 100 20" fill="none" stroke="#33281f" strokeWidth="2" />
      </svg>
    );
  }
  if (id === 'hms-victory') {
    return (
      <svg viewBox="0 0 180 90" width="100%" height="90" style={{ display: 'block' }}>
        <rect x="0" y="72" width="180" height="18" fill="#829fa3" />
        {/* Masts & sails */}
        <line x1="65" y1="14" x2="65" y2="58" stroke="#6f5134" strokeWidth="2" />
        <line x1="95" y1="8" x2="95" y2="58" stroke="#6f5134" strokeWidth="2.4" />
        <line x1="124" y1="18" x2="124" y2="58" stroke="#6f5134" strokeWidth="2" />
        <rect x="55" y="22" width="20" height="26" rx="3" fill="#f7f0de" stroke="#33281f" strokeWidth="1" />
        <rect x="83" y="16" width="24" height="32" rx="3" fill="#f7f0de" stroke="#33281f" strokeWidth="1" />
        <rect x="115" y="26" width="18" height="22" rx="3" fill="#f7f0de" stroke="#33281f" strokeWidth="1" />
        {/* Cutaway hull */}
        <path d="M40 54 L144 48 L138 78 Q92 84 48 76 Z" fill="#8b6844" stroke="#33281f" strokeWidth="1.5" />
        <line x1="48" y1="62" x2="138" y2="60" stroke="#33281f" strokeWidth="1" />
        <line x1="50" y1="70" x2="136" y2="69" stroke="#33281f" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 90" width="100%" height="90" style={{ display: 'block' }}>
      <rect x="0" y="70" width="180" height="20" fill="#a58d6f" />
      {/* Aqueduct */}
      <rect x="6" y="40" width="44" height="8" fill="#d5c5a7" stroke="#33281f" strokeWidth="1.2" />
      <rect x="14" y="48" width="8" height="22" fill="#cbb997" stroke="#33281f" strokeWidth="1.1" />
      <rect x="34" y="48" width="8" height="22" fill="#cbb997" stroke="#33281f" strokeWidth="1.1" />
      {/* Domed Caldarium */}
      <path d="M86 42 A26 24 0 0 1 138 42 Z" fill="#c46c49" stroke="#33281f" strokeWidth="1.3" />
      <rect x="52" y="42" width="90" height="28" fill="#e5d7bd" stroke="#33281f" strokeWidth="1.3" />
      {/* Hypocaust fire under floor */}
      <rect x="86" y="70" width="60" height="14" fill="#4a382d" stroke="#33281f" strokeWidth="1.2" />
      <path d="M138 82 Q144 68 152 82 Z" fill="#e57a2e" />
      <rect x="92" y="64" width="38" height="6" fill="#7eb7bd" />
    </svg>
  );
};

export const ScenesGallery: React.FC<ScenesGalleryProps> = ({
  scenes,
  activeSceneId,
  onSelectScene,
  onClose,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(38, 30, 23, 0.45)',
        backdropFilter: 'blur(6px)',
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        className="parchment-card animate-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(920px, 100%)',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '26px 28px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            borderBottom: '1.5px solid var(--border-ink)',
            paddingBottom: 16,
            marginBottom: 20,
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11.5,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--accent-amber)',
                marginBottom: 4,
              }}
            >
              <BookOpen size={14} />
              <span>Illustrated Cross-Section Diorama</span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 34,
                fontWeight: 700,
                lineHeight: 1.05,
                color: 'var(--ink)',
              }}
            >
              Diorama
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 16,
                color: 'var(--ink-muted)',
                marginTop: 4,
              }}
            >
              Explore working, animated cross-sections of historic engineering marvels. Click any numbered pin or follow a miniature citizen inside.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: 6,
              borderRadius: 8,
              color: 'var(--ink-muted)',
            }}
            title="Close gallery"
          >
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: 16,
          }}
        >
          {scenes.map((sc) => {
            const isActive = sc.id === activeSceneId;
            return (
              <button
                key={sc.id}
                onClick={() => {
                  onSelectScene(sc.id);
                  onClose();
                }}
                style={{
                  textAlign: 'left',
                  padding: 16,
                  borderRadius: 10,
                  border: isActive ? '2px solid var(--accent-dark)' : '1.5px solid var(--border-ink)',
                  background: isActive ? 'rgba(56, 44, 35, 0.06)' : 'rgba(255, 252, 245, 0.72)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div
                  style={{
                    borderRadius: 7,
                    overflow: 'hidden',
                    background: `linear-gradient(180deg, ${sc.palette[0]} 0%, #f4ecdc 100%)`,
                    border: '1px solid var(--border-ink)',
                  }}
                >
                  <SceneEmblem id={sc.id} />
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 11,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: 'var(--accent-amber)',
                    }}
                  >
                    <span>{sc.era}</span>
                    {isActive && (
                      <span
                        style={{
                          background: 'var(--accent-dark)',
                          color: '#fbf7ee',
                          padding: '2px 7px',
                          borderRadius: 99,
                          fontSize: 10,
                        }}
                      >
                        Currently Open
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 23,
                      fontWeight: 700,
                      color: 'var(--ink)',
                      marginTop: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{sc.title}</span>
                    <ArrowRight size={16} color="var(--ink-muted)" />
                  </div>
                  <p
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 14.5,
                      lineHeight: 1.4,
                      color: 'var(--ink-muted)',
                      marginTop: 4,
                    }}
                  >
                    {sc.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
