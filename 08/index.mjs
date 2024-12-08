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
  const antennas = new Map();
  const antinodes = new Map2D();
  // antinodes.fill(map.start, map.end, () => ".");

  for (const [pos, tile] of map.entries()) {
    if (tile !== ".") {
      if (!antennas.has(tile)) {
        antennas.set(tile, []);
      }
      antennas.get(tile).push(pos);
    }
  }

  for (const [f, positions] of antennas.entries()) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const a = positions[i];
        const b = positions[j];
        const d = a.add(b.mul(-1)); // d = a - b
        // aa = a + d
        for (
          let aa = a.add(d);
          inside(map.start, map.end, aa);
          aa = aa.add(d)
        ) {
          antinodes.set(aa, "#");
          map.set(aa, "#");
        }
        // ab = b - d
        for (
          let ab = b.add(d.mul(-1));
          inside(map.start, map.end, ab);
          ab = ab.add(d.mul(-1))
        ) {
          antinodes.set(ab, "#");
          map.set(ab, "#");
        }
      }
    }
  }

  let part1 = 0;
  for (const [p, t] of map.entries()) {
    if (t != ".") {
      part1 += 1;
    }
  }
  console.log(map.toString());
  // console.log(antinodes.toString());

  console.log("part 1:", part1);
}

function inside(start, end, v) {
  return v.x >= start.x && v.x <= end.x && v.y >= start.y && v.y <= end.y;
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
