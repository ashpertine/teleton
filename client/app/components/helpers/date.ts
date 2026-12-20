const formatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short"
})

export function stripTimeFromDate(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

// returns just the date as a number (empty time value attached, 00:00)
export function getDateAsNumber(date: Date) {
  return stripTimeFromDate(date).getTime();
}

const formatterNoDate = new Intl.DateTimeFormat(undefined, {
  timeStyle: "short",
});

const formatterNoTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

export default function formatDate(datetime: string | number | null, hideTime: boolean = false, hideDate: boolean = false) {
  if (!datetime) return "";
  const date = new Date(datetime);
  if (Number.isNaN(date.getTime())) {
    return ""
  }

  if (hideTime && hideDate) return ""
  else if (hideTime) return formatterNoTime.format(date);
  else if (hideDate) return formatterNoDate.format(date);
  else return formatter.format(date);
}
