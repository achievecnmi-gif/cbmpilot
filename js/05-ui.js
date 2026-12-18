// js/05-ui.js
// Sidebar, caseload dashboard, student profile, and the Reports/CSV/print engine.
// v2026-12-18d: report picker modal layout fixed (inline styles beat global form CSS).

var NL = String.fromCharCode(10);

function sparkSVG(results) {
  if (!results || results.length < 2) return "";
  const vals = results.map(function (r) { return Number(r.score) || 0; });
  const min = Math.min.apply(null, vals); const max = Math.max.apply(null, vals);
  const span = (max - min) || 1;
  const w = 70, h = 26, pad = 3;
  let pts = [];
  for (let i = 0; i < vals.length; i++) {
    const x = pad + (i * (w - pad * 2)) / (vals.length - 1);
    const y = h - pad - ((vals[i] - min) / span) * (h - pad * 2);
    pts.push(x.toFixed(1) + "," + y.toFixed(1));
  }
  return '<svg class="spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><polyline points="' + pts.join(" ") + '" fill="none" stroke="#1c7a5a" stroke-width="2"></polyline></svg>';
}

function sidebar(active) {
  const whoName = esc((profile && profile.full_name) || (session && session.user.email) || "");
  const whoAv = initials((profile && profile.full_name) || "", "");
  return '<div class="sidebar"><div class="logo" style="margin:6px 4px 16px"><span class="sq">C</span><span class="name">CBMPilot</span></div><div class="nav-item' + (active === "caseload" ? " active" : "") + '" id="navCaseload"><span>&#128101;</span><div>Caseload<div class="sub">' + students.length + ' students</div></div></div><div class="nav-item"><span>&#128202;</span><div>Probes<div class="sub">Fluency / Math</div></div></div><div class="nav-item' + (active === "passage-bank" ? " active" : "") + '" id="navPassageBank"><span>&#128214;</span><div>Passage Bank<div class="sub">Reading texts</div></div></div><div class="nav-item' + (active === "skill-builder" ? " active" : "") + '" id="navSkillBuilder"><span>&#127891;</span><div>Skill Builder Lesson<div class="sub">Comprehension lessons</div></div></div><div class="nav-item' + (active === "schedule" ? " active" : "") + '" id="navSchedule"><span>&#128197;</span><div>Schedule<div class="sub">Pull-out calendar</div></div></div><div class="nav-item"><span>&#128203;</span><div>Compliance<div class="sub">Minutes log</div></div></div><div class="nav-item" id="navReports"><span>&#128196;</span><div>Reports<div class="sub">Print / parents</div></div></div><div class="nav-add" id="navAdd">+ New student</div><div class="side-foot"><div class="storage">CLOUD SYNC<div class="bar"><span></span></div>Live via Supabase &middot; any device</div><div class="who"><span class="av">' + whoAv + '</span><div>' + whoName + '</div></div><div class="signout" id="signout">Sign out</div></div></div>';
}

function wireSidebar() {
  const nc = document.getElementById("navCaseload"); if (nc) nc.onclick = function () { location.hash = "#/"; };
  const ns = document.getElementById("navSchedule"); if (ns) ns.onclick = function () { location.hash = "#/schedule"; };
  const npb = document.getElementById("navPassageBank"); if (npb) npb.onclick = function () { location.hash = "#/passage-bank"; };
  const nsb = document.getElementById("navSkillBuilder"); if (nsb) nsb.onclick = function () { if (typeof openSkillBuilderPicker === "function") { openSkillBuilderPicker(null); } };
  const na = document.getElementById("navAdd"); if (na) na.onclick = openStudentModal;
  const nr = document.getElementById("navReports"); if (nr) nr.onclick = function () { openComplianceModal('caseload', null); };
  const so = document.getElementById("signout"); if (so) so.onclick = signOut;
}

function renderCaseload() {
  const onCaseload = students.length;
  const activeGoals = Object.keys(goalMap).length;
  const needsMandate = students.filter(function (s) { return !mandateMap[s.id]; }).length;
  const school = (profile && profile.school) ? esc(profile.school) : "Hopwood Middle School";
  const hasSample = students.some(function (s) { return s.is_sample; });
  let sampleBanner = "";
  if (hasSample) sampleBanner = '<div class="hint" style="display:flex;justify-content:space-between;align-items:center;gap:10px">Sample data loaded - great for demos and practice.<button class="btn sm" id="btnRemoveSample">Remove sample data</button></div>';
  let rows = "";
  if (students.length === 0) { rows = '<tr><td colspan="7" class="empty">No students yet. Click <b>New student</b> to add your caseload, or <button class="btn sm orange" id="btnSample">Load sample caseload</button> to explore with fictional data.</td></tr>'; }
  else {
    for (const s of students) {
      const g = goalMap[s.id]; let goalCell = '<span class="pill grey">No goal yet</span>'; let pct = 0;
      if (g) { pct = goalPct(g); const units = g.units ? esc(g.units) : unitsFor(g.subject); goalCell = '<div class="goalcell">' + esc(g.subject) + (s.is_sample ? ' <span class="pill amber">sample</span>' : '') + '<div class="t">Target ' + esc(g.target_score) + ' ' + units + '</div></div>'; }
      const status = mandateMap[s.id] ? '<span class="pill teal">Active</span>' : '<span class="pill amber">Needs mandate</span>';
      rows += '<tr data-id="' + s.id + '"><td><input type="checkbox"></td><td><div style="display:flex;gap:10px;align-items:center"><div class="who"><span class="av">' + initials(s.first_name, s.last_name) + '</span></div><div><div class="sname">' + esc(s.first_name) + ' ' + esc(s.last_name) + '</div><div class="ssub">' + school + '</div></div></div></td><td>Gr ' + esc(s.grade === 0 ? 'K' : s.grade || "-") + '</td><td><span class="pill blue">' + esc(s.eligibility || "-") + '</span></td><td>' + goalCell + '</td><td>' + ring(pct) + '</td><td class="acts">' + status + '</td></tr>';
    }
  }
  app.innerHTML = '<div class="shell">' + sidebar("caseload") + '<div class="main"><div class="toprow"><div><h1>Your caseload</h1><div class="sub">Roster in &middot; goals &middot; 30-min compliance tracking &middot; printable reports</div></div><div class="topbtns"><button class="btn" id="btnCompliance">Compliance report</button><button class="btn" id="btnImport">Import roster</button><button class="btn" id="btnExport">Export</button><button class="btn primary" id="btnNew">+ New student</button></div></div>' + sampleBanner + '<div class="cards">' + card("&#128101;", "#e8f0fa", "#2f6fb0", onCaseload, "On caseload") + card("&#127919;", "#e3f1ea", "#1c7a5a", activeGoals, "Active goals") + card("&#9888;", "#fbf0d8", "#b07a1e", needsMandate, "Needs mandate") + card("&#10003;", "#e3f1ea", "#1c7a5a", 0, "Ready to print") + '</div><div class="tablewrap"><table><thead><tr><th></th><th>Student</th><th>Grade</th><th>Eligibility</th><th>Primary goal</th><th>Progress</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div><div class="sub" style="margin-top:10px;font-size:12px;color:#8a8272">' + students.length + ' shown &middot; click a row to open the student profile</div></div></div>';
  wireSidebar();
  document.getElementById("btnNew").onclick = openStudentModal;
  document.getElementById("btnExport").onclick = exportRoster;
  document.getElementById("btnImport").onclick = importRoster;
  document.getElementById("btnCompliance").onclick = function () { openComplianceModal('caseload', null); };
  const bs = document.getElementById("btnSample"); if (bs) bs.onclick = function () { loadSampleCaseload(); };
  const br = document.getElementById("btnRemoveSample"); if (br) br.onclick = function () { removeSampleData(); };
  for (const tr of document.querySelectorAll("tbody tr[data-id]")) { tr.onclick = function () { location.hash = "#/student/" + tr.dataset.id; }; }
}

function renderProfile() {
  const s = curStudent;
  const school = (profile && profile.school) ? esc(profile.school) : "Hopwood Middle School";
  const wr = weekRange();
  let goalsHtml = "";
  if (curGoals.length === 0) { goalsHtml = '<div class="mini">No goals yet. Add a goal like "Reading Fluency - 80 WCPM by May 2027".</div>'; }
  else {
    for (const g of curGoals) {
      const pct = goalPct(g); const units = g.units ? esc(g.units) : unitsFor(g.subject);
      const goalRes = curResults.filter(function (r) { return r.goal_id === g.id; }).sort(function (a, b) { return a.test_date < b.test_date ? -1 : 1; });
      const lastRes = goalRes.length ? goalRes[goalRes.length - 1] : null;
      const spark = sparkSVG(goalRes);
      const isMath = g.subject && g.subject.indexOf("Math") === 0;
      const isProbeSubj = g.subject && (g.subject.indexOf("Read") === 0 || g.subject.indexOf("Math") === 0);
      let lastSkill = "";
      if (isMath && lastRes && lastRes.notes && lastRes.notes.indexOf("Math Skill: ") === 0) { const key = lastRes.notes.split(" | ")[0].replace("Math Skill: ", ""); lastSkill = ' &middot; Last skill: ' + esc(skillLabel(key)); }
      const primaryBtn = isProbeSubj
        ? '<button class="btn sm orange" data-probe="' + g.id + '">Create Probe</button>'
        : '<button class="btn sm orange" data-record="' + g.id + '">Record Data</button>';
      const secondaryBtn = isProbeSubj ? '<button class="btn sm" data-record="' + g.id + '">Record Data</button>' : '';
      
      let sentenceHtml = '';
      if (typeof goalSentence === 'function') {
        var sText = goalSentence(g);
        if (sText) {
          sentenceHtml = '<div style="font-style:italic;color:#2c5245;margin:6px 0 10px 0;font-size:14px;line-height:1.5;background:#f0f7f4;padding:10px;border-radius:6px;border-left:4px solid #1c7a5a">' + esc(sText) + '</div>';
        }
      }

      goalsHtml += '<div class="goalcard"><div style="flex:1"><div class="gtitle">' + esc(g.subject) + spark + '</div>' + sentenceHtml + '<div class="gmeta">Target ' + esc(g.target_score) + ' ' + units + (g.baseline != null ? ' (from ' + esc(g.baseline) + ')' : '') + ' &middot; Current ' + (g.current_score == null ? "-" : esc(g.current_score) + ' ' + units) + ' &middot; Due ' + esc(g.deadline) + (lastRes ? ' &middot; Last entry ' + esc(lastRes.test_date) + lastSkill : '') + '</div></div><div style="display:flex;gap:8px;align-items:center">' + ring(pct) + primaryBtn + secondaryBtn + '<button class="btn sm" data-delgoal="' + g.id + '">Delete</button></div></div>';
    }
  }
  let draftChip = "";
  if (typeof probeDraftInfo === "function") { draftChip = probeDraftInfo(s.id) || ""; }
  let complianceHtml = "";
  if (curMandates.length === 0) {
    complianceHtml = '<div class="hint">No mandates set yet. Add a service mandate to start tracking compliance minutes.</div><button class="btn primary sm" id="btnAddMandate">+ Add mandate</button>';
  } else {
    for (const m of curMandates) {
      const weekMin = curLogs.filter(function (l) { return l.log_date >= wr.start && l.log_date <= wr.end && l.mandate_id === m.id; }).reduce(function (a, l) { return a + (Number(l.minutes_delivered) || 0); }, 0);
      const reqMin = Number(m.minutes_per_week) || 0;
      const pctWeek = reqMin > 0 ? Math.min(100, (weekMin / reqMin) * 100) : 0;
      const statusIcon = pctWeek >= 100 ? '<span style="color:#1c7a5a;font-weight:700">On track</span>' : (pctWeek >= 50 ? '<span style="color:#b07a1e;font-weight:700">In progress</span>' : '<span style="color:#d9534f;font-weight:700">Behind</span>');
      let logRows = "";
      const recent = curLogs.filter(function (l) { return l.mandate_id === m.id; }).slice().sort(function (a, b) { return a.log_date < b.log_date ? 1 : -1; }).slice(0, 6);
      for (const l of recent) {
        const zeroMin = (Number(l.minutes_delivered) || 0) === 0;
        logRows += '<div class="logrow"><span>' + esc(l.log_date) + (zeroMin ? ' <span class="pill amber">add time</span>' : '') + '</span><span>' + esc(l.minutes_delivered) + ' min' + (l.notes ? ' &middot; ' + esc(l.notes) : '') + '<span class="editlog" data-editlog="' + l.id + '" title="Edit this log">&#9998;</span><span class="dellog" data-dellog="' + l.id + '" title="Delete this log">&times;</span></span></div>';
      }
      complianceHtml += '<div class="mandate-card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px"><div><div style="font-weight:700;color:#1c4d40;font-size:15px">' + esc(m.service_type) + (mandateNeedsSchedule(m.id) ? ' <span class="pill amber">needs schedule</span>' : '') + '</div><div class="mini">' + esc(m.minutes_per_week) + ' min/wk &middot; ' + esc(m.frequency) + ' days/wk &middot; ' + statusIcon + '</div></div><div style="display:flex;gap:8px"><button class="btn sm primary" data-logmandate="' + m.id + '">+ Log session</button><button class="btn sm" data-editmandate="' + m.id + '">Edit</button><button class="btn sm" data-repmandate="' + m.id + '">Report</button><button class="btn sm" data-delmandate="' + m.id + '">Delete</button></div></div><div style="font-size:18px;font-weight:800;color:#1c4d40;margin:8px 0">' + weekMin + ' / ' + esc(m.minutes_per_week) + ' min this week</div><div class="weekbar"><span style="width:' + pctWeek + '%"></span></div>' + scheduleRowsHTML(m.id) + '<div style="margin-top:10px">' + (logRows || '<div class="mini">No sessions logged yet.</div>') + '</div></div>';
    }
    complianceHtml += '<button class="btn sm" id="btnAddMandate" style="margin-top:4px">+ Add another mandate</button>';
  }
  app.innerHTML = '<div class="shell">' + sidebar("caseload") + '<div class="main"><div class="back" id="backBtn">&larr; Back to caseload</div><div class="toprow"><div><h1>' + esc(s.first_name) + ' ' + esc(s.last_name) + '</h1><div class="sub">Gr ' + esc(s.grade === 0 ? 'K' : s.grade || "-") + ' &middot; ' + esc(s.eligibility || "-") + ' &middot; ' + school + '</div></div><div class="topbtns"><button class="btn" id="btnSkillLesson">Skill Lesson</button><button class="btn" id="btnRunDiagnostic">Run Diagnostic</button><button class="btn" id="btnReports">Reports</button><button class="btn primary" id="btnAddGoal">+ Add goal</button></div></div>' + draftChip + '<div class="section"><h2>Goals &amp; Probes</h2>' + goalsHtml + '</div><div class="section"><h2>Diagnostic Assessments</h2><div id="diagTimelineSlot"><div class="mini">Loading diagnostic history...</div></div></div><div class="section"><h2>Weekly Compliance</h2>' + complianceHtml + '</div></div></div>';
  wireSidebar();
  document.getElementById("backBtn").onclick = function () { location.hash = "#/"; };
  document.getElementById("btnAddGoal").onclick = function () { openGoalModal(); };
  document.getElementById("btnReports").onclick = openReportsModal;
  document.getElementById("btnAddMandate").onclick = function () { openMandateModal(); };
  const bsl = document.getElementById("btnSkillLesson"); if (bsl) bsl.onclick = function () { if (typeof openSkillLessonForStudent === "function") { openSkillLessonForStudent(s.id); } };
  const brd = document.getElementById("btnRunDiagnostic"); if (brd) brd.onclick = function () { if (typeof openDiagnosticSetup === "function") { openDiagnosticSetup(s.id); } };
  const crb = document.getElementById("chipResumeDraft"); if (crb) crb.onclick = function () { if (typeof resumeProbeDraft === "function") { resumeProbeDraft(s.id); } };
  const cdb = document.getElementById("chipDiscardDraft"); if (cdb) cdb.onclick = function () { if (typeof discardProbeDraft === "function") { discardProbeDraft(s.id); } };
  for (const b of document.querySelectorAll("[data-probe]")) { b.onclick = function () { location.hash = "#/probe/" + b.dataset.probe; }; }
  for (const b of document.querySelectorAll("[data-record]")) { b.onclick = function () { openRecordModal(b.dataset.record); }; }
  for (const b of document.querySelectorAll("[data-delgoal]")) { b.onclick = function () { deleteGoal(b.dataset.delgoal); }; }
  for (const b of document.querySelectorAll("[data-logmandate]")) { b.onclick = function () { openLogModal(b.dataset.logmandate); }; }
  for (const b of document.querySelectorAll("[data-editmandate]")) { b.onclick = function () { openMandateEditModal(b.dataset.editmandate); }; }
  for (const b of document.querySelectorAll("[data-repmandate]")) { b.onclick = function () { openMandateReportModal(b.dataset.repmandate); }; }
  for (const b of document.querySelectorAll("[data-delmandate]")) { b.onclick = function () { deleteMandate(b.dataset.delmandate); }; }
  for (const b of document.querySelectorAll("[data-editlog]")) { b.onclick = function (e) { e.stopPropagation(); openLogEditModal(b.dataset.editlog); }; }
  for (const b of document.querySelectorAll("[data-dellog]")) { b.onclick = function (e) { e.stopPropagation(); deleteLog(b.dataset.dellog); }; }
  for (const b of document.querySelectorAll("[data-addsched]")) { b.onclick = function () { openScheduleModal(b.dataset.addsched, null); }; }
  for (const b of document.querySelectorAll("[data-edsched]")) { b.onclick = function () { const sc = curSchedules.find(function (x) { return x.id === b.dataset.edsched; }); if (sc) openScheduleModal(sc.mandate_id, sc); }; }
  for (const b of document.querySelectorAll("[data-delsched]")) { b.onclick = function () { deleteSchedule(b.dataset.delsched); }; }
  if (typeof loadDiagnosticTimeline === "function") { loadDiagnosticTimeline(s.id); }
}

// ── THE REPORTS ENGINE ──────────────────────────────────────────────────────

function openReportsModal() {
  var rowStyle = "display:flex;align-items:center;gap:10px;margin:0 0 12px 0;text-transform:none;font-size:14px;font-weight:600;color:#1c4d40;letter-spacing:normal;line-height:1.3;cursor:pointer";
  var boxStyle = "display:inline-block;width:18px;height:18px;margin:0;flex:0 0 18px;cursor:pointer";
  openModal(
    '<h3>Generate Report for ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + '</h3>' +
    '<div style="margin:16px 0 6px 0">' +
      '<label style="' + rowStyle + '"><input type="checkbox" id="rep-all" checked style="' + boxStyle + '"><span>All sections</span></label>' +
      '<label style="' + rowStyle + 'margin-left:26px"><input type="checkbox" class="rep-sub" id="rep-prog" checked style="' + boxStyle + '"><span>Progress (Goals &amp; Probes)</span></label>' +
      '<label style="' + rowStyle + 'margin-left:26px"><input type="checkbox" class="rep-sub" id="rep-diag" checked style="' + boxStyle + '"><span>Diagnostic Assessments</span></label>' +
      '<label style="' + rowStyle + 'margin-left:26px"><input type="checkbox" class="rep-sub" id="rep-comp" checked style="' + boxStyle + '"><span>Compliance (Service Minutes)</span></label>' +
    '</div>' +
    '<div style="margin:12px 0 18px 0">' +
      '<label style="display:block;text-transform:none;font-size:13px;font-weight:600;color:#6b7280;margin:0 0 6px 0;letter-spacing:normal">Compliance timeframe:</label>' +
      '<select id="rep-timeframe" style="display:block;width:100%;max-width:240px;padding:10px 12px;font-size:14px;border:2px solid #ddd;border-radius:6px;background:white;color:#333;box-sizing:border-box">' +
        '<option value="year">This School Year</option>' +
        '<option value="10w">Last 10 Weeks</option>' +
        '<option value="30">Last 30 Days</option>' +
      '</select>' +
    '</div>' +
    '<div class="actions" style="margin-top:8px">' +
      '<button class="btn" id="rep-csv">Download Raw Data (CSV)</button>' +
      '<button class="btn" id="rep-cancel">Cancel</button>' +
      '<button class="btn primary" id="rep-print">Print Report</button>' +
    '</div>'
  );
  document.getElementById('rep-all').onchange = function() {
    var checked = this.checked;
    var subs = document.querySelectorAll('.rep-sub');
    for (var i=0; i<subs.length; i++) subs[i].checked = checked;
  };
  var subs = document.querySelectorAll('.rep-sub');
  for (var i=0; i<subs.length; i++) {
    subs[i].onchange = function() {
      if (!this.checked) document.getElementById('rep-all').checked = false;
      else if (document.querySelectorAll('.rep-sub:checked').length === 3) document.getElementById('rep-all').checked = true;
    };
  }
  document.getElementById('rep-cancel').onclick = closeModal;
  document.getElementById('rep-csv').onclick = downloadDiagCSV;
  document.getElementById('rep-print').onclick = generateAndPrintReport;
}

async function downloadDiagCSV() {
  var csvContent = "Student Name,Assessment Type,Date,Start Time,End Time,Duration (Seconds),Starting Level,Final GE,Testing Period,Session History" + NL;
  var r = await sb.from('diagnostic_results').select('*').order('finished_at', { ascending: false });
  if (r.error) { alert("Could not fetch data: " + r.error.message); return; }
  var data = r.data || [];
  for (var i=0; i<data.length; i++) {
    var row = data[i];
    var st = students.find(function(s) { return s.id === row.student_id; });
    var name = st ? (st.first_name + " " + st.last_name) : "Unknown";
    var history = Array.isArray(row.session_history) ? row.session_history.join(' | ') : '';
    var durSec = row.duration_ms ? Math.round(row.duration_ms / 1000) : '';
    var date = row.finished_at ? new Date(row.finished_at).toLocaleDateString() : '';
    var startTime = row.started_at ? new Date(row.started_at).toLocaleTimeString() : '';
    var endTime = row.finished_at ? new Date(row.finished_at).toLocaleTimeString() : '';
    var safeHistory = '"' + history.replace(/"/g, '""') + '"';
    csvContent += name + "," + row.subject + "," + date + "," + startTime + "," + endTime + "," + durSec + "," + (row.start_level || '') + "," + row.final_ge + "," + (row.testing_period || '') + "," + safeHistory + NL;
  }
  var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'CBMPilot_Raw_Data_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  URL.revokeObjectURL(url);
}

async function generateAndPrintReport() {
  var incProg = document.getElementById('rep-prog').checked;
  var incDiag = document.getElementById('rep-diag').checked;
  var incComp = document.getElementById('rep-comp').checked;
  var tf = document.getElementById('rep-timeframe').value;

  var diagData = [];
  if (incDiag) {
    var res = await sb.from('diagnostic_results').select('*').eq('student_id', curStudent.id).order('finished_at', { ascending: true });
    diagData = res.data || [];
  }

  var html = '<html><head><title>Report: ' + curStudent.first_name + ' ' + curStudent.last_name + '</title>' + NL;
  html += '<style>' + NL;
  html += 'body { font-family: Arial, sans-serif; padding: 40px; color: #333; }' + NL;
  html += 'h1 { border-bottom: 2px solid #0056b3; padding-bottom: 10px; }' + NL;
  html += 'h2 { color: #0056b3; margin-top: 30px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }' + NL;
  html += 'table { width: 100%; border-collapse: collapse; margin-top: 10px; }' + NL;
  html += 'th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 14px; }' + NL;
  html += 'th { background: #f4f7f6; }' + NL;
  html += '.pill { padding: 2px 8px; border-radius: 10px; font-size: 12px; color: white; }' + NL;
  html += '.pill-teal { background: #1c7a5a; }' + NL;
  html += '.sig { margin-top: 60px; border-top: 1px solid #333; width: 250px; padding-top: 5px; font-size: 14px; }' + NL;
  html += '</style></head><body>' + NL;

  html += '<h1>Student Progress & Assessment Report</h1>' + NL;
  html += '<p><strong>Student:</strong> ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + '<br>' + NL;
  html += '<strong>Grade:</strong> ' + (curStudent.grade || '-') + ' | <strong>Eligibility:</strong> ' + esc(curStudent.eligibility || '-') + '<br>' + NL;
  html += '<strong>Date Printed:</strong> ' + new Date().toLocaleDateString() + '</p>' + NL;

  if (incProg) {
    html += '<h2>Progress (Goals & Probes)</h2>' + NL;
    if (curGoals.length === 0) { html += '<p>No active goals.</p>' + NL; }
    else {
      for (var g=0; g<curGoals.length; g++) {
        var goal = curGoals[g];
        html += '<h3>' + esc(goal.subject) + '</h3>' + NL;
        html += '<p>Target: ' + goal.target_score + ' ' + (goal.units || '') + ' | Current: ' + (goal.current_score || '-') + ' | Due: ' + esc(goal.deadline) + '</p>' + NL;
        var goalRes = curResults.filter(function(r) { return r.goal_id === goal.id; }).sort(function(a,b) { return a.test_date < b.test_date ? -1 : 1; });
        if (goalRes.length > 0) {
          html += '<table><tr><th>Date</th><th>Score</th><th>Notes</th></tr>' + NL;
          for (var r=0; r<goalRes.length; r++) {
            html += '<tr><td>' + esc(goalRes[r].test_date) + '</td><td>' + goalRes[r].score + '</td><td>' + esc(goalRes[r].notes || '') + '</td></tr>' + NL;
          }
          html += '</table>' + NL;
        }
      }
    }
  }

  if (incDiag) {
    html += '<h2>Diagnostic Assessments</h2>' + NL;
    if (diagData.length === 0) { html += '<p>No diagnostic assessments recorded yet.</p>' + NL; }
    else {
      var bySubject = {};
      for (var d=0; d<diagData.length; d++) {
        var row = diagData[d];
        if (!bySubject[row.subject]) bySubject[row.subject] = [];
        bySubject[row.subject].push(row);
      }
      var keys = Object.keys(bySubject);
      for (var k=0; k<keys.length; k++) {
        var subj = keys[k];
        var label = (typeof diagSubjectLabel === 'function') ? diagSubjectLabel(subj) : subj;
        html += '<h3>' + label + '</h3>' + NL;
        if (bySubject[subj].length >= 2) { html += drawDiagSVG(bySubject[subj]); }
        html += '<table><tr><th>Date</th><th>Period</th><th>Start Level</th><th>Final GE</th><th>Duration</th></tr>' + NL;
        for (var r=0; r<bySubject[subj].length; r++) {
          var row = bySubject[subj][r];
          var dt = row.finished_at ? new Date(row.finished_at).toLocaleDateString() : '';
          var dur = row.duration_ms ? Math.round(row.duration_ms / 60000) + 'm ' + Math.round((row.duration_ms % 60000)/1000) + 's' : '';
          html += '<tr><td>' + dt + '</td><td><span class="pill pill-teal">' + esc(row.testing_period || '-') + '</span></td><td>' + esc(row.start_level || '-') + '</td><td><strong>' + row.final_ge + '</strong></td><td>' + dur + '</td></tr>' + NL;
        }
        html += '</table>' + NL;
      }
    }
  }

  if (incComp) {
    html += '<h2>Compliance (Service Minutes)</h2>' + NL;
    if (curMandates.length === 0) { html += '<p>No mandates set.</p>' + NL; }
    else {
      for (var m=0; m<curMandates.length; m++) {
        var mand = curMandates[m];
        html += '<h3>' + esc(mand.service_type) + '</h3>' + NL;
        html += '<p>Mandated: ' + mand.minutes_per_week + ' min/wk (' + mand.frequency + ' days/wk)</p>' + NL;
        var recentLogs = curLogs.filter(function(l) { return l.mandate_id === mand.id; }).slice(-10);
        if (recentLogs.length > 0) {
          html += '<table><tr><th>Date</th><th>Minutes</th><th>Notes</th></tr>' + NL;
          for (var l=0; l<recentLogs.length; l++) {
            html += '<tr><td>' + esc(recentLogs[l].log_date) + '</td><td>' + recentLogs[l].minutes_delivered + '</td><td>' + esc(recentLogs[l].notes || '') + '</td></tr>' + NL;
          }
          html += '</table>' + NL;
        }
      }
    }
  }

  html += '<div class="sig">Teacher Signature</div>' + NL;
  html += '</body></html>';

  var printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
  setTimeout(function() { printWindow.print(); }, 500);
  closeModal();
}

function drawDiagSVG(results) {
  var vals = [];
  for (var i=0; i<results.length; i++) vals.push(Number(results[i].final_ge) || 0);
  var min = Math.min.apply(null, vals) - 0.5;
  var max = Math.max.apply(null, vals) + 0.5;
  var span = (max - min) || 1;
  var w = 400, h = 150, pad = 30;
  var pts = [];
  var labels = [];
  for (var i = 0; i < vals.length; i++) {
    var x = pad + (i * (w - pad * 2)) / Math.max(1, vals.length - 1);
    var y = h - pad - ((vals[i] - min) / span) * (h - pad * 2);
    pts.push(x.toFixed(1) + "," + y.toFixed(1));
    var d = results[i].finished_at ? new Date(results[i].finished_at).toLocaleDateString('en-US', {month:'short', day:'numeric'}) : '';
    labels.push('<text x="' + x.toFixed(1) + '" y="' + (h - 5) + '" font-size="10" text-anchor="middle" fill="#666">' + d + '</text>');
    labels.push('<text x="' + x.toFixed(1) + '" y="' + (y.toFixed(1) - 5) + '" font-size="12" font-weight="bold" text-anchor="middle" fill="#0056b3">GE ' + vals[i] + '</text>');
  }
  var circles = '';
  for (var c=0; c<pts.length; c++) {
    var cx = pts[c].split(',')[0];
    var cy = pts[c].split(',')[1];
    circles += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#0056b3"/>';
  }
  return '<svg width="' + w + '" height="' + h + '" style="border:1px solid #eee; border-radius:8px; background:#fff; margin:10px 0;">' +
    '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#1c7a5a" stroke-width="3"/>' + circles + labels.join('') + '</svg>';
}
