import { useCallback, useState } from "react";
import { getItems } from "../api/items.api";
import { createMovement, getMovements } from "../api/movements.api";
import type { MovementPayload } from "../api/movements.api";
import MovementTable from "../components/movements/MovementTable";
import MovementForm from "../components/movements/MovementForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Spinner from "../components/ui/Spinner";
import ErrorMessage from "../components/ui/ErrorMessage";
import useFetch from "../hooks/useFetch";
import { downloadCsv } from "../utils/csv";
export default function MovementsPage() {
  const [adding, setAdding] = useState(false);
  const fetchMovementPage = useCallback(
    async () => Promise.all([getMovements(), getItems()]),
    [],
  );
  const {
    data: pageData,
    loading,
    error,
    reload,
  } = useFetch(fetchMovementPage);
  const [movements, items] = pageData ?? [[], []];
  async function save(payload: MovementPayload) {
    await createMovement(payload);
    setAdding(false);
    await reload();
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">INVENTORY LOG</div>
          <h1>Stock movements</h1>
          <p>A complete record of stock received and used.</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Button
            className="secondary"
            onClick={() =>
              downloadCsv(
                "stock-movements.csv",
                ["Item", "Type", "Quantity", "Reason", "Resulting Stock", "Date"],
                movements.map((m) => [
                  m.itemName,
                  m.type,
                  m.quantity,
                  m.reason,
                  m.quantityAfter,
                  m.createdAt,
                ]),
              )
            }
            disabled={movements.length === 0}
          >
            Export CSV
          </Button>
          <Button onClick={() => setAdding(true)}>＋ Record movement</Button>
        </div>
      </div>
      <div className="inventory-toolbar">
        <div>
          <b>Movement history</b>
          <small>Every change is recorded against an inventory item.</small>
        </div>
        <span className="count-pill">{movements.length} recent</span>
      </div>
      {error && <ErrorMessage message={error} onRetry={() => void reload()} />}
      {loading ? <Spinner /> : <MovementTable movements={movements} />}
      {adding && (
        <Modal title="Record a stock movement" onClose={() => setAdding(false)}>
          <MovementForm
            items={items}
            onSave={save}
            onCancel={() => setAdding(false)}
          />
        </Modal>
      )}
    </>
  );
}
