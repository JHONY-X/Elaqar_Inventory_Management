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
type Page = "dashboard" | "inventory" | "movements" | "detail" | "not_found";

function parseHash(hash: string): { page: Page; itemId?: number } {
  const raw = hash.replace(/^#/, "");
  if (!raw || raw === "dashboard") return { page: "dashboard" };
  if (raw === "inventory") return { page: "inventory" };
  if (raw === "movements") return { page: "movements" };
  if (raw === "detail") return { page: "detail" };
  const match = /^inventory\/(\d+)$/.exec(raw);
  if (match) return { page: "detail", itemId: Number(match[1]) };
  return { page: "not_found" };
}

export default function App() {
  const [route, setRoute] = useState<{ page: Page; itemId?: number }>(() =>
    parseHash(location.hash),
  );
  const [selected, setSelected] = useState<Item>();
  const page = route.page;
  const navigate = useCallback((next: string) => {
    const parsed = parseHash(next);
    setRoute(parsed);
    location.hash = next || "dashboard";
  }, []);
  const fetchDashboard = useCallback(() => getDashboard(), []);
  const {
    data: dashboard,
    error: dashboardError,
    reload: loadDashboard,
  } = useFetch(fetchDashboard);
  useEffect(() => {
    if (page === "dashboard") {
      void loadDashboard();
    }
  }, [page, loadDashboard]);
  useEffect(() => {
    const handler = () => setRoute(parseHash(location.hash));
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  const openItem = (item: Item) => {
    setSelected(item);
    setRoute({ page: "detail", itemId: item.id });
    location.hash = `inventory/${item.id}`;
  };
  const detailItemId = route.itemId ?? selected?.id;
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
      ) : page === "detail" && detailItemId ? (
        <ItemDetailLoader
          itemId={detailItemId}
          onBack={() => navigate("inventory")}
        />
      ) : (
        <ErrorMessage
          message="Page or item not found"
          onRetry={() => navigate("dashboard")}
        />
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
