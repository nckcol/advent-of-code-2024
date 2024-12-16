import { readFile } from "fs/promises";
import path from "path";
import { Map2D } from "./map2d.mjs";
import { Vec2D } from "./vec2d.mjs";

const MOVE_RIGHT = ">";
const MOVE_UP = "^";
const MOVE_LEFT = "<";
const MOVE_DOWN = "v";

const ROBOT = "@";
const WALL = "#";
const EMPTY = ".";
const BOX = "O";
const BOX_L = "[";
const BOX_R = "]";

async function main(input) {
  const [mapInput, movesInput] = input.split("\n\n").map((i) => i.split("\n"));

  const map = new Map2D();
  let boxes = [];
  let robot;

  for (let y = 0; y < mapInput.length; y++) {
    for (let x = 0; x < mapInput[y].length; x++) {
      const pos = new Vec2D([2 * x, y]);
      const value = mapInput[y][x];
      if (value === WALL || value === EMPTY) {
        map.set(pos, value);
        map.set(pos.add(new Vec2D([1, 0])), value);
      } else {
        map.set(pos, EMPTY);
        map.set(pos.add(new Vec2D([1, 0])), EMPTY);
        if (value === ROBOT) {
          robot = pos;
        } else if (value === BOX) {
          boxes.push(pos);
        }
      }
    }
  }

  movesInput.pop(); // remove last empty line
  const moves = movesInput.flatMap((line) => line.split(""));

  print(map, boxes, robot);

  for (const direction of moves) {
    const next = move(robot, direction);
    const [isMovePossible, boxesToMove] = isMovable(
      map,
      boxes,
      next,
      direction
    );
    if (isMovePossible) {
      robot = next;
      for (const boxIndex of boxesToMove) {
        boxes[boxIndex] = move(boxes[boxIndex], direction);
      }
    }
    // print(map, boxes, robot);
  }

  console.log(boxes.map(gps).reduce((a, b) => a + b, 0));

  print(map, boxes, robot);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);

function isMovable(map, boxes, position, direction) {
  const boxesToMove = new Set();

  const collisionCheck = [position];
  const checked = new Set();
  while (collisionCheck.length > 0) {
    const pos = collisionCheck.shift();
    if (checked.has(pos.toString())) {
      continue;
    } else {
      checked.add(pos.toString());
    }
    if (map.get(pos) === WALL) {
      return [false];
    }
    const collidedIndex = boxes.findIndex((box) => collides(box, pos));
    if (collidedIndex < 0) {
      continue;
    }
    boxesToMove.add(collidedIndex);
    const next = move(boxes[collidedIndex], direction);
    collisionCheck.push(next);
    collisionCheck.push(next.add(new Vec2D([1, 0])));
  }

  return [true, boxesToMove.values()];
}

function collides(box, position) {
  return box.is(position) || box.add(new Vec2D([1, 0])).is(position);
}

function move(position, direction) {
  switch (direction) {
    case MOVE_RIGHT:
      return position.add(new Vec2D([1, 0]));
    case MOVE_UP:
      return position.add(new Vec2D([0, -1]));
    case MOVE_LEFT:
      return position.add(new Vec2D([-1, 0]));
    case MOVE_DOWN:
      return position.add(new Vec2D([0, 1]));
  }
}

function print(map, boxes, robot) {
  const mapCopy = new Map2D(map);
  mapCopy.set(robot, ROBOT);
  for (const pos of boxes) {
    mapCopy.set(pos, BOX_L);
    mapCopy.set(pos.add(new Vec2D([1, 0])), BOX_R);
  }
  console.log(mapCopy.toString());
}

function gps(pos) {
  return pos.y * 100 + pos.x;
}
