// js/09-modals.js
// Shared modal helpers, student & goal modals, roster import/export.
// IMPORTANT: the two STARTUP LINES at the very bottom of this file
// (hashchange listener + boot()) must stay last. They run only after
// every other script has loaded.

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

// ---------- Goals ----------
function openGoalModal() {
  openModal('<h3>Add goal</h3><div class="ctx">For ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + '</div><div class="field"><label>Subject</label><select id="g_subj"><option>Reading Fluency</option><option>Reading Comprehension</option><option>Math Computation</option><option>Math Fluency</option><option>Writing</option></select></div><div class="row"><div class="field"><label>Target score</label><input id="g_target" type="number" placeholder="80"></div><div class="field"><label>Units</label><input id="g_units" value="WCPM"></div></div><div class="row"><div class="field"><label>Baseline (optional)</label><input id="g_base" type="number" placeholder="e.g. 40"></div><div class="field"><label>Deadline</label><input id="g_deadline" type="date" value="' + today() + '"></div></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="m_save">Add goal</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("g_subj").onchange = function () { document.getElementById("g_units").value = unitsFor(this.value); };
  document.getElementById("m_save").onclick = saveGoal;
}

async function saveGoal() {
  const subject = document.getElementById("g_subj").value; const target = document.getElementById("g_target").value.trim(); const deadline = document.getElementById("g_deadline").value;
  const units = document.getElementById("g_units").value.trim() || unitsFor(subject);
  const baseRaw = document.getElementById("g_base").value.trim();
  const baseline = baseRaw === "" ? null : Number(baseRaw);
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

// ---------- Roster import / export ----------
function exportRoster() { const blob = new Blob([JSON.stringify(students, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "cbmpilot-roster.json"; a.click(); URL.revokeObjectURL(url); }

function importRoster() { const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json"; inp.onchange = async function (e) { const f = e.target.files[0]; if (!f) return; const text = await f.text(); let arr; try { arr = JSON.parse(text); } catch (err) { alert("Invalid JSON file."); return; } if (!Array.isArray(arr)) { alert("File must be a list of students."); return; } const rows = arr.map(function (s) { return { teacher_id: session.user.id, first_name: s.first_name || "Student", last_name: s.last_name || "", grade: s.grade || null, eligibility: s.eligibility || null }; }); const res = await sb.from("students").insert(rows); if (res.error) { alert("Import failed: " + res.error.message); return; } await loadCaseload(); renderCaseload(); }; inp.click(); }

// ---------- STARTUP (must remain the last lines of the last JS file) ----------
window.addEventListener("hashchange", route);
boot();
