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
  constructor(init) {
    this.map = new Map();

    if (init instanceof Map2D) {
      for (const [k, v] of init.map) {
        this.map.set(k, new Map(v));
      }
    } else if (Array.isArray(init)) {
      init.forEach((row, y) => {
        row.forEach((value, x) => {
          this.set(new Vec2D([x, y]), value);
        });
      });
    }
  }

  get(v) {
    return this.map.get(v.x)?.get(v.y);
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

  set(v, value) {
    if (!this.map.has(v.y)) {
      this.map.set(v.y, new Map());
    }
    this.map.get(v.y).set(v.x, value);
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

const XMAS = "XMAS".split("");
const MOVEMENT_OPTIONS = [
  new Vec2D([0, 1]),
  new Vec2D([1, 1]),
  new Vec2D([1, 0]),
  new Vec2D([1, -1]),
  new Vec2D([0, -1]),
  new Vec2D([-1, -1]),
  new Vec2D([-1, 0]),
  new Vec2D([-1, 1]),
];
const XMAS_PATTERNS = [
  // M.S
  // .A.
  // M.S
  [
    [new Vec2D([0, 0]), "M"],
    [new Vec2D([0, 2]), "S"],
    [new Vec2D([1, 1]), "A"],
    [new Vec2D([2, 0]), "M"],
    [new Vec2D([2, 2]), "S"],
  ],
  // S.S
  // .A.
  // M.M
  [
    [new Vec2D([0, 0]), "S"],
    [new Vec2D([0, 2]), "S"],
    [new Vec2D([1, 1]), "A"],
    [new Vec2D([2, 0]), "M"],
    [new Vec2D([2, 2]), "M"],
  ],
  // S.M
  // .A.
  // S.M
  [
    [new Vec2D([0, 0]), "S"],
    [new Vec2D([0, 2]), "M"],
    [new Vec2D([1, 1]), "A"],
    [new Vec2D([2, 0]), "S"],
    [new Vec2D([2, 2]), "M"],
  ],
  // M.M
  // .A.
  // S.S
  [
    [new Vec2D([0, 0]), "M"],
    [new Vec2D([0, 2]), "M"],
    [new Vec2D([1, 1]), "A"],
    [new Vec2D([2, 0]), "S"],
    [new Vec2D([2, 2]), "S"],
  ],
];

function main(input) {
  const lines = input.split("\n").map((line) => line.split(""));
  lines.pop(); // remove last empty line

  const map = new Map2D(lines);

  let count1 = 0;
  for (const [v] of map.entries()) {
    MOVEMENT_OPTIONS.forEach((m) => {
      count1 += findXmas(map, v, m);
    });
  }
  console.log("part 1:", count1);

  let count2 = 0;
  for (const [v] of map.entries()) {
    XMAS_PATTERNS.forEach((p) => {
      count2 += match(map, v, p);
    });
  }
  console.log("part 2:", count2);
}

function findXmas(map, v, m, c = 0) {
  if (c === XMAS.length) {
    return 1;
  }

  if (map.get(v) !== XMAS[c]) {
    return 0;
  } else {
    return findXmas(map, v.add(m), m, c + 1);
  }
}

function match(map, start, pattern) {
  for (const [v, l] of pattern) {
    if (map.get(v.add(start)) !== l) {
      return 0;
    }
  }
  return 1;
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
