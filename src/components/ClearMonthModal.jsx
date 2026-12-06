import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useI18n } from "../i18n";
import { formatMoney } from "../utils";

// Защита очистки месяца: кнопка удаления неактивна, пока пользователь
// не введёт ключ месяца (например, 2026-10). Фокус по умолчанию — в поле ввода,
// Enter без правильного ввода ничего не делает, Esc и клик по фону отменяют.
export default function ClearMonthModal({ month, monthLabel, count, totalKopeks, onConfirm, onCancel }) {
  const { t, tp, locale } = useI18n();
  const [typed, setTyped] = useState("");
  const confirmed = typed.trim() === month;

  useEffect(() => {
    function onKey(event) { if (event.key === "Escape") onCancel(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  function handleSubmit(event) {
    event.preventDefault();
    if (confirmed) onConfirm();
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel();
    }}>
      <section className="modal modal-danger" role="alertdialog" aria-modal="true"
        aria-labelledby="clear-title" aria-describedby="clear-desc">
        <div className="danger-icon"><TriangleAlert size={22} /></div>
        <h2 id="clear-title">{t("clear.title")}</h2>
        <p id="clear-desc" className="danger-text">
          {t("clear.warning", {
            month: monthLabel,
            count: `${count} ${tp("ops", count)}`,
            total: formatMoney(totalKopeks, locale)
          })}
        </p>
        <form onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>{t("clear.instruction", { token: month })}</span>
            <input
              autoFocus
              autoComplete="off"
              spellCheck={false}
              aria-label={t("clear.inputLabel")}
              placeholder={month}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
          </label>
          <div className="modal-actions">
            <button className="button button-light" type="button" onClick={onCancel}>{t("clear.cancel")}</button>
            <button className="button button-danger" type="submit" disabled={!confirmed}>{t("clear.confirm")}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
