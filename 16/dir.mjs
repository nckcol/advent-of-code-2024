import { Vec2D } from "./vec2d.mjs";

export const EAST = 0;
export const NORTH = 1;
export const WEST = 2;
export const SOUTH = 3;

export function cw(dir, n = 1) {
  return (dir + 1 * n) % 4;
}

export function ccw(dir, n = 1) {
  return (dir + 3 * n) % 4;
}

export function toVec2D(d) {
  switch (d) {
    case EAST:
      return new Vec2D([1, 0]);
    case NORTH:
      return new Vec2D([0, -1]);
    case WEST:
      return new Vec2D([-1, 0]);
    case SOUTH:
      return new Vec2D([0, 1]);
  }
}
