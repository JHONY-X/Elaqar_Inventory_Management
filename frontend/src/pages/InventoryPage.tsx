import { useCallback, useState } from "react";
import type { Item } from "../types";
import {
  deleteItem,
  getCategories,
  getItems,
  saveItem,
} from "../api/items.api";
import type { ItemPayload, ItemUpdatePayload } from "../api/items.api";
import ItemTable from "../components/inventory/ItemTable";
import ItemFilters from "../components/inventory/ItemFilters";
import ItemForm from "../components/inventory/ItemForm";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Spinner from "../components/ui/Spinner";
import ErrorMessage from "../components/ui/ErrorMessage";
import EmptyState from "../components/ui/EmptyState";
import useDebounce from "../hooks/useDebounce";
import useFetch from "../hooks/useFetch";
import { downloadCsv } from "../utils/csv";
export default function InventoryPage({
  onOpen,
}: {
  onOpen: (item: Item) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "in_stock" | "low" | "out">(
    "all",
  );
  const [categoryId, setCategoryId] = useState("all");
  const [editing, setEditing] = useState<Item | undefined>();
  const [adding, setAdding] = useState(false);
  const [actionError, setActionError] = useState("");
  const debouncedSearch = useDebounce(search);
  const fetchInventory = useCallback(async () => {
    const [items, categories] = await Promise.all([
      getItems(
        debouncedSearch,
        filter,
        categoryId === "all" ? undefined : Number(categoryId),
      ),
      getCategories(),
    ]);
    return { items, categories };
  }, [debouncedSearch, filter, categoryId]);
  const { data: inventory, loading, error, reload } = useFetch(fetchInventory);
  const items = inventory?.items ?? [];
  const categories = inventory?.categories ?? [];
  async function save(payload: ItemPayload | ItemUpdatePayload) {
    await saveItem(payload, editing?.id);
    setEditing(undefined);
    setAdding(false);
    await reload();
  }
  async function remove(item: Item) {
    if (!window.confirm(`Remove ${item.name} from active inventory?`)) return;
    try {
      await deleteItem(item.id);
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Unable to delete item");
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">CATALOGUE</div>
          <h1>Inventory</h1>
          <p>Manage your stock, costs, and reorder levels.</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Button
            className="secondary"
            onClick={() =>
              downloadCsv(
                "inventory.csv",
                ["Name", "Category", "Unit", "Quantity", "Min Stock", "Unit Cost", "Value"],
                items.map((item) => [
                  item.name,
                  item.categoryName,
                  item.unit,
                  item.quantity,
                  item.minStock,
                  item.unitCost,
                  (item.quantity * item.unitCost).toFixed(2),
                ]),
              )
            }
            disabled={items.length === 0}
          >
            Export CSV
          </Button>
          <Button onClick={() => setAdding(true)}>＋ Add item</Button>
        </div>
      </div>
      <div className="inventory-toolbar">
        <div>
          <b>
            All items <span className="count-pill">{items.length}</span>
          </b>
          <small>Keep an eye on your stock levels</small>
        </div>
        <ItemFilters
          search={search}
          onSearch={setSearch}
          filter={filter}
          onFilter={(value) => setFilter(value as typeof filter)}
          categoryId={categoryId}
          categories={categories}
          onCategoryChange={setCategoryId}
        />
      </div>
      {error && <ErrorMessage message={error} onRetry={() => void reload()} />}
      {actionError && (
        <ErrorMessage
          message={actionError}
          onRetry={() => {
            setActionError("");
            void reload();
          }}
        />
      )}
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState
          title="No items found"
          description={`No items match your search and stock filters${categoryId === "all" ? "" : ` or the selected category “${categories.find((category) => String(category.id) === categoryId)?.name ?? "category"}”`}. Change a filter or choose “All categories” to see more items.`}
        />
      ) : (
        <ItemTable
          items={items}
          onOpen={onOpen}
          onEdit={setEditing}
          onDelete={(item) => void remove(item)}
        />
      )}
      {(adding || editing) && (
        <Modal
          title={editing ? "Edit inventory item" : "Add inventory item"}
          onClose={() => {
            setAdding(false);
            setEditing(undefined);
          }}
        >
          <ItemForm
            item={editing}
            categories={categories}
            onSave={save}
            onCancel={() => {
              setAdding(false);
              setEditing(undefined);
            }}
          />
        </Modal>
      )}
    </>
  );
}
