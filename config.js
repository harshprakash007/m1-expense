import path from "node:path";

export function loadConfig(env) {
  const fileSetting = env.EXPENSES_FILE?.trim();
  let dataFile = path.join(import.meta.dirname, "expenses.json");

  // set at all, even if empty: an empty value must not fall back to the real file
  if (fileSetting !== undefined) {
    if (fileSetting === "") {
      return { error: "EXPENSES_FILE is set but empty" };
    }
    // a quoted ~ reaches Node unexpanded
    if (fileSetting.startsWith("~")) {
      return {
        error: "EXPENSES_FILE starts with ~, which isn't expanded here; use $HOME/... or a full path",
      };
    }
    dataFile = path.resolve(fileSetting);
  }

  return { dataFile, debug: env.EXPENSES_DEBUG === "1" };
}
