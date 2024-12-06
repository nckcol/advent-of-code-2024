import { readFile } from "fs/promises";
import path from "path";

function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  const orders = [];
  let updatesStage = false;
  const updates = [];
  for (const line of lines) {
    if (!line) {
      updatesStage = true;
      continue;
    }

    if (updatesStage) {
      updates.push(line.split(",").map((n) => parseInt(n)));
    } else {
      orders.push(line.split("|").map((n) => parseInt(n)));
    }
  }

  let sum1 = 0;
  let sum2 = 0;
  for (const update of updates) {
    if (isUpdateValid(orders, update)) {
      sum1 += update[(update.length - 1) / 2];
    } else {
      const fixedUpdate = fixUpdate(orders, update);
      sum2 += fixedUpdate[(update.length - 1) / 2];
    }
  }

  console.log("part 1:", sum1);
  console.log("part 2:", sum2);
}

function isUpdateValid(orders, update) {
  const indexMap = new Map();
  update.forEach((n, i) => {
    indexMap.set(n, i);
  });

  for (const [a, b] of orders) {
    if (
      indexMap.has(a) &&
      indexMap.has(b) &&
      indexMap.get(a) >= indexMap.get(b)
    ) {
      return false;
    }
  }

  return true;
}

function fixUpdate(orders, update) {
  const comparisonMap = new Map();

  orders.forEach(([a, b]) => {
    comparisonMap.set(`${a}|${b}`, 1);
    comparisonMap.set(`${b}|${a}`, -1);
  });

  return update.sort((a, b) => {
    if (!comparisonMap.has(`${a}|${b}`)) {
      return 0;
    } else {
      return comparisonMap.get(`${a}|${b}`);
    }
  });
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
