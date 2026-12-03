import type { ReactNode } from "react";
import Navbar from "./Navbar";
export default function Layout({
  page,
  onNavigate,
  children,
}: {
  page: string;
  onNavigate: (page: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="shell">
      <Navbar page={page} onNavigate={onNavigate} />
      <main className="main">
        <header className="topbar">
          <div>
            <span className="crumb">Workspace</span>
            <span className="slash"> / </span>
            <b>
              {page === "dashboard"
                ? "Overview"
                : page === "inventory"
                  ? "Inventory"
                  : page === "movements"
                    ? "Stock movements"
                    : "Item details"}
            </b>
          </div>
          <div className="top-actions">
            <span className="status-dot" /> All changes saved{" "}
            <span className="top-avatar">JD</span>
          </div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
