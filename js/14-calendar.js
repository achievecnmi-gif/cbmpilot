// js/14-calendar.js
// Schedule page: month / week / day views of pull-out & push-in blocks.
// Injects its own CSS.

let allSchedules = [];
let allMandates = [];
let schedView = { mode: "month", anchor: today() };

const CAL_CSS = `
.calgrid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.calcell { background: #fffdf8; border: 1px solid #e6ddc9; border-radius: 8px; min-height: 74px; padding: 6px; cursor: pointer; }
.calcell:hover { background: #f3ecdd; }
.calcell.empty { background: transparent; border: none; cursor: default; }
.calcell.today { border: 2px solid #e0861e; }
.caldaynum { font-size: 12px; font-weight: 700; color: #7a7365; margin-bottom: 4px; }
.chiprow { display: flex; flex-wrap: wrap; gap: 3px; }
.schchip { width: 14px; height: 14px; border-radius: 4px; display: inline-block; cursor: pointer; }
.weekwrap { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.weekcol { background: #fffdf8; border: 1px solid #e6ddc9; border-radius: 8px; padding: 6px; min-height: 120px; }
.weekhead { font-size: 12px; font-weight: 700; color: #1c4d40; padding: 4px; cursor: pointer; border-radius: 6px; }
.weekhead:hover { background: #f3ecdd; }
.weekhead.today { background: #fbf0d8; }
.wkrow { border-left: 4px solid #ccc; padding: 4px 6px; margin: 4px 0; border-radius: 4px; background: #fff; font-size: 12px; }
.dayrow { display: flex; align-items: center; gap: 10px; background: #fffdf8; border: 1px solid #e6ddc9; border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; }
.dayrow .dot { width: 12px; height: 12px; border-radius: 50%; flex: 0 0 12px; }
.legend { display: flex; gap: 14px; flex-wrap: wrap; margin: 0 0 12px; font-size: 12px; color: #7a7365; }
.legend .dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; margin-right: 5px; }
.viewbar { display: flex; gap: 8px; align-items: center; margin-bottom: 12px; flex-wrap: wrap; }
`;
(function () { const st = document.createElement("style"); st.textContent = CAL_CSS; document.head.appendChild(st); })();

const STUDENT_COLORS = ["#1c7a5a", "#2f6fb0", "#b07a1e", "#8e44ad", "#d35400", "#16a085", "#c0392b", "#2980b9", "#7f8c8d", "#e0861e"];
const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function studentColor(id) {
  const ix = students.findIndex(function (s) { return s.id === id; });
  return STUDENT_COLORS[(ix < 0 ? 0 : ix) % STUDENT_COLORS.length];
}

function addDays(ds, n) { const d = new Date(ds + "T00:00:00"); d.setDate(d.getDate() + n); return fmt(d); }
function mondayOf(ds) { const d = new Date(ds + "T00:00:00"); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return fmt(d); }

async function loadScheduleData() {
  const ids = students.map(function (s) { return s.id; });
  if (!ids.length) { allSchedules = []; allMandates = []; return; }
  const sc = await sb.from("schedules").select("*").in("student_id", ids);
  allSchedules = sc.data || [];
  const md = await sb.from("mandates").select("*").in("student_id", ids);
  allMandates = md.data || [];
}

function mandateName(id) { const m = allMandates.find(function (x) { return x.id === id; }); return m ? m.service_type : "Service"; }
function studentOf(id) { return students.find(function (s) { return s.id === id; }); }

function blocksOnDate(ds) {
  const dow = new Date(ds + "T00:00:00").getDay();
  const idx = dow - 1;
  if (idx < 0 || idx > 4) return [];
  return allSchedules.filter(function (sc) {
    return String(sc.weekdays).split(",").map(Number).indexOf(idx) >= 0;
  }).sort(function (a, b) { return a.start_time < b.start_time ? -1 : 1; });
}

function monthGridHTML(vy, vm) {
  const first = new Date(vy, vm, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(vy, vm + 1, 0).getDate();
  let cells = "";
  for (let i = 0; i < startDow; i++) cells += '<div class="calcell empty"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = fmt(new Date(vy, vm, d));
    const blocks = blocksOnDate(ds);
    let chips = "";
    const seen = {};
    for (const b of blocks) {
      if (seen[b.student_id]) continue;
      seen[b.student_id] = 1;
      const st = studentOf(b.student_id);
      chips += '<span class="schchip" style="background:' + studentColor(b.student_id) + '" title="' + esc(st ? st.first_name + " " + st.last_name : "") + ' &middot; ' + esc(mandateName(b.mandate_id)) + '" data-student="' + b.student_id + '"></span>';
    }
    cells += '<div class="calcell' + (ds === today() ? " today" : "") + '" data-day="' + ds + '"><div class="caldaynum">' + d + '</div><div class="chiprow">' + chips + '</div></div>';
  }
  return '<div class="calgrid">' + cells + '</div>';
}

function weekRowHTML(b) {
  const st = studentOf(b.student_id);
  return '<div class="wkrow" style="border-left-color:' + studentColor(b.student_id) + '"><b>' + esc(b.start_time) + '</b> ' + esc(st ? st.first_name : "?") + '<div class="mini">' + esc(mandateName(b.mandate_id)) + ' &middot; ' + (b.mode === "push" ? "Push-in" : "Pull-out") + '</div></div>';
}

function weekColsHTML() {
  const mon = mondayOf(schedView.anchor);
  let html = '<div class="weekwrap">';
  for (let i = 0; i < 7; i++) {
    const ds = addDays(mon, i);
    const blocks = blocksOnDate(ds);
    let rows = "";
    for (const b of blocks) { rows += weekRowHTML(b); }
    html += '<div class="weekcol"><div class="weekhead' + (ds === today() ? " today" : "") + '" data-day="' + ds + '">' + DAY_SHORT[i] + ' ' + ds.slice(5) + '</div>' + (rows || '<div class="mini" style="padding:6px">&mdash;</div>') + '</div>';
  }
  return html + '</div>';
}

async function dayListHTML(ds) {
  const blocks = blocksOnDate(ds);
  let html = "";
  if (!blocks.length) html += '<div class="mini" style="padding:10px 0">No pull-outs scheduled this day.</div>';
  for (const b of blocks) {
    const st = studentOf(b.student_id);
    html += '<div class="dayrow"><span class="dot" style="background:' + studentColor(b.student_id) + '"></span><div style="flex:1"><b>' + esc(st ? st.first_name + " " + st.last_name : "?") + '</b> &middot; ' + esc(mandateName(b.mandate_id)) + '<div class="mini">' + esc(b.start_time) + '&ndash;' + esc(addMinutes(b.start_time, b.minutes)) + ' &middot; ' + (b.mode === "push" ? "Push-in" : "Pull-out") + (b.location ? ' &middot; ' + esc(b.location) : '') + ' &middot; ' + esc(b.minutes) + ' min</div></div><button class="btn sm primary" data-quicklog="' + b.mandate_id + '" data-qdate="' + ds + '">+ Log session</button></div>';
  }
  const ids = students.map(function (s) { return s.id; });
  let logs = [];
  if (ids.length) {
    const lr = await sb.from("service_logs").select("*").in("student_id", ids).eq("log_date", ds);
    logs = lr.data || [];
  }
  html += '<div class="mini" style="margin:14px 0 6px;font-weight:700">LOGGED THIS DAY</div>';
  if (!logs.length) html += '<div class="mini">Nothing logged.</div>';
  for (const l of logs) {
    const st = studentOf(l.student_id);
    html += '<div class="dayrow"><span class="dot" style="background:' + studentColor(l.student_id) + '"></span><div style="flex:1"><b>' + esc(st ? st.first_name + " " + st.last_name : "?") + '</b> &middot; ' + esc(l.minutes_delivered) + ' min<div class="mini">' + esc(l.notes || "") + '</div></div></div>';
  }
  return html;
}

function shiftAnchor(dir) {
  const a = new Date(schedView.anchor + "T00:00:00");
  if (schedView.mode === "month") { schedView.anchor = fmt(new Date(a.getFullYear(), a.getMonth() + dir, 1)); }
  else if (schedView.mode === "week") { schedView.anchor = addDays(schedView.anchor, dir * 7); }
  else { schedView.anchor = addDays(schedView.anchor, dir); }
  renderSchedulePage();
}

async function renderSchedulePage() {
  if (!students.length) { await loadCaseload(); }
  await loadScheduleData();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const a = new Date(schedView.anchor + "T00:00:00");
  let label = "";
  if (schedView.mode === "month") label = monthNames[a.getMonth()] + " " + a.getFullYear();
  else if (schedView.mode === "week") label = "Week of " + mondayOf(schedView.anchor);
  else label = schedView.anchor;
  let bodyHtml = "";
  if (schedView.mode === "month") bodyHtml = '<div class="cal-dow"><div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div></div>' + monthGridHTML(a.getFullYear(), a.getMonth());
  else if (schedView.mode === "week") bodyHtml = weekColsHTML();
  else bodyHtml = await dayListHTML(schedView.anchor);
  let legend = '<div class="legend">';
  for (const s of students) {
    if (allSchedules.some(function (x) { return x.student_id === s.id; })) legend += '<span><span class="dot" style="background:' + studentColor(s.id) + '"></span>' + esc(s.first_name) + ' ' + esc(s.last_name) + '</span>';
  }
  legend += '</div>';
  app.innerHTML = '<div class="shell">' + sidebar("schedule") + '<div class="main"><div class="toprow"><div><h1>Schedule</h1><div class="sub">Pull-out / push-in calendar &middot; hover a color for the name &middot; click a color for the student &middot; click a day for the day list</div></div></div><div class="section"><div class="viewbar"><button class="btn sm' + (schedView.mode === "month" ? " primary" : "") + '" data-view="month">Month</button><button class="btn sm' + (schedView.mode === "week" ? " primary" : "") + '" data-view="week">Week</button><button class="btn sm' + (schedView.mode === "day" ? " primary" : "") + '" data-view="day">Day</button><span style="flex:1"></span><button class="btn sm" id="calBack">&lsaquo;</button><button class="btn sm" id="calToday">Today</button><button class="btn sm" id="calFwd">&rsaquo;</button><b style="margin-left:10px">' + esc(label) + '</b></div>' + legend + bodyHtml + '</div></div></div>';
  wireSidebar();
  for (const v of document.querySelectorAll("[data-view]")) { v.onclick = function () { schedView.mode = this.dataset.view; renderSchedulePage(); }; }
  document.getElementById("calBack").onclick = function () { shiftAnchor(-1); };
  document.getElementById("calFwd").onclick = function () { shiftAnchor(1); };
  document.getElementById("calToday").onclick = function () { schedView.anchor = today(); renderSchedulePage(); };
  for (const c of document.querySelectorAll(".schchip")) { c.onclick = function (e) { e.stopPropagation(); location.hash = "#/student/" + c.dataset.student; }; }
  for (const c of document.querySelectorAll(".calcell[data-day]")) { c.onclick = function () { schedView.mode = "day"; schedView.anchor = c.dataset.day; renderSchedulePage(); }; }
  for (const c of document.querySelectorAll(".weekhead[data-day]")) { c.onclick = function () { schedView.mode = "day"; schedView.anchor = c.dataset.day; renderSchedulePage(); }; }
  for (const b of document.querySelectorAll("[data-quicklog]")) { b.onclick = function () { openLogModal(b.dataset.quicklog, b.dataset.qdate); }; }
}
