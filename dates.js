const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const TIME_ZONE = "Asia/Kolkata";

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-ca", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
});

export function monthKey(isoString) {
  const formattedDateArray = DATE_TIME_FORMAT.formatToParts(
    new Date(isoString),
  );
  const year = getDatePart(formattedDateArray, "year");
  const month = getDatePart(formattedDateArray, "month");

  return `${year}-${month}`;
}

export function parseMonth(text) {
  if (!MONTH_PATTERN.test(text ?? "")) {
    return { error: "month must look like 2026-12" };
  }
  return { month: text };
}

function getDatePart(formattedDateArray, part) {
  for (const val of formattedDateArray) {
    if (val.type === part) {
      return val.value;
    }
  }
}
