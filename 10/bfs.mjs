import { Vec2D } from "./vec2d.mjs";

const DEFAULT_MOVEMENT = [
  new Vec2D([0, -1]),
  new Vec2D([0, 1]),
  new Vec2D([-1, 0]),
  new Vec2D([1, 0]),
];

function defaultMove(position) {
  return DEFAULT_MOVEMENT.map((m) => position.add(m));
}

export function bfs(map, start, { move = defaultMove } = {}) {
  const visited = new Set();
  const queue = [start];
  let count = 0;

  while (queue.length > 0) {
    const current = queue.shift();
    if (!map.has(current) || visited.has(current.toString())) {
      continue;
    }
    visited.add(current.toString());

    if (map.get(current) === "9") {
      count++;
      continue;
    }

    for (const next of move(current)) {
      if (Number(map.get(next)) !== Number(map.get(current)) + 1) {
        continue;
      }
      queue.push(next);
    }
  }

  return count;
}
