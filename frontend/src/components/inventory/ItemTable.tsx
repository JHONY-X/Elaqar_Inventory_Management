import type { Item } from "../../types";
import StockBadge from "./StockBadge";
import { money } from "../../utils/format";
export default function ItemTable({
  items,
  onOpen,
  onEdit,
  onDelete,
}: {
  items: Item[];
  onOpen: (item: Item) => void;
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ITEM</th>
            <th>CATEGORY</th>
            <th>ON HAND</th>
            <th>STATUS</th>
            <th>UNIT COST</th>
            <th>VALUE</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <button className="item-link" onClick={() => onOpen(item)}>
                  <span className="item-avatar">{item.name.slice(0, 1)}</span>
                  <span>
                    <b>{item.name}</b>
                    <small>Per {item.unit}</small>
                  </span>
                </button>
              </td>
              <td>
                <span className="category-pill">{item.categoryName}</span>
              </td>
              <td>
                <b>{item.quantity.toLocaleString()}</b>{" "}
                <span className="muted">{item.unit}</span>
              </td>
              <td>
                <StockBadge quantity={item.quantity} minStock={item.minStock} />
              </td>
              <td>{money(item.unitCost)}</td>
              <td>
                <b>{money(item.quantity * item.unitCost)}</b>
              </td>
              <td>
                <div className="row-actions">
                  <button title="Edit" onClick={() => onEdit(item)}>
                    Edit
                  </button>
                  <button title="Delete" onClick={() => onDelete(item)}>
                    ×
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && (
        <div className="empty-inline">No inventory items match this view.</div>
      )}
    </div>
  );
}
