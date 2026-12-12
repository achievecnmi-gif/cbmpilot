// js/16-demopack.js
// First-login wizard + sample caseload seeder/remover for demos and training.

// ---------- First-login wizard ----------
function showOnboardWizard() {
  const namePrefill = (profile && profile.full_name && profile.full_name.indexOf("@") < 0) ? profile.full_name : "";
  const schoolPrefill = (profile && profile.school) ? profile.school : "";
  openModal('<h3>Welcome to CBMPilot</h3><div class="ctx">One-time setup so every report carries the right name and school.</div><div class="field"><label>Full name</label><input id="o_name" value="' + esc(namePrefill) + '" placeholder="e.g. Ms. Maria Taiman"></div><div class="field"><label>School</label><input id="o_school" value="' + esc(schoolPrefill) + '" placeholder="e.g. Hopwood Middle School"></div><div class="field"><label>Role</label><select id="o_role"><option>Special Education Teacher</option><option>Administrator</option><option>Related Service Provider</option><option>Other</option></select></div><div class="actions"><button class="btn primary" id="o_save">Save and continue</button></div>');
  const roleSel = document.getElementById("o_role");
  if (profile && profile.role && ["Special Education Teacher", "Administrator", "Related Service Provider", "Other"].indexOf(profile.role) >= 0) roleSel.value = profile.role;
  document.getElementById("o_save").onclick = saveOnboard;
}

async function saveOnboard() {
  const name = document.getElementById("o_name").value.trim();
  const school = document.getElementById("o_school").value.trim();
  const role = document.getElementById("o_role").value;
  if (!name || !school) { alert("Name and school are required."); return; }
  const res = await sb.from("profiles").update({ full_name: name, school: school, role: role, onboarded: true }).eq("id", session.user.id);
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  profile.full_name = name; profile.school = school; profile.role = role; profile.onboarded = true;
  closeModal();
  route();
}

// ---------- Sample caseload ----------
async function loadSampleCaseload() {
  if (!confirm("Load a sample caseload (3 fictional students with goals, probes, mandates, schedules, and logs)? Remove it anytime with one click.")) return;
  const tid = session.user.id;
  function dISO(offsetDays) { const d = new Date(); d.setDate(d.getDate() - offsetDays); return fmt(d); }
  const sRes = await sb.from("students").insert([
    { teacher_id: tid, first_name: "Maya", last_name: "Sample", grade: 3, eligibility: "Specific Learning Disability", is_sample: true },
    { teacher_id: tid, first_name: "Leo", last_name: "Sample", grade: 6, eligibility: "Speech or Language Impairment", is_sample: true },
    { teacher_id: tid, first_name: "Kai", last_name: "Sample", grade: 1, eligibility: "Developmental Delay", is_sample: true }
  ]).select();
  if (sRes.error) { alert("Sample load failed: " + sRes.error.message); return; }
  const maya = sRes.data[0], leo = sRes.data[1];
  const gRes = await sb.from("goals").insert([
    { student_id: maya.id, subject: "Reading Fluency", target_score: 90, baseline: 45, current_score: 70, units: "WCPM", deadline: dISO(-150) },
    { student_id: leo.id, subject: "Math Computation", target_score: 20, baseline: 8, current_score: 14, units: "problems correct", deadline: dISO(-150) }
  ]).select();
  if (gRes.error) { alert("Sample load failed: " + gRes.error.message); return; }
  const mayaGoal = gRes.data[0], leoGoal = gRes.data[1];
  await sb.from("probe_results").insert([
    { student_id: maya.id, goal_id: mayaGoal.id, test_date: dISO(28), score: 45, notes: "Baseline probe" },
    { student_id: maya.id, goal_id: mayaGoal.id, test_date: dISO(21), score: 52, notes: "Weekly probe" },
    { student_id: maya.id, goal_id: mayaGoal.id, test_date: dISO(14), score: 58, notes: "Weekly probe" },
    { student_id: maya.id, goal_id: mayaGoal.id, test_date: dISO(7), score: 63, notes: "Weekly probe" },
    { student_id: maya.id, goal_id: mayaGoal.id, test_date: dISO(0), score: 70, notes: "Weekly probe" },
    { student_id: leo.id, goal_id: leoGoal.id, test_date: dISO(14), score: 8, notes: "Baseline probe" },
    { student_id: leo.id, goal_id: leoGoal.id, test_date: dISO(7), score: 11, notes: "Weekly probe" },
    { student_id: leo.id, goal_id: leoGoal.id, test_date: dISO(0), score: 14, notes: "Weekly probe" }
  ]);
  const mRes = await sb.from("mandates").insert([
    { student_id: maya.id, service_type: "Reading Intervention", minutes_per_week: 60, frequency: 3 },
    { student_id: leo.id, service_type: "Math Support", minutes_per_week: 30, frequency: 1 }
  ]).select();
  if (mRes.error) { alert("Sample load failed: " + mRes.error.message); return; }
  const mayaM = mRes.data[0], leoM = mRes.data[1];
  await sb.from("schedules").insert([
    { student_id: maya.id, mandate_id: mayaM.id, weekdays: "0,2,4", start_time: "10:00", minutes: 20, mode: "pull", location: "Room 12" },
    { student_id: leo.id, mandate_id: leoM.id, weekdays: "1", start_time: "13:00", minutes: 30, mode: "push", location: "Ms. Reyes' room" }
  ]);
  const mon = mondayOf(today()); const tue = addDays(mon, 1);
  await sb.from("service_logs").insert([
    { student_id: maya.id, mandate_id: mayaM.id, log_date: mon, minutes_delivered: 20, notes: "Sample session" },
    { student_id: maya.id, mandate_id: mayaM.id, log_date: tue, minutes_delivered: 20, notes: "Sample session" },
    { student_id: maya.id, mandate_id: mayaM.id, log_date: today(), minutes_delivered: 0, notes: "Auto-logged: Reading Fluency probe (70 WCPM) - add session minutes" },
    { student_id: leo.id, mandate_id: leoM.id, log_date: mon, minutes_delivered: 30, notes: "Sample session" }
  ]);
  await loadCaseload(); renderCaseload();
}

async function removeSampleData() {
  if (!confirm("Remove ALL sample students and their goals, probes, mandates, schedules, and logs? Real students are untouched.")) return;
  const s = await sb.from("students").select("id").eq("teacher_id", session.user.id).eq("is_sample", true);
  const ids = (s.data || []).map(function (x) { return x.id; });
  if (!ids.length) { await loadCaseload(); renderCaseload(); return; }
  const g = await sb.from("goals").select("id").in("student_id", ids);
  const gids = (g.data || []).map(function (x) { return x.id; });
  if (gids.length) await sb.from("probe_results").delete().in("goal_id", gids);
  await sb.from("service_logs").delete().in("student_id", ids);
  await sb.from("schedules").delete().in("student_id", ids);
  await sb.from("mandates").delete().in("student_id", ids);
  await sb.from("goals").delete().in("student_id", ids);
  await sb.from("students").delete().in("id", ids);
  await loadCaseload(); renderCaseload();
}
