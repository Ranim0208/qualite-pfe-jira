export default function SprintProgress({ start, end }) {
  const today = new Date().toISOString().slice(0, 10);
  const s = (start || "").slice(0, 10);
  const e = (end   || "").slice(0, 10);

  // ── Utilitaire : nb de jours entre deux strings YYYY-MM-DD ───────────────
  // On parse manuellement pour rester en UTC et éviter tout décalage timezone
  const daysBetween = (fromStr, toStr) => {
    const [fy, fm, fd] = fromStr.split("-").map(Number);
    const [ty, tm, td] = toStr.split("-").map(Number);
    const from = Date.UTC(fy, fm - 1, fd);
    const to   = Date.UTC(ty, tm - 1, td);
    return Math.round((to - from) / 86400000);
  };

  // ── Statut (comparaison string pure, fiable à 100%) ──────────────────────
  let status = "planned";
  let pct    = 0;

  if (s && e) {
    if (today > e) {
      status = "done";
      pct    = 100;
    } else if (today >= s) {
      status = "active";
      const totalDays  = daysBetween(s, e);
      const passedDays = daysBetween(s, today);
      pct = totalDays > 0 ? Math.round((passedDays / totalDays) * 100) : 100;
      pct = Math.max(0, Math.min(100, pct));
    }
  }

  // ── Label droite ──────────────────────────────────────────────────────────
  let rightLabel = "";

  if (status === "planned" && s) {
    const d = daysBetween(today, s);
    if (d === 0)      rightLabel = "starts today";
    else if (d === 1) rightLabel = "starts tomorrow";
    else              rightLabel = `starts in ${d}d`;
  } else if (status === "active" && e) {
    const d = daysBetween(today, e);
    if (d === 0)      rightLabel = "ends today";
    else if (d === 1) rightLabel = "ends tomorrow";
    else              rightLabel = `${d}d left`;
  } else if (status === "done") {
    rightLabel = "completed";
  }

  return (
    <div className="mp-progress-outer">
      <div className="mp-progress-wrap">
        <div
          className={`mp-progress-bar mp-progress-${status}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mp-progress-meta">
        <span className="mp-progress-pct">{pct}%</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}
