import { Pencil, Trash2, ShoppingBasket, TrainFront, House, HeartPulse, CircleEllipsis } from "lucide-react";
import { formatDate, formatMoney } from "../utils";
import { useI18n } from "../i18n";

const icons = {
  "Продукты": ShoppingBasket,
  "Транспорт": TrainFront,
  "Дом": House,
  "Здоровье": HeartPulse,
  "Другое": CircleEllipsis
};

// groups: [{ month, label, items, total }] — уже отсортированы, новые месяцы сверху.
// showHeaders: показывать заголовок месяца (нужно при глобальном поиске).
export default function ExpenseList({ groups, showHeaders, onEdit, onDelete }) {
  const { t, tp, locale, catLabel } = useI18n();

  if (groups.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">₽</div>
        <h3>{t("list.empty.title")}</h3>
        <p>{t("list.empty.text")}</p>
      </div>
    );
  }

  return (
    <div className="expense-groups">
      {groups.map((group) => (
        <section className="expense-group" key={group.month} aria-label={showHeaders ? group.label : undefined}>
          {showHeaders && (
            <header className="group-header">
              <h3>{group.label}</h3>
              <span className="group-meta">
                {group.items.length} {tp("records", group.items.length)} · {t("list.groupTotal")}: <b>{formatMoney(group.total, locale)}</b>
              </span>
            </header>
          )}
          <div className="expense-list">
            {group.items.map((item) => {
              const Icon = icons[item.category] || CircleEllipsis;
              return (
                <article className="expense-row" key={item.id}>
                  <div className="category-icon"><Icon size={18} /></div>
                  <div className="expense-description">
                    <strong>{item.comment || catLabel(item.category)}</strong>
                    <span>{catLabel(item.category)} <i>·</i> {formatDate(item.spentAt, locale)}</span>
                  </div>
                  <strong className="expense-amount">− {formatMoney(item.amountKopeks, locale)}</strong>
                  <div className="row-actions">
                    <button className="icon-button" onClick={() => onEdit(item)} aria-label={t("list.edit")}>
                      <Pencil size={16} />
                    </button>
                    <button className="icon-button danger-hover" onClick={() => onDelete(item)} aria-label={t("list.delete")}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
