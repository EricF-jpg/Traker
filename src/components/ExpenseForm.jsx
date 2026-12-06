import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES } from "../data";
import { useI18n } from "../i18n";

const today = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
})();

export default function ExpenseForm({ expense, onSubmit, onCancel }) {
  const { t, catLabel } = useI18n();
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [spentAt, setSpentAt] = useState(today);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});

  // При открытии редактирования заполняем форму текущими данными.
  useEffect(() => {
    if (expense) {
      setAmount((expense.amountKopeks / 100).toFixed(2).replace(".", ","));
      setCategory(expense.category);
      setSpentAt(expense.spentAt);
      setComment(expense.comment);
    } else {
      setAmount("");
      setCategory(CATEGORIES[0]);
      setSpentAt(today);
      setComment("");
    }
    setErrors({});
  }, [expense]);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const normalizedAmount = amount.trim().replace(",", ".");
    const amountNumber = Number(normalizedAmount);

    if (!normalizedAmount || !/^\d+(\.\d{1,2})?$/.test(normalizedAmount) ||
        !Number.isFinite(amountNumber) || amountNumber <= 0 || amountNumber > 1000000) {
      nextErrors.amount = "err.amount";
    }
    if (!CATEGORIES.includes(category)) nextErrors.category = "err.category";
    const dateParts = spentAt.split("-").map(Number);
    const parsedDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
    const validDate = dateParts.length === 3 &&
      /^\d{4}-\d{2}-\d{2}$/.test(spentAt) &&
      parsedDate.getFullYear() === dateParts[0] &&
      parsedDate.getMonth() === dateParts[1] - 1 &&
      parsedDate.getDate() === dateParts[2];

    if (!validDate) {
      nextErrors.spentAt = "err.date";
    }
    if (comment.trim().length > 120) nextErrors.comment = "err.comment";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      amountKopeks: Math.round(amountNumber * 100),
      category,
      spentAt,
      comment: comment.trim()
    });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel();
    }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{t("form.eyebrow")}</p>
            <h2 id="form-title">{expense ? t("form.titleEdit") : t("form.titleNew")}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onCancel} aria-label={t("form.close")}>
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>{t("form.amount")} <b>*</b></span>
            <input
              autoFocus
              inputMode="decimal"
              placeholder={t("form.amountPlaceholder")}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              aria-invalid={Boolean(errors.amount)}
            />
            {errors.amount && <small className="field-error">{t(errors.amount)}</small>}
          </label>

          <div className="form-grid">
            <label className="field">
              <span>{t("form.category")} <b>*</b></span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {CATEGORIES.map((item) => <option key={item} value={item}>{catLabel(item)}</option>)}
              </select>
              {errors.category && <small className="field-error">{t(errors.category)}</small>}
            </label>
            <label className="field">
              <span>{t("form.date")} <b>*</b></span>
              <input type="date" value={spentAt} onChange={(event) => setSpentAt(event.target.value)} />
              {errors.spentAt && <small className="field-error">{t(errors.spentAt)}</small>}
            </label>
          </div>

          <label className="field">
            <span>{t("form.comment")} <small className="muted-inline">{t("form.optional")}</small></span>
            <input
              placeholder={t("form.commentPlaceholder")}
              maxLength={120}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
            <small className="character-count">{comment.length}/120</small>
            {errors.comment && <small className="field-error">{t(errors.comment)}</small>}
          </label>

          <div className="modal-actions">
            <button className="button button-light" type="button" onClick={onCancel}>{t("form.cancel")}</button>
            <button className="button button-primary" type="submit">{t("form.save")}</button>
          </div>
        </form>
      </section>
    </div>
  );
}