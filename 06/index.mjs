import { readFile } from "fs/promises";
import path from "path";

class Vec2D {
  constructor(init) {
    if (init instanceof Vec2D) {
      this.x = init.x;
      this.y = init.y;
    } else if (Array.isArray(init)) {
      this.x = init[0];
      this.y = init[1];
    } else {
      this.x = init.x;
      this.y = init.y;
    }
  }

  add(other) {
    return new Vec2D([this.x + other.x, this.y + other.y]);
  }

  mul(scalar) {
    return new Vec2D([this.x * scalar, this.y * scalar]);
  }

  toString() {
    return `(${this.x},${this.y})`;
  }
}

class Map2D {
  start = new Vec2D([Infinity, Infinity]);
  end = new Vec2D([-Infinity, -Infinity]);

  constructor(init) {
    this.map = new Map();

    if (init instanceof Map2D) {
      for (const [k, v] of init.map) {
        this.map.set(k, new Map(v));
        this.start = new Vec2D([
          Math.min(this.start.x, k.x),
          Math.min(this.start.y, k.y),
        ]);
        this.end = new Vec2D([
          Math.max(this.end.x, k.x),
          Math.max(this.end.y, k.y),
        ]);
      }
    } else if (Array.isArray(init)) {
      init.forEach((row, y) => {
        row.forEach((value, x) => {
          this.set(new Vec2D([x, y]), value);
          this.start = new Vec2D([
            Math.min(this.start.x, x),
            Math.min(this.start.y, y),
          ]);
          this.end = new Vec2D([
            Math.max(this.end.x, x),
            Math.max(this.end.y, y),
          ]);
        });
      });
    }
  }

  has(v) {
    return this.map.has(v.y) && this.map.get(v.y).has(v.x);
  }

  get(v) {
    return this.map.get(v.y)?.get(v.x);
  }

  row(y) {
    const row = new Map();
    for (const [x, value] of this.map.get(y)) {
      row.set(x, value);
    }
    return row;
  }

  col(x) {
    const col = new Map();
    for (const [y, value] of this.map) {
      col.set(y, value.get(x));
    }
    return col;
  }

  entries() {
    const entries = [];
    for (const [y, row] of this.map) {
      for (const [x, value] of row) {
        entries.push([new Vec2D([x, y]), value]);
      }
    }
    return entries;
  }

  fill(start, end, fn) {
    for (let y = start.y; y <= end.y; y++) {
      for (let x = start.x; x <= end.x; x++) {
        this.set(new Vec2D([x, y]), fn(new Vec2D([x, y])));
      }
    }
  }

  set(v, value) {
    if (!this.map.has(v.y)) {
      this.map.set(v.y, new Map());
    }
    this.map.get(v.y).set(v.x, value);
    this.start = new Vec2D([
      Math.min(this.start.x, v.x),
      Math.min(this.start.y, v.y),
    ]);
    this.end = new Vec2D([
      Math.max(this.end.x, v.x),
      Math.max(this.end.y, v.y),
    ]);
  }

  toString() {
    let str = "";
    for (const [_y, row] of this.map) {
      for (const [_x, value] of row) {
        str += value;
      }
      str += "\n";
    }
    return str;
  }
}

function main(input) {
  const lines = input.split("\n").map((line) => line.split(""));
  lines.pop(); // remove last empty line

  const map = new Map2D(lines);

  let initGuard;

  for (const [pos, tile] of map.entries()) {
    switch (tile) {
      case "^":
        initGuard = {
          pos,
          dir: new Vec2D([0, -1]),
        };
        map.set(pos, ".");
        break;
      case ">":
        initGuard = {
          pos,
          dir: new Vec2D([1, 0]),
        };
        map.set(pos, ".");
        break;
      case "v":
        initGuard = {
          pos,
          dir: new Vec2D([0, 1]),
        };
        map.set(pos, ".");
        break;
      case "<":
        initGuard = {
          pos,
          dir: new Vec2D([-1, 0]),
        };
        map.set(pos, ".");
        break;
    }
  }

  let guard = { pos: new Vec2D(initGuard.pos), dir: new Vec2D(initGuard.dir) };

  // console.log(map.toString());
  // console.log(map.start, map.end);

  const visited = new Map2D();
  // visited.fill(map.start, map.end, () => 0);

  while (map.has(guard.pos)) {
    visited.set(guard.pos, 1);
    let max = 4;
    // console.log(map.get(guard.pos.add(guard.dir)));
    while (map.get(guard.pos.add(guard.dir)) === "#" && max--) {
      guard.dir = rotateCW(guard.dir);
    }

    guard.pos = guard.pos.add(guard.dir);
  }

  let count = 0;
  for (const [_pos, v] of visited.entries()) {
    if (v) {
      count += 1;
    }
  }
  console.log("part 1:", count);

  let loops = 0;
  for (const [pos, v] of visited.entries()) {
    const guard = {
      pos: new Vec2D(initGuard.pos),
      dir: new Vec2D(initGuard.dir),
    };
    const loopMap = new Map2D(map);
    loopMap.set(pos, "#");

    if (hasLoop(loopMap, guard)) {
      loops += 1;
    }
  }
  console.log("part 2:", loops);
}

function rotateCW(v) {
  return new Vec2D([-v.y, v.x]);
}

function hasLoop(map, guard) {
  const visited = new Map2D();

  while (map.has(guard.pos)) {
    if (!visited.has(guard.pos)) {
      visited.set(guard.pos, []);
    }
    if (visited.get(guard.pos).includes(guard.dir.toString())) {
      return true;
    }
    visited.get(guard.pos).push(guard.dir.toString());
    let max = 4;
    // console.log(map.get(guard.pos.add(guard.dir)));
    while (map.get(guard.pos.add(guard.dir)) === "#" && max--) {
      guard.dir = rotateCW(guard.dir);
      if (visited.get(guard.pos).includes(guard.dir.toString())) {
        return true;
      }
      visited.get(guard.pos).push(guard.dir.toString());
    }

    guard.pos = guard.pos.add(guard.dir);
  }

  return false;
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
