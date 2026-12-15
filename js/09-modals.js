// js/09-modals.js
// Shared modal helpers, student & goal modals, Record Data modal, roster tools.

function openModal(html) { modalBox.innerHTML = html; overlay.classList.add("open"); }
function closeModal() { overlay.classList.remove("open"); }

// ---------- Sentence Builder Helpers ----------
function gradeLabel(ge) {
  if (!ge) return "";
  var n = parseFloat(ge);
  if (isNaN(n)) return ge;
  var whole = Math.floor(n);
  var frac = Math.round((n - whole) * 10);
  if (frac === 0) {
    if (whole === 0) return "kindergarten";
    var suf = "th";
    if (whole === 1) suf = "st";
    if (whole === 2) suf = "nd";
    if (whole === 3) suf = "rd";
    return whole + suf + " grade";
  }
  return n.toFixed(1);
}

function comprehensionClause(g) {
  var focus = String(g.question_types || "").trim();
  if (focus.length === 0) return "answer comprehension questions";
  return "answer " + focus + " questions";
}

function goalSentence(g) {
  if (g.goal_statement) return g.goal_statement;
  var trials = g.trials ? " in " + g.trials : "";
  if (g.subject === "Reading Fluency") {
    var acc = g.accuracy_pct ? " with " + g.accuracy_pct + "% accuracy" : "";
    return "When given a reading passage at the " + gradeLabel(g.passage_ge) + " level, the student will read at least " + g.target_score + " " + (g.units || "WCPM") + acc + trials + ".";
  }
  if (g.subject === "Reading Comprehension") {
    return "When given a reading passage at instructional level " + gradeLabel(g.passage_ge) + ", the student will " + comprehensionClause(g) + " with at least " + g.target_score + "% accuracy" + trials + ".";
  }
  return g.subject + " goal: " + (g.target_score ? "target " + g.target_score + " " + (g.units || "") : "narrative");
}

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

// ---------- Goals (Unified Free-Text Form) ----------
function openGoalModal() {
  openModal('<h3>Add goal</h3><div class="ctx">For ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + '</div><div class="field"><label>Subject</label><select id="g_subj"><option>Reading Fluency</option><option>Reading Comprehension</option><option>Math Computation</option><option>Math Fluency</option><option>Writing</option><option value="Other">Other (custom goal area)</option></select></div><div class="field" id="g_custom_wrap" style="display:none"><label>Goal area</label><input id="g_custom" placeholder="e.g., Behavior Regulation, Social Interaction"></div><div class="field"><label>Goal Statement (Optional - overrides assembled sentence)</label><textarea id="g_statement" rows="2" placeholder="e.g. When given a reading passage at the 6th grade level, student will read at least 80 WCPM with 90% accuracy in 4 out of 5 trials."></textarea></div><div class="row"><div class="field"><label>Passage Level (GE)</label><input id="g_passage_ge" type="text" placeholder="e.g. 6.0, instructional level 4"></div><div class="field"><label>Target Score</label><input id="g_target" type="number" step="any" placeholder="80"></div></div><div class="row"><div class="field"><label>Units</label><input id="g_units" type="text" placeholder="WCPM, % correct, instances/week"></div><div class="field"><label>Accuracy %</label><input id="g_accuracy" type="text" placeholder="e.g. 90"></div></div><div class="row"><div class="field"><label>Question Focus</label><input id="g_qfocus" type="text" placeholder="e.g. who, what, when, main idea"></div><div class="field"><label>Trials</label><input id="g_trials" type="text" placeholder="e.g. 4 out of 5 trials"></div></div><div class="row"><div class="field"><label>Baseline (optional)</label><input id="g_base" type="number" step="any" placeholder="e.g. 40"></div><div class="field"><label>Deadline</label><input id="g_deadline" type="date" value="' + today() + '"></div></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Add goal</button></div>');
  
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("g_subj").onchange = function () {
    const subj = this.value;
    const wrap = document.getElementById("g_custom_wrap");
    if (subj === "Other") {
      wrap.style.display = "block";
      document.getElementById("g_units").placeholder = "% of opportunities, rubric 1-4";
      document.getElementById("g_passage_ge").placeholder = "N/A";
      document.getElementById("g_qfocus").placeholder = "N/A";
    } else {
      wrap.style.display = "none";
      document.getElementById("g_units").placeholder = unitsFor(subj) || "WCPM, % correct";
      document.getElementById("g_passage_ge").placeholder = "e.g. 6.0, instructional level 4";
      document.getElementById("g_qfocus").placeholder = "e.g. who, what, when, main idea";
    }
  };
  document.getElementById("m_save").onclick = saveGoal;
}

async function saveGoal() {
  const subjSel = document.getElementById("g_subj").value;
  const custom = document.getElementById("g_custom").value.trim();
  const subject = subjSel === "Other" ? (custom || "Other") : subjSel;
  const statement = document.getElementById("g_statement").value.trim();
  const passage_ge = document.getElementById("g_passage_ge").value.trim();
  const targetRaw = document.getElementById("g_target").value.trim();
  const units = document.getElementById("g_units").value.trim();
  const accuracy = document.getElementById("g_accuracy").value.trim();
  const qfocus = document.getElementById("g_qfocus").value.trim();
  let trials = document.getElementById("g_trials").value.trim();
  const deadline = document.getElementById("g_deadline").value;
  const baseRaw = document.getElementById("g_base").value.trim();
  
  // "in" guard for trials
  if (trials.toLowerCase().indexOf("in ") === 0) { trials = trials.substring(3).trim(); }
  
  if (subjSel === "Other" && !custom) { alert("Type the goal area (e.g., Behavior Regulation)."); return; }
  if (!statement && !targetRaw) { alert("Please provide a Goal Statement or a Target Score."); return; }
  
  const payload = {
    student_id: curStudent.id,
    subject: subject,
    target_score: targetRaw ? Number(targetRaw) : null,
    deadline: deadline || null,
    units: units || null,
    baseline: baseRaw === "" ? null : Number(baseRaw),
    goal_statement: statement || null,
    passage_ge: passage_ge || null,
    accuracy_pct: accuracy || null,
    question_types: qfocus || null,
    trials: trials || null
  };

  const res = await sb.from("goals").insert(payload);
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
