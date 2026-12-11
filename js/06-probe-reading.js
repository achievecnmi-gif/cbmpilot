// js/06-probe-reading.js
// Reading fluency probe: passage picker, 60s timestamp timer,
// click-to-score words, mark-last-word, ceiling flag, print view.

async function renderProbeScreen(goalId) {
  const g = curGoals.find(function (x) { return x.id === goalId; });
  if (!g) { location.hash = "#/student/" + curStudent.id; return; }
  await loadProbeBank();
  let body = PLACEHOLDER_PASSAGE; let title = "Placeholder Passage"; let ge = "-";
  let pickerHtml = "";
  if (probeBank.length) {
    const bands = bankBands();
    if (probeState.band == null || bands.indexOf(probeState.band) < 0) {
      const sg = (curStudent && curStudent.grade != null) ? Number(curStudent.grade) : null;
      probeState.band = (sg != null && bands.indexOf(sg) >= 0) ? sg : bands[0];
    }
    const inBand = probeBank.filter(function (p) { return p.grade_band === probeState.band; });
    if (!probeState.passageId || !inBand.find(function (p) { return p.id === probeState.passageId; })) {
      probeState.passageId = inBand.length ? inBand[0].id : null;
    }
    const chosen = inBand.find(function (p) { return p.id === probeState.passageId; });
    if (chosen) { body = chosen.body; title = chosen.title; ge = String(chosen.ge_score); }
    let bandOpts = "";
    for (const b of bands) { bandOpts += '<option value="' + b + '"' + (b === probeState.band ? ' selected' : '') + '>' + (b === 0 ? 'K / Entry' : 'Grade ' + b) + '</option>'; }
    let passOpts = "";
    for (const p of inBand) { passOpts += '<option value="' + p.id + '"' + (p.id === probeState.passageId ? ' selected' : '') + '>' + esc(p.title) + ' (GE ' + p.ge_score + ' &middot; ' + wordCountOf(p.body) + ' w)</option>'; }
    pickerHtml = '<div class="probe-picker no-print"><label>Grade level</label><select id="pickBand">' + bandOpts + '</select><label>Passage</label><select id="pickPassage">' + passOpts + '</select><span class="mini">Now testing: ' + esc(title) + ' &middot; GE ' + esc(ge) + ' &middot; ' + wordCountOf(body) + ' words</span></div>';
  }
  probeState.passageBody = body;
  probeState.passageTitle = title;
  probeState.goalId = goalId;
  probeState.words = body.trim().split(" ");
  probeState.errors = new Set();
  probeState.timeLeft = 60;
  probeState.isRunning = false;
  probeState.totalWords = probeState.words.length;
  probeState.stopIndex = -1;
  probeState.mode = 'error';
  probeState.endTime = null;
  if (probeState.timerId) clearInterval(probeState.timerId);
  let wordsHtml = "";
  for (let i = 0; i < probeState.words.length; i++) { wordsHtml += '<span class="word-btn" data-idx="' + i + '">' + esc(probeState.words[i]) + ' </span>'; }
  app.innerHTML = '<div class="probe-shell no-print"><div class="probe-header"><div><button class="btn sm" id="backToProfile" style="background:transparent;color:#fff;border-color:#8fb6a6;margin-right:12px">&larr; Exit</button><h2>' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; ' + esc(g.subject) + '</h2></div><div class="probe-stats"><div class="stat-box"><div class="val" id="stat-wc">0</div><div class="lbl">Words Correct</div></div><div class="stat-box"><div class="val" id="stat-err">0</div><div class="lbl">Errors</div></div><div class="stat-box"><div class="val" id="stat-wcpm">0</div><div class="lbl">WCPM</div></div><div class="timer-display" id="timer-display">01:00</div></div></div><div class="probe-body">' + pickerHtml + '<div class="passage-text" id="passage-text">' + wordsHtml + '</div></div><div class="probe-footer"><button class="btn" id="btnPrint">Print Passage for Student</button><div style="display:flex;gap:10px"><button class="start-btn" id="btnStart">Start 60-Second Timer</button><button class="start-btn mode-stop" id="btnMarkStop" style="display:none">Mark Last Word Read</button><button class="btn primary" id="btnSaveFinish">Save &amp; Finish</button></div></div></div><div class="print-area"><h1>Reading Fluency Probe</h1><p style="text-align:center;font-size:14px;font-family:Arial,sans-serif">Grade Band ' + esc(probeState.band == null ? "-" : probeState.band) + ' &middot; ' + esc(title) + ' &middot; GE ' + esc(ge) + ' &middot; ' + wordCountOf(body) + ' words</p><p>' + esc(body) + '</p><p style="margin-top:40px;font-size:14px">Student Name: _______________________ Date: ____________</p></div>';
  document.getElementById("backToProfile").onclick = function () { location.hash = "#/student/" + curStudent.id; };
  document.getElementById("btnStart").onclick = toggleTimer;
  document.getElementById("btnMarkStop").onclick = enableStopMode;
  document.getElementById("btnSaveFinish").onclick = function () { saveProbeData(goalId); };
  document.getElementById("btnPrint").onclick = function () { window.print(); };
  const pb = document.getElementById("pickBand");
  if (pb) pb.onchange = function () { probeState.band = Number(this.value); probeState.passageId = null; renderProbeScreen(goalId); };
  const pp = document.getElementById("pickPassage");
  if (pp) pp.onchange = function () { probeState.passageId = this.value; renderProbeScreen(goalId); };
  for (const w of document.querySelectorAll(".word-btn")) { w.onclick = function () { handleWordClick(parseInt(w.dataset.idx)); }; }
  updateProbeStats();
}

function enableStopMode() {
  probeState.mode = 'stop';
  const btn = document.getElementById("btnMarkStop");
  btn.textContent = "Click the last word the student read...";
  btn.style.opacity = "0.7";
  document.body.style.cursor = "crosshair";
}

function toggleTimer() {
  const btn = document.getElementById("btnStart");
  if (probeState.isRunning) {
    clearInterval(probeState.timerId);
    probeState.isRunning = false;
    btn.textContent = "Resume Timer";
    btn.classList.remove("running");
  } else {
    probeState.isRunning = true;
    btn.textContent = "Pause Timer";
    btn.classList.add("running");
    const ms = document.getElementById("btnMarkStop");
    ms.style.display = "block";
    ms.textContent = "Mark Last Word Read";
    ms.style.opacity = "1";
    probeState.endTime = Date.now() + (probeState.timeLeft * 1000);
    probeState.timerId = setInterval(function () {
      probeState.timeLeft = Math.max(0, Math.ceil((probeState.endTime - Date.now()) / 1000));
      updateTimerDisplay();
      if (probeState.timeLeft <= 0) {
        clearInterval(probeState.timerId);
        probeState.isRunning = false;
        btn.style.display = "none";
        document.getElementById("btnMarkStop").style.display = "block";
        document.getElementById("btnMarkStop").textContent = "Mark Last Word Read";
        document.getElementById("btnMarkStop").style.opacity = "1";
      }
    }, 200);
  }
}

function updateTimerDisplay() {
  const m = Math.floor(probeState.timeLeft / 60);
  const s = probeState.timeLeft % 60;
  const el = document.getElementById("timer-display");
  el.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  if (probeState.timeLeft <= 10) el.classList.add("urgent"); else el.classList.remove("urgent");
}

function handleWordClick(idx) {
  const wordEl = document.querySelector('.word-btn[data-idx="' + idx + '"]');
  if (probeState.mode === 'stop') {
    probeState.stopIndex = idx;
    document.querySelectorAll('.word-btn.stop-mark').forEach(function (el) { el.classList.remove('stop-mark'); });
    wordEl.classList.add('stop-mark');
    probeState.mode = 'error';
    document.getElementById("btnMarkStop").textContent = "Marked!";
    document.body.style.cursor = "default";
    updateProbeStats();
  } else {
    if (probeState.errors.has(idx)) { probeState.errors.delete(idx); wordEl.classList.remove("error"); }
    else { probeState.errors.add(idx); wordEl.classList.add("error"); }
    updateProbeStats();
  }
}

function updateProbeStats() {
  let wordsAttempted = probeState.totalWords;
  if (probeState.stopIndex >= 0) wordsAttempted = probeState.stopIndex + 1;
  let errorsInRange = 0;
  probeState.errors.forEach(function (errIdx) { if (errIdx < wordsAttempted) errorsInRange++; });
  const wc = wordsAttempted - errorsInRange;
  const elapsed = 60 - probeState.timeLeft;
  let wcpm = 0;
  if (elapsed > 0) { wcpm = Math.round((wc / elapsed) * 60); } else if (probeState.timeLeft === 0) { wcpm = wc; }
  document.getElementById("stat-wc").textContent = wc;
  document.getElementById("stat-err").textContent = errorsInRange;
  document.getElementById("stat-wcpm").textContent = wcpm;
}

async function saveProbeData(goalId) {
  if (probeState.timerId) clearInterval(probeState.timerId);
  let wordsAttempted = probeState.totalWords;
  if (probeState.stopIndex >= 0) wordsAttempted = probeState.stopIndex + 1;
  let errorsInRange = 0;
  probeState.errors.forEach(function (errIdx) { if (errIdx < wordsAttempted) errorsInRange++; });
  const score = wordsAttempted - errorsInRange;
  const ceiling = (probeState.stopIndex === probeState.totalWords - 1 && probeState.timeLeft > 0);
  let noteText = "WCPM: " + score + " | Errors: " + errorsInRange + " | Stopped at word: " + (probeState.stopIndex + 1) + " | Passage: " + probeState.passageTitle;
  if (ceiling) noteText += " | CEILING HIT: finished passage early - retest one band up";
  const res = await sb.from("probe_results").insert({ student_id: curStudent.id, goal_id: goalId, test_date: today(), score: score, notes: noteText });
  if (res.error) { alert("Save failed: " + res.error.message); return; }
  await sb.from("goals").update({ current_score: score }).eq("id", goalId);
  const g = curGoals.find(function (x) { return x.id === goalId; });
  if (g) await autoLogProbe(g.subject, score + " WCPM");
  alert("Probe saved! Score: " + score + " WCPM" + (ceiling ? " - CEILING HIT: passage finished early, retest one band up." : ""));
  location.hash = "#/student/" + curStudent.id;
}
