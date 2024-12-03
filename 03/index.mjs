import { readFile } from "fs/promises";
import path from "path";

const COMMAND_MUL = "mul";
const COMMAND_DO = "do";
const COMMAND_DONT = "don't";

function main(input) {
  const commands = [];

  const text = input.split("\n").join("");

  for (const match of text.matchAll(
    /((mul)\((\d+)\,(\d+)\))|((do)\(\))|(don't)\(\)/g
  )) {
    if (match[2] === COMMAND_MUL) {
      commands.push([COMMAND_MUL, match[3], match[4]]);
    } else if (match[6] === COMMAND_DO) {
      commands.push([COMMAND_DO]);
    } else if (match[7] === COMMAND_DONT) {
      commands.push([COMMAND_DONT]);
    }
  }

  let sum = 0;
  let skip = false;
  for (const command of commands) {
    if (command[0] === COMMAND_DO) {
      skip = false;
    } else if (command[0] === COMMAND_DONT) {
      skip = true;
    } else if (skip) {
      continue;
    } else if (command[0] === COMMAND_MUL) {
      const a = parseInt(command[1]);
      const b = parseInt(command[2]);
      if (String(a) !== command[1] || String(b) !== command[2]) {
        console.log("Invalid input", command, a, b);
        continue;
      }
      sum += a * b;
    }
  }

  console.log(sum);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
