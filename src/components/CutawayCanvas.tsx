import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { soundEngine } from '../engine/sound';
import { Callout, Camera, Person, SceneDefinition } from '../engine/types';

export interface CutawayCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  flyTo: (x: number, y: number, zoom: number) => void;
}

interface CutawayCanvasProps {
  scene: SceneDefinition;
  sceneState: Record<string, unknown>;
  isPlaying: boolean;
  speed: number;
  showLabels: boolean;
  selectedCalloutId: string | null;
  followedPersonId: string | null;
  onSelectCallout: (callout: Callout | null) => void;
  onFollowPerson: (person: Person | null) => void;
  onInteract?: () => void;
}

const MAX_ZOOM = 2.6;

function drawHoverTooltip(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  title: string,
  subtitle: string,
  canvasW: number
) {
  ctx.save();
  ctx.font = '600 12.5px "Inter", sans-serif';
  const titleW = ctx.measureText(title).width;
  ctx.font = '400 11px "Inter", sans-serif';
  const subW = ctx.measureText(subtitle).width;
  const padX = 11;
  const boxW = Math.max(titleW, subW) + padX * 2;
  const boxH = 40;

  let bx = screenX - boxW / 2;
  bx = Math.max(12, Math.min(canvasW - boxW - 12, bx));
  const by = Math.max(70, screenY - boxH - 18);

  // Subtle shadow
  ctx.fillStyle = 'rgba(43, 35, 28, 0.18)';
  ctx.beginPath();
  ctx.roundRect(bx, by + 2, boxW, boxH, 7);
  ctx.fill();

  // Parchment pill
  ctx.fillStyle = 'rgba(251, 247, 238, 0.97)';
  ctx.strokeStyle = 'rgba(59, 46, 35, 0.65)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2b231c';
  ctx.font = '600 12.5px "Inter", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(title, bx + padX, by + 7);

  ctx.fillStyle = '#6e5e4e';
  ctx.font = '400 11px "Inter", sans-serif';
  ctx.fillText(subtitle, bx + padX, by + 22);
  ctx.restore();
}

export const CutawayCanvas = React.forwardRef<CutawayCanvasHandle, CutawayCanvasProps>(
  function CutawayCanvas(
    {
      scene,
      sceneState,
      isPlaying,
      speed,
      showLabels,
      selectedCalloutId,
      followedPersonId,
      onSelectCallout,
      onFollowPerson,
      onInteract,
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const cameraRef = useRef<Camera>({
      x: scene.defaultFocus.x,
      y: scene.defaultFocus.y,
      zoom: scene.defaultFocus.zoom,
      targetX: scene.defaultFocus.x,
      targetY: scene.defaultFocus.y,
      targetZoom: scene.defaultFocus.zoom,
    });

    const elapsedRef = useRef(0);
    const dragRef = useRef({ active: false, startX: 0, startY: 0, camStartX: 0, camStartY: 0, moved: false });
    const hoveredCalloutRef = useRef<string | null>(null);
    const hoveredPersonRef = useRef<string | null>(null);

    const propsRef = useRef({
      scene,
      sceneState,
      isPlaying,
      speed,
      showLabels,
      selectedCalloutId,
      followedPersonId,
    });
    propsRef.current = {
      scene,
      sceneState,
      isPlaying,
      speed,
      showLabels,
      selectedCalloutId,
      followedPersonId,
    };

    // Minimum zoom that guarantees the illustrated world ALWAYS covers 100% of the viewport (zero blank area!)
    const getMinZoom = (curScene: SceneDefinition = propsRef.current.scene) => {
      const canvas = canvasRef.current;
      const w = canvas?.clientWidth || window.innerWidth;
      const h = canvas?.clientHeight || window.innerHeight;
      return Math.max(w / curScene.worldWidth, h / curScene.worldHeight);
    };

    // Strictly clamp camera (x, y) inside the illustrated world bounds for a given zoom level
    const clampCameraPosition = (
      x: number,
      y: number,
      zoom: number,
      curScene: SceneDefinition = propsRef.current.scene
    ) => {
      const canvas = canvasRef.current;
      const w = canvas?.clientWidth || window.innerWidth;
      const h = canvas?.clientHeight || window.innerHeight;
      const halfW = w / (2 * zoom);
      const halfH = h / (2 * zoom);

      const clampedX =
        halfW * 2 >= curScene.worldWidth
          ? curScene.worldWidth / 2
          : Math.max(halfW, Math.min(curScene.worldWidth - halfW, x));

      const clampedY =
        halfH * 2 >= curScene.worldHeight
          ? curScene.worldHeight / 2
          : Math.max(halfH, Math.min(curScene.worldHeight - halfH, y));

      return { x: clampedX, y: clampedY };
    };

    // Reset camera whenever scene changes (fit exactly to full canvas with zero blank area)
    useEffect(() => {
      const minZ = getMinZoom(scene);
      const pos = clampCameraPosition(scene.defaultFocus.x, scene.defaultFocus.y, minZ, scene);
      cameraRef.current = {
        x: pos.x,
        y: pos.y,
        zoom: minZ,
        targetX: pos.x,
        targetY: pos.y,
        targetZoom: minZ,
      };
    }, [scene.id]);

    // Re-clamp on window resize so blank area never appears
    useEffect(() => {
      const onResize = () => {
        const curScene = propsRef.current.scene;
        const minZ = getMinZoom(curScene);
        const cam = cameraRef.current;
        cam.targetZoom = Math.max(minZ, Math.min(MAX_ZOOM, cam.targetZoom));
        cam.zoom = Math.max(minZ, Math.min(MAX_ZOOM, cam.zoom));
        const clampedTarget = clampCameraPosition(cam.targetX, cam.targetY, cam.targetZoom, curScene);
        cam.targetX = clampedTarget.x;
        cam.targetY = clampedTarget.y;
        const clampedCur = clampCameraPosition(cam.x, cam.y, cam.zoom, curScene);
        cam.x = clampedCur.x;
        cam.y = clampedCur.y;
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }, []);

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const curScene = propsRef.current.scene;
        const cam = cameraRef.current;
        const nextZoom = Math.min(MAX_ZOOM, cam.targetZoom * 1.32);

        // If a component/callout is selected, zoom straight into that part
        const selId = propsRef.current.selectedCalloutId;
        if (selId) {
          const c = curScene.callouts.find((item) => item.id === selId);
          if (c) {
            const clamped = clampCameraPosition(c.x, c.y, nextZoom, curScene);
            cam.targetX = clamped.x;
            cam.targetY = clamped.y;
          }
        }
        cam.targetZoom = nextZoom;
      },
      zoomOut: () => {
        const curScene = propsRef.current.scene;
        const minZ = getMinZoom(curScene);
        const cam = cameraRef.current;
        const nextZoom = Math.max(minZ, cam.targetZoom / 1.32);
        cam.targetZoom = nextZoom;
        const clamped = clampCameraPosition(cam.targetX, cam.targetY, nextZoom, curScene);
        cam.targetX = clamped.x;
        cam.targetY = clamped.y;
      },
      resetView: () => {
        const curScene = propsRef.current.scene;
        const minZ = getMinZoom(curScene);
        const clamped = clampCameraPosition(curScene.defaultFocus.x, curScene.defaultFocus.y, minZ, curScene);
        cameraRef.current.targetX = clamped.x;
        cameraRef.current.targetY = clamped.y;
        cameraRef.current.targetZoom = minZ;
      },
      flyTo: (x: number, y: number, zoom: number) => {
        const curScene = propsRef.current.scene;
        const minZ = getMinZoom(curScene);
        const nextZoom = Math.max(minZ, Math.min(MAX_ZOOM, zoom));
        const clamped = clampCameraPosition(x, y, nextZoom, curScene);
        cameraRef.current.targetX = clamped.x;
        cameraRef.current.targetY = clamped.y;
        cameraRef.current.targetZoom = nextZoom;
      },
    }));

    const screenToWorld = (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { wx: 0, wy: 0 };
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const cam = cameraRef.current;
      return {
        wx: (sx - rect.width / 2) / cam.zoom + cam.x,
        wy: (sy - rect.height / 2) / cam.zoom + cam.y,
      };
    };

    const worldToScreen = (wx: number, wy: number, displayW: number, displayH: number) => {
      const cam = cameraRef.current;
      return {
        sx: (wx - cam.x) * cam.zoom + displayW / 2,
        sy: (wy - cam.y) * cam.zoom + displayH / 2,
      };
    };

    // Main 60fps simulation + render loop
    useEffect(() => {
      let rafId = 0;
      let lastTime = performance.now();

      const loop = (now: number) => {
        const rawDt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const {
          scene: curScene,
          sceneState: curState,
          isPlaying: playing,
          speed: simSpeed,
          showLabels: labelsVisible,
          selectedCalloutId: selCallout,
          followedPersonId: followId,
        } = propsRef.current;

        if (playing) {
          const dt = rawDt * simSpeed;
          elapsedRef.current += dt;
          curScene.update(curState, dt, elapsedRef.current);
        }

        const cam = cameraRef.current;
        const minZ = getMinZoom(curScene);
        cam.targetZoom = Math.max(minZ, Math.min(MAX_ZOOM, cam.targetZoom));

        // Smooth camera tracking if following a person
        if (followId) {
          const people = curScene.getPeople(curState);
          const targetPerson = people.find((p) => p.id === followId);
          if (targetPerson) {
            cam.targetX = targetPerson.x;
            cam.targetY = targetPerson.y - 12;
          }
        }

        // Strict target bounds clamp
        const clampedTarget = clampCameraPosition(cam.targetX, cam.targetY, cam.targetZoom, curScene);
        cam.targetX = clampedTarget.x;
        cam.targetY = clampedTarget.y;

        // Smooth exponential lerp
        const lerpFactor = 1 - Math.exp(-rawDt * 10);
        cam.zoom = Math.max(minZ, cam.zoom + (cam.targetZoom - cam.zoom) * lerpFactor);
        cam.x += (cam.targetX - cam.x) * lerpFactor;
        cam.y += (cam.targetY - cam.y) * lerpFactor;

        // Strict live bounds clamp so ZERO blank area ever appears even mid-animation!
        const clampedLive = clampCameraPosition(cam.x, cam.y, cam.zoom, curScene);
        cam.x = clampedLive.x;
        cam.y = clampedLive.y;

        const canvas = canvasRef.current;
        if (canvas) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const displayW = canvas.clientWidth;
          const displayH = canvas.clientHeight;
          if (canvas.width !== Math.floor(displayW * dpr) || canvas.height !== Math.floor(displayH * dpr)) {
            canvas.width = Math.floor(displayW * dpr);
            canvas.height = Math.floor(displayH * dpr);
          }

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);

            // World transform
            ctx.save();
            ctx.translate(displayW / 2, displayH / 2);
            ctx.scale(cam.zoom, cam.zoom);
            ctx.translate(-cam.x, -cam.y);

            curScene.draw(ctx, curState, elapsedRef.current, {
              showLabels: labelsVisible,
              selectedCalloutId: selCallout,
              followedPersonId: followId,
              hoveredCalloutId: hoveredCalloutRef.current,
              hoveredPersonId: hoveredPersonRef.current,
            });
            ctx.restore();

            // Crisp screen-space hover tooltip for hovered component/callout or person
            if (!dragRef.current.active) {
              if (hoveredCalloutRef.current && labelsVisible) {
                const c = curScene.callouts.find((item) => item.id === hoveredCalloutRef.current);
                if (c) {
                  const { sx, sy } = worldToScreen(c.x, c.y, displayW, displayH);
                  drawHoverTooltip(ctx, sx, sy, `${c.number} · ${c.title}`, 'Click to inspect & zoom in', displayW);
                }
              } else if (hoveredPersonRef.current) {
                const p = curScene.getPeople(curState).find((item) => item.id === hoveredPersonRef.current);
                if (p) {
                  const { sx, sy } = worldToScreen(p.x, p.y - 18, displayW, displayH);
                  drawHoverTooltip(ctx, sx, sy, p.name, `${p.role} · Click to follow`, displayW);
                }
              }
            }

            ctx.restore();
          }
        }

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(rafId);
    }, []);

    // Wheel zoom: clamps strictly to minZoom (full canvas) & focuses hovered component when zooming in!
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        onInteract?.();
        const curScene = propsRef.current.scene;
        const cam = cameraRef.current;
        const minZ = getMinZoom(curScene);
        const zoomingIn = e.deltaY < 0;
        const factor = zoomingIn ? 1.14 : 1 / 1.14;
        const newZoom = Math.max(minZ, Math.min(MAX_ZOOM, cam.targetZoom * factor));

        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left - rect.width / 2;
        const sy = e.clientY - rect.top - rect.height / 2;

        // If zooming in over a hovered callout or person, gently pull toward that component!
        let focusWX = sx / cam.targetZoom + cam.targetX;
        let focusWY = sy / cam.targetZoom + cam.targetY;
        if (zoomingIn && hoveredCalloutRef.current && propsRef.current.showLabels) {
          const c = curScene.callouts.find((item) => item.id === hoveredCalloutRef.current);
          if (c) {
            focusWX = c.x;
            focusWY = c.y;
          }
        } else if (zoomingIn && hoveredPersonRef.current) {
          const p = curScene.getPeople(propsRef.current.sceneState).find((item) => item.id === hoveredPersonRef.current);
          if (p) {
            focusWX = p.x;
            focusWY = p.y - 12;
          }
        }

        cam.targetZoom = newZoom;
        if (!propsRef.current.followedPersonId) {
          const rawX = focusWX - sx / newZoom;
          const rawY = focusWY - sy / newZoom;
          const clamped = clampCameraPosition(rawX, rawY, newZoom, curScene);
          cam.targetX = clamped.x;
          cam.targetY = clamped.y;
        }
      };

      canvas.addEventListener('wheel', handleWheel, { passive: false });
      return () => canvas.removeEventListener('wheel', handleWheel);
    }, [onInteract]);

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        camStartX: cameraRef.current.targetX,
        camStartY: cameraRef.current.targetY,
        moved: false,
      };
      if (canvasRef.current) {
        canvasRef.current.style.cursor = 'grabbing';
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const curScene = propsRef.current.scene;
      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        if (Math.hypot(dx, dy) > 4) {
          dragRef.current.moved = true;
          onInteract?.();
          if (propsRef.current.followedPersonId) {
            onFollowPerson(null);
          }
          const rawX = dragRef.current.camStartX - dx / cameraRef.current.zoom;
          const rawY = dragRef.current.camStartY - dy / cameraRef.current.zoom;
          const clamped = clampCameraPosition(rawX, rawY, cameraRef.current.targetZoom, curScene);
          cameraRef.current.targetX = clamped.x;
          cameraRef.current.targetY = clamped.y;
        }
        return;
      }

      // Hover hit-test for callouts & people (only over interactive components)
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);

      let foundCallout: string | null = null;
      if (propsRef.current.showLabels) {
        for (const c of curScene.callouts) {
          if (Math.hypot(wx - c.x, wy - c.y) < 20) {
            foundCallout = c.id;
            break;
          }
        }
      }
      hoveredCalloutRef.current = foundCallout;

      let foundPerson: string | null = null;
      if (!foundCallout) {
        const people = curScene.getPeople(propsRef.current.sceneState);
        for (const p of people) {
          if (Math.hypot(wx - p.x, wy - (p.y - 12)) < 22) {
            foundPerson = p.id;
            break;
          }
        }
      }
      hoveredPersonRef.current = foundPerson;

      if (canvasRef.current) {
        const minZ = getMinZoom(curScene);
        const canPan = cameraRef.current.zoom > minZ + 0.01;
        canvasRef.current.style.cursor = foundCallout || foundPerson ? 'pointer' : canPan ? 'grab' : 'default';
      }
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const wasMoved = dragRef.current.moved;
      dragRef.current.active = false;
      if (wasMoved) return;

      onInteract?.();
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      const curScene = propsRef.current.scene;

      // 1. Check numbered callout pin click -> zoom smoothly into that component!
      if (propsRef.current.showLabels) {
        for (const c of curScene.callouts) {
          if (Math.hypot(wx - c.x, wy - c.y) < 22) {
            soundEngine.playClick();
            onFollowPerson(null);
            onSelectCallout(c);
            const nextZoom = Math.max(cameraRef.current.targetZoom, c.tourZoom ?? 1.45);
            const clamped = clampCameraPosition(c.x, c.y, nextZoom, curScene);
            cameraRef.current.targetX = clamped.x;
            cameraRef.current.targetY = clamped.y;
            cameraRef.current.targetZoom = nextZoom;
            return;
          }
        }
      }

      // 2. Check clickable person to follow!
      const people = curScene.getPeople(propsRef.current.sceneState);
      for (const p of people) {
        if (Math.hypot(wx - p.x, wy - (p.y - 12)) < 24) {
          soundEngine.playClick();
          onSelectCallout(null);
          onFollowPerson(p);
          cameraRef.current.targetZoom = Math.max(cameraRef.current.targetZoom, 1.55);
          return;
        }
      }

      // 3. Clicked empty space -> deselect callout
      if (propsRef.current.selectedCalloutId) {
        onSelectCallout(null);
      }
    };

    const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
      onInteract?.();
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      const curScene = propsRef.current.scene;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(1.5, cameraRef.current.targetZoom * 1.45));
      const clamped = clampCameraPosition(wx, wy, nextZoom, curScene);
      cameraRef.current.targetX = clamped.x;
      cameraRef.current.targetY = clamped.y;
      cameraRef.current.targetZoom = nextZoom;
    };

    return (
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          touchAction: 'none',
          cursor: 'default',
        }}
      />
    );
  }
);
