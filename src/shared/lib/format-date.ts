export function formatDate(
  dateInput: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  if (!dateInput) return "";

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return dateInput;

  return new Intl.DateTimeFormat(locale, options).format(parsed);
}

export function formatShortArabicDate(
  dateInput: string | null | undefined,
): string {
  return formatDate(dateInput, "ar-SY-u-nu-arab", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
