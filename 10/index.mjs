import { readFile } from "fs/promises";
import path from "path";
import { Map2D } from "./map2d.mjs";
import { bfs } from "./bfs.mjs";
import { bfsTrails } from "./bfs-trails.mjs";

function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  const map = new Map2D(lines.map((line) => line.split("")));
  const trailhead = [];

  for (const [pos, value] of map.entries()) {
    if (value === "0") {
      trailhead.push(pos);
    }
  }

  console.log(map.toString());

  let count1 = 0;
  let count2 = 0;

  for (const start of trailhead) {
    const res = bfs(map, start);
    const trails = bfsTrails(map, start);
    // console.log(trails);
    count1 += res;
    count2 += trails.length;
  }

  console.log(count1);
  console.log(count2);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
