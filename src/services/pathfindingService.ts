import { PARK_PATH_EDGES, PARK_PATH_NODES } from '../data/parkPaths';
import { PARK_CENTER } from '../data/rides';
import type { Coordinates } from '../types';
import { calculateDistanceMeters } from './geoService';

export interface ParkRoute {
  readonly points: readonly Coordinates[];
  readonly distanceMeters: number;
  readonly walkingMinutes: number;
  readonly usedWalkways: boolean;
}

const MAX_DISTANCE_FROM_PARK_METERS = 650;
const WALKING_SPEED_METERS_PER_MIN = 75;

const NODES_BY_ID = new Map(PARK_PATH_NODES.map((node) => [node.id, node]));

interface AdjacencyEdge {
  readonly to: string;
  readonly weight: number;
}

const ADJACENCY: ReadonlyMap<string, readonly AdjacencyEdge[]> = (() => {
  const graph = new Map<string, AdjacencyEdge[]>();
  for (const node of PARK_PATH_NODES) {
    graph.set(node.id, []);
  }
  for (const [a, b] of PARK_PATH_EDGES) {
    const nodeA = NODES_BY_ID.get(a);
    const nodeB = NODES_BY_ID.get(b);
    if (!nodeA || !nodeB) continue;
    const weight = calculateDistanceMeters(nodeA.coords, nodeB.coords);
    graph.get(a)?.push({ to: b, weight });
    graph.get(b)?.push({ to: a, weight });
  }
  return graph;
})();

function findNearestNodeId(coords: Coordinates): string | null {
  let bestId: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const node of PARK_PATH_NODES) {
    const d = calculateDistanceMeters(coords, node.coords);
    if (d < bestDistance) {
      bestDistance = d;
      bestId = node.id;
    }
  }
  return bestId;
}

function dijkstra(startId: string, goalId: string): readonly string[] {
  const distances = new Map<string, number>();
  const previous = new Map<string, string>();
  const unvisited = new Set<string>();

  for (const node of PARK_PATH_NODES) {
    distances.set(node.id, node.id === startId ? 0 : Number.POSITIVE_INFINITY);
    unvisited.add(node.id);
  }

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let currentDist = Number.POSITIVE_INFINITY;
    for (const id of unvisited) {
      const dist = distances.get(id) ?? Number.POSITIVE_INFINITY;
      if (dist < currentDist) {
        currentDist = dist;
        currentId = id;
      }
    }

    if (currentId === null || currentDist === Number.POSITIVE_INFINITY) {
      break;
    }
    if (currentId === goalId) {
      break;
    }

    unvisited.delete(currentId);
    const edges = ADJACENCY.get(currentId) ?? [];
    for (const edge of edges) {
      if (!unvisited.has(edge.to)) continue;
      const alt = currentDist + edge.weight;
      if (alt < (distances.get(edge.to) ?? Number.POSITIVE_INFINITY)) {
        distances.set(edge.to, alt);
        previous.set(edge.to, currentId);
      }
    }
  }

  const path: string[] = [];
  let cursor: string | undefined = goalId;
  while (cursor !== undefined) {
    path.unshift(cursor);
    if (cursor === startId) break;
    cursor = previous.get(cursor);
  }
  return path[0] === startId ? path : [startId, goalId];
}

export function findParkRoute(from: Coordinates, to: Coordinates): ParkRoute {
  const originDistToPark = calculateDistanceMeters(from, PARK_CENTER);
  if (originDistToPark > MAX_DISTANCE_FROM_PARK_METERS) {
    const direct = calculateDistanceMeters(from, to);
    return {
      points: [from, to],
      distanceMeters: direct,
      walkingMinutes: Math.max(1, Math.ceil(direct / WALKING_SPEED_METERS_PER_MIN)),
      usedWalkways: false,
    };
  }

  const startId = findNearestNodeId(from);
  const goalId = findNearestNodeId(to);
  if (!startId || !goalId) {
    const direct = calculateDistanceMeters(from, to);
    return {
      points: [from, to],
      distanceMeters: direct,
      walkingMinutes: Math.max(1, Math.ceil(direct / WALKING_SPEED_METERS_PER_MIN)),
      usedWalkways: false,
    };
  }

  const nodeIds = dijkstra(startId, goalId);
  const points: Coordinates[] = [from];
  for (const id of nodeIds) {
    const node = NODES_BY_ID.get(id);
    if (node) {
      points.push(node.coords);
    }
  }
  points.push(to);

  let totalMeters = 0;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    if (prev && curr) {
      totalMeters += calculateDistanceMeters(prev, curr);
    }
  }

  return {
    points,
    distanceMeters: totalMeters,
    walkingMinutes: Math.max(1, Math.ceil(totalMeters / WALKING_SPEED_METERS_PER_MIN)),
    usedWalkways: true,
  };
}
