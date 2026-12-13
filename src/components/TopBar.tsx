import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  Compass,
  MapPin,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Zap,
  Check,
} from 'lucide-react';
import { SceneDefinition } from '../engine/types';

interface TopBarProps {
  scene: SceneDefinition;
  sceneState: Record<string, unknown>;
  showLabels: boolean;
  onToggleLabels: () => void;
  tourActive: boolean;
  onToggleTour: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  speed: number;
  onSetSpeed: (s: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenScenes: () => void;
  onTriggerAction: (actionId: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  scene,
  sceneState,
  showLabels,
  onToggleLabels,
  tourActive,
  onToggleTour,
  isPlaying,
  onTogglePlay,
  speed,
  onSetSpeed,
  soundEnabled,
  onToggleSound,
  onOpenScenes,
  onTriggerAction,
}) => {
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActionsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header
      style={{
        position: 'fixed',
        top: 14,
        left: 16,
        right: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      {/* Left: < Scenes | SCENE TITLE */}
      <div className="segmented-control" style={{ pointerEvents: 'auto' }}>
        <button onClick={onOpenScenes} title="Browse all Diorama scenes">
          <ChevronLeft size={15} />
          <span>Scenes</span>
        </button>
        <button
          onClick={onOpenScenes}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: '0.07em',
            paddingLeft: 14,
            paddingRight: 16,
          }}
        >
          {scene.shortTitle}
        </button>
      </div>

      {/* Right: Labels | Tour | Play/1x/4x | Actions | Sound */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          pointerEvents: 'auto',
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
        }}
      >
        <button
          className={`btn-parchment ${showLabels ? 'active' : ''}`}
          onClick={onToggleLabels}
          title="Toggle architectural labels and numbered callouts"
        >
          <MapPin size={14} />
          <span>Labels</span>
        </button>

        <button
          className={`btn-parchment ${tourActive ? 'active' : ''}`}
          onClick={onToggleTour}
          title="Take a guided tour of this cutaway"
        >
          <Compass size={14} />
          <span>Tour</span>
        </button>

        <div className="segmented-control">
          <button onClick={onTogglePlay} title={isPlaying ? 'Pause simulation' : 'Resume simulation'}>
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button className={speed === 1 ? 'active' : ''} onClick={() => onSetSpeed(1)}>
            1x
          </button>
          <button className={speed === 4 ? 'active' : ''} onClick={() => onSetSpeed(4)}>
            4x
          </button>
        </div>

        {/* Actions Dropdown */}
        <div ref={actionsRef} style={{ position: 'relative' }}>
          <button
            className={`btn-parchment ${actionsOpen ? 'active' : ''}`}
            onClick={() => setActionsOpen((o) => !o)}
            title="Operate working mechanisms in this cutaway"
          >
            <Zap size={14} />
            <span>Actions</span>
          </button>

          {actionsOpen && (
            <div
              className="parchment-card animate-in"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: 285,
                padding: 8,
                zIndex: 50,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-muted)',
                  padding: '4px 8px 8px',
                  borderBottom: '1px solid var(--border-ink)',
                  marginBottom: 6,
                }}
              >
                Operate Mechanisms
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {scene.actions.map((act) => {
                  const active = act.isActive ? act.isActive(sceneState) : false;
                  return (
                    <button
                      key={act.id}
                      onClick={() => onTriggerAction(act.id)}
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: 6,
                        background: active ? 'rgba(56, 44, 35, 0.1)' : 'transparent',
                        border: active ? '1px solid var(--border-strong)' : '1px solid transparent',
                        transition: 'background 0.12s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) e.currentTarget.style.background = 'var(--paper-card-hover)';
                      }}
                      onMouseLeave={(e) => {
                        if (!active) e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'var(--ink)',
                        }}
                      >
                        <span>{act.label}</span>
                        {active && <Check size={14} color="var(--accent-amber)" />}
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: 'var(--ink-muted)',
                          marginTop: 2,
                          lineHeight: 1.35,
                        }}
                      >
                        {act.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          className="btn-parchment"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute sound effects' : 'Enable subtle mechanical sound effects'}
          style={{ padding: '6px 9px' }}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
      </div>
    </header>
  );
};
