export class Vec2D {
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

  is(other) {
    return this.x === other.x && this.y === other.y;
  }

  hash() {
    return this.y | (this.x << 16);
  }

  toString() {
    return `(${this.x},${this.y})`;
  }
}
