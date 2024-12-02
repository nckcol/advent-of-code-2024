import { readFile } from "fs/promises";
import path from "path";

function findFirstUnsafe(report) {
  let sign = 0;
  for (let i = 1; i < report.length; i++) {
    const diff = report[i - 1] - report[i];
    if (diff === 0 || Math.abs(diff) > 3) {
      return i;
    }
    if (sign === 0) {
      sign = Math.sign(diff);
    } else if (sign !== Math.sign(diff)) {
      return i;
    }
  }
  return -1;
}

function remove(arr, index) {
  return arr.slice(0, index).concat(arr.slice(index + 1));
}

function main(input) {
  const reportList = [];

  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  for (const line of lines) {
    const report = line.split(" ").map(Number);
    reportList.push(report);
  }

  // 1st task
  let safeCount = 0;

  for (const report of reportList) {
    if (findFirstUnsafe(report) === -1) {
      safeCount++;
    }
  }
  console.log("part 1:", safeCount);

  // 2nd task
  let safeCountDampened = 0;

  for (const report of reportList) {
    if (findFirstUnsafe(report) === -1) {
      safeCountDampened++;
      continue;
    }
    for (let i = 0; i < report.length; i++) {
      if (findFirstUnsafe(remove(report, i)) === -1) {
        safeCountDampened++;
        break;
      }
    }
  }
  console.log("part 2:", safeCountDampened);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
