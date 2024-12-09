import { readFile } from "fs/promises";
import path from "path";

function main(input) {
  const lines = input.split("\n");
  lines.pop(); // remove last empty line

  const diskMap = lines
    .flatMap((line) => line.split(""))
    .map((x) => parseInt(x, 10))
    .map((size, i) => ({
      id: i % 2 === 1 ? -1 : i / 2,
      size,
    }));

  let pos = 0;
  let checkSum = 0;
  const oldDiskMap = [...diskMap.map((x) => ({ ...x }))];
  let lastIndex = oldDiskMap.length - 1;
  const newDiskMap = [];

  for (const [index, block] of oldDiskMap.entries()) {
    if (index === lastIndex) {
      for (let i = 0; i < block.size; i++) {
        checkSum += (pos + i) * block.id;
        newDiskMap.push({
          id: block.id,
          size: 1,
        });
      }
      break;
    } else if (index > lastIndex) {
      break;
    }
    if (block.id !== -1) {
      for (let i = 0; i < block.size; i++) {
        checkSum += (pos + i) * block.id;
        newDiskMap.push({
          id: block.id,
          size: 1,
        });
      }
    } else {
      for (let i = 0; i < block.size; i++) {
        for (
          ;
          (oldDiskMap[lastIndex].id === -1 ||
            oldDiskMap[lastIndex].size === 0) &&
          lastIndex > index;
          lastIndex -= 1
        ) {}
        if (lastIndex <= index) {
          break;
        }
        checkSum += (pos + i) * oldDiskMap[lastIndex].id;
        newDiskMap.push({ id: oldDiskMap[lastIndex].id, size: 1 });
        oldDiskMap[lastIndex].size -= 1;
      }
    }
    pos += block.size;
  }

  console.log("part 1:", checkSum);

  const betterDiskMap = [...diskMap.map((x) => ({ ...x }))];
  const processed = new Map();
  for (let ri = betterDiskMap.length - 1; ri > 0; ri -= 1) {
    const block = betterDiskMap[ri];
    if (!block || block.id === -1 || processed.has(block.id)) {
      continue;
    }
    processed.set(block.id, 1);

    let li;
    for (li = 0; ri > li; li += 1) {
      const space = betterDiskMap[li];
      if (space.id !== -1) {
        continue;
      }

      if (block.size > 0 && block.size <= space.size) {
        break;
      }
    }

    if (ri <= li) {
      continue;
    }

    moveBlock(betterDiskMap, ri, li);
    compactDiskMap(betterDiskMap);
    ri = betterDiskMap.length - 1;
  }

  // printDiskMap(betterDiskMap);
  console.log("part 2:", calculateCheckSum(betterDiskMap));
}

function calculateCheckSum(diskMap) {
  let pos = 0;
  let checkSum = 0;
  for (const block of diskMap) {
    if (block.id === -1) {
      pos += block.size;
      continue;
    }
    for (let i = 0; i < block.size; i++) {
      checkSum += (pos + i) * block.id;
    }
    pos += block.size;
  }
  return checkSum;
}

function printDiskMap(diskMap) {
  console.log(
    diskMap
      .map((block) =>
        (block.id === -1 ? "." : String(block.id)).repeat(block.size)
      )
      .join("")
  );
}

function moveBlock(diskMap, blockPos, spacePos) {
  const block = diskMap[blockPos];
  const space = diskMap[spacePos];
  if (space.id !== -1) {
    throw new Error("Block at " + spacePos + " is not a free space");
  }
  if (block.id === -1) {
    throw new Error("Block at " + blockPos + " is a free space");
  }
  if (block.size > space.size) {
    throw new Error(
      "Block at " + blockPos + " is too big for space at " + spacePos
    );
  }
  diskMap.splice(blockPos, 1, { id: -1, size: block.size });
  diskMap.splice(spacePos, 1, { id: block.id, size: block.size });
  const spaceLeft = space.size - block.size;
  if (spaceLeft > 0) {
    diskMap.splice(spacePos + 1, 0, { id: -1, size: spaceLeft });
  }
}

function compactDiskMap(diskMap) {
  for (let i = 0; i + 1 < diskMap.length; i += 1) {
    if (diskMap[i].id === diskMap[i + 1].id) {
      diskMap[i] = {
        id: diskMap[i].id,
        size: diskMap[i].size + diskMap[i + 1].size,
      };
      diskMap.splice(i + 1, 1);
      i -= 1;
    } else if (diskMap[i + 1].size === 0) {
      diskMap.splice(i + 1, 1);
      i -= 1;
    }
  }
}

readFile(path.resolve(import.meta.dirname, "./input.txt"), "utf8").then(main);
