import type { Coordinates } from '../types';

export interface PathNode {
  readonly id: string;
  readonly coords: Coordinates;
}

export type PathEdge = readonly [string, string];

/**
 * Red de senderos peatonales del Parque de la Costa mapeada sobre
 * imagen satelital Zoom 19 y plano oficial 2026.
 */
export const PARK_PATH_NODES: readonly PathNode[] = [
  { id: 'entrada', coords: { lat: -34.41786, lng: -58.57678 } },
  { id: 'plaza-central', coords: { lat: -34.41762, lng: -58.57688 } },
  { id: 'orcas-n', coords: { lat: -34.41738, lng: -58.57702 } },
  { id: 'carrousel-p', coords: { lat: -34.41722, lng: -58.57678 } },
  { id: 'winners-p', coords: { lat: -34.41695, lng: -58.57695 } },
  { id: 'aquafan-puente', coords: { lat: -34.41668, lng: -58.57728 } },
  { id: 'anubis-p', coords: { lat: -34.41645, lng: -58.57752 } },
  { id: 'vigia-camino', coords: { lat: -34.41618, lng: -58.5781 } },
  { id: 'vigia-p', coords: { lat: -34.41598, lng: -58.57852 } },

  { id: 'faro-cruce', coords: { lat: -34.41705, lng: -58.57642 } },
  { id: 'laguna-sw', coords: { lat: -34.41678, lng: -58.57675 } },
  { id: 'laguna-nw', coords: { lat: -34.4165, lng: -58.57662 } },
  { id: 'torbellino-p', coords: { lat: -34.41634, lng: -58.57632 } },
  { id: 'laguna-n', coords: { lat: -34.41638, lng: -58.57605 } },
  { id: 'pendulum-p', coords: { lat: -34.41646, lng: -58.57586 } },
  { id: 'laguna-se', coords: { lat: -34.41676, lng: -58.57618 } },
  { id: 'tazas-p', coords: { lat: -34.41656, lng: -58.5756 } },
  { id: 'vuelta-p', coords: { lat: -34.41668, lng: -58.5753 } },

  { id: 'vuelo-p', coords: { lat: -34.41704, lng: -58.57605 } },
  { id: 'autos-p', coords: { lat: -34.41706, lng: -58.57576 } },
  { id: 'sillas-p', coords: { lat: -34.41694, lng: -58.57548 } },
  { id: 'samba-p', coords: { lat: -34.4173, lng: -58.57576 } },
  { id: 'pulpo-p', coords: { lat: -34.4173, lng: -58.5755 } },

  { id: 'karting-w', coords: { lat: -34.41758, lng: -58.57642 } },
  { id: 'pirana-p', coords: { lat: -34.41764, lng: -58.57602 } },
  { id: 'mansion-p', coords: { lat: -34.41772, lng: -58.57578 } },
  { id: 'saltos-s', coords: { lat: -34.41782, lng: -58.57532 } },
  { id: 'saltos-n', coords: { lat: -34.41748, lng: -58.57526 } },

  { id: 'anfi-n', coords: { lat: -34.41672, lng: -58.57482 } },
  { id: 'anfi-w', coords: { lat: -34.41708, lng: -58.57515 } },
  { id: 'infierno-p', coords: { lat: -34.4173, lng: -58.57472 } },
  { id: 'desorbit-p', coords: { lat: -34.41772, lng: -58.57492 } },
  { id: 'desafio-p', coords: { lat: -34.41778, lng: -58.57452 } },
  { id: 'boomerang-p', coords: { lat: -34.41816, lng: -58.57488 } },
];

export const PARK_PATH_EDGES: readonly PathEdge[] = [
  ['entrada', 'plaza-central'],
  ['plaza-central', 'orcas-n'],
  ['plaza-central', 'karting-w'],
  ['orcas-n', 'carrousel-p'],
  ['carrousel-p', 'winners-p'],
  ['carrousel-p', 'faro-cruce'],
  ['winners-p', 'aquafan-puente'],
  ['winners-p', 'laguna-sw'],
  ['aquafan-puente', 'anubis-p'],
  ['anubis-p', 'vigia-camino'],
  ['vigia-camino', 'vigia-p'],
  ['anubis-p', 'laguna-sw'],

  ['faro-cruce', 'laguna-sw'],
  ['faro-cruce', 'laguna-se'],
  ['faro-cruce', 'vuelo-p'],
  ['faro-cruce', 'karting-w'],
  ['laguna-sw', 'laguna-nw'],
  ['laguna-nw', 'torbellino-p'],
  ['torbellino-p', 'laguna-n'],
  ['laguna-n', 'pendulum-p'],
  ['pendulum-p', 'tazas-p'],
  ['pendulum-p', 'laguna-se'],
  ['laguna-se', 'vuelo-p'],
  ['laguna-se', 'sillas-p'],
  ['tazas-p', 'vuelta-p'],
  ['tazas-p', 'sillas-p'],
  ['vuelta-p', 'anfi-n'],
  ['vuelta-p', 'sillas-p'],

  ['vuelo-p', 'autos-p'],
  ['autos-p', 'sillas-p'],
  ['autos-p', 'samba-p'],
  ['sillas-p', 'pulpo-p'],
  ['sillas-p', 'anfi-w'],
  ['samba-p', 'pulpo-p'],
  ['samba-p', 'pirana-p'],
  ['pulpo-p', 'saltos-n'],
  ['pulpo-p', 'anfi-w'],

  ['karting-w', 'pirana-p'],
  ['pirana-p', 'mansion-p'],
  ['mansion-p', 'saltos-s'],
  ['saltos-s', 'desorbit-p'],
  ['saltos-s', 'saltos-n'],
  ['saltos-n', 'anfi-w'],
  ['anfi-w', 'anfi-n'],
  ['anfi-w', 'infierno-p'],
  ['anfi-n', 'infierno-p'],
  ['infierno-p', 'desafio-p'],
  ['saltos-n', 'desorbit-p'],
  ['desorbit-p', 'desafio-p'],
  ['desorbit-p', 'boomerang-p'],
  ['desafio-p', 'boomerang-p'],
];
