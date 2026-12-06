import { Search, RotateCcw } from "lucide-react";
import { CATEGORIES } from "../data";
import { useI18n } from "../i18n";

export default function ExpenseFilters({ month, category, query, onChange }) {
  const { t, catLabel } = useI18n();
  const isSearching = Boolean(query.trim());

  return (
    <div className="filters">
      <label className="search-field">
        <Search size={17} />
        <input
          aria-label={t("filters.search")}
          placeholder={t("filters.searchPlaceholder")}
          value={query}
          onChange={(event) => onChange({ query: event.target.value })}
        />
      </label>
      <label className="filter-select">
        <span className="sr-only">{t("filters.category")}</span>
        <select value={category} onChange={(event) => onChange({ category: event.target.value })}>
          <option value="all">{t("filters.allCategories")}</option>
          {CATEGORIES.map((item) => <option key={item} value={item}>{catLabel(item)}</option>)}
        </select>
      </label>
      <label className={`filter-select month-select ${isSearching ? "is-ignored" : ""}`}
        title={isSearching ? t("filters.monthIgnored") : undefined}>
        <span className="sr-only">{t("filters.month")}</span>
        <input aria-label={t("filters.month")} type="month" value={month}
          onChange={(event) => onChange({ month: event.target.value })} />
      </label>
      <button className="button button-light reset-button" onClick={() =>
        onChange({ reset: true })}>
        <RotateCcw size={15} /> {t("filters.reset")}
      </button>
    </div>
  );
}
