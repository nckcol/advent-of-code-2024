import { readFile } from "fs/promises";
import path from "path";
import { Map2D } from "./map2d.mjs";
import { Vec2D } from "./vec2d.mjs";

const MOVE_RIGHT = ">";
const MOVE_UP = "^";
const MOVE_LEFT = "<";
const MOVE_DOWN = "v";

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

  print(map, start, end);

  const solution = solve(map, start, end);
  let min = Infinity;
  for (const deer of solution) {
    if (deer.score < min) {
      min = deer.score;
    }
  }

  console.log("part 1:", min);

  const all = solution.filter((d) => d.score === min);
  const seats = new Set();
  for (const deer of all) {
    for (const point of deer.points) {
      seats.add(point.toString());
    }
  }

  // +1 because the end point is not included in the set
  console.log("part 2:", seats.size + 1);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);

function solve(map, start, end) {
  const complete = [];
  const minScore = new Map();
  const deer = {
    pos: start,
    dir: new Vec2D([1, 0]),
    score: 0,
    steps: [],
    points: [],
  };

  function isComplete(deer) {
    return deer.pos.is(end);
  }

  function serialize(deer) {
    return `${deer.pos.toString()};${deer.dir.toString()}`;
  }

  const queue = [deer];
  while (queue.length > 0) {
    const current = queue.shift();
    if (map.get(current.pos) === WALL) {
      continue;
    }

    if (
      minScore.has(serialize(current)) &&
      minScore.get(serialize(current)) < current.score
    ) {
      continue;
    }

    minScore.set(serialize(current), current.score);

    if (isComplete(current)) {
      complete.push(current);
      continue;
    }

    const next = [rotateCW, rotateCCW, move].map((f) => f(current));
    queue.push(...next);
  }

  return complete;
}

function move(deer) {
  return {
    ...deer,
    pos: deer.pos.add(deer.dir),
    score: deer.score + 1,
    steps: [...deer.steps, "M"],
    points: [...deer.points, deer.pos],
  };
}

function rotateCW(deer) {
  return {
    ...deer,
    dir: new Vec2D([-deer.dir.y, deer.dir.x]),
    score: deer.score + 1000,
    steps: [...deer.steps, "CW"],
  };
}

function rotateCCW(deer) {
  return {
    ...deer,
    dir: new Vec2D([deer.dir.y, -deer.dir.x]),
    score: deer.score + 1000,
    steps: [...deer.steps, "CCW"],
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
