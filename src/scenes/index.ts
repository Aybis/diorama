import { SceneDefinition } from '../engine/types';

const modules = import.meta.glob('./*.ts', { eager: true }) as Record<
  string,
  { default?: SceneDefinition }
>;

export const SCENES: SceneDefinition[] = Object.entries(modules)
  .filter(([path, mod]) => path !== './index.ts' && mod.default)
  .map(([, mod]) => mod.default!)
  .sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100) || a.title.localeCompare(b.title));

export const SCENE_MAP: Record<string, SceneDefinition> = Object.fromEntries(
  SCENES.map((s) => [s.id, s])
);
