import type { Dashboard } from "../types";
import StatCard from "../components/dashboard/StatCard";
import StockBadge from "../components/inventory/StockBadge";
import { money, dateTime } from "../utils/format";
import EmptyState from "../components/ui/EmptyState";
export default function DashboardPage({
  data,
  onInventory,
  onMovements,
}: {
  data: Dashboard;
  onInventory: () => void;
  onMovements: () => void;
}) {
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "2-digit",
    month: "long",
  })
    .format(new Date())
    .toUpperCase();
  const greeting =
    new Date().getHours() < 12
      ? "Good morning"
      : new Date().getHours() < 18
        ? "Good afternoon"
        : "Good evening";
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{today}</div>
          <h1>
            {greeting} <span>✦</span>
          </h1>
          <p>Here’s what’s happening with your inventory today.</p>
        </div>
        <button className="button button-secondary" onClick={onInventory}>
          View inventory <span>↗</span>
        </button>
      </div>
      <div className="stats-grid">
        <StatCard
          label="Total inventory value"
          value={money(data.totalValue)}
          footnote="Across all active items"
          icon="$"
        />
        <StatCard
          label="Items in catalogue"
          value={String(data.totalItems).padStart(2, "0")}
          footnote="Across all categories"
          icon="▤"
          tone="blue"
        />
        <StatCard
          label="Low stock alerts"
          value={String(data.lowStockItems).padStart(2, "0")}
          footnote="Items need restocking"
          icon="⌁"
          tone="amber"
        />
        <StatCard
          label="Out of stock"
          value={String(data.outOfStockItems).padStart(2, "0")}
          footnote="Items unavailable"
          icon="!"
          tone="red"
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Restock attention</h2>
              <p>Items at or below their minimum level</p>
            </div>
            <span className="count-pill">{data.replenishmentCount} items</span>
            <button className="text-button" onClick={onInventory}>
              See inventory →
            </button>
          </div>
          {data.totalItems === 0 ? (
            <EmptyState
              title="No inventory items yet"
              description="Add an item to start tracking stock and inventory value."
            />
          ) : data.lowStock.length === 0 ? (
            <EmptyState
              title="Nothing needs restocking"
              description="All items are currently above their minimum stock levels."
            />
          ) : (
            <div className="attention-list">
              {data.lowStock.map((item) => (
                <div className="attention-row" key={item.id}>
                  <span className="item-avatar">{item.name[0]}</span>
                  <span className="attention-name">
                    <b>{item.name}</b>
                    <small>{item.categoryName}</small>
                  </span>
                  <span className="attention-qty">
                    {item.quantity} <small>{item.unit}</small>
                  </span>
                  <StockBadge
                    quantity={item.quantity}
                    minStock={item.minStock}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Your latest stock movements</p>
            </div>
            <button className="text-button" onClick={onMovements}>
              View all →
            </button>
          </div>
          {data.recentMovements.length === 0 ? (
            <EmptyState
              title="No stock movements yet"
              description="Stock receipts and usage will appear here."
            />
          ) : (
            <div className="activity-list">
              {data.recentMovements.slice(0, 6).map((m) => (
                <div className="activity-row" key={m.id}>
                  <span
                    className={`activity-icon ${m.type === "IN" ? "activity-in" : "activity-out"}`}
                  >
                    {m.type === "IN" ? "↑" : "↓"}
                  </span>
                  <div>
                    <b>{m.itemName}</b>
                    <small>
                      {m.reason} · {dateTime(m.createdAt)}
                    </small>
                  </div>
                  <strong className={m.type === "IN" ? "positive" : "negative"}>
                    {m.type === "IN" ? "+" : "−"}
                    {m.quantity}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
