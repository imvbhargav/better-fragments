const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});

export function dateLabel(timestamp: number) {
  return dateFormat.format(timestamp);
}

export function dateValue(timestamp: number) {
  return new Date(timestamp).toISOString().slice(0, 10);
}
