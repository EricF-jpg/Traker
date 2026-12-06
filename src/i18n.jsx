import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const LANG_KEY = "practice2.lang.v1";
export const LANGS = ["ru", "en"];
const LOCALES = { ru: "ru-RU", en: "en-US" };

// Ключи с суффиксами .one/.few/.many/.other — формы множественного числа.
const dict = {
  ru: {
    "app.title": "Траты — трекер расходов",
    "brand.name": "Траты",
    "brand.tagline": "личный бюджет",
    "nav.caption": "РАБОЧЕЕ ПРОСТРАНСТВО",
    "nav.overview": "Обзор расходов",
    "nav.transactions": "Все операции",
    "nav.openMenu": "Открыть меню",
    "nav.closeMenu": "Закрыть меню",
    "sidebar.local": "Данные хранятся на этом устройстве",
    "topbar.path": "ТРАТЫ / ИНТЕРФЕЙС ПРИЛОЖЕНИЯ",
    "topbar.badge": "УЧЁТ РАСХОДОВ",
    "lang.label": "Язык интерфейса",

    "page.eyebrow": "РАБОЧЕЕ ПРОСТРАНСТВО",
    "page.title": "Обзор расходов",
    "page.subtitle": "Контролируйте повседневные траты и планируйте бюджет.",
    "page.add": "Добавить расход",

    "storage.title": "Проблема с хранилищем",
    "storage.reset": "Сбросить данные",
    "storage.readError": "Не удалось прочитать сохранённые данные: хранилище повреждено. Можно сбросить его после подтверждения.",
    "storage.saveError": "Не удалось сохранить данные. Возможно, хранилище браузера недоступно или переполнено.",
    "storage.saveError2": "Не удалось сохранить данные. Проверьте доступность хранилища браузера.",
    "storage.deleteError": "Не удалось сохранить изменения после удаления.",
    "storage.clearError": "Не удалось очистить хранилище браузера.",
    "storage.resetConfirm": "Удалить повреждённые сохранённые данные и начать с пустого списка?",

    "notice.saved": "Изменения сохранены",
    "notice.added": "Расход добавлен",
    "notice.saveFailed": "Не удалось сохранить расход",
    "notice.deleted": "Расход удалён",
    "notice.storageReset": "Хранилище сброшено",
    "notice.monthCleared": "Месяц очищен",

    "month.overview": "Обзор за месяц",
    "month.clear": "Очистить месяц",

    "summary.aria": "Статистика за месяц",
    "summary.total": "Расходы за месяц",
    "summary.count": "Операций",
    "summary.countNote": "За выбранный месяц",
    "summary.byCategory": "По категориям",
    "summary.empty": "Добавьте расход, чтобы увидеть распределение",
    "ops.one": "операция",
    "ops.few": "операции",
    "ops.many": "операций",
    "ops.other": "операций",
    "records.one": "запись",
    "records.few": "записи",
    "records.many": "записей",
    "records.other": "записей",
    "months.one": "месяце",
    "months.few": "месяцах",
    "months.many": "месяцах",
    "months.other": "месяцах",

    "list.eyebrow": "ИСТОРИЯ",
    "list.title": "Последние операции",
    "list.searchTitle": "Результаты поиска",
    "list.empty.title": "Пока нет расходов",
    "list.empty.text": "Добавьте первую операцию, чтобы увидеть её здесь.",
    "list.edit": "Изменить расход",
    "list.delete": "Удалить расход",
    "list.noResults.title": "Ничего не найдено",
    "list.noResults.text": "Попробуйте изменить запрос или сбросить фильтры.",
    "list.resetFilters": "Сбросить фильтры",
    "list.searchBanner": "Поиск по всем месяцам: найдено {count} в {months}",
    "list.groupTotal": "Итого",
    "list.deleteConfirm": "Удалить расход «{name}»?",

    "filters.search": "Поиск по комментариям и категориям",
    "filters.searchPlaceholder": "Поиск по комментариям и категориям...",
    "filters.category": "Категория",
    "filters.allCategories": "Все категории",
    "filters.month": "Месяц",
    "filters.monthIgnored": "При поиске месяц не учитывается",
    "filters.reset": "Сбросить",

    "cat.Продукты": "Продукты",
    "cat.Транспорт": "Транспорт",
    "cat.Дом": "Дом",
    "cat.Здоровье": "Здоровье",
    "cat.Другое": "Другое",

    "form.eyebrow": "УЧЁТ РАСХОДОВ",
    "form.titleNew": "Новый расход",
    "form.titleEdit": "Изменить расход",
    "form.close": "Закрыть",
    "form.amount": "Сумма, ₽",
    "form.amountPlaceholder": "Например, 620,50",
    "form.category": "Категория",
    "form.date": "Дата",
    "form.comment": "Комментарий",
    "form.optional": "необязательно",
    "form.commentPlaceholder": "Например, обед с коллегами",
    "form.cancel": "Отмена",
    "form.save": "Сохранить",
    "err.amount": "Введите сумму больше 0 и не более 1 000 000 ₽ (до 2 знаков после запятой).",
    "err.category": "Выберите категорию.",
    "err.date": "Укажите реальную дату.",
    "err.comment": "Максимум 120 символов.",

    "clear.title": "Очистить месяц?",
    "clear.warning": "Будут безвозвратно удалены все операции за {month} — {count}, на сумму {total}. Записи, скрытые фильтрами или поиском, тоже будут удалены.",
    "clear.instruction": "Для подтверждения введите {token}",
    "clear.inputLabel": "Подтверждение очистки месяца",
    "clear.confirm": "Удалить всё за месяц",
    "clear.cancel": "Отмена",

    "footer.left": "Траты · Простой учёт личных расходов",
    "footer.right": "Все суммы указаны в рублях"
  },
  en: {
    "app.title": "Expenses — expense tracker",
    "brand.name": "Expenses",
    "brand.tagline": "personal budget",
    "nav.caption": "WORKSPACE",
    "nav.overview": "Expense overview",
    "nav.transactions": "All transactions",
    "nav.openMenu": "Open menu",
    "nav.closeMenu": "Close menu",
    "sidebar.local": "Data is stored on this device",
    "topbar.path": "EXPENSES / APP INTERFACE",
    "topbar.badge": "EXPENSE TRACKING",
    "lang.label": "Interface language",

    "page.eyebrow": "WORKSPACE",
    "page.title": "Expense overview",
    "page.subtitle": "Keep track of everyday spending and plan your budget.",
    "page.add": "Add expense",

    "storage.title": "Storage problem",
    "storage.reset": "Reset data",
    "storage.readError": "Could not read saved data: storage is corrupted. You can reset it after confirmation.",
    "storage.saveError": "Could not save data. Browser storage may be unavailable or full.",
    "storage.saveError2": "Could not save data. Check that browser storage is available.",
    "storage.deleteError": "Could not save changes after deletion.",
    "storage.clearError": "Could not clear browser storage.",
    "storage.resetConfirm": "Delete the corrupted saved data and start with an empty list?",

    "notice.saved": "Changes saved",
    "notice.added": "Expense added",
    "notice.saveFailed": "Could not save the expense",
    "notice.deleted": "Expense deleted",
    "notice.storageReset": "Storage reset",
    "notice.monthCleared": "Month cleared",

    "month.overview": "Monthly overview",
    "month.clear": "Clear month",

    "summary.aria": "Monthly statistics",
    "summary.total": "Spending this month",
    "summary.count": "Transactions",
    "summary.countNote": "For the selected month",
    "summary.byCategory": "By category",
    "summary.empty": "Add an expense to see the breakdown",
    "ops.one": "transaction",
    "ops.other": "transactions",
    "records.one": "record",
    "records.other": "records",
    "months.one": "month",
    "months.other": "months",

    "list.eyebrow": "HISTORY",
    "list.title": "Recent transactions",
    "list.searchTitle": "Search results",
    "list.empty.title": "No expenses yet",
    "list.empty.text": "Add your first transaction to see it here.",
    "list.edit": "Edit expense",
    "list.delete": "Delete expense",
    "list.noResults.title": "Nothing found",
    "list.noResults.text": "Try changing your search or resetting the filters.",
    "list.resetFilters": "Reset filters",
    "list.searchBanner": "Searching all months: {count} found in {months}",
    "list.groupTotal": "Total",
    "list.deleteConfirm": "Delete expense “{name}”?",

    "filters.search": "Search comments and categories",
    "filters.searchPlaceholder": "Search comments and categories...",
    "filters.category": "Category",
    "filters.allCategories": "All categories",
    "filters.month": "Month",
    "filters.monthIgnored": "Month is ignored while searching",
    "filters.reset": "Reset",

    "cat.Продукты": "Groceries",
    "cat.Транспорт": "Transport",
    "cat.Дом": "Home",
    "cat.Здоровье": "Health",
    "cat.Другое": "Other",

    "form.eyebrow": "EXPENSE TRACKING",
    "form.titleNew": "New expense",
    "form.titleEdit": "Edit expense",
    "form.close": "Close",
    "form.amount": "Amount, ₽",
    "form.amountPlaceholder": "E.g. 620.50",
    "form.category": "Category",
    "form.date": "Date",
    "form.comment": "Comment",
    "form.optional": "optional",
    "form.commentPlaceholder": "E.g. lunch with colleagues",
    "form.cancel": "Cancel",
    "form.save": "Save",
    "err.amount": "Enter an amount above 0 and up to ₽1,000,000 (max 2 decimal places).",
    "err.category": "Choose a category.",
    "err.date": "Enter a real date.",
    "err.comment": "Maximum 120 characters.",

    "clear.title": "Clear this month?",
    "clear.warning": "All transactions for {month} will be permanently deleted — {count}, totaling {total}. Records hidden by filters or search will be deleted too.",
    "clear.instruction": "To confirm, type {token}",
    "clear.inputLabel": "Confirm clearing the month",
    "clear.confirm": "Delete everything for the month",
    "clear.cancel": "Cancel",

    "footer.left": "Expenses · Simple personal expense tracking",
    "footer.right": "All amounts are in rubles"
  }
};

// Язык по умолчанию: сохранённый выбор пользователя, иначе язык браузера
// (русский для ru, для всех остальных — английский).
function detectBrowserLang() {
  const preferred = (navigator.languages && navigator.languages.length)
    ? navigator.languages[0]
    : navigator.language;
  return String(preferred || "").toLowerCase().startsWith("ru") ? "ru" : "en";
}

function readStoredLang() {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (LANGS.includes(stored)) return stored;
  } catch { /* хранилище недоступно — определяем по браузеру */ }
  return detectBrowserLang();
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);
  const locale = LOCALES[lang];

  const setLang = useCallback((next) => {
    if (!LANGS.includes(next)) return;
    setLangState(next);
    try { localStorage.setItem(LANG_KEY, next); } catch { /* не критично */ }
  }, []);

  // Подставляет {параметры} в строку перевода.
  const t = useCallback((key, params) => {
    const text = dict[lang][key] ?? dict.ru[key] ?? key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? `{${name}}`));
  }, [lang]);

  // Выбирает форму слова по числу: tp("ops", 3) -> «операции» / "transactions".
  const tp = useCallback((key, count) => {
    const rule = new Intl.PluralRules(locale).select(count);
    return dict[lang][`${key}.${rule}`] ?? dict[lang][`${key}.other`] ?? dict[lang][`${key}.many`] ?? key;
  }, [lang, locale]);

  // Подпись категории: в хранилище лежит русское имя, показываем перевод.
  const catLabel = useCallback((category) => dict[lang][`cat.${category}`] ?? category, [lang]);

  // Названия категории на всех языках — нужны для поиска.
  const catSearchText = useCallback((category) =>
    LANGS.map((code) => dict[code][`cat.${category}`] ?? category).join(" "), []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = dict[lang]["app.title"];
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, locale, t, tp, catLabel, catSearchText }),
    [lang, setLang, locale, t, tp, catLabel, catSearchText]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n должен вызываться внутри I18nProvider");
  return ctx;
}
