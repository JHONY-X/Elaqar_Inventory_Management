type Props = { page: string; onNavigate: (page: string) => void };
export default function Navbar({ page, onNavigate }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">E</span>
        <span>
          elqar<span className="brand-light"> inventory</span>
        </span>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>
        {[
          ["dashboard", "▦", "Overview"],
          ["inventory", "▤", "Inventory"],
          ["movements", "↗", "Stock movements"],
        ].map(([id, icon, label]) => (
          <button
            key={id}
            className={`nav-link ${page === id ? "active" : ""}`}
            onClick={() => onNavigate(id)}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <span className="avatar">E</span>
        <span>
          <b>Elqar Kitchen</b>
          <small>Inventory manager</small>
        </span>
        <span className="dots">···</span>
      </div>
    </aside>
  );
}
