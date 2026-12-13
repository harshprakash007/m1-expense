const AMOUNT_PATTERN = /^(\d{1,7})(?:\.(\d{1,2}))?$/;

export function parseAmount(text) {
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

export function formatRupees(paise) {
  const rupees = Math.floor(paise / 100);
  const rest = String(paise % 100).padStart(2, "0");
  return `₹${rupees}.${rest}`;
}
