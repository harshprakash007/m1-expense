// Usage: EXPENSES_FILE=/tmp/big.json node scripts/seed-many.js [count]   (default 1,000,000)
import { saveExpenses } from "../storage.js";
import { loadConfig } from "../config.js";

if (!process.env.EXPENSES_FILE) {
  console.error("Refusing to overwrite your real expenses. Run it with EXPENSES_FILE=/tmp/big.json");
  process.exit(1);
}

const config = loadConfig(process.env);
if (config.error) {
  console.error(`Error: ${config.error}`);
  process.exit(1);
}

const count = Number(process.argv[2] ?? 1_000_000);
if (!Number.isInteger(count) || count < 1) {
  console.error("count must be a whole number above 0");
  process.exit(1);
}

const categories = ["food", "rent", "travel", "shopping"];
const start = Date.UTC(2026, 0, 1);
const expenses = [];
for (let i = 0; i < count; i++) {
  expenses.push({
    id: i.toString(16).padStart(8, "0"),
    paise: 100 + (i % 5000),
    category: categories[i % categories.length],
    note: null,
    createdAt: new Date(start + i * 30_000).toISOString(),
  });
}

try {
  await saveExpenses(config.dataFile, expenses);
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
console.log(`Wrote ${count} expenses to ${config.dataFile}`);
