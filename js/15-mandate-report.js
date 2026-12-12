// js/15-mandate-report.js
// On-screen service report: weekly bars vs mandated line, range chips,
// session table, and the original print output from inside the modal.

let repState = { mandateId: null, range: "10w", start: null, end: null, label: "" };

const REP_CSS = `
.modal.wide { width: 780px; max-width: 95vw; }
.repstats { display: flex; gap: 18px; flex-wrap: wrap; margin: 10px 0; font-size: 14px; }
.repstats b { color: #1c4d40; }
.reptable { max-height: 220px; overflow: auto; }
`;
(function () { const st = document.createElement("style"); st.textContent = REP_CSS; document.head.appendChild(st); })();

function repRange(kind) {
  const t = today();
  if (kind === "week") { const wr = weekRange(); return { start: wr.start, end: wr.end, label: "This week" }; }
  if (kind === "month") { const d = new Date(); return { start: fmt(new Date(d.getFullYear(), d.getMonth(), 1)), end: t, label: "This month" }; }
  if (kind === "30") { return { start: addDays(t, -29), end: t, label: "Last 30 days" }; }
  return { start: addDays(mondayOf(t), -63), end: t, label: "Last 10 weeks" };
}

function weeksBetween(start, end) {
  let cur = mondayOf(start);
  const out = [];
  while (cur <= end) { out.push(cur); cur = addDays(cur, 7); }
  return out;
}

function barsSVG(weeks, logs, mandatedPerWeek) {
  const vals = weeks.map(function (ws) {
    const we = addDays(ws, 6);
    return logs.filter(function (l) { return l.log_date >= ws && l.log_date <= we; }).reduce(function (a, l) { return a + (Number(l.minutes_delivered) || 0); }, 0);
  });
  const top = Math.max(mandatedPerWeek, Math.max.apply(null, vals.concat([0]))) || 1;
  const w = 700, h = 210, padL = 40, padR = 10, padT = 12, padB = 26;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const n = weeks.length || 1;
  const slot = plotW / n;
  const barW = Math.min(46, slot * 0.6);
  let bars = "", labels = "";
  for (let i = 0; i < n; i++) {
    const x = padL + i * slot + (slot - barW) / 2;
    const bh = (vals[i] / top) * plotH;
    const y = padT + plotH - bh;
    const color = vals[i] >= mandatedPerWeek ? "#1c7a5a" : (vals[i] > 0 ? "#e0861e" : "#d8cfba");
    bars += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(bh, vals[i] > 0 ? 2 : 1).toFixed(1) + '" rx="3" fill="' + color + '"><title>Week of ' + weeks[i] + ': ' + vals[i] + ' min</title></rect>';
    labels += '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9" fill="#666">' + weeks[i].slice(5) + '</text>';
  }
  const my = padT + plotH - (mandatedPerWeek / top) * plotH;
  const mline = '<line x1="' + padL + '" y1="' + my.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + my.toFixed(1) + '" stroke="#b07a1e" stroke-width="2" stroke-dasharray="6 4"></line><text x="' + (w - padR) + '" y="' + (my - 5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#b07a1e">mandated ' + mandatedPerWeek + '/wk</text>';
  const axis = '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (w - padR) + '" y2="' + (padT + plotH) + '" stroke="#999"></line><text x="' + (padL - 6) + '" y="' + (padT + 4) + '" text-anchor="end" font-size="10" fill="#666">' + top + '</text>';
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="background:#fff;border:1px solid #ccc;border-radius:8px;margin:8px 0">' + axis + mline + bars + labels + '</svg>';
}

function openMandateReportModal(mandateId) {
  const m = curMandates.find(function (x) { return x.id === mandateId; });
  if (!m) { alert("Mandate not found."); return; }
  repState.mandateId = mandateId;
  repState.range = "10w";
  drawMandateReport();
}

function drawMandateReport() {
  const m = curMandates.find(function (x) { return x.id === repState.mandateId; });
  if (!m) return;
  const r = repRange(repState.range);
  repState.start = r.start; repState.end = r.end; repState.label = r.label;
  const logs = curLogs.filter(function (l) { return l.mandate_id === m.id && l.log_date >= r.start && l.log_date <= r.end; });
  const delivered = logs.reduce(function (a, l) { return a + (Number(l.minutes_delivered) || 0); }, 0);
  const weeks = weeksBetween(r.start, r.end);
  const mandated = Math.round(Number(m.minutes_per_week) * weeks.length);
  const pct = mandated > 0 ? Math.round((delivered / mandated) * 100) : 0;
  let rows = "";
  for (const l of logs.slice().sort(function (a, b) { return a.log_date < b.log_date ? -1 : 1; })) {
    rows += '<tr><td>' + esc(l.log_date) + '</td><td>' + esc(l.minutes_delivered) + '</td><td>' + esc(l.notes || "") + '</td></tr>';
  }
  if (!rows) rows = '<tr><td colspan="3">No sessions logged in this period.</td></tr>';
  const chips = ["week", "month", "30", "10w"].map(function (k) {
    const lbl = k === "week" ? "This week" : k === "month" ? "This month" : k === "30" ? "Last 30 days" : "Last 10 weeks";
    return '<button class="btn sm' + (repState.range === k ? " primary" : "") + '" data-reprange="' + k + '">' + lbl + '</button>';
  }).join("");
  modalBox.classList.add("wide");
  openModal('<h3>Service report &middot; ' + esc(m.service_type) + '</h3><div class="ctx">' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; mandate ' + esc(m.minutes_per_week) + ' min/wk, ' + esc(m.frequency) + ' days/wk &middot; ' + esc(r.label) + '</div>' +
    '<div class="chip-row">' + chips + '</div>' +
    '<div class="repstats"><span><b>Mandated:</b> ' + mandated + ' min</span><span><b>Delivered:</b> ' + delivered + ' min</span><span><b>Compliance:</b> ' + pct + '%</span><span><b>Sessions:</b> ' + logs.length + '</span></div>' +
    barsSVG(weeks, logs, Number(m.minutes_per_week)) +
    '<div class="reptable"><table class="rep-table"><thead><tr><th>Date</th><th>Minutes</th><th>Note</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="actions"><button class="btn" id="rep_close">Close</button><button class="btn primary" id="rep_print">Print report</button></div>');
  for (const c of document.querySelectorAll("[data-reprange]")) { c.onclick = function () { repState.range = this.dataset.reprange; drawMandateReport(); }; }
  document.getElementById("rep_close").onclick = closeMandateReport;
  document.getElementById("rep_print").onclick = function () { const s = repState.start, e = repState.end, lb = repState.label, id = repState.mandateId; closeMandateReport(); printStudentCompliance(id, s, e, lb); };
}

function closeMandateReport() {
  modalBox.classList.remove("wide");
  closeModal();
}
