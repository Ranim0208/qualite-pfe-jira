/**
 * Generates a styled HTML report from the backend JSON data
 * and opens it in a new tab.
 */
export function generateAndOpenSprintReport(sprint, userStories) {
  const total = userStories.length;
  const done = userStories.filter((u) => u.status === "Done").length;
  const inProgress = userStories.filter(
    (u) => u.status === "In Progress",
  ).length;
  const todo = userStories.filter((u) => u.status === "To Do").length;
  const progressPct = total ? Math.round((done / total) * 100) : 0;
  const st = sprintStatus(sprint.startDate, sprint.endDate);

  const storiesHTML = userStories
    .map((us) => {
      const sc = getStatusColor(us.status);
      return `
      <tr>
        <td style="padding:12px 16px; font-weight:600; color:#0f172a;">${escapeHtml(us.title)}</td>
        <td style="padding:12px 16px; color:#475569; font-size:13px;">${escapeHtml(us.description || "—")}</td>
        <td style="padding:12px 16px; text-align:center;">
          <span style="background:${sc.bg};color:${sc.color};border:1px solid ${sc.border};
            padding:3px 12px;border-radius:999px;font-size:11px;font-weight:700;
            text-transform:uppercase;letter-spacing:.5px;">${escapeHtml(us.status)}</span>
        </td>
        <td style="padding:12px 16px; color:#94a3b8; font-size:12px;">${formatDate(us.createdAt)}</td>
      </tr>
    `;
    })
    .join("");

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Sprint Report — ${escapeHtml(sprint.name)}</title>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet"/>
  <style>
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'DM Sans',sans-serif; background:#f0f4f8; }
    @media print { body { background:#fff; } .no-print { display:none !important; } }
  </style>
</head>
<body>

  <!-- HEADER -->
  <div style="background:linear-gradient(135deg,#12263a,#19334c);padding:48px 0 60px;position:relative;overflow:hidden;">
    <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-family:'DM Serif Display',serif;
      font-size:160px;color:transparent;-webkit-text-stroke:1.5px rgba(56,189,248,.07);white-space:nowrap;pointer-events:none;">PFE APP</div>
    <div style="max-width:900px;margin:0 auto;padding:0 32px;position:relative;">
      <div style="font-size:11px;color:#38bdf8;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:16px;">
        ● Sprint Progress Report
      </div>
      <h1 style="font-family:'DM Serif Display',serif;font-size:36px;font-weight:400;color:#f0f8ff;line-height:1.2;margin-bottom:12px;">
        ${escapeHtml(sprint.name)}
      </h1>
      ${sprint.goal ? `<p style="font-size:14px;color:rgba(255,255,255,.55);max-width:600px;line-height:1.6;">🎯 ${escapeHtml(sprint.goal)}</p>` : ""}
      <div style="margin-top:24px;display:flex;gap:8px;flex-wrap:wrap;">
        <span style="background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.25);color:#38bdf8;
          padding:5px 14px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
          ${formatDate(sprint.startDate)} → ${formatDate(sprint.endDate)}
        </span>
        <span style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.6);
          padding:5px 14px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
          Status: ${st.label}
        </span>
        <span style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.6);
          padding:5px 14px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
          Generated on ${formatDate(new Date().toISOString())}
        </span>
      </div>
    </div>
  </div>

  <!-- STATS BAR -->
  <div style="background:#fff;border-bottom:1px solid #e2e8f0;padding:0 32px;">
    <div style="max-width:900px;margin:0 auto;display:flex;gap:0;">
      ${[
        { num: total, lbl: "Total Stories" },
        { num: todo, lbl: "To Do" },
        { num: inProgress, lbl: "In Progress" },
        { num: done, lbl: "Done" },
        { num: `${progressPct}%`, lbl: "Progress" },
      ]
        .map(
          (s, i) => `
        <div style="flex:1;padding:20px 24px;${i < 4 ? "border-right:1px solid #e2e8f0;" : ""}">
          <div style="font-size:28px;font-weight:700;color:#19334c;">${s.num}</div>
          <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:.7px;margin-top:2px;">${s.lbl}</div>
        </div>
      `,
        )
        .join("")}
    </div>
  </div>

  <!-- PROGRESS BAR -->
  <div style="background:#fff;padding:0 32px 20px;border-bottom:1px solid #e2e8f0;">
    <div style="max-width:900px;margin:0 auto;">
      <div style="height:6px;background:#f1f5f9;border-radius:999px;overflow:hidden;">
        <div style="height:100%;width:${progressPct}%;background:linear-gradient(90deg,#38bdf8,#818cf8);border-radius:999px;"></div>
      </div>
    </div>
  </div>

  <!-- TABLE -->
  <div style="max-width:900px;margin:0 auto;padding:40px 32px 80px;">
    <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
      <button onclick="window.close()" style="font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:700;
        background:#fff;color:#19334c;border:1.5px solid #19334c;border-radius:10px;padding:10px 22px;cursor:pointer;
        display:flex;align-items:center;gap:8px;">
        ← Back
      </button>
      <button onclick="window.print()" style="font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:700;
        background:#19334c;color:#fff;border:none;border-radius:10px;padding:10px 22px;cursor:pointer;
        display:flex;align-items:center;gap:8px;">
        🖨️ Print / Export PDF
      </button>
    </div>
    <div style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);border:1px solid #e2e8f0;">
      ${
        total === 0
          ? `<div style="padding:48px;text-align:center;color:#94a3b8;font-style:italic;">No user stories in this sprint.</div>`
          : `<table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f8fafc;border-bottom:2px solid #e2e8f0;">
                <th style="padding:10px 16px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.7px;font-weight:700;">Title</th>
                <th style="padding:10px 16px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.7px;font-weight:700;">Description</th>
                <th style="padding:10px 16px;text-align:center;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.7px;font-weight:700;">Status</th>
                <th style="padding:10px 16px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.7px;font-weight:700;">Created on</th>
              </tr>
            </thead>
            <tbody>${storiesHTML}</tbody>
          </table>`
      }
    </div>
  </div>

</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ─────────────────────────────────────────────
// Global project report
// ─────────────────────────────────────────────
export function generateAndOpenReport(data) {
  const { project, sprints } = data;

  const totalStories = sprints.reduce(
    (acc, s) => acc + s.userStories.length,
    0,
  );
  const doneStories = sprints.reduce(
    (acc, s) => acc + s.userStories.filter((u) => u.status === "Done").length,
    0,
  );
  const progressPct = totalStories
    ? Math.round((doneStories / totalStories) * 100)
    : 0;

  const sprintsHTML = sprints
    .map((sprint, si) => {
      const st = sprintStatus(sprint.startDate, sprint.endDate);
      const storiesHTML = sprint.userStories
        .map((us) => {
          const sc = getStatusColor(us.status);
          return `
        <tr>
          <td style="padding:12px 16px; font-weight:600; color:#0f172a;">${escapeHtml(us.title)}</td>
          <td style="padding:12px 16px; color:#475569; font-size:13px;">${escapeHtml(us.description || "—")}</td>
          <td style="padding:12px 16px; text-align:center;">
            <span style="
              background:${sc.bg};
              color:${sc.color};
              border:1px solid ${sc.border};
              padding:3px 12px;
              border-radius:999px;
              font-size:11px;
              font-weight:700;
              text-transform:uppercase;
              letter-spacing:.5px;
            ">${escapeHtml(us.status)}</span>
          </td>
          <td style="padding:12px 16px; color:#94a3b8; font-size:12px;">${formatDate(us.createdAt)}</td>
        </tr>
      `;
        })
        .join("");

      return `
      <div style="margin-bottom:32px; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 2px 12px rgba(0,0,0,.08); border:1px solid #e2e8f0;">
        <!-- Sprint header -->
        <div style="padding:20px 24px; background:linear-gradient(135deg,#19334c,#1e3d5a); border-bottom:3px solid #38bdf8;">
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
            <div>
              <div style="font-size:11px; color:#38bdf8; font-weight:700; text-transform:uppercase; letter-spacing:1px; margin-bottom:6px;">
                Sprint ${si + 1}
              </div>
              <div style="font-size:18px; font-weight:700; color:#f0f8ff;">${escapeHtml(sprint.name)}</div>
              ${sprint.goal ? `<div style="font-size:13px; color:rgba(255,255,255,.6); margin-top:4px;">🎯 ${escapeHtml(sprint.goal)}</div>` : ""}
            </div>
            <div style="display:flex; gap:24px; text-align:center;">
              <div>
                <div style="font-size:11px; color:rgba(255,255,255,.5); text-transform:uppercase; letter-spacing:.5px;">Start</div>
                <div style="font-size:13px; color:#f0f8ff; font-weight:600; margin-top:2px;">${formatDate(sprint.startDate)}</div>
              </div>
              <div style="width:1px; background:rgba(255,255,255,.1);"></div>
              <div>
                <div style="font-size:11px; color:rgba(255,255,255,.5); text-transform:uppercase; letter-spacing:.5px;">End</div>
                <div style="font-size:13px; color:#f0f8ff; font-weight:600; margin-top:2px;">${formatDate(sprint.endDate)}</div>
              </div>
              <div style="width:1px; background:rgba(255,255,255,.1);"></div>
              <div>
                <div style="font-size:11px; color:rgba(255,255,255,.5); text-transform:uppercase; letter-spacing:.5px;">Status</div>
                <div style="font-size:13px; color:${st.color}; font-weight:700; margin-top:2px;">${st.label}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- User stories table -->
        ${
          sprint.userStories.length === 0
            ? `<div style="padding:32px; text-align:center; color:#94a3b8; font-style:italic;">No user stories in this sprint.</div>`
            : `<table style="width:100%; border-collapse:collapse;">
              <thead>
                <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
                  <th style="padding:10px 16px; text-align:left; font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:.7px; font-weight:700;">Title</th>
                  <th style="padding:10px 16px; text-align:left; font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:.7px; font-weight:700;">Description</th>
                  <th style="padding:10px 16px; text-align:center; font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:.7px; font-weight:700;">Status</th>
                  <th style="padding:10px 16px; text-align:left; font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:.7px; font-weight:700;">Created on</th>
                </tr>
              </thead>
              <tbody>
                ${storiesHTML}
              </tbody>
            </table>`
        }
      </div>
    `;
    })
    .join("");

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Report — ${escapeHtml(project.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'DM Sans', sans-serif; background: #f0f4f8; color: #0f172a; }
    @media print {
      body { background: #fff; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>

  <!-- HEADER BANNER -->
  <div style="background:linear-gradient(135deg,#12263a,#19334c); padding:48px 0 60px; position:relative; overflow:hidden;">
    <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-family:'DM Serif Display',serif;font-size:160px;color:transparent;-webkit-text-stroke:1.5px rgba(56,189,248,.07);white-space:nowrap;pointer-events:none;">PFE APP</div>
    <div style="max-width:900px; margin:0 auto; padding:0 32px; position:relative;">
      <div style="font-size:11px; color:#38bdf8; font-weight:700; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:16px;">
        ● Global Project Report
      </div>
      <h1 style="font-family:'DM Serif Display',serif; font-size:36px; font-weight:400; color:#f0f8ff; line-height:1.2; margin-bottom:12px;">
        ${escapeHtml(project.title)}
      </h1>
      <p style="font-size:14px; color:rgba(255,255,255,.55); max-width:600px; line-height:1.6;">
        ${escapeHtml(project.description || "")}
      </p>
      <div style="margin-top:24px; display:flex; gap:8px; flex-wrap:wrap;">
        <span style="background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.25);color:#38bdf8;padding:5px 14px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
          ${sprints.length} Sprint${sprints.length > 1 ? "s" : ""}
        </span>
        <span style="background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.25);color:#34d399;padding:5px 14px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
          ${doneStories}/${totalStories} Stories done
        </span>
        <span style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.6);padding:5px 14px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">
          Generated on ${formatDate(new Date().toISOString())}
        </span>
      </div>
    </div>
  </div>

  <!-- STATS BAR -->
  <div style="background:#fff; border-bottom:1px solid #e2e8f0; padding:0 32px;">
    <div style="max-width:900px; margin:0 auto; display:flex; gap:0;">
      ${[
        { num: sprints.length, lbl: "Sprints" },
        { num: totalStories, lbl: "User Stories" },
        { num: doneStories, lbl: "Done" },
        { num: `${progressPct}%`, lbl: "Progress" },
      ]
        .map(
          (s, i) => `
        <div style="flex:1; padding:20px 24px; ${i < 3 ? "border-right:1px solid #e2e8f0;" : ""}">
          <div style="font-size:28px; font-weight:700; color:#19334c;">${s.num}</div>
          <div style="font-size:11px; color:#94a3b8; text-transform:uppercase; letter-spacing:.7px; margin-top:2px;">${s.lbl}</div>
        </div>
      `,
        )
        .join("")}
    </div>
  </div>

  <!-- PROGRESS BAR -->
  <div style="background:#fff; padding:0 32px 20px; border-bottom:1px solid #e2e8f0;">
    <div style="max-width:900px; margin:0 auto;">
      <div style="height:6px; background:#f1f5f9; border-radius:999px; overflow:hidden;">
        <div style="height:100%; width:${progressPct}%; background:linear-gradient(90deg,#38bdf8,#818cf8); border-radius:999px; transition:width .5s;"></div>
      </div>
    </div>
  </div>

  <!-- MAIN CONTENT -->
  <div style="max-width:900px; margin:0 auto; padding:40px 32px 80px;">

    <!-- Action buttons -->
    <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
      <button onclick="window.close()" style="
        font-family:'DM Sans',sans-serif;
        font-size:13.5px;
        font-weight:700;
        background:#fff;
        color:#19334c;
        border:1.5px solid #19334c;
        border-radius:10px;
        padding:10px 22px;
        cursor:pointer;
        display:flex;
        align-items:center;
        gap:8px;
      ">← Back</button>
      <button onclick="window.print()" style="
        font-family:'DM Sans',sans-serif;
        font-size:13.5px;
        font-weight:700;
        background:#19334c;
        color:#fff;
        border:none;
        border-radius:10px;
        padding:10px 22px;
        cursor:pointer;
        display:flex;
        align-items:center;
        gap:8px;
      ">🖨️ Print / Export PDF</button>
    </div>

    <!-- Sprints -->
    <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase; letter-spacing:1px; margin-bottom:16px;">
      ◈ Sprints & User Stories
    </div>
    ${sprintsHTML}

  </div>

</body>
</html>
  `;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function getStatusColor(status) {
  switch (status) {
    case "Done":
      return { bg: "#d1fae5", color: "#065f46", border: "#6ee7b7" };
    case "In Progress":
      return { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd" };
    default:
      return { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" };
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function sprintStatus(start, end) {
  const now = new Date();
  const s = new Date(start);
  const e = new Date(end);
  if (now < s) return { label: "Planned", color: "#64748b" };
  if (now > e) return { label: "Completed", color: "#059669" };
  return { label: "In Progress", color: "#2563eb" };
}

// Echappe les caracteres HTML pour eviter l'injection dans les rapports generes
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}