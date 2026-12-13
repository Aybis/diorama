import React from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';

interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({ onZoomIn, onZoomOut, onReset }) => {
  return (
    <div
      className="parchment-pill"
      style={{
        position: 'fixed',
        right: 16,
        top: '50%',
        transform: 'translateY(-50%)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 25,
      }}
    >
      <button
        onClick={onZoomIn}
        title="Zoom in"
        style={{
          width: 36,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid var(--border-ink)',
        }}
      >
        <Plus size={16} />
      </button>
      <button
        onClick={onZoomOut}
        title="Zoom out"
        style={{
          width: 36,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid var(--border-ink)',
        }}
      >
        <Minus size={16} />
      </button>
      <button
        onClick={onReset}
        title="Reset view"
        style={{
          width: 36,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Maximize2 size={14} />
      </button>
    </div>
  );
};
