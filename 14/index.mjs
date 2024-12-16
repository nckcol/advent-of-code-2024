import { readFile, writeFile } from "fs/promises";
import { createWriteStream } from "fs";
import path from "path";
import { Map2D } from "./map2d.mjs";
import { Vec2D } from "./vec2d.mjs";

const START = new Vec2D([0, 0]);
const END = new Vec2D([100, 102]);
// const END = new Vec2D([10, 6]);

async function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  const robots = [];

  for (const line of lines) {
    const [p, v] = line.split(" ");
    const [_1, px, py] = p
      .match(/p=(-?\d+),(-?\d+)/)
      .map((x) => parseInt(x, 10));
    const [_2, vx, vy] = v
      .match(/v=(-?\d+),(-?\d+)/)
      .map((x) => parseInt(x, 10));
    robots.push({ p: new Vec2D([px, py]), v: new Vec2D([vx, vy]) });
  }

  // console.log(robots);
  await writeFile(path.resolve(import.meta.dirname, "./output.txt"), "");
  const output = createWriteStream(
    path.resolve(import.meta.dirname, "./output.txt")
  );

  for (let i = 0; i < 10000; i++) {
    const map = new Map2D();
    map.fill(START, END, () => ".");
    for (const robot of robots) {
      // console.log(robot.p.toString());
      map.set(robot.p, "#");
      robot.p = cycle(START, END, robot.p.add(robot.v));
    }
    console.log(i);
    if (i % 101 !== 93) {
      continue;
    }
    // console.log(map.toString());
    output.write("\n" + i + "\n");
    output.write(map.toString());
    // await keypress();
  }

  output.end();

  let q1 = 0,
    q2 = 0,
    q3 = 0,
    q4 = 0;
  const MID = new Vec2D([END.x / 2, END.y / 2]);
  for (const robot of robots) {
    if (robot.p.x < MID.x && robot.p.y < MID.y) {
      q1++;
    } else if (robot.p.x > MID.x && robot.p.y < MID.y) {
      q2++;
    } else if (robot.p.x > MID.x && robot.p.y > MID.y) {
      q3++;
    } else if (robot.p.x < MID.x && robot.p.y > MID.y) {
      q4++;
    }
  }

  console.log("part:", q1 * q2 * q3 * q4);
}

function cycle(start, end, pos) {
  const s = end.add(start.mul(-1)).add(new Vec2D([1, 1]));

  return new Vec2D([
    start.x + ((pos.x - start.x + s.x) % s.x),
    start.y + ((pos.y - start.y + s.y) % s.y),
  ]);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);

async function keypress() {
  process.stdin.setRawMode(true);
  return new Promise((resolve) =>
    process.stdin.once("data", (data) => {
      const byteArray = [...data];
      if (byteArray.length > 0 && byteArray[0] === 3) {
        console.log("^C");
        process.exit(1);
      }
      process.stdin.setRawMode(false);
      resolve();
    })
  );
}
