import { CATEGORY_COLORS } from "../data";
import { formatMoney } from "../utils";
import { useI18n } from "../i18n";

export default function ExpenseSummary({ items, month }) {
  const { t, tp, locale, catLabel } = useI18n();
  // Статистика получает все операции и выбранный месяц,
  // поэтому фильтр категории на неё не влияет.
  const monthItems = items.filter((item) => item.spentAt.startsWith(month));
  const total = monthItems.reduce((sum, item) => sum + item.amountKopeks, 0);

  const categoryTotals = Object.keys(CATEGORY_COLORS).map((category) => ({
    category,
    total: monthItems
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + item.amountKopeks, 0)
  })).filter((item) => item.total > 0).sort((a, b) => b.total - a.total);

  return (
    <section className="summary-grid" aria-label={t("summary.aria")}>
      <article className="summary-card total-card">
        <div className="summary-topline"><span>{t("summary.total")}</span><span className="summary-symbol">₽</span></div>
        <strong className="summary-number">{formatMoney(total, locale)}</strong>
        <span className="summary-note">{monthItems.length} {tp("ops", monthItems.length)}</span>
      </article>
      <article className="summary-card">
        <div className="summary-topline"><span>{t("summary.count")}</span><span className="summary-symbol pale">↗</span></div>
        <strong className="summary-number">{monthItems.length}</strong>
        <span className="summary-note">{t("summary.countNote")}</span>
      </article>
      <article className="summary-card category-summary">
        <div className="summary-topline"><span>{t("summary.byCategory")}</span><span className="summary-symbol pale">▤</span></div>
        {categoryTotals.length === 0 ? <p className="summary-note category-empty">{t("summary.empty")}</p> :
          <div className="category-bars">
            {categoryTotals.map(({ category, total: amount }) => (
              <div className="bar-item" key={category}>
                <div className="bar-label"><span>{catLabel(category)}</span><b>{formatMoney(amount, locale)}</b></div>
                <div className="bar-track"><span style={{
                  width: `${(amount / total) * 100}%`,
                  background: CATEGORY_COLORS[category]
                }} /></div>
              </div>
            ))}
          </div>}
      </article>
    </section>
  );
}
