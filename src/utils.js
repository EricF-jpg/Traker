// Преобразует дату YYYY-MM-DD в подпись вида «21 окт.» / "Oct 21".
export function formatDate(dateString, locale = "ru-RU") {
  const date = new Date(`${dateString}T12:00:00`);
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short"
  }).format(date);
}

// Показывает сумму, которая хранится в копейках, в формате рублей.
export function formatMoney(kopeks, locale = "ru-RU", withDecimals = false) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "RUB",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: 2
  }).format(kopeks / 100);
}

// Подпись месяца вида «октябрь 2026» / "October 2026" по ключу YYYY-MM.
export function formatMonth(monthKey, locale = "ru-RU") {
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" })
    .format(new Date(`${monthKey}-15T12:00:00`));
}

export function currentMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
}

// Проверяем, что данные из localStorage имеют ожидаемую структуру.
export function isValidExpenseList(value) {
  return Array.isArray(value) && value.every((item) =>
    item &&
    typeof item.id === "string" &&
    Number.isInteger(item.amountKopeks) &&
    item.amountKopeks > 0 &&
    typeof item.category === "string" &&
    typeof item.spentAt === "string" &&
    typeof item.comment === "string"
  );
}