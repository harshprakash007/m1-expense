import { parseAmount, formatRupees } from "./money.js";
import { loadExpenses, saveExpenses, removeTempFile, newId } from "./storage.js";
import { parseMonth, monthKey } from "./dates.js";
import { loadConfig } from "./config.js";
import { installSignalHandlers, installCrashHandlers, runCritical } from "./lifecycle.js";

const USAGE = [
  "Usage: node expense.js <add <amount> <category> [note] | list | summary [--month YYYY-MM]>",
  "Environment: EXPENSES_FILE=<path to the data file>  EXPENSES_DEBUG=1 (show stack traces)",
].join("\n");

const [command, ...rest] = process.argv.slice(2);

const config = loadConfig(process.env);
if (config.error) {
  fail(config.error);
} else {
  const cleanup = () => removeTempFile(config.dataFile);
  installCrashHandlers({ debug: config.debug, onCrash: cleanup });
  installSignalHandlers({ onForceStop: cleanup });

  try {
    await runCommand(command, rest, config.dataFile);
  } catch (err) {
    if (config.debug) {
      console.error(err.stack);
      process.exitCode = 1;
    } else {
      fail(err.message);
    }
  }
}

async function runCommand(name, args, dataFile) {
  switch (name) {
    case "add":
      await addExpense(args, dataFile);
      break;
    case "list":
      await listExpenses(dataFile);
      break;
    case "summary":
      await showSummary(args, dataFile);
      break;
    default:
      if (name !== undefined) {
        console.error(`Unknown command: ${name}`);
      }
      console.error(USAGE);
      process.exitCode = 1;
  }
}

async function addExpense(args, dataFile) {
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

  const expense = {
    id: newId(),
    paise: amount.paise,
    category,
    note: note || null,
    createdAt: new Date().toISOString(),
  };

  const expenses = await loadExpenses(dataFile);
  expenses.push(expense);
  await runCritical(() => saveExpenses(dataFile, expenses));

  let line = `Added ${expense.id}: ${formatRupees(expense.paise)} ${expense.category}`;
  if (expense.note) {
    line += ` (${expense.note})`;
  }
  console.log(line);
}

async function listExpenses(dataFile) {
  const expenses = await loadExpenses(dataFile);
  if (expenses.length === 0) {
    console.log("No expenses yet.");
    return;
  }

  for (const expense of expenses) {
    let line = `${expense.id}  ${formatRupees(expense.paise).padStart(12)}  ${expense.category}`;
    if (expense.note) {
      line += ` (${expense.note})`;
    }
    console.log(line);
  }
}

async function showSummary(args, dataFile) {
  const options = parseSummaryOptions(args);
  if (options.error) {
    fail(options.error);
    return;
  }

  const allExpenses = await loadExpenses(dataFile);
  const expenses = options.month
    ? allExpenses.filter((expense) => isInMonth(expense, options.month))
    : allExpenses;

  if (expenses.length === 0) {
    console.log(options.month ? `No expenses in ${options.month}.` : "No expenses yet.");
    return;
  }

  if (options.month) {
    console.log(`Summary for ${options.month}`);
  }

  const totals = totalsByCategory(expenses);
  const grandTotal = totals.reduce((sum, row) => sum + row.paise, 0);

  for (const row of totals) {
    console.log(
      `${row.category.padEnd(12)} ${formatRupees(row.paise).padStart(12)}`,
    );
  }
  console.log(`${"Total".padEnd(12)} ${formatRupees(grandTotal).padStart(12)}`);
}

function parseSummaryOptions(args) {
  if (args.length === 0) {
    return { month: null };
  }

  const [flag, value] = args;
  if (flag !== "--month" || args.length > 2) {
    return { error: "use: summary [--month YYYY-MM]" };
  }
  return parseMonth(value);
}

function isInMonth(expense, month) {
  const key = monthKey(expense.createdAt);
  return key === month;
}

function totalsByCategory(expenses) {
  const totals = new Map();
  for (const expense of expenses) {
    const current = totals.get(expense.category) ?? 0;
    totals.set(expense.category, current + expense.paise);
  }

  return [...totals]
    .map(([category, paise]) => ({ category, paise }))
    .sort((a, b) => b.paise - a.paise);
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}
