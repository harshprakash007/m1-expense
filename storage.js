import { writeFile, readFile, rename } from "node:fs/promises";

import { randomBytes } from "node:crypto";

import path from "node:path";

const DATA_FILE = path.join(import.meta.dirname, "expenses.json");

const DATA_FILE_TEMP = path.join(import.meta.dirname, "expenses.json.tmp");

export async function loadExpenses() {
  try {
    const text = await readFile(DATA_FILE, "utf8");
    const expenses = JSON.parse(text);
    return expenses;
  } catch (err) {
    if (err.code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

export async function saveExpenses(expenses) {
  await writeFile(DATA_FILE_TEMP, JSON.stringify(expenses, null, 2));
  await rename(DATA_FILE_TEMP, DATA_FILE);
}

export function newId() {
  return randomBytes(4).toString("hex");
}
