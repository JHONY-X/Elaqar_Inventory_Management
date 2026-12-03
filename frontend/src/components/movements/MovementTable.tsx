import type { Movement } from "../../types";
import { dateTime } from "../../utils/format";
export default function MovementTable({
  movements,
}: {
  movements: Movement[];
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ITEM</th>
            <th>TYPE</th>
            <th>QUANTITY</th>
            <th>REASON</th>
            <th>RESULTING STOCK</th>
            <th>DATE</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m.id}>
              <td>
                <b>{m.itemName}</b>
              </td>
              <td>
                <span
                  className={`movement-type ${m.type === "IN" ? "type-in" : "type-out"}`}
                >
                  {m.type === "IN" ? "↑ Stock in" : "↓ Stock out"}
                </span>
              </td>
              <td>
                <b>
                  {m.type === "IN" ? "+" : "−"}
                  {m.quantity.toLocaleString()}
                </b>
              </td>
              <td>{m.reason}</td>
              <td>{m.quantityAfter.toLocaleString()}</td>
              <td className="muted">{dateTime(m.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {movements.length === 0 && (
        <div className="empty-inline">No stock movements yet.</div>
      )}
    </div>
  );
}
