// js/03-db.js
// All Supabase READ operations (writes live with their features)

async function loadProbeBank() {
  if (probeBank.length) return;
  const res = await sb.from("probe_bank").select("*").order("grade_band").order("ge_score");
  probeBank = res.data || [];
}

function bankBands() {
  const set = [];
  for (const p of probeBank) { if (set.indexOf(p.grade_band) < 0) set.push(p.grade_band); }
  set.sort(function (a, b) { return a - b; });
  return set;
}

async function bootstrapProfile() {
  const uid = session.user.id;
  const ex = await sb.from("profiles").select("id").eq("id", uid).maybeSingle();
  if (!ex.data) {
    const meta = session.user.user_metadata || {};
    const name = meta.full_name || meta.name || session.user.email || "Teacher";
    await sb.from("profiles").insert({ id: uid, full_name: name, school: "Hopwood Middle School", role: "Special Education Teacher" });
  }
  const d = await sb.from("profiles").select("*").eq("id", uid).maybeSingle();
  profile = d.data;
}

async function loadCaseload() {
  const uid = session.user.id;
  const s = await sb.from("students").select("*").eq("teacher_id", uid).order("last_name");
  students = s.data || [];
  const ids = students.map(function (x) { return x.id; });
  goalMap = {};
  mandateMap = {};
  if (ids.length) {
    const g = await sb.from("goals").select("*").in("student_id", ids).order("created_at");
    for (const gg of (g.data || [])) { if (!goalMap[gg.student_id]) goalMap[gg.student_id] = gg; }
    const m = await sb.from("mandates").select("*").in("student_id", ids);
    for (const mm of (m.data || [])) { mandateMap[mm.student_id] = mm; }
  }
}

async function loadProfile(id) {
  const s = await sb.from("students").select("*").eq("id", id).maybeSingle();
  if (!s.data) { location.hash = "#/"; return; }
  curStudent = s.data;
  const g = await sb.from("goals").select("*").eq("student_id", id).order("created_at"); curGoals = g.data || [];
  const m = await sb.from("mandates").select("*").eq("student_id", id).order("created_at"); curMandates = m.data || [];
  const l = await sb.from("service_logs").select("*").eq("student_id", id).order("log_date", { ascending: false }); curLogs = l.data || [];
  const r = await sb.from("probe_results").select("*").eq("student_id", id).order("test_date", { ascending: false }); curResults = r.data || [];
  const sc = await sb.from("schedules").select("*").eq("student_id", id).order("start_time"); curSchedules = sc.data || [];
  renderProfile();
}
