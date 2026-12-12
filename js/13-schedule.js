// js/13-schedule.js
// Service schedules: post-mandate popup, add/edit/delete modals,
// overlap warning, and the sub-row HTML used by mandate cards.
// Injects its own CSS.

const SCHED_CSS = `
.daychips { display: flex; gap: 6px; }
.daychip { padding: 8px 10px; border-radius: 8px; border: 1px solid #d8cfba; background: #fff; cursor: pointer; font-size: 13px; font-weight: 600; color: #6b665a; }
.daychip.on { background: #16463a; color: #fff; border-color: #16463a; }
.modechip { padding: 8px 12px; border-radius: 8px; border: 1px solid #d8cfba; background: #fff; cursor: pointer; font-size: 13px; font-weight: 600; color: #6b665a; }
.modechip.on-pull { background: #fbf0d8; color: #b07a1e; border-color: #e0861e; }
.modechip.on-push { background: #e3f1ea; color: #1c7a5a; border-color: #1c7a5a; }
.sched-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 10px; border: 1px dashed #d8cfba; border-radius: 8px; margin-top: 8px; background: #fffdf8; font-size: 13px; flex-wrap: wrap; }
.sched-days { display: inline-flex; gap: 4px; margin-right: 8px; }
.sched-day { background: #16463a; color: #fff; border-radius: 5px; padding: 2px 6px; font-size: 11px; font-weight: 700; }
.sched-meta { color: #7a7365; }
.sched-acts { display: inline-flex; gap: 8px; align-items: center; }
.sched-acts .ed { color: #2f6fb0; cursor: pointer; font-weight: 700; font-size: 15px; }
.sched-acts .dl { color: #d9534f; cursor: pointer; font-weight: 700; font-size: 16px; }
`;
(function () { const st = document.createElement("style"); st.textContent = SCHED_CSS; document.head.appendChild(st); })();

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri"];
let schedDraft = null;

function spreadDays(n) {
  if (n <= 1) return [0];
  if (n === 2) return [0, 3];
  if (n === 3) return [0, 2, 4];
  if (n === 4) return [0, 1, 2, 3];
  return [0, 1, 2, 3, 4];
}

function toMin(hhmm) { const p = String(hhmm).split(":"); return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0); }

function addMinutes(hhmm, mins) {
  const t = toMin(hhmm) + (Number(mins) || 0);
  const h = Math.floor(t / 60) % 24; const m = t % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function mandateNeedsSchedule(mandateId) {
  return !curSchedules.some(function (sc) { return sc.mandate_id === mandateId; });
}

// ---------- Post-mandate popup ----------
function askSchedulePopup(mandateId) {
  openModal('<h3>Create service schedule now?</h3><div class="ctx">Schedules put this service on your weekly calendar with days, times, and pull-out / push-in details.</div><div class="actions"><button class="btn" id="sq_later">Later</button><button class="btn primary" id="sq_yes">Yes, schedule it</button></div>');
  document.getElementById("sq_later").onclick = function () { closeModal(); };
  document.getElementById("sq_yes").onclick = function () { closeModal(); openScheduleModal(mandateId, null); };
}

// ---------- Add / edit modal ----------
function openScheduleModal(mandateId, existing) {
  const m = curMandates.find(function (x) { return x.id === mandateId; });
  if (!m) { alert("Mandate not found."); return; }
  const defMin = Math.round(Number(m.minutes_per_week) / (Number(m.frequency) || 1)) || 30;
  if (existing) {
    schedDraft = { mandateId: mandateId, editId: existing.id, days: String(existing.weekdays).split(",").map(Number), start: existing.start_time, minutes: Number(existing.minutes), mode: existing.mode || "pull", location: existing.location || "" };
  } else {
    schedDraft = { mandateId: mandateId, editId: null, days: spreadDays(Number(m.frequency) || 1), start: "10:00", minutes: defMin, mode: "pull", location: "" };
  }
  drawScheduleModal(m, existing);
}

function syncScheduleFields() {
  const s = document.getElementById("s_start");
  const mn = document.getElementById("s_min");
  const lc = document.getElementById("s_loc");
  if (s && s.value) schedDraft.start = s.value;
  if (mn && mn.value) schedDraft.minutes = Number(mn.value);
  if (lc) schedDraft.location = lc.value;
}

function drawScheduleModal(m, existing) {
  let dayChips = "";
  for (let i = 0; i < 5; i++) {
    dayChips += '<button type="button" class="daychip' + (schedDraft.days.indexOf(i) >= 0 ? " on" : "") + '" data-day="' + i + '">' + DAY_NAMES[i] + '</button>';
  }
  const pullOn = schedDraft.mode === "pull";
  openModal('<h3>' + (existing ? "Edit service schedule" : "Add service schedule") + '</h3><div class="ctx">For ' + esc(m.service_type) + ' &middot; ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + '</div>' +
    '<div class="field"><label>Days</label><div class="daychips" id="dayChips">' + dayChips + '</div></div>' +
    '<div class="row"><div class="field"><label>Start time</label><input id="s_start" type="time" value="' + esc(schedDraft.start) + '"></div><div class="field"><label>Minutes / session</label><input id="s_min" type="number" min="1" max="300" value="' + esc(schedDraft.minutes) + '"></div></div>' +
    '<div class="field"><label>Mode</label><div style="display:flex;gap:8px"><button type="button" class="modechip' + (pullOn ? " on-pull" : "") + '" id="modePull">Pull-out</button><button type="button" class="modechip' + (!pullOn ? " on-push" : "") + '" id="modePush">Push-in</button></div></div>' +
    '<div class="field"><label>Room / location (optional)</label><input id="s_loc" value="' + esc(schedDraft.location) + '" placeholder="e.g. Room 12"></div>' +
    '<div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">' + (existing ? "Save changes" : "Save schedule") + '</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  for (const c of document.querySelectorAll("#dayChips [data-day]")) {
    c.onclick = function () {
      syncScheduleFields();
      const d = Number(this.dataset.day);
      const ix = schedDraft.days.indexOf(d);
      if (ix >= 0) schedDraft.days.splice(ix, 1); else schedDraft.days.push(d);
      schedDraft.days.sort();
      drawScheduleModal(m, existing);
    };
  }
  document.getElementById("modePull").onclick = function () { syncScheduleFields(); schedDraft.mode = "pull"; drawScheduleModal(m, existing); };
  document.getElementById("modePush").onclick = function () { syncScheduleFields(); schedDraft.mode = "push"; drawScheduleModal(m, existing); };
  document.getElementById("m_save").onclick = function () { saveSchedule(schedDraft.editId); };
}

function findOverlap(editId) {
  const s1 = toMin(schedDraft.start); const e1 = s1 + schedDraft.minutes;
  for (const sc of curSchedules) {
    if (editId && sc.id === editId) continue;
    const sd = String(sc.weekdays).split(",").map(Number);
    const shared = schedDraft.days.some(function (d) { return sd.indexOf(d) >= 0; });
    if (!shared) continue;
    const s2 = toMin(sc.start_time); const e2 = s2 + Number(sc.minutes);
    if (s1 < e2 && s2 < e1) return sc;
  }
  return null;
}

async function saveSchedule(editId) {
  syncScheduleFields();
  if (!schedDraft.days.length) { alert("Pick at least one day."); return; }
  if (!schedDraft.start) { alert("Set a start time."); return; }
  if (!schedDraft.minutes || schedDraft.minutes < 1 || schedDraft.minutes > 300) { alert("Minutes must be between 1 and 300."); return; }
  const ov = findOverlap(editId);
  if (ov) {
    if (!confirm("Heads up: this overlaps another block (" + esc(ov.start_time) + "-" + esc(addMinutes(ov.start_time, ov.minutes)) + ") on a shared day. Save anyway?")) return;
  }
  const payload = { student_id: curStudent.id, mandate_id: schedDraft.mandateId, weekdays: schedDraft.days.join(","), start_time: schedDraft.start, minutes: schedDraft.minutes, mode: schedDraft.mode, location: schedDraft.location || null };
  let res;
  if (editId) res = await sb.from("schedules").update(payload).eq("id", editId);
  else res = await sb.from("schedules").insert(payload);
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  closeModal(); await loadProfile(curStudent.id);
}

async function deleteSchedule(id) {
  if (!confirm("Delete this schedule block?")) return;
  const res = await sb.from("schedules").delete().eq("id", id);
  if (res.error) { alert(res.error.message); return; }
  await loadProfile(curStudent.id);
}

// ---------- Sub-row HTML for mandate cards (used by js/05-ui.js) ----------
function scheduleRowsHTML(mandateId) {
  const rows = curSchedules.filter(function (sc) { return sc.mandate_id === mandateId; }).sort(function (a, b) { return a.start_time < b.start_time ? -1 : 1; });
  if (!rows.length) {
    return '<div class="sched-row"><span class="sched-meta">No schedule yet - add days and times so the calendar knows when this service happens.</span><span class="sched-acts"><button class="btn sm" data-addsched="' + mandateId + '">+ Add schedule</button></span></div>';
  }
  let html = "";
  for (const sc of rows) {
    const days = String(sc.weekdays).split(",").map(Number);
    let chips = "";
    for (const d of days) { chips += '<span class="sched-day">' + DAY_NAMES[d] + '</span>'; }
    html += '<div class="sched-row"><span><span class="sched-days">' + chips + '</span>' + esc(sc.start_time) + '&ndash;' + esc(addMinutes(sc.start_time, sc.minutes)) + ' &middot; ' + (sc.mode === "push" ? '<span class="pill teal">Push-in</span>' : '<span class="pill amber">Pull-out</span>') + (sc.location ? ' &middot; ' + esc(sc.location) : '') + ' &middot; ' + esc(sc.minutes) + ' min</span><span class="sched-acts"><button class="btn sm" data-addsched="' + mandateId + '">+ Add</button><span class="ed" data-edsched="' + sc.id + '" title="Edit">&#9998;</span><span class="dl" data-delsched="' + sc.id + '" title="Delete">&times;</span></span></div>';
  }
  return html;
}
