import React, { useCallback, useMemo, useRef, useState } from 'react';
import { CalloutCard } from './components/CalloutCard';
import { CutawayCanvas, CutawayCanvasHandle } from './components/CutawayCanvas';
import { FollowBanner } from './components/FollowBanner';
import { ScenesGallery } from './components/ScenesGallery';
import { TopBar } from './components/TopBar';
import { ZoomControls } from './components/ZoomControls';
import { soundEngine } from './engine/sound';
import { Callout, Person, SceneId } from './engine/types';
import { SCENE_MAP, SCENES } from './scenes';

function getInitialSceneId(): SceneId {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('scene');
    if (param && SCENE_MAP[param]) return param;
  }
  return SCENES[0]?.id ?? 'tower-bridge';
}

function getInitialHideHint(): boolean {
  if (typeof window !== 'undefined') {
    return new URLSearchParams(window.location.search).get('hideHint') === '1';
  }
  return false;
}

export const App: React.FC = () => {
  const [sceneId, setSceneId] = useState<SceneId>(getInitialSceneId);
  const [showLabels, setShowLabels] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [hintVisible, setHintVisible] = useState(() => !getInitialHideHint());

  const [selectedCallout, setSelectedCallout] = useState<Callout | null>(null);
  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  const [followedPersonId, setFollowedPersonId] = useState<string | null>(null);
  // Trigger lightweight re-render for action active checkmarks & live person thought
  const [, setUiTick] = useState(0);

  const canvasRef = useRef<CutawayCanvasHandle | null>(null);

  // Persist simulation state per scene so switching scenes remembers progress
  const statesRef = useRef<Partial<Record<SceneId, Record<string, unknown>>>>({});
  const scene = SCENE_MAP[sceneId];

  const sceneState = useMemo(() => {
    if (!statesRef.current[sceneId]) {
      statesRef.current[sceneId] = scene.createState();
    }
    return statesRef.current[sceneId]!;
  }, [sceneId, scene]);

  const handleSelectScene = useCallback((nextId: SceneId) => {
    setSceneId(nextId);
    setSelectedCallout(null);
    setTourActive(false);
    setTourIndex(0);
    setFollowedPersonId(null);
    setHintVisible(true);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('scene', nextId);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const flyToCallout = useCallback((c: Callout) => {
    setSelectedCallout(c);
    setFollowedPersonId(null);
    canvasRef.current?.flyTo(c.x, c.y, c.tourZoom ?? 1.45);
  }, []);

  const handleToggleTour = useCallback(() => {
    soundEngine.playClick();
    if (tourActive) {
      setTourActive(false);
      setSelectedCallout(null);
      canvasRef.current?.resetView();
    } else {
      setShowLabels(true);
      setTourActive(true);
      setTourIndex(0);
      if (scene.callouts.length > 0) {
        flyToCallout(scene.callouts[0]);
      }
    }
  }, [tourActive, scene.callouts, flyToCallout]);

  const handleStepTour = useCallback(
    (delta: number) => {
      if (scene.callouts.length === 0) return;
      soundEngine.playClick();
      const nextIdx = (tourIndex + delta + scene.callouts.length) % scene.callouts.length;
      setTourIndex(nextIdx);
      flyToCallout(scene.callouts[nextIdx]);
    },
    [tourIndex, scene.callouts, flyToCallout]
  );

  const handleTriggerAction = useCallback(
    (actionId: string) => {
      scene.triggerAction(sceneState, actionId);
      setUiTick((t) => t + 1);
    },
    [scene, sceneState]
  );

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabled;
    soundEngine.enabled = next;
    setSoundEnabled(next);
    if (next) soundEngine.playClick();
  }, [soundEnabled]);

  const handleFollowPerson = useCallback((person: Person | null) => {
    setFollowedPersonId(person ? person.id : null);
    if (person) {
      setTourActive(false);
      setSelectedCallout(null);
    }
  }, []);

  const handleNextPerson = useCallback(() => {
    const people = scene.getPeople(sceneState);
    if (people.length === 0) return;
    soundEngine.playClick();
    const curIdx = people.findIndex((p) => p.id === followedPersonId);
    const nextPerson = people[(curIdx + 1) % people.length];
    setFollowedPersonId(nextPerson.id);
    canvasRef.current?.flyTo(nextPerson.x, nextPerson.y - 12, 1.6);
  }, [scene, sceneState, followedPersonId]);

  const followedPerson = useMemo(() => {
    if (!followedPersonId) return null;
    return scene.getPeople(sceneState).find((p) => p.id === followedPersonId) ?? null;
  }, [followedPersonId, scene, sceneState]);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Top Vintage Parchment Chrome */}
      <TopBar
        scene={scene}
        sceneState={sceneState}
        showLabels={showLabels}
        onToggleLabels={() => {
          soundEngine.playClick();
          setShowLabels((v) => !v);
        }}
        tourActive={tourActive}
        onToggleTour={handleToggleTour}
        isPlaying={isPlaying}
        onTogglePlay={() => {
          soundEngine.playClick();
          setIsPlaying((v) => !v);
        }}
        speed={speed}
        onSetSpeed={(s) => {
          soundEngine.playClick();
          setSpeed(s);
        }}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenScenes={() => {
          soundEngine.playClick();
          setGalleryOpen(true);
        }}
        onTriggerAction={handleTriggerAction}
      />

      {/* Floating Hint Pill (matches screenshot!) */}
      {hintVisible && !selectedCallout && !followedPerson && (
        <div
          className="parchment-pill animate-in"
          style={{
            position: 'fixed',
            top: 64,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '7px 16px',
            fontSize: 13,
            color: 'var(--ink)',
            zIndex: 20,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          Drag to pan · scroll or pinch to zoom · click a person to follow
        </div>
      )}

      {/* Main High-DPI Animated Illustrated Canvas */}
      <CutawayCanvas
        ref={canvasRef}
        scene={scene}
        sceneState={sceneState}
        isPlaying={isPlaying}
        speed={speed}
        showLabels={showLabels}
        selectedCalloutId={selectedCallout?.id ?? null}
        followedPersonId={followedPersonId}
        onSelectCallout={(c) => {
          setSelectedCallout(c);
          if (!c) setTourActive(false);
          else {
            const idx = scene.callouts.findIndex((item) => item.id === c.id);
            if (idx >= 0) setTourIndex(idx);
          }
        }}
        onFollowPerson={handleFollowPerson}
        onInteract={() => {
          if (hintVisible) setHintVisible(false);
        }}
      />

      {/* Right-Side Zoom Controls */}
      <ZoomControls
        onZoomIn={() => canvasRef.current?.zoomIn()}
        onZoomOut={() => canvasRef.current?.zoomOut()}
        onReset={() => {
          setFollowedPersonId(null);
          canvasRef.current?.resetView();
        }}
      />

      {/* Selected Numbered Callout / Guided Tour Card */}
      {selectedCallout && (
        <CalloutCard
          callout={selectedCallout}
          tourActive={tourActive}
          tourIndex={tourIndex}
          tourTotal={scene.callouts.length}
          onPrevTour={() => handleStepTour(-1)}
          onNextTour={() => handleStepTour(1)}
          onClose={() => {
            setSelectedCallout(null);
            setTourActive(false);
          }}
        />
      )}

      {/* Follow-a-Person Live Card */}
      {followedPerson && (
        <FollowBanner
          person={followedPerson}
          onNextPerson={handleNextPerson}
          onStopFollowing={() => setFollowedPersonId(null)}
        />
      )}

      {/* Scenes Atlas Modal */}
      {galleryOpen && (
        <ScenesGallery
          scenes={SCENES}
          activeSceneId={sceneId}
          onSelectScene={handleSelectScene}
          onClose={() => setGalleryOpen(false)}
        />
      )}
    </div>
  );
};
