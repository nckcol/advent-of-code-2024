import { readFile } from "fs/promises";
import path from "path";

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
    let safe = true;

    let sign = 0;
    for (let i = 1; i < report.length; i++) {
      const diff = report[i - 1] - report[i];
      if (Math.abs(diff) > 3 || diff === 0) {
        safe = false;
        break;
      }
      if (sign === 0) {
        sign = Math.sign(diff);
      } else if (sign !== Math.sign(diff)) {
        safe = false;
        break;
      }
    }

    if (safe) {
      safeCount++;
    }
  }
  console.log("part 1:", safeCount);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
