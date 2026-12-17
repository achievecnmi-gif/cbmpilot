// js/05-ui.js
// Sidebar, caseload dashboard, and student profile renderers.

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
  app.innerHTML = '<div class="shell">' + sidebar("caseload") + '<div class="main"><div class="back" id="backBtn">&larr; Back to caseload</div><div class="toprow"><div><h1>' + esc(s.first_name) + ' ' + esc(s.last_name) + '</h1><div class="sub">Gr ' + esc(s.grade === 0 ? 'K' : s.grade || "-") + ' &middot; ' + esc(s.eligibility || "-") + ' &middot; ' + school + '</div></div><div class="topbtns"><button class="btn" id="btnSkillLesson">Skill Lesson</button><button class="btn" id="btnRunDiagnostic">Run Diagnostic</button><button class="btn" id="btnProgress">Progress report</button><button class="btn primary" id="btnAddGoal">+ Add goal</button></div></div>' + draftChip + '<div class="section"><h2>Goals &amp; Probes</h2>' + goalsHtml + '</div><div class="section"><h2>Diagnostic Assessments</h2><div id="diagTimelineSlot"><div class="mini">Loading diagnostic history...</div></div></div><div class="section"><h2>Weekly Compliance</h2>' + complianceHtml + '</div></div></div>';
  wireSidebar();
  document.getElementById("backBtn").onclick = function () { location.hash = "#/"; };
  document.getElementById("btnAddGoal").onclick = function () { openGoalModal(); };
  document.getElementById("btnProgress").onclick = function () { printProgressReport(); };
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
