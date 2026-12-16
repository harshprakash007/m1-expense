import { writeFile, readFile, rename } from "node:fs/promises";
import { rmSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";

export async function loadExpenses(dataFile) {
  let text;
  try {
    text = await readFile(dataFile, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") {
      return [];
    }
    if (err.code === "EISDIR") {
      throw new Error(`${dataFile} is a folder, not a file`, { cause: err });
    }
    throw err;
  }

  let expenses;
  try {
    expenses = JSON.parse(text);
  } catch (err) {
    throw new Error(
      `${dataFile} is not valid JSON (${err.message}). Fix or move it, then try again.`,
      { cause: err },
    );
  }

  if (!Array.isArray(expenses)) {
    throw new Error(`${dataFile} must contain a list of expenses`);
  }
  return expenses;
}

export async function saveExpenses(dataFile, expenses) {
  const tempFile = tempFileFor(dataFile);
  try {
    await writeFile(tempFile, JSON.stringify(expenses, null, 2));
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error(`folder ${path.dirname(dataFile)} does not exist`, { cause: err });
    }
    throw err;
  }
  await rename(tempFile, dataFile);
}

// sync, because it runs right before process.exit()
export function removeTempFile(dataFile) {
  rmSync(tempFileFor(dataFile), { force: true });
}

export function newId() {
  return randomBytes(4).toString("hex");
}

function tempFileFor(dataFile) {
  return `${dataFile}.tmp`;
}
