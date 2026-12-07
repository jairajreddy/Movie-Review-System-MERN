const dayStamp = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

export const getLocalDateValue = (value = new Date()) => {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatShowDate = (value, now = new Date()) => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';

  const day = date.getDate();
  const suffix = day % 100 >= 11 && day % 100 <= 13
    ? 'th'
    : ({ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] || 'th');
  const dateLabel = `${day}${suffix} ${date.toLocaleDateString('en', { month: 'short' }).toUpperCase()} ${date.getFullYear()}`;
  const difference = Math.round((dayStamp(date) - dayStamp(now)) / 86400000);
  const note = difference === 0
    ? 'TODAY'
    : difference === 1
      ? 'TOMORROW'
      : difference > 1 && difference < 7
        ? date.toLocaleDateString('en', { weekday: 'short' }).toUpperCase()
        : '';

  return note ? `${dateLabel} (${note})` : dateLabel;
};

export const formatShowTime = (value) => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return date.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' });
};
