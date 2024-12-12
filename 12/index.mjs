import { readFile } from "fs/promises";
import path from "path";
import { Map2D } from "./map2d.mjs";
import { Vec2D } from "./vec2d.mjs";

function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  const map = new Map2D(lines.map((line) => line.split("")));
  const visited = new Set();

  console.log(map.toString());

  let sum1 = 0;
  let sum2 = 0;
  for (const [pos, f] of map.entries()) {
    if (visited.has(pos.toString())) {
      continue;
    }

    const plot = bfs(map, pos);
    let area = 0;
    let perimeter = 0;
    let corners = 0;

    for (const [p, v] of plot.entries()) {
      visited.add(p.toString());
      area++;
      perimeter += DEFAULT_MOVEMENT.filter((m) => !plot.has(p.add(m))).length;
      corners += DEFAULT_MOVEMENT.filter(
        (m) => !plot.has(p.add(m)) && !plot.has(p.add(rotCW(m)))
      ).length;
      corners += DEFAULT_MOVEMENT.filter((a) => {
        const b = rotCCW(a);
        const c = a.add(b);
        return !plot.has(p.add(c)) && plot.has(p.add(a)) && plot.has(p.add(b));
      }).length;
      // console.log(p.toString(), corners);
    }

    sum1 += area * perimeter;
    sum2 += area * corners;
    // console.log(f, area, perimeter, corners);
  }

  console.log("part 1:", sum1);
  console.log("part 2:", sum2);
}

const DEFAULT_MOVEMENT = [
  new Vec2D([0, -1]),
  new Vec2D([0, 1]),
  new Vec2D([-1, 0]),
  new Vec2D([1, 0]),
];

function rotCW(v) {
  return new Vec2D([v.y, -v.x]);
}

function rotCCW(v) {
  return new Vec2D([-v.y, v.x]);
}

function bfs(map, start) {
  const visited = new Set();
  const queue = [start];
  const plot = new Map2D();
  const type = map.get(start);

  while (queue.length > 0) {
    const current = queue.shift();
    if (!map.has(current) || visited.has(current.toString())) {
      continue;
    }
    visited.add(current.toString());
    plot.set(current, type);

    const moves = DEFAULT_MOVEMENT.map((m) => current.add(m));
    for (const next of moves) {
      if (map.get(next) !== type) {
        continue;
      }
      queue.push(next);
    }
  }

  return plot;
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
