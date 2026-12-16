import { saveExpenses } from "../storage.js";
import { loadConfig } from "../config.js";

const config = loadConfig(process.env);
if (config.error) {
  console.error(`Error: ${config.error}`);
  process.exit(1);
}

const expenses = [
  { id: "seed0001", paise: 10000, category: "food", note: "Nov 30, 11:50 pm IST", createdAt: "2026-11-30T23:50:00+05:30" },
  { id: "seed0002", paise: 120000, category: "rent", note: "Dec 1, 12:30 am IST", createdAt: "2026-12-01T00:30:00+05:30" },
  { id: "seed0003", paise: 25000, category: "food", note: "Dec 15, 1:00 pm IST", createdAt: "2026-12-15T13:00:00+05:30" },
  { id: "seed0004", paise: 8000, category: "travel", note: "Dec 31, 11:45 pm IST", createdAt: "2026-12-31T23:45:00+05:30" },
  { id: "seed0005", paise: 99900, category: "shopping", note: "Jan 1, 1:00 am IST", createdAt: "2027-01-01T01:00:00+05:30" },
].map((expense) => ({ ...expense, createdAt: new Date(expense.createdAt).toISOString() }));

try {
  await saveExpenses(config.dataFile, expenses);
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
console.log(`Replaced ${config.dataFile} with ${expenses.length} test expenses around month edges.`);
