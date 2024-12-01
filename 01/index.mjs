import { readFile } from "fs/promises";
import path from "path";

function main(input) {
  const listA = [];
  const listB = [];

  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  for (const line of lines) {
    const [a, b] = line.split("   ").map(Number);
    listA.push(a);
    listB.push(b);
  }

  listA.sort((a, b) => a - b);
  listB.sort((a, b) => a - b);

  let sum = 0;
  for (let i = 0; i < listA.length; i++) {
    sum += Math.abs(listA[i] - listB[i]);
  }
  console.log(sum);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
