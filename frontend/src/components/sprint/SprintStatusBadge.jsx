export default function SprintStatusBadge({ start, end }) {
  // Comparaison string YYYY-MM-DD — même logique que SprintProgress
  const today = new Date().toISOString().slice(0, 10);
  const s = (start || "").slice(0, 10);
  const e = (end   || "").slice(0, 10);

  if (!s || !e)   return <span className="mp-sprint-badge mp-badge-planned">Planned</span>;
  if (today > e)  return <span className="mp-sprint-badge mp-badge-done">Done</span>;
  if (today >= s) return <span className="mp-sprint-badge mp-badge-active">Active</span>;
                  return <span className="mp-sprint-badge mp-badge-planned">Planned</span>;
}
