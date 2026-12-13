import { SceneDefinition, SceneId } from '../engine/types';
import { colosseumScene } from './colosseum';
import { hmsVictoryScene } from './hmsVictory';
import { romanBathScene } from './romanBath';
import { towerBridgeScene } from './towerBridge';

export const SCENES: SceneDefinition[] = [
  towerBridgeScene,
  colosseumScene,
  hmsVictoryScene,
  romanBathScene,
];

export const SCENE_MAP: Record<SceneId, SceneDefinition> = {
  'tower-bridge': towerBridgeScene,
  colosseum: colosseumScene,
  'hms-victory': hmsVictoryScene,
  'roman-bath': romanBathScene,
};
