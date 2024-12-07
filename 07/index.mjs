import { readFile } from "fs/promises";
import path from "path";

const OP_ADD = 0;
const OP_MUL = 1;
const OP_CON = 2;

function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  const equations = lines.map((line) => {
    const [lhs, rhs] = line.split(": ");
    return [parseInt(lhs, 10), rhs.split(" ").map((v) => parseInt(v, 10))];
  });

  let part1 = 0;
  for (const e of equations) {
    console.log(e);
    const sol = findSolution(e[0], e[1]);
    if (sol) {
      part1 += e[0];
    }
  }

  console.log("part 1:", part1);
}

function findSolution(result, operands, operations = []) {
  if (operands.length === 1) {
    if (operands[0] === result) {
      return operations;
    } else {
      return null;
    }
  }

  const [a, b, ...rest] = operands;

  return (
    findSolution(result, [a + b, ...rest], [...operations, OP_ADD]) ||
    findSolution(result, [a * b, ...rest], [...operations, OP_MUL]) ||
    findSolution(
      result,
      [parseInt(a.toString() + b.toString(), 10), ...rest],
      [...operations, OP_CON]
    )
  );
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
