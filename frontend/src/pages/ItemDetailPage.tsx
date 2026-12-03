import type { Item, Movement } from "../types";
import StockBadge from "../components/inventory/StockBadge";
import { money, dateTime } from "../utils/format";
import MovementTable from "../components/movements/MovementTable";
export default function ItemDetailPage({
  item,
  movements,
  onBack,
}: {
  item: Item;
  movements: Movement[];
  onBack: () => void;
}) {
  return (
    <>
      <button className="back-link" onClick={onBack}>
        ← Back to inventory
      </button>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            ITEM DETAILS · #{String(item.id).padStart(4, "0")}
          </div>
          <h1>{item.name}</h1>
          <p>
            {item.categoryName} · measured in {item.unit}
          </p>
        </div>
        <StockBadge quantity={item.quantity} minStock={item.minStock} />
      </div>
      <div className="detail-cards">
        <div className="detail-card">
          <small>ON HAND</small>
          <strong>
            {item.quantity.toLocaleString()} <span>{item.unit}</span>
          </strong>
        </div>
        <div className="detail-card">
          <small>REORDER LEVEL</small>
          <strong>
            {item.minStock.toLocaleString()} <span>{item.unit}</span>
          </strong>
        </div>
        <div className="detail-card">
          <small>UNIT COST</small>
          <strong>{money(item.unitCost)}</strong>
        </div>
        <div className="detail-card">
          <small>STOCK VALUE</small>
          <strong>{money(item.quantity * item.unitCost)}</strong>
        </div>
      </div>
      <section className="panel detail-history">
        <div className="panel-heading">
          <div>
            <h2>Movement history</h2>
            <p>Recent changes for {item.name}</p>
          </div>
        </div>
        <MovementTable movements={movements} />
      </section>
      <p className="detail-updated">Last updated {dateTime(item.updatedAt)}</p>
    </>
  );
}
