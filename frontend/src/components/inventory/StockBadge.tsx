export default function StockBadge({
  quantity,
  minStock,
}: {
  quantity: number;
  minStock: number;
}) {
  const qty = quantity,
    low = qty > 0 && qty <= minStock;
  return (
    <span
      className={`badge ${qty === 0 ? "badge-out" : low ? "badge-low" : "badge-good"}`}
    >
      <i />
      {qty === 0 ? "Out of stock" : low ? "Low stock" : "In stock"}
    </span>
  );
}
