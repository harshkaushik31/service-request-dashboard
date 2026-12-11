const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  
  // "2026-12-14T09:30:00Z" -> "14 December 2026"
  export function formatDate(iso: string): string {
    return dateFormatter.format(new Date(iso));
  }