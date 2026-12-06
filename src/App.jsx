import { useEffect, useMemo, useState } from "react";
import { Plus, Wallet, Menu, X, ReceiptText, LayoutDashboard, Trash2 } from "lucide-react";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import ExpenseFilters from "./components/ExpenseFilters";
import ExpenseSummary from "./components/ExpenseSummary";
import ClearMonthModal from "./components/ClearMonthModal";
import { STORAGE_KEY } from "./data";
import { currentMonth, formatMonth, isValidExpenseList } from "./utils";
import { LANGS, useI18n } from "./i18n";

// Ошибки хранятся как ключи перевода, чтобы текст менялся вместе с языком.
function readExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { items: [], error: "" };
    const parsed = JSON.parse(raw);
    if (!isValidExpenseList(parsed)) throw new Error("invalid structure");
    return { items: parsed, error: "" };
  } catch {
    return { items: [], error: "storage.readError" };
  }
}

export default function App() {
  const { t, tp, lang, setLang, locale, catSearchText } = useI18n();
  const [expenses, setExpenses] = useState(() => readExpenses().items);
  const [storageError, setStorageError] = useState(() => readExpenses().error);
  const [month, setMonth] = useState(currentMonth);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [editingExpense, setEditingExpense] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isClearOpen, setIsClearOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Сохраняем изменения массива в localStorage.
  useEffect(() => {
    if (storageError) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      setStorageError("storage.saveError");
    }
  }, [expenses, storageError]);

  function showNotice(key) {
    setNotice(key);
    window.setTimeout(() => setNotice(""), 3000);
  }

  function handleSave(formData) {
    const nextExpenses = editingExpense
      ? expenses.map((item) => item.id === editingExpense.id ? { ...item, ...formData } : item)
      : [...expenses, { id: crypto.randomUUID(), ...formData }];

    // Проверяем запись до обновления интерфейса, чтобы не сообщать о ложном сохранении.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextExpenses));
      setExpenses(nextExpenses);
      setStorageError("");
      setIsFormOpen(false);
      setEditingExpense(null);
      showNotice(editingExpense ? "notice.saved" : "notice.added");
    } catch {
      setStorageError("storage.saveError2");
      showNotice("notice.saveFailed");
    }
  }

  function handleDelete(expense) {
    const name = expense.comment || t(`cat.${expense.category}`);
    if (!window.confirm(t("list.deleteConfirm", { name }))) return;
    const nextExpenses = expenses.filter((item) => item.id !== expense.id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextExpenses));
      setExpenses(nextExpenses);
      showNotice("notice.deleted");
    } catch {
      setStorageError("storage.deleteError");
    }
  }

  // Очистка месяца: вызывается только из окна подтверждения.
  // Удаляются все операции выбранного месяца, независимо от фильтров и поиска.
  function handleClearMonth() {
    const nextExpenses = expenses.filter((item) => !item.spentAt.startsWith(month));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextExpenses));
      setExpenses(nextExpenses);
      setIsClearOpen(false);
      showNotice("notice.monthCleared");
    } catch {
      setIsClearOpen(false);
      setStorageError("storage.deleteError");
    }
  }

  function updateFilters(changes) {
    if (changes.reset) {
      setMonth(currentMonth());
      setCategory("all");
      setQuery("");
      return;
    }
    if ("month" in changes) setMonth(changes.month);
    if ("category" in changes) setCategory(changes.category);
    if ("query" in changes) setQuery(changes.query);
  }

  const searchText = query.trim().toLocaleLowerCase("ru");
  const isSearching = Boolean(searchText);

  // Без запроса показываем выбранный месяц. С запросом ищем по всем месяцам
  // в комментариях и названиях категорий (на обоих языках); категория-фильтр сохраняется.
  const visibleExpenses = useMemo(() => expenses
    .filter((item) => isSearching || item.spentAt.startsWith(month))
    .filter((item) => category === "all" || item.category === category)
    .filter((item) => !isSearching ||
      item.comment.toLocaleLowerCase("ru").includes(searchText) ||
      catSearchText(item.category).toLocaleLowerCase("ru").includes(searchText))
    .sort((a, b) => b.spentAt.localeCompare(a.spentAt)),
  [expenses, month, category, isSearching, searchText, catSearchText]);

  // Группировка по месяцам: новые месяцы сверху, внутри — новые даты сверху.
  const groups = useMemo(() => {
    const byMonth = new Map();
    for (const item of visibleExpenses) {
      const key = item.spentAt.slice(0, 7);
      if (!byMonth.has(key)) byMonth.set(key, []);
      byMonth.get(key).push(item);
    }
    return [...byMonth.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, items]) => ({
        month: key,
        label: formatMonth(key, locale),
        items,
        total: items.reduce((sum, item) => sum + item.amountKopeks, 0)
      }));
  }, [visibleExpenses, locale]);

  const monthExpenses = expenses.filter((item) => item.spentAt.startsWith(month));
  const hasAnyMonthExpenses = monthExpenses.length > 0;
  const monthTotal = monthExpenses.reduce((sum, item) => sum + item.amountKopeks, 0);
  const hasFilters = isSearching || category !== "all";
  const monthLabel = formatMonth(month, locale);

  function openCreateForm() {
    setEditingExpense(null);
    setIsFormOpen(true);
  }

  function openEditForm(expense) {
    setEditingExpense(expense);
    setIsFormOpen(true);
  }

  function resetBrokenStorage() {
    if (!window.confirm(t("storage.resetConfirm"))) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
      setExpenses([]);
      setStorageError("");
      showNotice("notice.storageReset");
    } catch {
      setStorageError("storage.clearError");
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Wallet size={20} /></div><div><b>{t("brand.name")}</b><small>{t("brand.tagline")}</small></div>
          <button className="mobile-close icon-button" onClick={() => setMobileMenuOpen(false)} aria-label={t("nav.closeMenu")}><X /></button>
        </div>
        <p className="nav-caption">{t("nav.caption")}</p>
        <nav>
          <a className="nav-link active" href="#overview" onClick={() => setMobileMenuOpen(false)}><LayoutDashboard size={17} /> {t("nav.overview")}</a>
          <a className="nav-link" href="#transactions" onClick={() => setMobileMenuOpen(false)}><ReceiptText size={17} /> {t("nav.transactions")}</a>
        </nav>
        <div className="sidebar-bottom"><span className="status-dot" /> {t("sidebar.local")}</div>
      </aside>

      {mobileMenuOpen && <button className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} aria-label={t("nav.closeMenu")} />}

      <main className="main-content" id="overview">
        <header className="topbar">
          <button className="mobile-menu-button icon-button" onClick={() => setMobileMenuOpen(true)} aria-label={t("nav.openMenu")}><Menu /></button>
          <span>{t("topbar.path")}</span>
          <div className="topbar-right">
            <span className="topbar-date">{t("topbar.badge")}</span>
            <div className="lang-switch" role="group" aria-label={t("lang.label")}>
              {LANGS.map((code) => (
                <button key={code} type="button" className={`lang-option ${lang === code ? "active" : ""}`}
                  aria-pressed={lang === code} onClick={() => setLang(code)}>
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="page-heading">
          <div><p className="eyebrow">{t("page.eyebrow")}</p><h1>{t("page.title")}</h1>
            <p className="page-subtitle">{t("page.subtitle")}</p></div>
          <button className="button button-primary add-button" onClick={openCreateForm} aria-label={t("page.add")}><Plus size={17} /> {t("page.add")}</button>
        </div>

        {storageError && <div className="alert alert-error" role="alert">
          <div><b>{t("storage.title")}</b><p>{t(storageError)}</p></div>
          <button className="button button-light" onClick={resetBrokenStorage}>{t("storage.reset")}</button>
        </div>}

        <div className="section-heading">
          <h2>{t("month.overview")}</h2><span className="month-chip">{monthLabel}</span>
          <button className="button button-danger-outline clear-month-button" onClick={() => setIsClearOpen(true)}
            disabled={!hasAnyMonthExpenses}>
            <Trash2 size={14} /> <span>{t("month.clear")}</span>
          </button>
        </div>
        <ExpenseSummary items={expenses} month={month} />

        <section className="panel transactions-panel" id="transactions">
          <div className="panel-heading">
            <div><p className="eyebrow">{t("list.eyebrow")}</p><h2>{isSearching ? t("list.searchTitle") : t("list.title")}</h2></div>
            <span className="result-count">{visibleExpenses.length} {tp("records", visibleExpenses.length)}</span>
          </div>
          <ExpenseFilters month={month} category={category} query={query} onChange={updateFilters} />
          {isSearching && visibleExpenses.length > 0 && (
            <p className="search-banner" role="status">
              {t("list.searchBanner", {
                count: visibleExpenses.length,
                months: `${groups.length} ${tp("months", groups.length)}`
              })}
            </p>
          )}
          {visibleExpenses.length === 0 && (hasFilters || hasAnyMonthExpenses) ? (
            <div className="no-results"><div className="empty-icon small-empty">⌕</div><h3>{t("list.noResults.title")}</h3>
              <p>{t("list.noResults.text")}</p>
              <button className="button button-light" onClick={() => updateFilters({ reset: true })}>{t("list.resetFilters")}</button>
            </div>
          ) : <ExpenseList groups={groups} showHeaders={isSearching} onEdit={openEditForm} onDelete={handleDelete} />}
        </section>

        <footer className="footer-note">{t("footer.left")} <span>{t("footer.right")}</span></footer>
      </main>

      {isFormOpen && <ExpenseForm expense={editingExpense} onSubmit={handleSave}
        onCancel={() => { setIsFormOpen(false); setEditingExpense(null); }} />}
      {isClearOpen && <ClearMonthModal month={month} monthLabel={monthLabel}
        count={monthExpenses.length} totalKopeks={monthTotal}
        onConfirm={handleClearMonth} onCancel={() => setIsClearOpen(false)} />}
      {notice && <div className="toast" role="status">✓ {t(notice)}</div>}
    </div>
  );
}
