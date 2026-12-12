const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** "2026-12-14T09:30:00Z" -> "14 December 2026" */
export function formatDate(iso: string): string {
  return longDate.format(new Date(iso));
}

/** "2026-12-14T09:30:00Z" -> "14 Dec 2026" (for compact places like list cards) */
export function formatShortDate(iso: string): string {
  return shortDate.format(new Date(iso));
}
