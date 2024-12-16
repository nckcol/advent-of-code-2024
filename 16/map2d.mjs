import { Vec2D } from "./vec2d.mjs";

export class Map2D {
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

  size() {
    return this.end.add(this.start.mul(-1)).add(new Vec2D([1, 1]));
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
