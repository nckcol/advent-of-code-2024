import { readFile } from "fs/promises";
import path from "path";
import { Map2D } from "./map2d.mjs";
import { Vec2D } from "./vec2d.mjs";
import { Heap } from "./heap.mjs";
import * as Dir from "./dir.mjs";

const WALL = "#";
const EMPTY = ".";
const START = "S";
const END = "E";

async function main(input) {
  const lines = input.split("\n").map((line) => line.split(""));
  lines.pop(); // remove last empty line

  const map = new Map2D();
  let start, end;

  for (let y = 0; y < lines.length; y++) {
    for (let x = 0; x < lines[y].length; x++) {
      const pos = new Vec2D([x, y]);
      const value = lines[y][x];
      if (value === START) {
        start = pos;
        map.set(pos, EMPTY);
      } else if (value === END) {
        end = pos;
        map.set(pos, EMPTY);
      } else {
        map.set(pos, value);
      }
    }
  }

  // print(map, start, end);

  console.time("solve");
  const solution = solve(map, start, end);
  let min = Infinity;
  for (const deer of solution) {
    if (deer.score < min) {
      min = deer.score;
    }
  }
  console.timeEnd("solve");

  console.log("part 1:", min);

  console.time("unique seats");
  const seats = new Set();
  for (const deer of solution) {
    for (const point of deer.points) {
      seats.add(point.toString());
    }
  }
  console.timeEnd("unique seats");

  // +1 because the end point is not included in the set
  console.log("part 2:", seats.size + 1);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);

function solve(map, start, end) {
  const mapSize = map.size();
  const maxSteps = mapSize.x * mapSize.y;

  const minCost = new Map();
  let bestCost = Infinity;
  let complete = [];

  function shouldExplore(deer) {
    if (deer.points.length > maxSteps) {
      // we have explored too much
      return false;
    }

    if (map.get(deer.pos) === WALL) {
      // we hit a wall
      return false;
    }

    const k = hash(deer);
    if (minCost.has(k) && minCost.get(k) < cost(deer)) {
      // we have already visited this position with a lower score
      return false;
    }

    return true;
  }

  function next(deer) {
    return [rotateCW, rotateCCW, move]
      .map((f) => f(deer))
      .filter(shouldExplore);
  }

  function finish(deer) {
    return deer.pos.is(end);
  }

  const queue = Heap(compare);
  queue.push(init(start));

  while (queue.size() > 0) {
    const current = queue.pop();
    minCost.set(hash(current), cost(current));

    if (finish(current)) {
      if (cost(current) < bestCost) {
        bestCost = cost(current);
        complete = [current];
      } else {
        complete.push(current);
      }
      continue;
    }

    queue.push(...next(current));
  }

  return complete;
}

function init(pos) {
  return {
    pos,
    dir: Dir.EAST,
    score: 0,
    points: [],
  };
}

function hash(deer) {
  return deer.pos.y | (deer.pos.x << 16) | (deer.dir << 24);
}

function cost(deer) {
  return deer.score;
}

function compare(a, b) {
  return cost(a) - cost(b);
}

function move(deer) {
  return {
    ...deer,
    pos: deer.pos.add(Dir.toVec2D(deer.dir)),
    score: deer.score + 1,
    points: [...deer.points, deer.pos],
  };
}

function rotateCW(deer) {
  return {
    ...deer,
    dir: Dir.cw(deer.dir),
    score: deer.score + 1000,
  };
}

function rotateCCW(deer) {
  return {
    ...deer,
    dir: Dir.ccw(deer.dir),
    score: deer.score + 1000,
  };
}

function print(map, start, end, deer = null) {
  const mapCopy = new Map2D(map);
  mapCopy.set(start, START);
  mapCopy.set(end, END);
  if (deer) {
    if (deer.dir.x === 1 && deer.dir.y === 0) {
      mapCopy.set(deer.pos, ">");
    } else if (deer.dir.x === 0 && deer.dir.y === -1) {
      mapCopy.set(deer.pos, "^");
    } else if (deer.dir.x === -1 && deer.dir.y === 0) {
      mapCopy.set(deer.pos, "<");
    } else if (deer.dir.x === 0 && deer.dir.y === 1) {
      mapCopy.set(deer.pos, "v");
    }
  }
  console.log(mapCopy.toString());
}
