// js/09-modals.js
// Shared modal helpers, student & goal modals, Record Data modal, roster tools.
// Startup lines live in js/12-init.js (not here).

function openModal(html) { modalBox.innerHTML = html; overlay.classList.add("open"); }
function closeModal() { overlay.classList.remove("open"); }

// ---------- New student ----------
function openStudentModal() {
  let gradeOpts = '<option value="0">Pre-K / Kindergarten</option>';
  for (let i = 1; i <= 12; i++) { let suffix = i === 1 ? 'st' : i === 2 ? 'nd' : i === 3 ? 'rd' : 'th'; gradeOpts += '<option value="' + i + '">' + i + suffix + ' Grade</option>'; }
  let eligOpts = '';
  const eligs = ['Specific Learning Disability', 'Speech or Language Impairment', 'Other Health Impairment', 'Autism Spectrum Disorder', 'Emotional Disturbance', 'Intellectual Disability', 'Multiple Disabilities', 'Deaf-Blindness', 'Deafness', 'Hearing Impairment', 'Orthopedic Impairment', 'Traumatic Brain Injury', 'Visual Impairment', 'Developmental Delay'];
  for (const e of eligs) { eligOpts += '<option value="' + e + '">' + e + '</option>'; }
  openModal('<h3>New student</h3><div class="row"><div class="field"><label>First name</label><input id="f_first"></div><div class="field"><label>Last name</label><input id="f_last"></div></div><div class="row"><div class="field"><label>Grade</label><select id="f_grade">' + gradeOpts + '</select></div><div class="field"><label>Eligibility</label><select id="f_elig">' + eligOpts + '</select></div></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Add student</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("m_save").onclick = saveStudent;
}

async function saveStudent() {
  const first = document.getElementById("f_first").value.trim(); const last = document.getElementById("f_last").value.trim();
  const grade = document.getElementById("f_grade").value; const elig = document.getElementById("f_elig").value;
  if (!first || !last) { alert("First and last name are required."); return; }
  const res = await sb.from("students").insert({ teacher_id: session.user.id, first_name: first, last_name: last, grade: grade ? Number(grade) : null, eligibility: elig });
  if (res.error) { alert("Could not add student: " + res.error.message); return; }
  closeModal(); await loadCaseload(); renderCaseload();
}

// ---------- Goals (with Other / custom goal area) ----------
function openGoalModal() {
  openModal('<h3>Add goal</h3><div class="ctx">For ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + '</div><div class="field"><label>Subject</label><select id="g_subj"><option>Reading Fluency</option><option>Reading Comprehension</option><option>Math Computation</option><option>Math Fluency</option><option>Writing</option><option value="Other">Other (custom goal area)</option></select></div><div class="field" id="g_custom_wrap" style="display:none"><label>Goal area</label><input id="g_custom" placeholder="e.g., Behavior Regulation, Social Interaction, Attendance, Work Completion"></div><div class="row"><div class="field"><label>Target score</label><input id="g_target" type="number" step="any" placeholder="80"></div><div class="field"><label>Units</label><input id="g_units" value="WCPM"></div></div><div class="row"><div class="field"><label>Baseline (optional)</label><input id="g_base" type="number" step="any" placeholder="e.g. 40"></div><div class="field"><label>Deadline</label><input id="g_deadline" type="date" value="' + today() + '"></div></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Add goal</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("g_subj").onchange = function () {
    const wrap = document.getElementById("g_custom_wrap");
    if (this.value === "Other") { wrap.style.display = "block"; document.getElementById("g_units").value = "% of opportunities"; }
    else { wrap.style.display = "none"; document.getElementById("g_units").value = unitsFor(this.value); }
  };
  document.getElementById("m_save").onclick = saveGoal;
}

async function saveGoal() {
  const subjSel = document.getElementById("g_subj").value;
  const custom = document.getElementById("g_custom").value.trim();
  const subject = subjSel === "Other" ? custom : subjSel;
  const target = document.getElementById("g_target").value.trim(); const deadline = document.getElementById("g_deadline").value;
  const units = document.getElementById("g_units").value.trim() || unitsFor(subject);
  const baseRaw = document.getElementById("g_base").value.trim();
  const baseline = baseRaw === "" ? null : Number(baseRaw);
  if (subjSel === "Other" && !custom) { alert("Type the goal area (e.g., Behavior Regulation)."); return; }
  if (!target || !deadline) { alert("Target score and deadline are required."); return; }
  const res = await sb.from("goals").insert({ student_id: curStudent.id, subject: subject, target_score: Number(target), deadline: deadline, units: units, baseline: baseline });
  if (res.error) { alert("Could not add goal: " + res.error.message); return; }
  closeModal(); await loadProfile(curStudent.id);
}

async function deleteGoal(id) {
  if (!confirm("Delete this goal and its probe history?")) return;
  await sb.from("probe_results").delete().eq("goal_id", id);
  const res = await sb.from("goals").delete().eq("id", id);
  if (res.error) { alert(res.error.message); return; }
  await loadProfile(curStudent.id);
}

// ---------- Record Data (manual entry for any goal) ----------
function openRecordModal(goalId) {
  const g = curGoals.find(function (x) { return x.id === goalId; });
  if (!g) { alert("Goal not found."); return; }
  const units = g.units ? esc(g.units) : unitsFor(g.subject);
  openModal('<h3>Record data</h3><div class="ctx">' + esc(g.subject) + ' &middot; units: ' + units + '</div><div class="row"><div class="field"><label>Date</label><input id="r_date" type="date" value="' + today() + '"></div><div class="field"><label>Score</label><input id="r_score" type="number" step="any" placeholder="e.g. 4"></div></div><div class="field"><label>Note (optional)</label><textarea id="r_note" rows="3" placeholder="e.g. 4 of 10 opportunities, used cue once"></textarea></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Save data</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  const noteEl = document.getElementById("r_note");
  noteEl.oninput = function () { this.style.height = "auto"; this.style.height = (this.scrollHeight + 2) + "px"; };
  document.getElementById("m_save").onclick = function () { saveRecord(goalId); };
}

async function saveRecord(goalId) {
  const date = document.getElementById("r_date").value;
  const scoreRaw = document.getElementById("r_score").value.trim();
  const note = document.getElementById("r_note").value.trim();
  if (!date || scoreRaw === "") { alert("Date and score are required."); return; }
  const score = Number(scoreRaw);
  const res = await sb.from("probe_results").insert({ student_id: curStudent.id, goal_id: goalId, test_date: date, score: score, notes: "Manual entry" + (note ? ": " + note : "") });
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  await sb.from("goals").update({ current_score: score }).eq("id", goalId);
  closeModal(); await loadProfile(curStudent.id);
}

// ---------- Roster import / export ----------
function exportRoster() { const blob = new Blob([JSON.stringify(students, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "cbmpilot-roster.json"; a.click(); URL.revokeObjectURL(url); }

function importRoster() { const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json"; inp.onchange = async function (e) { const f = e.target.files[0]; if (!f) return; const text = await f.text(); let arr; try { arr = JSON.parse(text); } catch (err) { alert("Invalid JSON file."); return; } if (!Array.isArray(arr)) { alert("File must be a list of students."); return; } const rows = arr.map(function (s) { return { teacher_id: session.user.id, first_name: s.first_name || "Student", last_name: s.last_name || "", grade: s.grade || null, eligibility: s.eligibility || null }; }); const res = await sb.from("students").insert(rows); if (res.error) { alert("Import failed: " + res.error.message); return; } await loadCaseload(); renderCaseload(); }; inp.click(); }
