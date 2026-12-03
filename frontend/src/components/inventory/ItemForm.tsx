import { useState } from "react";
import type { Category, Item } from "../../types";
import type { ItemPayload, ItemUpdatePayload } from "../../api/items.api";
import { ApiError } from "../../api/client";
import Button from "../ui/Button";
export default function ItemForm({
  item,
  categories,
  onSave,
  onCancel,
}: {
  item?: Item;
  categories: Category[];
  onSave: (payload: ItemPayload | ItemUpdatePayload) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: item?.name || "",
    categoryId: item?.categoryId || categories[0]?.id || 0,
    unit: item?.unit || "each",
    quantity: item?.quantity ?? 0,
    minStock: item?.minStock ?? 0,
    unitCost: item?.unitCost ?? 0,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const set = (key: string, value: string) => {
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setForm((v) => ({
      ...v,
      [key]: key === "name" || key === "unit" ? value : Number(value),
    }));
  };
  const fieldError = (name: string) =>
    fieldErrors[name]?.map((message) => (
      <span className="form-field-error" key={message} role="alert">
        {message}
      </span>
    ));
  return (
    <form
      className="form-grid"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        setFieldErrors({});
        try {
          const payload: ItemPayload | ItemUpdatePayload = item
            ? {
                name: form.name,
                categoryId: form.categoryId,
                unit: form.unit,
                minStock: form.minStock,
                unitCost: form.unitCost,
              }
            : form;
          await onSave(payload);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Unable to save item");
          if (err instanceof ApiError) setFieldErrors(err.fieldErrors);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Item name
        <input
          required
          maxLength={160}
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          aria-invalid={Boolean(fieldErrors.name)}
        />
        {fieldError("name")}
      </label>
      <label>
        Category
        <select
          value={form.categoryId}
          onChange={(e) => set("categoryId", e.target.value)}
          aria-invalid={Boolean(fieldErrors.categoryId)}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {fieldError("categoryId")}
      </label>
      <label>
        Unit
        <input
          required
          value={form.unit}
          onChange={(e) => set("unit", e.target.value)}
          aria-invalid={Boolean(fieldErrors.unit)}
        />
        {fieldError("unit")}
      </label>
      {!item && (
        <label>
          Initial quantity
          <input
            type="number"
            min="0"
            max="999999.999"
            step="0.001"
            value={form.quantity}
            onChange={(e) => set("quantity", e.target.value)}
            aria-invalid={Boolean(fieldErrors.quantity)}
          />
          {fieldError("quantity")}
        </label>
      )}
      <label>
        Minimum stock
        <input
          type="number"
          min="0"
          max="999999.999"
          step="0.001"
          value={form.minStock}
          onChange={(e) => set("minStock", e.target.value)}
          aria-invalid={Boolean(fieldErrors.minStock)}
        />
        {fieldError("minStock")}
      </label>
      <label>
        Unit cost
        <input
          type="number"
          min="0"
          max="999999.99"
          step="0.01"
          required
          value={form.unitCost}
          onChange={(e) => set("unitCost", e.target.value)}
          aria-invalid={Boolean(fieldErrors.unitCost)}
        />
        {fieldError("unitCost")}
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <Button type="button" className="button-secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : item ? "Save changes" : "Add item"}
        </Button>
      </div>
    </form>
  );
}
