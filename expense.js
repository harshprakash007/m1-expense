import { parseAmount, formatRupees } from "./money.js";

const USAGE = "Usage: node expense.js <add|list|summary> ...";

const [command, ...rest] = process.argv.slice(2);

switch (command) {
  case "add":
    addExpense(rest);
    break;
  case "list":
    listExpenses();
    break;
  case "summary":
    showSummary();
    break;
  default:
    if (command !== undefined) {
      console.error(`Unknown command: ${command}`);
    }
    console.error(USAGE);
    process.exitCode = 1;
}

function addExpense(args) {
  const [amountText, category, note] = args;

  const amount = parseAmount(amountText);
  if (amount.error) {
    fail(amount.error);
    return;
  }

  if (!category) {
    fail("category is required");
    return;
  }

  let line = `Added: ${formatRupees(amount.paise)} ${category}`;
  if (note) {
    line += ` (${note})`;
  }
  console.log(line);
}

function listExpenses() {
  console.log("No expenses yet.");
}

function showSummary() {
  console.log("No expenses yet.");
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}
