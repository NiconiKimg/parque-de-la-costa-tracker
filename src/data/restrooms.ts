import type { Coordinates } from '../types';

export interface RestroomLocation {
  readonly id: string;
  readonly label: string;
  readonly coordinates: Coordinates;
  readonly verified: boolean;
}

export const PARK_RESTROOMS: readonly RestroomLocation[] = [
  {
    id: 'banos-entrada',
    label: 'Baños Entrada',
    coordinates: { lat: -34.41756, lng: -58.57678 },
    verified: false,
  },
  {
    id: 'banos-centro',
    label: 'Baños Zona Central',
    coordinates: { lat: -34.41678, lng: -58.57595 },
    verified: false,
  },
  {
    id: 'banos-mansion',
    label: 'Baños Saltos / Mansión',
    coordinates: { lat: -34.41802, lng: -58.57555 },
    verified: true,
  },
  {
    id: 'banos-boomerang',
    label: 'Baños Boomerang',
    coordinates: { lat: -34.41783, lng: -58.57479 },
    verified: true,
  },
  {
    id: 'banos-anfiteatro',
    label: 'Baños Anfiteatro',
    coordinates: { lat: -34.41705, lng: -58.57435 },
    verified: false,
  },
];
