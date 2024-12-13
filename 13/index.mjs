import { readFile } from "fs/promises";
import path from "path";
import { Vec2D } from "./vec2d.mjs";

const PRESS_A_COST = 3;
const PRESS_B_COST = 1;

// useless :)
const MAX_PRESS_COUNT = 100;

function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  let machines = [];
  for (let i = 0; i < lines.length; i += 4) {
    // Button A: X+94, Y+34
    const [xA, yA] = lines[i]
      .match(/^Button A: X\+(\d+), Y\+(\d+)$/)
      .slice(1)
      .map((x) => parseInt(x));
    // Button B: X+22, Y+67
    const [xB, yB] = lines[i + 1]
      .match(/^Button B: X\+(\d+), Y\+(\d+)$/)
      .slice(1)
      .map((x) => parseInt(x));
    // Prize: X=8400, Y=5400
    const [xP, yP] = lines[i + 2]
      .match(/^Prize: X=(\d+), Y=(\d+)$/)
      .slice(1)
      .map((x) => parseInt(x));
    machines.push({
      A: new Vec2D([xA, yA]),
      B: new Vec2D([xB, yB]),
      P: new Vec2D([xP, yP]),
    });
  }

  //   console.log(play(machines[0]));
  let sum1 = 0;
  let sum2 = 0;
  machines.forEach((machine) => {
    const res1 = solve(machine.A, machine.B, machine.P);
    const res2 = solve(
      machine.A,
      machine.B,
      machine.P.add(new Vec2D([10000000000000, 10000000000000]))
    );
    if (isCorrectSolution(res1)) {
      sum1 += calculateCost(res1);
    }
    if (isCorrectSolution(res2)) {
      sum2 += calculateCost(res2);
    }
  });
  console.log(sum1);
  console.log(sum2);
}

function isCorrectSolution(res) {
  return Math.floor(res.x) === res.x && Math.floor(res.y) === res.y;
}

function calculateCost(count) {
  return count.x * PRESS_A_COST + count.y * PRESS_B_COST;
}

function solve(A, B, P) {
  // Button A: X+94, Y+34
  // Button B: X+22, Y+67
  // Prize: X=8400, Y=5400
  // b = (5400 * 94 - 8400 * 34) / (67 * 94 - 22 * 34);
  // b = (507600 - 285600) / (6278 - 748);
  // b = 222000 / 5530;
  // b = 40;

  // well, its good that today's puzzle have no equal buttons :)
  const a = (P.y * B.x - P.x * B.y) / (A.y * B.x - A.x * B.y);
  const b = (P.y - a * A.y) / B.y;
  return new Vec2D([a, b]);
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
