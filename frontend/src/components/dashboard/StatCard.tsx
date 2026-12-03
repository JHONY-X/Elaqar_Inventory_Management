export default function StatCard({
  label,
  value,
  footnote,
  icon,
  tone = "green",
}: {
  label: string;
  value: string;
  footnote: string;
  icon: string;
  tone?: string;
}) {
  return (
    <article className="stat-card">
      <div className="stat-head">
        <span>{label}</span>
        <i className={`stat-icon ${tone}`}>{icon}</i>
      </div>
      <strong>{value}</strong>
      <small>{footnote}</small>
    </article>
  );
}
