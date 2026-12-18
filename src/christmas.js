// The Christmas theme shows itself from 1 December to 6 January, then steps aside on its own.
// Add ?christmas=1 (or =0) to the URL to force it on or off while testing.
export function isChristmasSeason(date = new Date()) {
  const forced = new URLSearchParams(window.location.search).get('christmas');
  if (forced === '1') return true;
  if (forced === '0') return false;
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

// The year the season is counting towards: next year in December, this year in early January.
export function seasonYear(date = new Date()) {
  return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
}
