import { readFile } from "fs/promises";
import path from "path";
import { Cache, withCache } from "./cache.mjs";

function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  let stones = lines[0].split(" ").map((stone) => parseInt(stone, 10));

  console.log("part 1:", countList(25, stones));
  console.log("part 2:", countList(75, stones));
}

const cache = Cache({ serialize: (n, stone) => `${n}:${stone}` });

const count = withCache(cache)(function (n, stone) {
  if (n === 0) {
    return 1;
  }
  return countList(n - 1, blink(stone));
});

function countList(n, stones) {
  return stones.map((stone) => count(n, stone)).reduce((a, b) => a + b, 0);
}

function blink(stone) {
  if (stone === 0) {
    return [1];
  } else if (stone.toString().length % 2 === 0) {
    const number = stone.toString();
    const left = parseInt(number.slice(0, number.length / 2), 10);
    const right = parseInt(number.slice(number.length / 2), 10);
    return [left, right];
  } else {
    return [stone * 2024];
  }
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
