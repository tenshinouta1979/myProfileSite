import type { Connection, Hub } from '../data/connections.ts';
import type { Project } from '../data/projects.ts';

// The layout space. The stage keeps this aspect ratio, so positions scale with it.
export const mapSize = { width: 760, height: 520 };

export type MapNode = {
  id: string;
  title: string;
  kind: 'project' | Hub['kind'];
  status?: Project['status'];
  href?: string;
  radius: number;
  x: number;
  y: number;
};
export type MapGraph = { nodes: MapNode[]; edges: Connection[] };

type Point = { x: number; y: number };

/** Joins projects and hubs into a positioned graph. A wrong id fails the build. */
export function buildGraph(projects: Pick<Project, 'slug' | 'title' | 'status'>[], hubs: Hub[], edges: Connection[]): MapGraph {
  const fail = (reason: string): never => { throw new Error(`data/connections.ts: ${reason}`); };
  const nodes: MapNode[] = [
    ...hubs.map(({ id, title, kind, href }) => ({ id, title, kind, href, radius: 0, x: 0, y: 0 })),
    ...projects.map(({ slug, title, status }) => ({ id: slug, title, status, kind: 'project' as const, href: `/projects/${slug}`, radius: 0, x: 0, y: 0 })),
  ];
  const ids = nodes.map(({ id }) => id);
  const repeated = ids.find((id, index) => ids.indexOf(id) !== index);
  if (repeated) fail(`id used twice: ${repeated}`);

  const seen = new Set<string>();
  for (const { from, to } of edges) {
    for (const id of [from, to]) if (!ids.includes(id)) fail(`unknown id: ${id} (valid: ${ids.join(', ')})`);
    if (from === to) fail(`${from} is connected to itself`);
    const pair = [from, to].sort().join(' and ');
    if (seen.has(pair)) fail(`${pair} are connected twice`);
    seen.add(pair);
  }

  for (const node of nodes) {
    const degree = edges.filter(({ from, to }) => from === node.id || to === node.id).length;
    node.radius = (node.kind === 'project' ? 9 : 13) + Math.min(degree, 5) * 1.5;
  }
  const points = layout(nodes, edges.map(({ from, to }) => [ids.indexOf(from), ids.indexOf(to)]));
  return { nodes: nodes.map((node, index) => ({ ...node, ...points[index] })), edges };
}

// Space a node takes up around its dot, including the label underneath.
const halfWidth = (node: MapNode) => Math.max(node.radius, node.title.length * 4.3) + 6;
const above = (node: MapNode) => node.radius + 6;
const below = (node: MapNode) => node.radius + 30;

/**
 * Force layout, run at build time only. It has no randomness, so a build always gives the same map.
 * Several starting positions are tried and the one with the fewest crossings and covered labels wins.
 */
function layout(nodes: MapNode[], links: number[][]): Point[] {
  let best: Point[] = [];
  let bestCost = Infinity;
  for (let seed = 1; seed <= 60; seed += 1) {
    const points = settle(nodes, links, seed);
    const total = cost(nodes, links, points);
    if (total < bestCost) [best, bestCost] = [points, total];
  }
  return best.map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) }));
}

function settle(nodes: MapNode[], links: number[][], seed: number): Point[] {
  const { width, height } = mapSize;
  const points = nodes.map((_, index) => {
    const angle = (index * seed * 2.399963) % (2 * Math.PI);
    const distance = Math.sqrt((index + 0.5) / nodes.length);
    return { x: width / 2 + Math.cos(angle) * distance * width * 0.4, y: height / 2 + Math.sin(angle) * distance * height * 0.4 };
  });
  const spacing = Math.sqrt((width * height) / Math.max(nodes.length, 1)) * 0.75;
  const steps = 300;
  for (let step = 0; step < steps; step += 1) {
    const moves = points.map(({ x, y }) => ({ x: (width / 2 - x) * 0.03, y: (height / 2 - y) * 0.06 }));
    for (let a = 0; a < points.length; a += 1) {
      for (let b = a + 1; b < points.length; b += 1) {
        const dx = points[b].x - points[a].x;
        const dy = points[b].y - points[a].y;
        const push = (spacing * spacing) / Math.max(dx * dx + dy * dy, 1);
        moves[a].x -= dx * push; moves[a].y -= dy * push;
        moves[b].x += dx * push; moves[b].y += dy * push;
      }
    }
    for (const [a, b] of links) {
      const dx = points[b].x - points[a].x;
      const dy = points[b].y - points[a].y;
      const pull = Math.hypot(dx, dy) / spacing;
      moves[a].x += dx * pull; moves[a].y += dy * pull;
      moves[b].x -= dx * pull; moves[b].y -= dy * pull;
    }
    const limit = 40 * (1 - step / steps);
    points.forEach((point, index) => {
      const length = Math.hypot(moves[index].x, moves[index].y) || 1;
      point.x += (moves[index].x / length) * Math.min(length, limit);
      point.y += (moves[index].y / length) * Math.min(length, limit);
    });
    separate(nodes, points);
  }
  for (let pass = 0; pass < 40; pass += 1) separate(nodes, points);
  return points;
}

/** Pushes overlapping nodes apart along the shorter overlap and keeps everything inside the map. */
function separate(nodes: MapNode[], points: Point[]) {
  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const [upper, lower] = points[a].y <= points[b].y ? [a, b] : [b, a];
      const [left, right] = points[a].x <= points[b].x ? [a, b] : [b, a];
      const overlapX = halfWidth(nodes[a]) + halfWidth(nodes[b]) - (points[right].x - points[left].x);
      const overlapY = below(nodes[upper]) + above(nodes[lower]) - (points[lower].y - points[upper].y);
      if (overlapX <= 0 || overlapY <= 0) continue;
      if (overlapX < overlapY) {
        points[left].x -= overlapX / 2;
        points[right].x += overlapX / 2;
      } else {
        points[upper].y -= overlapY / 2;
        points[lower].y += overlapY / 2;
      }
    }
  }
  points.forEach((point, index) => {
    const side = halfWidth(nodes[index]) + 8;
    point.x = Math.min(Math.max(point.x, side), mapSize.width - side);
    point.y = Math.min(Math.max(point.y, above(nodes[index]) + 8), mapSize.height - below(nodes[index]) - 8);
  });
}

function cost(nodes: MapNode[], links: number[][], points: Point[]) {
  let total = 0;
  const side = (p: Point, q: Point, r: Point) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  links.forEach(([a, b], index) => {
    const [p, q] = [points[a], points[b]];
    total += Math.hypot(q.x - p.x, q.y - p.y) / 200;
    for (const [c, d] of links.slice(index + 1)) {
      if (a === c || a === d || b === c || b === d) continue;
      const [r, s] = [points[c], points[d]];
      if (side(p, q, r) !== side(p, q, s) && side(r, s, p) !== side(r, s, q)) total += 10;
    }
    // Lines that run through another node or its label.
    nodes.forEach((node, other) => {
      if (other === a || other === b) return;
      const { x, y } = points[other];
      for (let t = 0.05; t < 1; t += 0.05) {
        const [lineX, lineY] = [p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t];
        if (Math.abs(lineX - x) < halfWidth(node) && lineY > y - above(node) && lineY < y + below(node)) {
          total += 5;
          break;
        }
      }
    });
  });
  // Nodes that still overlap because the map is full.
  points.forEach((point, a) => points.slice(a + 1).forEach((other, offset) => {
    const b = a + 1 + offset;
    const [upper, lower] = point.y <= other.y ? [a, b] : [b, a];
    if (Math.abs(point.x - other.x) < halfWidth(nodes[a]) + halfWidth(nodes[b]) - 1
      && points[lower].y - points[upper].y < below(nodes[upper]) + above(nodes[lower]) - 1) total += 20;
  }));
  return total;
}
