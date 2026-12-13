export type SceneId = string;

export type ContinentId =
  | 'asia'
  | 'europe'
  | 'africa'
  | 'north-america'
  | 'south-america'
  | 'oceania'
  | 'antarctica'
  | 'frontiers';

export const CONTINENT_ORDER: ContinentId[] = [
  'asia',
  'europe',
  'africa',
  'north-america',
  'south-america',
  'oceania',
  'antarctica',
  'frontiers',
];

export const CONTINENT_LABELS: Record<ContinentId, string> = {
  asia: 'Asia',
  europe: 'Europe',
  africa: 'Africa',
  'north-america': 'North & Central America',
  'south-america': 'South America',
  oceania: 'Oceania',
  antarctica: 'Antarctica',
  frontiers: 'Beyond Earth',
};

export interface Camera {
  x: number;
  y: number;
  zoom: number;
  targetX: number;
  targetY: number;
  targetZoom: number;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  location: string;
  thought: string;
  x: number;
  y: number;
  facing: 1 | -1;
  walkPhase: number;
  coatColor: string;
  hatStyle: 'tophat' | 'bonnet' | 'cap' | 'helmet' | 'tricorne' | 'sailor' | 'laurel' | 'none';
  hatColor?: string;
  scale?: number;
  isSeated?: boolean;
  holdingProp?: 'wrench' | 'sword' | 'shield' | 'torch' | 'scroll' | 'oar' | 'shovel' | 'umbrella' | 'none';
}

export interface Callout {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  category: 'Machinery' | 'Structure' | 'Daily Life' | 'Engineering' | 'Secret';
  x: number;
  y: number;
  description: string;
  funFact: string;
  engineeringNote?: string;
  tourZoom?: number;
}

export interface SceneAction {
  id: string;
  label: string;
  description: string;
  icon: string;
  isActive?: (state: Record<string, unknown>) => boolean;
}

export interface SceneDefinition {
  id: SceneId;
  title: string;
  shortTitle: string;
  continent: ContinentId;
  country: string;
  categories: string[];
  sortOrder?: number;
  emblemSvg?: string;
  era: string;
  location: string;
  tagline: string;
  palette: [string, string, string];
  worldWidth: number;
  worldHeight: number;
  defaultFocus: { x: number; y: number; zoom: number };
  callouts: Callout[];
  actions: SceneAction[];
  createState: () => Record<string, unknown>;
  update: (state: Record<string, unknown>, dt: number, elapsed: number) => void;
  triggerAction: (state: Record<string, unknown>, actionId: string) => void;
  getPeople: (state: Record<string, unknown>) => Person[];
  draw: (
    ctx: CanvasRenderingContext2D,
    state: Record<string, unknown>,
    elapsed: number,
    options: {
      showLabels: boolean;
      selectedCalloutId: string | null;
      followedPersonId: string | null;
      hoveredCalloutId: string | null;
      hoveredPersonId: string | null;
    }
  ) => void;
}
