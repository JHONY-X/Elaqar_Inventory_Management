import { useState } from "react";
import type { Item } from "../../types";
import type { MovementPayload } from "../../api/movements.api";
import { ApiError } from "../../api/client";
import Button from "../ui/Button";
export default function MovementForm({
  items,
  onSave,
  onCancel,
}: {
  items: Item[];
  onSave: (payload: MovementPayload) => Promise<void>;
  onCancel: () => void;
}) {
  const [itemId, setItemId] = useState(items[0]?.id || 0);
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);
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
        setError("");
        setFieldErrors({});
        setBusy(true);
        try {
          await onSave({ itemId, type, quantity, reason });
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Unable to save movement",
          );
          if (err instanceof ApiError) setFieldErrors(err.fieldErrors);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Inventory item
        <select
          value={itemId}
          onChange={(e) => setItemId(Number(e.target.value))}
          aria-invalid={Boolean(fieldErrors.itemId)}
        >
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} · {i.quantity} {i.unit}
            </option>
          ))}
        </select>
        {fieldError("itemId")}
      </label>
      <label>
        Movement type
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "IN" | "OUT")}
          aria-invalid={Boolean(fieldErrors.type)}
        >
          <option value="IN">Stock in</option>
          <option value="OUT">Stock out</option>
        </select>
        {fieldError("type")}
      </label>
      <label>
        Quantity
        <input
          type="number"
          min="0.001"
          max="999999.999"
          step="0.001"
          required
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          aria-invalid={Boolean(fieldErrors.quantity)}
        />
        {fieldError("quantity")}
      </label>
      <label>
        Reason
        <input
          required
          maxLength={300}
          pattern=".*\S.*"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setFieldErrors((current) => {
              const next = { ...current };
              delete next.reason;
              return next;
            });
          }}
          placeholder="e.g. Supplier delivery"
          aria-invalid={Boolean(fieldErrors.reason)}
        />
        {fieldError("reason")}
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <Button type="button" className="button-secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy || items.length === 0}>
          {busy ? "Saving…" : "Record movement"}
        </Button>
      </div>
    </form>
  );
}
