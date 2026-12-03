import { useCallback, useEffect, useState } from "react";
import Layout from "./components/layout/Layout";
import DashboardPage from "./pages/DashboardPage";
import InventoryPage from "./pages/InventoryPage";
import MovementsPage from "./pages/MovementsPage";
import ItemDetailPage from "./pages/ItemDetailPage";
import Spinner from "./components/ui/Spinner";
import ErrorMessage from "./components/ui/ErrorMessage";
import { getDashboard } from "./api/dashboard.api";
import { getItem } from "./api/items.api";
import { getMovements } from "./api/movements.api";
import type { Item } from "./types";
import useFetch from "./hooks/useFetch";
type Page = "dashboard" | "inventory" | "movements" | "detail";
export default function App() {
  const [page, setPage] = useState<Page>(
    (location.hash.slice(1) as Page) || "dashboard",
  );
  const [selected, setSelected] = useState<Item>();
  const navigate = useCallback((next: string) => {
    const target = (next as Page) || "dashboard";
    setPage(target);
    location.hash = target;
  }, []);
  const fetchDashboard = useCallback(() => getDashboard(), []);
  const {
    data: dashboard,
    error: dashboardError,
    reload: loadDashboard,
  } = useFetch(fetchDashboard);
  useEffect(() => {
    const handler = () =>
      setPage((location.hash.slice(1) as Page) || "dashboard");
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  const openItem = (item: Item) => {
    setSelected(item);
    setPage("detail");
    location.hash = "detail";
  };
  return (
    <Layout page={page} onNavigate={navigate}>
      {page === "dashboard" ? (
        dashboard ? (
          <DashboardPage
            data={dashboard}
            onInventory={() => navigate("inventory")}
            onMovements={() => navigate("movements")}
          />
        ) : dashboardError ? (
          <ErrorMessage
            message={dashboardError}
            onRetry={() => void loadDashboard()}
          />
        ) : (
          <Spinner />
        )
      ) : page === "inventory" ? (
        <InventoryPage onOpen={openItem} />
      ) : page === "movements" ? (
        <MovementsPage />
      ) : selected ? (
        <ItemDetailLoader
          itemId={selected.id}
          onBack={() => navigate("inventory")}
        />
      ) : (
        <Spinner />
      )}
    </Layout>
  );
}

function ItemDetailLoader({
  itemId,
  onBack,
}: {
  itemId: number;
  onBack: () => void;
}) {
  const fetchDetail = useCallback(
    async () => Promise.all([getItem(itemId), getMovements(itemId)]),
    [itemId],
  );
  const { data, loading, error, reload } = useFetch(fetchDetail);

  if (error) {
    return <ErrorMessage message={error} onRetry={() => void reload()} />;
  }
  if (loading || !data) return <Spinner />;

  const [item, movements] = data;
  return <ItemDetailPage item={item} movements={movements} onBack={onBack} />;
}
