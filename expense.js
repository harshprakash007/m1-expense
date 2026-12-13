const USAGE = "Usage: node expense.js <add|list|summary> ...";

// Up to 7 rupee digits, then optionally a dot and 1-2 paise digits.
// Anchored with ^ and $, so the whole string must match.
const AMOUNT_PATTERN = /^(\d{1,7})(?:\.(\d{1,2}))?$/;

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

// Turns untrusted text into integer paise, or an error message.
// Money never goes through a float: "12.5" becomes 1250 exactly.
function parseAmount(text) {
  const match = AMOUNT_PATTERN.exec(text ?? "");
  if (!match) {
    return { error: "amount must look like 250 or 12.50" };
  }

  const [, rupees, paiseDigits = ""] = match;
  const paise = Number(rupees) * 100 + Number(paiseDigits.padEnd(2, "0"));
  if (paise <= 0) {
    return { error: "amount must be more than 0" };
  }
  return { paise };
}

function formatRupees(paise) {
  const rupees = Math.floor(paise / 100);
  const rest = String(paise % 100).padStart(2, "0");
  return `₹${rupees}.${rest}`;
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
