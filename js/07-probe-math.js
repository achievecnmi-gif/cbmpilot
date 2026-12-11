// js/07-probe-math.js
// Math probe: 20 skill generators (freeze-guarded), skill + count pickers,
// 2-min timestamp timer, grading lock, student print + answer-key print.

function genDoubleAddRegroup() { let a = ri(10, 89), b = ri(10, 99), g = 0; while ((a % 10) + (b % 10) < 10 && g < 200) { a = ri(10, 89); b = ri(10, 99); g++; } return { n1: a, n2: b, op: '+', answer: a + b }; }
function genDoubleSubRegroup() { let a = ri(20, 99), b = ri(10, 99), g = 0; while ((a <= b || (a % 10) >= (b % 10)) && g < 200) { a = ri(20, 99); b = ri(10, 99); g++; } return { n1: a, n2: b, op: '-', answer: a - b }; }
function genTripleAddRegroup() { let a = ri(100, 899), b = ri(100, 999), g = 0; while ((a % 10) + (b % 10) < 10 && g < 200) { a = ri(100, 899); b = ri(100, 999); g++; } return { n1: a, n2: b, op: '+', answer: a + b }; }
function genTripleSubRegroup() { let a = ri(200, 999), b = ri(100, 999), g = 0; while ((a <= b || (a % 10) >= (b % 10)) && g < 200) { a = ri(200, 999); b = ri(100, 999); g++; } return { n1: a, n2: b, op: '-', answer: a - b }; }

function generateMathProblems(skill, count) {
  let problems = [];
  for (let i = 0; i < count; i++) {
    let n1 = 0, n2 = 0, answer = 0, op = '+';
    if (skill === 'single_add') { n1 = ri(1, 9); n2 = ri(1, 9); op = '+'; answer = n1 + n2; }
    else if (skill === 'single_sub') { n1 = ri(2, 9); n2 = ri(1, n1 - 1); op = '-'; answer = n1 - n2; }
    else if (skill === 'double_add') { n1 = ri(10, 99); n2 = ri(10, 99); op = '+'; answer = n1 + n2; }
    else if (skill === 'double_sub') { n1 = ri(20, 99); n2 = ri(10, n1 - 1); op = '-'; answer = n1 - n2; }
    else if (skill === 'double_add_regroup') { const r = genDoubleAddRegroup(); n1 = r.n1; n2 = r.n2; op = r.op; answer = r.answer; }
    else if (skill === 'double_sub_regroup') { const r = genDoubleSubRegroup(); n1 = r.n1; n2 = r.n2; op = r.op; answer = r.answer; }
    else if (skill === 'double_mix_regroup') { const r = (i % 2 === 0) ? genDoubleAddRegroup() : genDoubleSubRegroup(); n1 = r.n1; n2 = r.n2; op = r.op; answer = r.answer; }
    else if (skill === 'triple_add_regroup') { const r = genTripleAddRegroup(); n1 = r.n1; n2 = r.n2; op = r.op; answer = r.answer; }
    else if (skill === 'triple_sub_regroup') { const r = genTripleSubRegroup(); n1 = r.n1; n2 = r.n2; op = r.op; answer = r.answer; }
    else if (skill === 'triple_mix_regroup') { const r = (i % 2 === 0) ? genTripleAddRegroup() : genTripleSubRegroup(); n1 = r.n1; n2 = r.n2; op = r.op; answer = r.answer; }
    else if (skill.indexOf('mult_') === 0) { const k = Number(skill.slice(5)); n1 = k; n2 = ri(1, 10); op = '×'; answer = k * n2; }
    problems.push({ id: i, n1: n1, n2: n2, op: op, answer: answer });
  }
  return problems;
}

function resetMathState() {
  mathState.errors = new Set();
  mathState.stopIndex = -1;
  mathState.timeLeft = 120;
  mathState.isRunning = false;
  mathState.gradingEnabled = false;
  mathState.endTime = null;
  if (mathState.timerId) clearInterval(mathState.timerId);
  mathState.timerId = null;
}

function renderMathProbeScreen(goalId) {
  const g = curGoals.find(function (x) { return x.id === goalId; });
  if (!g) { location.hash = "#/student/" + curStudent.id; return; }
  mathState.goalId = goalId;
  mathState.count = mathState.count || 25;
  resetMathState();
  mathState.problems = generateMathProblems(mathState.skill, mathState.count);
  renderMathUI(g);
}

function renderMathUI(g) {
  let gridHtml = "";
  for (let i = 0; i < mathState.problems.length; i++) {
    const p = mathState.problems[i];
    const isWrong = mathState.errors.has(i);
    const isStop = mathState.stopIndex === i;
    let classes = 'math-problem';
    if (isWrong) classes += ' error';
    if (isStop) classes += ' stop-mark';
    gridHtml += '<div class="' + classes + '" data-idx="' + i + '"><div class="prob-num">Problem ' + (i + 1) + '</div><div class="prob-text">' + p.n1 + '<br>' + p.op + ' ' + p.n2 + '<br>____</div><div class="answer">=' + p.answer + '</div></div>';
  }
  const skillGroups = [
    { label: "1-Digit", items: ['single_add', 'single_sub'] },
    { label: "2-Digit", items: ['double_add', 'double_sub', 'double_add_regroup', 'double_sub_regroup', 'double_mix_regroup'] },
    { label: "3-Digit", items: ['triple_add_regroup', 'triple_sub_regroup', 'triple_mix_regroup'] },
    { label: "Multiplication", items: ['mult_1', 'mult_2', 'mult_3', 'mult_4', 'mult_5', 'mult_6', 'mult_7', 'mult_8', 'mult_9', 'mult_10'] }
  ];
  let skillOpts = "";
  for (const grp of skillGroups) {
    skillOpts += '<optgroup label="' + grp.label + '">';
    for (const sk of grp.items) { skillOpts += '<option value="' + sk + '"' + (sk === mathState.skill ? ' selected' : '') + '>' + skillLabel(sk) + '</option>'; }
    skillOpts += '</optgroup>';
  }
  let countOpts = "";
  for (const n of [10, 15, 20, 25]) { countOpts += '<option value="' + n + '"' + (n === mathState.count ? ' selected' : '') + '>' + n + '</option>'; }
  const pickerHtml = '<div class="probe-picker no-print"><label>Skill</label><select id="pickSkill">' + skillOpts + '</select><label>Problems</label><select id="pickCount">' + countOpts + '</select><button class="btn sm" id="btnRegen">Regenerate</button><span class="mini">' + mathState.problems.length + ' problems &middot; 2-minute timer</span></div>';
  const startBtnText = mathState.isRunning ? "Pause Timer" : "Start 2-Minute Timer";
  const startBtnClass = mathState.isRunning ? "start-btn running" : "start-btn";
  const showMarkStop = (mathState.gradingEnabled && mathState.stopIndex < 0) ? '<button class="start-btn mode-stop" id="btnMarkStop">Mark Last Problem</button>' : '';
  let instructionText = "Teacher view: Answers shown in green. Start the timer - grading unlocks when time expires.";
  if (mathState.gradingEnabled) {
    if (mathState.stopIndex >= 0) instructionText = "Stop marked at Problem " + (mathState.stopIndex + 1) + ". Click problems student got wrong.";
    else instructionText = "Timer stopped. Click 'Mark Last Problem' then click the last problem student attempted.";
  }
  app.innerHTML = '<div class="probe-shell no-print"><div class="probe-header"><div><button class="btn sm" id="backToProfile" style="background:transparent;color:#fff;border-color:#8fb6a6;margin-right:12px">&larr; Exit</button><h2>' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; ' + esc(g.subject) + ' &middot; ' + esc(skillLabel(mathState.skill)) + '</h2></div><div class="probe-stats"><div class="stat-box"><div class="val" id="stat-correct">' + mathState.problems.length + '</div><div class="lbl">Problems Correct</div></div><div class="stat-box"><div class="val" id="stat-err">0</div><div class="lbl">Errors</div></div><div class="timer-display" id="timer-display">02:00</div></div></div><div class="probe-body">' + pickerHtml + '<div class="math-instruction">' + instructionText + '</div><div class="math-grid">' + gridHtml + '</div></div><div class="probe-footer"><div style="display:flex;gap:10px"><button class="btn" id="btnPrint">Print Student Copy</button><button class="btn" id="btnPrintKey">Print Answer Key</button></div><div style="display:flex;gap:10px"><button class="' + startBtnClass + '" id="btnStart">' + startBtnText + '</button>' + showMarkStop + '<button class="btn primary" id="btnSaveFinish">Save &amp; Finish</button></div></div></div><div class="print-area"><h1>Math Computation Probe</h1><p style="text-align:center;font-size:16px">Skill: ' + esc(skillLabel(mathState.skill)) + '</p><div class="print-math-grid">' + mathState.problems.map(function (p, i) { return '<div class="print-math-problem"><span class="prob-num">' + (i + 1) + ')</span><div class="prob-text">' + p.n1 + '<br>' + p.op + ' ' + p.n2 + '<br>____</div><div class="answer-key">=' + p.answer + '</div></div>'; }).join('') + '</div><p style="margin-top:40px;font-size:14px">Student Name: _______________________ Date: ____________ Score: _______ / ' + mathState.problems.length + '</p></div>';
  document.getElementById("backToProfile").onclick = function () { location.hash = "#/student/" + curStudent.id; };
  document.getElementById("btnStart").onclick = toggleMathTimer;
  document.getElementById("btnSaveFinish").onclick = function () { saveMathProbe(goalId); };
  document.getElementById("btnPrint").onclick = function () { window.print(); };
  document.getElementById("btnPrintKey").onclick = function () { document.body.classList.add("print-key"); window.print(); document.body.classList.remove("print-key"); };
  const ps = document.getElementById("pickSkill");
  if (ps) ps.onchange = function () { mathState.skill = this.value; resetMathState(); mathState.problems = generateMathProblems(mathState.skill, mathState.count); renderMathUI(g); };
  const pc = document.getElementById("pickCount");
  if (pc) pc.onchange = function () { mathState.count = Number(this.value); resetMathState(); mathState.problems = generateMathProblems(mathState.skill, mathState.count); renderMathUI(g); };
  const rg = document.getElementById("btnRegen");
  if (rg) rg.onclick = function () { resetMathState(); mathState.problems = generateMathProblems(mathState.skill, mathState.count); renderMathUI(g); };
  const markStopBtn = document.getElementById("btnMarkStop");
  if (markStopBtn) markStopBtn.onclick = enableMathStopMode;
  for (const prob of document.querySelectorAll(".math-problem")) { prob.onclick = function () { handleMathClick(parseInt(prob.dataset.idx), g); }; }
  updateMathStats();
}

function enableMathStopMode() {
  mathState.mode = 'stop';
  const btn = document.getElementById("btnMarkStop");
  btn.textContent = "Click the last problem student attempted...";
  btn.style.opacity = "0.7";
  document.body.style.cursor = "crosshair";
}

function toggleMathTimer() {
  const btn = document.getElementById("btnStart");
  if (mathState.isRunning) {
    clearInterval(mathState.timerId);
    mathState.isRunning = false;
    btn.textContent = "Resume Timer";
    btn.classList.remove("running");
  } else {
    mathState.isRunning = true;
    btn.textContent = "Pause Timer";
    btn.classList.add("running");
    const ms = document.getElementById("btnMarkStop");
    if (ms) ms.style.display = "none";
    mathState.endTime = Date.now() + (mathState.timeLeft * 1000);
    mathState.timerId = setInterval(function () {
      mathState.timeLeft = Math.max(0, Math.ceil((mathState.endTime - Date.now()) / 1000));
      updateMathTimerDisplay();
      if (mathState.timeLeft <= 0) {
        clearInterval(mathState.timerId);
        mathState.isRunning = false;
        mathState.gradingEnabled = true;
        btn.style.display = "none";
        renderMathUI(curGoals.find(function (x) { return x.id === mathState.goalId; }));
      }
    }, 200);
  }
}

function updateMathTimerDisplay() {
  const m = Math.floor(mathState.timeLeft / 60);
  const s = mathState.timeLeft % 60;
  const el = document.getElementById("timer-display");
  el.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  if (mathState.timeLeft <= 10) el.classList.add("urgent"); else el.classList.remove("urgent");
}

function handleMathClick(idx, g) {
  if (mathState.mode === 'stop') {
    mathState.stopIndex = idx;
    mathState.mode = 'error';
    const btn = document.getElementById("btnMarkStop");
    if (btn) btn.textContent = "Marked!";
    document.body.style.cursor = "default";
    renderMathUI(g);
  } else {
    if (!mathState.gradingEnabled) { return; }
    const probEl = document.querySelector('.math-problem[data-idx="' + idx + '"]');
    if (mathState.errors.has(idx)) { mathState.errors.delete(idx); probEl.classList.remove('error'); }
    else { mathState.errors.add(idx); probEl.classList.add('error'); }
    updateMathStats();
  }
}

function updateMathStats() {
  let problemsAttempted = mathState.problems.length;
  if (mathState.stopIndex >= 0) problemsAttempted = mathState.stopIndex + 1;
  let errorsInRange = 0;
  mathState.errors.forEach(function (errIdx) { if (errIdx < problemsAttempted) errorsInRange++; });
  const correct = problemsAttempted - errorsInRange;
  const wcEl = document.getElementById("stat-correct");
  const errEl = document.getElementById("stat-err");
  if (wcEl) wcEl.textContent = correct;
  if (errEl) errEl.textContent = errorsInRange;
}

async function saveMathProbe(goalId) {
  if (mathState.timerId) clearInterval(mathState.timerId);
  let problemsAttempted = mathState.problems.length;
  if (mathState.stopIndex >= 0) problemsAttempted = mathState.stopIndex + 1;
  let errorsInRange = 0;
  mathState.errors.forEach(function (errIdx) { if (errIdx < problemsAttempted) errorsInRange++; });
  const score = problemsAttempted - errorsInRange;
  const res = await sb.from("probe_results").insert({ student_id: curStudent.id, goal_id: goalId, test_date: today(), score: score, notes: "Math Skill: " + mathState.skill + " | Correct: " + score + " | Errors: " + errorsInRange + " | Stopped at problem: " + (mathState.stopIndex + 1) });
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  await sb.from("goals").update({ current_score: score }).eq("id", goalId);
  const g = curGoals.find(function (x) { return x.id === goalId; });
  if (g) await autoLogProbe(g.subject, score + " correct");
  alert("Math Probe saved! Score: " + score + " / " + problemsAttempted + " (" + skillLabel(mathState.skill) + ")");
  location.hash = "#/student/" + curStudent.id;
}
