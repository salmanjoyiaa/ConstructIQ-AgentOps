export function addDays(dateValue: string, days: number) {
  const date = new Date(`${dateValue}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return "2026-05-17";
  }

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

export function inferRequiredDate(text: string, fallback = "2026-05-18") {
  const lower = text.toLowerCase();

  if (lower.includes("today")) {
    return "2026-05-16";
  }

  if (lower.includes("tomorrow")) {
    return "2026-05-17";
  }

  const dateMatch = text.match(/\b(2026-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4})\b/);

  if (!dateMatch) {
    return fallback;
  }

  if (dateMatch[1].includes("-")) {
    return dateMatch[1];
  }

  const [month, day, year] = dateMatch[1].split("/");
  const normalizedYear = year.length === 2 ? `20${year}` : year;

  return `${normalizedYear}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}
