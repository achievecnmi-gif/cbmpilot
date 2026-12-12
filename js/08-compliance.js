// js/08-compliance.js
// Mandates, session logs, auto-log stubs, calendar picker,
// compliance reports, and the progress monitoring report.

// ---------- Mandates ----------
function openMandateModal() {
  openModal('<h3>Add service mandate</h3><div class="ctx">For ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + '</div><div class="field"><label>Service type</label><input id="mn_service" placeholder="Reading Intervention"></div><div class="row"><div class="field"><label>Min / week</label><input id="mn_min" type="number" value="30"></div><div class="field"><label>Days / week</label><input id="mn_freq" type="number" value="3"></div></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Save mandate</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("m_save").onclick = saveNewMandate;
}

async function saveNewMandate() {
  const svc = document.getElementById("mn_service").value.trim(); const min = document.getElementById("mn_min").value.trim(); const freq = document.getElementById("mn_freq").value.trim();
  if (!svc || !min || !freq) { alert("Fill in service type, minutes, and days."); return; }
  const res = await sb.from("mandates").insert({ student_id: curStudent.id, service_type: svc, minutes_per_week: Number(min), frequency: Number(freq) }).select();
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  closeModal(); await loadProfile(curStudent.id);
  if (res.data && res.data.length) askSchedulePopup(res.data[0].id);
}

function openMandateEditModal(id) {
  const m = curMandates.find(function (x) { return x.id === id; });
  if (!m) { alert("Mandate not found."); return; }
  openModal('<h3>Edit mandate</h3><div class="ctx">' + esc(m.service_type) + '</div><div class="field"><label>Service type</label><input id="mn_service" value="' + esc(m.service_type) + '"></div><div class="row"><div class="field"><label>Min / week</label><input id="mn_min" type="number" value="' + esc(m.minutes_per_week) + '"></div><div class="field"><label>Days / week</label><input id="mn_freq" type="number" value="' + esc(m.frequency) + '"></div></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Save changes</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("m_save").onclick = function () { updateMandate(id); };
}

async function updateMandate(id) {
  const svc = document.getElementById("mn_service").value.trim(); const min = document.getElementById("mn_min").value.trim(); const freq = document.getElementById("mn_freq").value.trim();
  if (!svc || !min || !freq) { alert("Fill in all fields."); return; }
  const res = await sb.from("mandates").update({ service_type: svc, minutes_per_week: Number(min), frequency: Number(freq) }).eq("id", id);
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  closeModal(); await loadProfile(curStudent.id);
}

async function deleteMandate(id) {
  if (!confirm("Delete this mandate? Its schedule blocks will also be deleted. Existing session logs will remain.")) return;
  const res = await sb.from("mandates").delete().eq("id", id);
  if (res.error) { alert(res.error.message); return; }
  await loadProfile(curStudent.id);
}

// ---------- Session logs ----------
function findMandateAnywhere(mandateId) {
  const m = curMandates.find(function (x) { return x.id === mandateId; });
  if (m) return m;
  if (typeof allMandates !== "undefined") { return allMandates.find(function (x) { return x.id === mandateId; }) || null; }
  return null;
}

function openLogModal(mandateId, datePrefill) {
  const m = findMandateAnywhere(mandateId);
  if (!m) { alert("Mandate not found."); return; }
  const def = Math.round(Number(m.minutes_per_week) / (Number(m.frequency) || 1));
  openModal('<h3>Log session</h3><div class="ctx">' + esc(m.service_type) + ' &middot; ' + esc(m.minutes_per_week) + ' min/wk</div><div class="row"><div class="field"><label>Date</label><input id="l_date" type="date" value="' + (datePrefill || today()) + '"></div><div class="field"><label>Minutes</label><input id="l_min" type="number" value="' + def + '"></div></div><div class="field"><label>Note (optional)</label><textarea id="l_note" rows="3" placeholder="e.g. worked on main idea, used 2nd grade probe, student struggled with regrouping"></textarea></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Save</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  const noteEl = document.getElementById("l_note");
  noteEl.oninput = function () { this.style.height = "auto"; this.style.height = (this.scrollHeight + 2) + "px"; };
  document.getElementById("m_save").onclick = function () { saveLog(mandateId); };
}

async function saveLog(mandateId) {
  const date = document.getElementById("l_date").value; const min = document.getElementById("l_min").value.trim(); const note = document.getElementById("l_note").value.trim();
  if (!date || !min) { alert("Date and minutes are required."); return; }
  const md = findMandateAnywhere(mandateId);
  if (!md) { alert("Mandate not found."); return; }
  const res = await sb.from("service_logs").insert({ student_id: md.student_id, mandate_id: mandateId, log_date: date, minutes_delivered: Number(min), notes: note || null });
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  closeModal();
  if (location.hash.indexOf("#/schedule") === 0) { renderSchedulePage(); } else { await loadProfile(md.student_id); }
}

function openLogEditModal(logId) {
  const l = curLogs.find(function (x) { return x.id === logId; });
  if (!l) { alert("Log not found."); return; }
  let mandOpts = "";
  for (const m of curMandates) { mandOpts += '<option value="' + m.id + '"' + (m.id === l.mandate_id ? ' selected' : '') + '>' + esc(m.service_type) + '</option>'; }
  openModal('<h3>Edit session log</h3><div class="ctx">Originally ' + esc(l.log_date) + '</div><div class="field"><label>Service / mandate</label><select id="l_mandate">' + mandOpts + '</select></div><div class="row"><div class="field"><label>Date</label><input id="l_date" type="date" value="' + esc(l.log_date) + '"></div><div class="field"><label>Minutes</label><input id="l_min" type="number" value="' + esc(l.minutes_delivered) + '"></div></div><div class="field"><label>Note</label><textarea id="l_note" rows="3">' + esc(l.notes || "") + '</textarea></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Update log</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  const noteEl = document.getElementById("l_note");
  noteEl.oninput = function () { this.style.height = "auto"; this.style.height = (this.scrollHeight + 2) + "px"; };
  document.getElementById("m_save").onclick = function () { updateLog(logId); };
}

async function updateLog(logId) {
  const mandateId = document.getElementById("l_mandate").value;
  const date = document.getElementById("l_date").value;
  const min = document.getElementById("l_min").value.trim();
  const note = document.getElementById("l_note").value.trim();
  if (!date || !min) { alert("Date and minutes are required."); return; }
  const res = await sb.from("service_logs").update({ mandate_id: mandateId, log_date: date, minutes_delivered: Number(min), notes: note || null }).eq("id", logId);
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  closeModal(); await loadProfile(curStudent.id);
}

async function deleteLog(id) {
  if (!confirm("Delete this session log?")) return;
  const res = await sb.from("service_logs").delete().eq("id", id);
  if (res.error) { alert(res.error.message); return; }
  await loadProfile(curStudent.id);
}

// ---------- Auto-log stub (created when a probe is saved) ----------
async function autoLogProbe(subject, scoreLabel) {
  const kw = subject.indexOf("Math") === 0 ? "MATH" : (subject.indexOf("Read") === 0 ? "READ" : null);
  if (!kw) return;
  const m = curMandates.find(function (x) { return String(x.service_type).toUpperCase().indexOf(kw) >= 0; });
  if (!m) return;
  await sb.from("service_logs").insert({ student_id: curStudent.id, mandate_id: m.id, log_date: today(), minutes_delivered: 0, notes: "Auto-logged: " + subject + " probe (" + scoreLabel + ") - add session minutes" });
}

// ---------- Calendar range picker ----------
function calGridHTML(vy, vm) {
  const first = new Date(vy, vm, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(vy, vm + 1, 0).getDate();
  let cells = "";
  for (let i = 0; i < startDow; i++) cells += '<div class="cal-cell empty"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = fmt(new Date(vy, vm, d));
    let cls = "cal-cell";
    if (calPick.start === ds) cls += " sel-start";
    if (calPick.end === ds) cls += " sel-end";
    if (calPick.start && calPick.end && ds > calPick.start && ds < calPick.end) cls += " in-range";
    if (ds === today()) cls += " today";
    cells += '<div class="' + cls + '" data-date="' + ds + '">' + d + '</div>';
  }
  return '<div class="cal-grid">' + cells + '</div>';
}

function pickDate(ds) {
  if (!calPick.start || (calPick.start && calPick.end)) { calPick.start = ds; calPick.end = null; }
  else { if (ds < calPick.start) { calPick.end = calPick.start; calPick.start = ds; } else { calPick.end = ds; } }
}

function applyChip(kind) {
  const t = new Date();
  if (kind === 'week') { const wr = weekRange(); calPick.start = wr.start; calPick.end = wr.end; }
  else if (kind === 'month') { calPick.start = fmt(new Date(t.getFullYear(), t.getMonth(), 1)); calPick.end = fmt(t); }
  else if (kind === '30') { const s = new Date(t); s.setDate(s.getDate() - 29); calPick.start = fmt(s); calPick.end = fmt(t); }
}

function openComplianceModal(mode, refId) {
  const now = new Date();
  calPick = { start: null, end: null, vy: now.getFullYear(), vm: now.getMonth() };
  drawCalModal(mode, refId);
}

function drawCalModal(mode, refId) {
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  let label = "Pick a start date, then an end date";
  if (calPick.start && calPick.end) label = calPick.start + " to " + calPick.end;
  else if (calPick.start) label = "Start: " + calPick.start + " - now pick the end date";
  openModal('<h3>Compliance report</h3><div class="ctx">Quick period or pick exact dates below</div>' +
    '<div class="chip-row"><button class="btn sm" data-chip="week">This week</button><button class="btn sm" data-chip="month">This month</button><button class="btn sm" data-chip="30">Last 30 days</button></div>' +
    '<div class="cal-box"><div class="cal-head"><button class="btn sm" id="calPrev">&lsaquo;</button><div class="cal-title">' + monthNames[calPick.vm] + ' ' + calPick.vy + '</div><button class="btn sm" id="calNext">&rsaquo;</button></div>' +
    '<div class="cal-dow"><div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div></div>' +
    calGridHTML(calPick.vy, calPick.vm) +
    '<div class="cal-label" id="calLabel">' + label + '</div></div>' +
    '<div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Generate report</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("calPrev").onclick = function () { calPick.vm--; if (calPick.vm < 0) { calPick.vm = 11; calPick.vy--; } drawCalModal(mode, refId); };
  document.getElementById("calNext").onclick = function () { calPick.vm++; if (calPick.vm > 11) { calPick.vm = 0; calPick.vy++; } drawCalModal(mode, refId); };
  for (const c of document.querySelectorAll("[data-chip]")) { c.onclick = function () { applyChip(c.dataset.chip); drawCalModal(mode, refId); }; }
  for (const d of document.querySelectorAll(".cal-cell[data-date]")) { d.onclick = function () { pickDate(d.dataset.date); drawCalModal(mode, refId); }; }
  document.getElementById("m_save").onclick = function () {
    if (!calPick.start || !calPick.end) { alert("Pick a start and end date (or tap a quick period)."); return; }
    closeModal();
    const lbl = calPick.start + " to " + calPick.end;
    if (mode === 'student') printStudentCompliance(refId, calPick.start, calPick.end, lbl);
    else printCaseloadCompliance(calPick.start, calPick.end, lbl);
  };
}

// ---------- Compliance reports ----------
function periodWeeks(start, end) {
  const days = Math.round((new Date(end) - new Date(start)) / 86400000) + 1;
  return days / 7;
}

function printStudentCompliance(mandateId, start, end, label) {
  const m = curMandates.find(function (x) { return x.id === mandateId; });
  if (!m) { alert("Mandate not found."); return; }
  const logs = curLogs.filter(function (x) { return x.mandate_id === mandateId && x.log_date >= start && x.log_date <= end; }).sort(function (a, b) { return a.log_date < b.log_date ? -1 : 1; });
  const weeks = periodWeeks(start, end);
  const mandated = Math.round(Number(m.minutes_per_week) * weeks);
  const delivered = logs.reduce(function (a, l) { return a + (Number(l.minutes_delivered) || 0); }, 0);
  const pct = mandated > 0 ? Math.round((delivered / mandated) * 100) : 0;
  let rows = "";
  for (const l of logs) { rows += '<tr><td>' + esc(l.log_date) + '</td><td>' + esc(l.minutes_delivered) + '</td><td>' + esc(l.notes || "") + '</td></tr>'; }
  if (!rows) rows = '<tr><td colspan="3">No sessions logged in this period.</td></tr>';
  const school = (profile && profile.school) ? esc(profile.school) : "";
  reportPrint.innerHTML = '<div class="rep-head">Service Compliance Report</div><div class="rep-sub">' + esc(label) + '</div>' +
    '<div class="rep-meta"><b>Student:</b> ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; Gr ' + esc(curStudent.grade === 0 ? 'K' : curStudent.grade) + ' &middot; ' + esc(curStudent.eligibility || "") + '</div>' +
    '<div class="rep-meta"><b>School:</b> ' + school + '</div>' +
    '<div class="rep-meta"><b>Service:</b> ' + esc(m.service_type) + ' &middot; Mandate ' + esc(m.minutes_per_week) + ' min/wk, ' + esc(m.frequency) + ' days/wk</div>' +
    '<div class="rep-sum">Mandated: ' + mandated + ' min &middot; Delivered: ' + delivered + ' min &middot; Compliance: ' + pct + '%</div>' +
    '<table class="rep-table"><thead><tr><th>Date</th><th>Minutes</th><th>Note</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="sig-row"><div class="sig-line">Teacher signature / date</div><div class="sig-line">Administrator signature / date</div></div>';
  window.print();
}

async function printCaseloadCompliance(start, end, label) {
  const ids = students.map(function (s) { return s.id; });
  if (!ids.length) { alert("No students on caseload."); return; }
  const mres = await sb.from("mandates").select("*").in("student_id", ids);
  const lres = await sb.from("service_logs").select("*").in("student_id", ids).gte("log_date", start).lte("log_date", end);
  const mandates = mres.data || []; const logs = lres.data || [];
  const weeks = periodWeeks(start, end);
  let rows = "";
  let behind = 0;
  for (const md of mandates) {
    const st = students.find(function (s) { return s.id === md.student_id; });
    const delivered = logs.filter(function (x) { return x.mandate_id === md.id; }).reduce(function (a, x) { return a + (Number(x.minutes_delivered) || 0); }, 0);
    const mandated = Math.round(Number(md.minutes_per_week) * weeks);
    const pct = mandated > 0 ? Math.round((delivered / mandated) * 100) : 0;
    const status = pct >= 100 ? "On track" : (pct >= 50 ? "In progress" : "Behind");
    if (pct < 50) behind++;
    rows += '<tr><td>' + esc(st ? st.first_name + " " + st.last_name : "") + '</td><td>' + esc(md.service_type) + '</td><td>' + mandated + '</td><td>' + delivered + '</td><td>' + pct + '%</td><td>' + status + '</td></tr>';
  }
  if (!rows) rows = '<tr><td colspan="6">No mandates on record.</td></tr>';
  reportPrint.innerHTML = '<div class="rep-head">Caseload Compliance Summary</div><div class="rep-sub">' + esc(label) + '</div>' +
    '<div class="rep-meta"><b>Teacher:</b> ' + esc((profile && profile.full_name) || "") + ' &middot; <b>Students:</b> ' + students.length + ' &middot; <b>Services behind:</b> ' + behind + '</div>' +
    '<table class="rep-table"><thead><tr><th>Student</th><th>Service</th><th>Mandated min</th><th>Delivered min</th><th>%</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="sig-row"><div class="sig-line">Teacher signature / date</div><div class="sig-line">Administrator signature / date</div></div>';
  window.print();
}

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
