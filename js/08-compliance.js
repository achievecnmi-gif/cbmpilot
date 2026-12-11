// ---------- Progress Monitoring Report ----------
function chartSVG(results, target) {
  if (!results || results.length < 2) return '<div class="mini">Not enough data points for a trend line yet.</div>';
  const vals = results.map(function (r) { return Number(r.score) || 0; });
  let min = Math.min.apply(null, vals); let max = Math.max.apply(null, vals);
  if (target != null) { max = Math.max(max, Number(target)); }
  if (max === min) { max = min + 1; }
  const w = 640, h = 180, padL = 40, padR = 16, padT = 14, padB = 26;
  function X(i) { return padL + (i * (w - padL - padR)) / (vals.length - 1); }
  function Y(v) { return h - padB - ((v - min) / (max - min)) * (h - padT - padB); }
  let pts = [];
  let dots = "";
  for (let i = 0; i < vals.length; i++) {
    pts.push(X(i).toFixed(1) + "," + Y(vals[i]).toFixed(1));
    dots += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(vals[i]).toFixed(1) + '" r="3.5" fill="#1c7a5a"></circle>';
  }
  let targetLine = "";
  if (target != null && Number(target) >= min && Number(target) <= max) {
    targetLine = '<line x1="' + padL + '" y1="' + Y(Number(target)).toFixed(1) + '" x2="' + (w - padR) + '" y2="' + Y(Number(target)).toFixed(1) + '" stroke="#b07a1e" stroke-width="2" stroke-dasharray="6 4"></line><text x="' + (w - padR) + '" y="' + (Y(Number(target)) - 5).toFixed(1) + '" text-anchor="end" font-size="11" fill="#b07a1e">Target ' + esc(target) + '</text>';
  }
  const axis = '<line x1="' + padL + '" y1="' + (h - padB) + '" x2="' + (w - padR) + '" y2="' + (h - padB) + '" stroke="#999" stroke-width="1"></line>' +
    '<text x="' + (padL - 6) + '" y="' + (padT + 4) + '" text-anchor="end" font-size="11" fill="#666">' + max + '</text>' +
    '<text x="' + (padL - 6) + '" y="' + (h - padB) + '" text-anchor="end" font-size="11" fill="#666">' + min + '</text>';
  let labels = "";
  for (let i = 0; i < results.length; i++) {
    labels += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9" fill="#666">' + esc(String(results[i].test_date).slice(5)) + '</text>';
  }
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="background:#fff;border:1px solid #ccc;margin:10px 0">' + axis + targetLine + '<polyline points="' + pts.join(" ") + '" fill="none" stroke="#1c7a5a" stroke-width="2.5"></polyline>' + dots + labels + '</svg>';
}

function printProgressReport() {
  if (!curStudent) { alert("Open a student first."); return; }
  const school = (profile && profile.school) ? esc(profile.school) : "";
  let sections = "";
  if (!curGoals.length) sections = '<div class="rep-meta">No goals on record.</div>';
  for (const g of curGoals) {
    const res = curResults.filter(function (r) { return r.goal_id === g.id; }).sort(function (a, b) { return a.test_date < b.test_date ? -1 : 1; });
    const units = g.units ? esc(g.units) : unitsFor(g.subject);
    let rows = "";
    for (const r of res) { rows += '<tr><td>' + esc(r.test_date) + '</td><td>' + esc(r.score) + ' ' + units + '</td><td>' + esc(r.notes || "") + '</td></tr>'; }
    if (!rows) rows = '<tr><td colspan="3">No probes administered yet.</td></tr>';
    sections += '<div class="rep-meta" style="margin-top:18px"><b>' + esc(g.subject) + '</b> &middot; Target ' + esc(g.target_score) + ' ' + units + (g.baseline != null ? ' &middot; Baseline ' + esc(g.baseline) : '') + ' &middot; Due ' + esc(g.deadline) + '</div>' +
      chartSVG(res, g.target_score) +
      '<table class="rep-table"><thead><tr><th>Date</th><th>Score</th><th>Notes</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  reportPrint.innerHTML = '<div class="rep-head">Progress Monitoring Report</div><div class="rep-sub">All probe history through ' + esc(today()) + '</div>' +
    '<div class="rep-meta"><b>Student:</b> ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; Gr ' + esc(curStudent.grade === 0 ? 'K' : curStudent.grade) + ' &middot; ' + esc(curStudent.eligibility || "") + '</div>' +
    '<div class="rep-meta"><b>School:</b> ' + school + ' &middot; <b>Teacher:</b> ' + esc((profile && profile.full_name) || "") + '</div>' +
    sections +
    '<div class="sig-row"><div class="sig-line">Teacher signature / date</div><div class="sig-line">Administrator signature / date</div></div>';
  window.print();
}
