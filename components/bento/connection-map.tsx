'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { mapSize, type MapGraph, type MapNode } from '@/lib/graph';

const { width, height } = mapSize;
const kindLabels = { project: 'Project', identity: 'Identity', theme: 'Theme' };
const nodeClass = ({ kind, status }: MapNode) => `map-${kind}${status ? ` status-${status}` : ''}`;

type Drag = { index: number; startX: number; startY: number; offsetX: number; offsetY: number; moved: boolean };

/** Wide screens: hover or focus highlights a node's neighbors, and dragging one pulls them along. */
export function ConnectionMap({ graph: { nodes, edges } }: { graph: MapGraph }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [positions, setPositions] = useState(() => nodes.map(({ x, y }) => ({ x, y })));
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const wasDragged = useRef(false);
  const frame = useRef(0);
  const motion = useRef<{ x: number; y: number; vx: number; vy: number }[]>([]); // offsets from the resting layout

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const byId = new Map(nodes.map((node, index) => [node.id, { ...node, index }]));
  const neighborsOf = (id: string) => edges.flatMap(({ from, to, why }) => {
    const other = from === id ? to : to === id ? from : null;
    return other ? [{ node: byId.get(other)!, why }] : [];
  });
  const active = activeId ? byId.get(activeId) : undefined;
  const neighbors = active ? neighborsOf(active.id) : [];
  const lit = new Set(active && [active.id, ...neighbors.map(({ node }) => node.id)]);

  function publish() {
    setPositions(nodes.map(({ x, y }, index) => ({ x: x + motion.current[index].x, y: y + motion.current[index].y })));
  }

  // Every node is on a spring to its resting place and on a weaker one to each neighbor.
  function advance() {
    const items = motion.current;
    const forces = items.map(({ x, y }) => ({ x: -x * 0.05, y: -y * 0.05 }));
    for (const { from, to } of edges) {
      const [a, b] = [byId.get(from)!.index, byId.get(to)!.index];
      const [dx, dy] = [(items[b].x - items[a].x) * 0.04, (items[b].y - items[a].y) * 0.04];
      forces[a].x += dx; forces[a].y += dy;
      forces[b].x -= dx; forces[b].y -= dy;
    }
    items.forEach((item, index) => {
      if (drag.current?.index === index) return;
      item.vx = (item.vx + forces[index].x) * 0.85;
      item.vy = (item.vy + forces[index].y) * 0.85;
      item.x += item.vx;
      item.y += item.vy;
    });
  }

  function animate() {
    cancelAnimationFrame(frame.current);
    let last: number | undefined;
    const tick = (now: number) => {
      last ??= now; // the first frame starts the clock
      // Fixed steps, so the motion has the same speed at any refresh rate.
      for (let steps = 0; now - last >= 16 && steps < 4; steps += 1) {
        advance();
        last += 16;
      }
      if (now - last >= 16) last = now;
      const resting = !drag.current && motion.current.every(({ x, y, vx, vy }) => Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.2);
      if (resting) motion.current = nodes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
      publish();
      if (!resting) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function toMap(event: React.PointerEvent) {
    const box = stage.current!.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * width, y: ((event.clientY - box.top) / box.height) * height };
  }

  function startDrag(event: React.PointerEvent, index: number) {
    wasDragged.current = false;
    if (event.button !== 0 || !event.isPrimary) return;
    const point = toMap(event);
    drag.current = { index, startX: event.clientX, startY: event.clientY, offsetX: positions[index].x - point.x, offsetY: positions[index].y - point.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: React.PointerEvent) {
    const current = drag.current;
    if (!current) return;
    if (!current.moved) {
      if (Math.hypot(event.clientX - current.startX, event.clientY - current.startY) < 5) return;
      current.moved = true;
      wasDragged.current = true;
      if (!motion.current.length) motion.current = nodes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animate();
    }
    const point = toMap(event);
    const home = nodes[current.index];
    motion.current[current.index] = {
      x: Math.min(Math.max(point.x + current.offsetX, 24), width - 24) - home.x,
      y: Math.min(Math.max(point.y + current.offsetY, 24), height - 48) - home.y,
      vx: 0, vy: 0,
    };
    publish();
  }

  function endDrag() {
    const moved = drag.current?.moved;
    drag.current = null;
    if (moved && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      motion.current = nodes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
      publish();
    }
  }

  return (
    <div className="map-graph">
      <div ref={stage} className="map-stage" role="group" aria-label="Map of connected projects" data-active={activeId ?? undefined}
        style={{ aspectRatio: `${width} / ${height}` }}>
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {edges.map(({ from, to }) => {
            const [a, b] = [positions[byId.get(from)!.index], positions[byId.get(to)!.index]];
            return <line key={`${from} ${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={activeId === from || activeId === to ? 'is-lit' : undefined} />;
          })}
        </svg>
        {nodes.map((node, index) => {
          const props = {
            className: `map-node ${nodeClass(node)}${lit.has(node.id) ? ' is-lit' : ''}`,
            style: {
              left: `${(positions[index].x / width) * 100}%`,
              top: `${(positions[index].y / height) * 100}%`,
              '--radius': `${node.radius}px`,
            } as React.CSSProperties,
            'data-node': node.id,
            draggable: false,
            onPointerEnter: () => { if (!drag.current) setActiveId(node.id); },
            onPointerLeave: () => { if (!drag.current) setActiveId(null); },
            onFocus: () => setActiveId(node.id),
            onBlur: () => setActiveId(null),
            onPointerDown: (event: React.PointerEvent) => startDrag(event, index),
            onPointerMove: moveDrag,
            onPointerUp: endDrag,
            onPointerCancel: () => { endDrag(); wasDragged.current = false; },
            // Letting go of a dragged node must not open its page.
            onClick: (event: React.MouseEvent) => {
              if (wasDragged.current) event.preventDefault();
              wasDragged.current = false;
            },
          };
          const connected = neighborsOf(node.id).map((neighbor) => neighbor.node.title).join(', ');
          const content = <>
            <span className="map-dot" />
            <span className="map-label">{node.title}</span>
            {connected && <span className="sr-only">, connected to {connected}</span>}
          </>;
          return node.href
            ? <Link key={node.id} href={node.href} {...props}>{content}</Link>
            : <button key={node.id} type="button" {...props}>{content}</button>;
        })}
      </div>
      <div className="map-panel">
        {active ? <>
          <p className="meta">{kindLabels[active.kind]}</p>
          <p className="map-panel-title">{active.title}</p>
          <ul role="list">
            {neighbors.map(({ node, why }) => (
              <li key={node.id} className={nodeClass(node)}><span className="map-dot" /><span><strong>{node.title}</strong><br />{why}</span></li>
            ))}
          </ul>
        </> : <p className="map-hint">Hover a node to see what it connects to and why. Click to open it, or drag it around.</p>}
      </div>
    </div>
  );
}
