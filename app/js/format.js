// Money and date formatting for HomeLedger. Every figure on the site goes through here
// so dollars and dates always look the same.
export function money(amount) {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return sign + "$" + abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(amount) {
  return "$" + Math.round(amount).toLocaleString("en-US");
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dateLabel(iso) {
  const parts = iso.split("-");
  const month = MONTHS[Number(parts[1]) - 1];
  return month + " " + Number(parts[2]);
}

export function fullDateLabel(iso) {
  const parts = iso.split("-");
  return MONTHS[Number(parts[1]) - 1] + " " + Number(parts[2]) + ", " + parts[0];
}
