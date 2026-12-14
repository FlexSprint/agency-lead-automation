import Icon from "./Icon";

export default function StatCard({ label, value, accent, icon = "leads" }) {
  return (
    <div className="stat-card">
      <span className={`stat-card__icon${accent ? ` stat-card__icon--${accent}` : ""}`}>
        <Icon name={icon} size={19} />
      </span>
      <span className="stat-card__label">{label}</span>
      <span
        className={`stat-card__value${accent ? ` stat-card__value--${accent}` : ""}`}
      >
        {value}
      </span>
    </div>
  );
}
