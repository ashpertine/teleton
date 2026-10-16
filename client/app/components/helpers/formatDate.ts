const formatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function formatDate(datetimeStr: string) {
  const date = new Date(datetimeStr);
  return Number.isNaN(date.getTime()) ? "" : formatter.format(date);
}
