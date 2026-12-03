import type { Category } from "../../types";

export default function ItemFilters({
  search,
  onSearch,
  filter,
  onFilter,
  categoryId,
  categories,
  onCategoryChange,
}: {
  search: string;
  onSearch: (v: string) => void;
  filter: string;
  onFilter: (v: string) => void;
  categoryId: string;
  categories: Category[];
  onCategoryChange: (v: string) => void;
}) {
  return (
    <div className="filters">
      <label className="search-box">
        <span>⌕</span>
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search inventory…"
        />
      </label>
      <select value={filter} onChange={(e) => onFilter(e.target.value)}>
        <option value="all">All stock</option>
        <option value="in_stock">In stock</option>
        <option value="low">Low stock</option>
        <option value="out">Out of stock</option>
      </select>
      <select
        aria-label="Filter by category"
        value={categoryId}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="all">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  );
}
