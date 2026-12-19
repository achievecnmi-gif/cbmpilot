// js/21-adaptive-diagnostic.js
// Cloud port of the offline ReadPilot adaptive engine for CBMPilot.
// v2026-12-19c: Added Form A / Form B selector and engine routing.

var diagState = {
  studentId: null, subject: "", levelIndex: 0, qIndex: 0, score: 0, selected: null,
  histNamed: [], histNeutral: [], passedLower: false, pin: 0, period: "", form: "A",
  startLevelName: "", audioPlayer: null, playsUsed: 0, qReplays: 0,
  audioPhase: false, tStart: null, tEnd: null, chunks: [], audioFiles: null, saved: false
};

function diagMonthPeriod(d) {
  var m = (d || new Date()).getMonth();
  if (m === 7 || m === 8 || m === 9) return "Baseline";
  if (m === 10 || m === 11 || m === 0 || m === 1) return "Middle";
  if (m === 2 || m === 3 || m === 4 || m === 5) return "End";
  return "Baseline";
}

function diagFindStudent(sid) {
  var list = (typeof students !== "undefined" ? students : []) || [];
  for (var i = 0; i < list.length; i++) if (list[i].id === sid) return list[i];
  if (typeof curStudent !== "undefined" && curStudent && curStudent.id === sid) return curStudent;
  return null;
}

async function diagAudioFiles() {
  if (diagState.audioFiles) return diagState.audioFiles;
  diagState.audioFiles = {};
  try {
    var r = await sb.storage.from("diagnostic-audio").list("", { limit: 500 });
    (r.data || []).forEach(function (f) { diagState.audioFiles[f.name] = true; });
  } catch (e) {}
  return diagState.audioFiles;
}

function diagAudioBase(level) {
  var p = level.audio || "";
  var i = p.lastIndexOf("/");
  return i >= 0 ? p.slice(i + 1) : p;
}

async function diagFetchAudioBlob(file) {
  var r = await sb.storage.from("diagnostic-audio").download(file);
  if (r.error) throw new Error(r.error.message || "Storage download failed");
  var b = r.data;
  if (!b || !b.type || b.type.indexOf("audio") !== 0) {
    b = new Blob([b], { type: "audio/mpeg" });
  }
  return b;
}

function diagUnitWord() {
  if (diagState.subject === "reading_comp") return "Passage";
  if (diagState.subject === "listening_comp") return "Story";
  if (diagState.subject === "reading_vocab") return "List";
  return "Set";
}
function diagItemWord() {
  return (diagState.subject === "math_comp" || diagState.subject === "math_wp") ? "Problem" : "Question";
}
function diagSubjectNoun() {
  if (diagState.subject === "reading_comp") return "passage";
  if (diagState.subject === "listening_comp") return "story";
  if (diagState.subject === "reading_vocab") return "list of words";
  return "set of problems";
}
function diagSubjectLabel(key) {
  if (key === "reading_comp") return "Reading Comprehension";
  if (key === "math_comp") return "Math Computation";
  if (key === "math_wp") return "Math Word Problems";
  if (key === "listening_comp") return "Listening Comprehension";
  if (key === "reading_vocab") return "Reading Vocabulary";
  if (key === "listening_vocab") return "Listening Vocabulary";
  return key;
}

// ── Form selector helper ────────────────────────────────────────────────────
function diagDB() {
  return (diagState.form === "B" && typeof DB_DIAG_FORM_B !== "undefined") ? DB_DIAG_FORM_B : DB_DIAG;
}

// ── Setup modal ─────────────────────────────────────────────────────────────
async function openDiagnosticSetup(studentId) {
  var st = diagFindStudent(studentId);
  if (!st) { alert("Student not found."); return; }
  diagState.studentId = studentId;
  var files = await diagAudioFiles();
  var defPeriod = diagMonthPeriod(new Date());
  var subjKeys = ["reading_comp", "math_comp", "math_wp", "listening_comp", "reading_vocab", "listening_vocab"];
  var subjOpts = subjKeys.map(function (k) {
    return '<option value="' + k + '">' + diagSubjectLabel(k) + "</option>";
  }).join("");
  var perOpts = ["Baseline", "Middle", "End"].map(function (p) {
    return '<option value="' + p + '"' + (p === defPeriod ? " selected" : "") + ">" + p + "</option>";
  }).join("");
  var formOpts = ['<option value="A" selected>Form A</option>', '<option value="B">Form B</option>'].join("");
  
  openModal(
    '<div class="cp-wizard-root">' +
      "<h3>Run Diagnostic Assessment</h3>" +
      '<div class="ctx">For ' + esc(st.first_name) + " " + esc(st.last_name) + " &middot; results save to the cloud automatically</div>" +
      '<div class="field"><label>Assessment type</label><select id="dg_subject">' + subjOpts + "</select></div>" +
      '<div class="field"><label>Form</label><select id="dg_form">' + formOpts + "</select>" +
      '<div class="mini" style="margin-top:6px;color:#6b7280">Use Form B for retesting to avoid memory effects.</div></div>' +
      '<div class="field"><label>Starting grade level</label><select id="dg_level"></select><div class="mini" id="dg_level_note" style="margin-top:6px;color:#8a6d1e"></div></div>' +
      '<div class="field"><label>Testing period</label><select id="dg_period">' + perOpts + "</select>" +
      '<div class="mini" style="margin-top:6px;color:#6b7280">Defaults by month (Aug-Oct Baseline, Nov-Feb Middle, Mar-Jun End). Override anytime.</div></div>' +
      '<div class="actions"><button class="btn" id="dg_cancel">Cancel</button><button class="btn" id="dg_mint">Create code for student device</button><button class="btn primary" id="dg_setup">Setup Test (Get PIN)</button></div>' +
    "</div>"
  );
  
  document.getElementById("dg_cancel").onclick = closeModal;
  var subjSel = document.getElementById("dg_subject");
  var lvlSel = document.getElementById("dg_level");
  var noteEl = document.getElementById("dg_level_note");
  var formSel = document.getElementById("dg_form");
  
  formSel.onchange = function () {
    diagState.form = formSel.value;
    populateLevels();
  };

  function populateLevels() {
    diagState.form = formSel.value;
    var key = subjSel.value;
    var levels = diagDB()[key] || [];
    noteEl.textContent = "";
    lvlSel.innerHTML = "";
    if (key === "listening_vocab") {
      lvlSel.innerHTML = '<option value="">N/A</option>';
      noteEl.textContent = "Listening Vocabulary content has not been created yet.";
      return;
    }
    if (!levels.length) { lvlSel.innerHTML = '<option value="">N/A</option>'; return; }
    var shown = 0;
    levels.forEach(function (lv) {
      if (key === "listening_comp") {
        var base = diagAudioBase(lv);
        if (!files[base]) return;
      }
      shown++;
      var o = document.createElement("option");
      o.value = lv.id;
      o.textContent = lv.name;
      lvlSel.appendChild(o);
    });
    if (!shown) {
      lvlSel.innerHTML = '<option value="">No levels available</option>';
      noteEl.textContent = "Audio not uploaded yet. Listening levels unlock automatically once the MP3s land in the diagnostic-audio bucket.";
    }
  }
  subjSel.onchange = populateLevels;
  populateLevels();

  function readSetup() {
    diagState.form = formSel.value;
    var key = subjSel.value;
    var levels = diagDB()[key] || [];
    if (key === "listening_vocab" || !levels.length) { alert("Coming Soon! Please select a different assessment type."); return null; }
    var lid = lvlSel.value;
    if (!lid) { alert("No starting level available for this selection yet."); return null; }
    var found = null; var idx = -1;
    for (var i = 0; i < levels.length; i++) if (levels[i].id === lid) { found = levels[i]; idx = i; }
    if (!found) { alert("Pick a starting level."); return null; }
    return { key: key, idx: idx, level: found, period: document.getElementById("dg_period").value };
  }

  document.getElementById("dg_setup").onclick = function () {
    var setup = readSetup();
    if (!setup) return;
    diagState.subject = setup.key;
    diagState.levelIndex = setup.idx;
    diagState.startLevelName = setup.level.name;
    diagState.period = setup.period;
    diagState.form = formSel.value;
    diagState.pin = Math.floor(100 + Math.random() * 900);
    diagPinScreen(st);
  };

  document.getElementById("dg_mint").onclick = async function () {
    var setup = readSetup();
    if (!setup) return;
    diagState.form = formSel.value;
    var audioUrls = {};
    if (setup.key === "listening_comp") {
      var llevels = diagDB()["listening_comp"];
      for (var i = 0; i < llevels.length; i++) {
        var base = diagAudioBase(llevels[i]);
        try {
          var sr = await sb.storage.from("diagnostic-audio").createSignedUrl(base, 86400);
          if (sr.data && sr.data.signedUrl) audioUrls[base] = sr.data.signedUrl;
        } catch (e) {}
      }
      if (Object.keys(audioUrls).length === 0) {
        alert("No signed audio could be created. Check the diagnostic-audio bucket.");
        return;
      }
    }
    var code = ""; var free = false;
    for (var t = 0; t < 8 && !free; t++) {
      code = String(Math.floor(100000 + Math.random() * 900000));
      var ex = await sb.from("diagnostic_sessions").select("id").eq("code", code).maybeSingle();
      if (!ex.data) free = true;
    }
    if (!free) { alert("Could not mint a unique code. Try again."); return; }
    var ins = await sb.from("diagnostic_sessions").insert({
      code: code,
      student_id: studentId,
      teacher_id: (typeof session !== "undefined" && session && session.user) ? session.user.id : null,
      subject: setup.key,
      start_level_id: setup.level.id,
      testing_period: setup.period,
      status: "ready",
      audio_urls: audioUrls
    });
    if (ins.error) { alert("Could not save the session: " + ins.error.message); return; }
    diagShowCodeModal(code);
  };
}

function diagShowCodeModal(code) {
  openModal(
    "<h3>Portal code ready</h3>" +
    '<div class="ctx">Give this code to the student. They enter it on the student page from any device.</div>' +
    '<div style="font-size:42px;font-weight:800;letter-spacing:10px;color:#1e3a5f;background:#eef3f9;border-radius:10px;padding:14px;text-align:center;margin:14px 0">' + code + "</div>" +
    '<div class="hint" style="text-align:center;font-size:13px">Student address: <b>cbmpilot.org/diag.html</b><br>One student, one run &middot; code and audio links expire in 24 hours</div>' +
    '<div class="actions" style="margin-top:16px"><button class="btn" id="dg_codecopy">Copy code</button><button class="btn primary" id="dg_codedone">Done</button></div>'
  );
  document.getElementById("dg_codecopy").onclick = function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () { alert("Copied: " + code); }, function () { alert(code); });
    } else { alert(code); }
  };
  document.getElementById("dg_codedone").onclick = closeModal;
}

// ── PIN handoff (same-device flow, unchanged) ───────────────────────────────
function diagPinScreen(st) {
  openModal(
    "<h3>Test Setup Complete</h3>" +
    '<div class="ctx">For ' + esc(st.first_name) + " " + esc(st.last_name) + " &middot; " + diagSubjectLabel(diagState.subject) + " &middot; " + diagState.period + "</div>" +
    '<p style="text-align:center;font-size:1.1em;margin-top:10px">Hand the device to the student. Their PIN is:</p>' +
    '<div style="font-size:42px;font-weight:800;letter-spacing:10px;color:#1e3a5f;background:#eef3f9;border-radius:10px;padding:14px;display:inline-block;width:100%;text-align:center;margin:12px 0">' + diagState.pin + "</div>" +
    '<input type="number" id="dg_pin" style="font-size:24px;text-align:center;width:200px;padding:10px;margin:0 auto;display:block" placeholder="Enter PIN">' +
    '<div class="actions" style="margin-top:14px"><button class="btn" id="dg_pcancel">Cancel</button><button class="btn primary" id="dg_punlock">Unlock Test</button></div>'
  );
  document.getElementById("dg_pcancel").onclick = closeModal;
  document.getElementById("dg_punlock").onclick = function () {
    if (parseInt(document.getElementById("dg_pin").value, 10) === diagState.pin) {
      diagState.tStart = new Date();
      diagBegin();
    } else { alert("Incorrect PIN. Please try again."); }
  };
}

// ── Test engine ─────────────────────────────────────────────────────────────
function diagBegin() {
  diagState.histNamed = []; diagState.histNeutral = [];
  diagState.passedLower = false; diagState.saved = false;
  diagLoadLevel();
}

function diagLevels() { return diagDB()[diagState.subject]; }
function diagLevel() { return diagLevels()[diagState.levelIndex]; }

function diagLoadLevel() {
  diagState.score = 0; diagState.qIndex = 0; diagState.playsUsed = 0; diagState.qReplays = 0;
  if (diagState.subject === "listening_comp") { diagState.audioPhase = true; diagRenderAudioPhase(); }
  else { diagState.audioPhase = false; diagRenderQuestion(); }
}

function diagProgress() {
  var total = diagLevel().questions.length;
  if (diagState.audioPhase) return diagUnitWord() + " " + (diagState.levelIndex + 1) + " | Listening";
  return diagUnitWord() + " " + (diagState.levelIndex + 1) + " | " + diagItemWord() + " " + (diagState.qIndex + 1) + " of " + total;
}

function diagShell(contentHtml, nextDisabled) {
  openModal(
    '<div class="cp-wizard-root">' +
      "<h3>Diagnostic Assessment</h3>" +
      '<div class="ctx" id="dg_progress" style="font-weight:700;color:#0056b3">' + diagProgress() + "</div>" +
      '<div class="cp-scroll" style="max-height:52vh;overflow-y:auto;padding:6px 2px">' + contentHtml + "</div>" +
      '<div class="actions"><button class="btn primary" id="dg_next"' + (nextDisabled ? " disabled" : "") + ">Next</button></div>" +
    "</div>"
  );
  document.getElementById("dg_next").onclick = diagNextQuestion;
}

async function diagRenderAudioPhase() {
  var level = diagLevel();
  diagShell(
    '<div style="text-align:center;margin:20px 0">' +
      '<div style="font-size:2em;margin:15px 0" id="dg_audio_controls"></div>' +
      '<button class="btn primary" id="dg_play" style="font-size:1.2em;padding:14px 30px;border-radius:50px">&#9654; Play Story</button>' +
      '<p id="dg_audio_status" style="color:#c0392b;margin-top:12px;font-size:13px"></p>' +
      '<button class="btn primary hidden" id="dg_ready" style="margin-top:10px">I\'m ready for questions</button>' +
    "</div>", true);
  diagRenderAudioControls();
  document.getElementById("dg_play").onclick = function () { diagDoPlay(); };
  document.getElementById("dg_ready").onclick = function () {
    diagState.audioPhase = false; diagState.qIndex = 0; diagRenderQuestion();
  };
  try {
    var blob = await diagFetchAudioBlob(diagAudioBase(level));
    var objUrl = URL.createObjectURL(blob);
    diagState.audioPlayer = new Audio(objUrl);
    diagState.audioPlayer.onended = function () {
      var rb = document.getElementById("dg_ready"); if (rb) rb.classList.remove("hidden");
    };
    diagState.audioPlayer.onerror = function () {
      var s = document.getElementById("dg_audio_status");
      if (s) s.textContent = "Audio downloaded but could not play. The file may not be a valid MP3.";
      var rb = document.getElementById("dg_ready"); if (rb) rb.classList.remove("hidden");
    };
  } catch (e) {
    var s2 = document.getElementById("dg_audio_status");
    if (s2) s2.textContent = "Audio unavailable: " + (e.message || e);
    var rb2 = document.getElementById("dg_ready"); if (rb2) rb2.classList.remove("hidden");
  }
}

function diagRenderAudioControls() {
  var box = document.getElementById("dg_audio_controls");
  var playBtn = document.getElementById("dg_play");
  if (!box) return;
  if (playBtn) playBtn.disabled = (diagState.playsUsed > 0);
  var speakerCount = (diagState.playsUsed === 0) ? 2 : (3 - diagState.playsUsed);
  var html = "";
  for (var i = 0; i < speakerCount; i++) html += '<span style="margin:0 10px;cursor:pointer" onclick="diagDoPlay()">&#128266;</span>';
  box.innerHTML = html;
}

function diagDoPlay() {
  if (diagState.playsUsed >= 3) return;
  var ap = diagState.audioPlayer;
  if (!ap) return;
  if (!ap.paused && !ap.ended) return;
  diagState.playsUsed++;
  diagRenderAudioControls();
  ap.currentTime = 0;
  ap.play();
}

function diagFmt(q) {
  var s = q.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return s.replace(/\*\*(.+?)\*\*/g, "<strong><em>$1</em></strong>");
}
function diagCleanQuestion(q) { return q.replace(/^\d+\.\s*/, ""); }

function diagSpeak(t) {
  if (!window.speechSynthesis) return;
  var u = new SpeechSynthesisUtterance(t); u.rate = 0.9;
  window.speechSynthesis.speak(u);
}
function diagSpeakChunks(chunks) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  chunks.forEach(function (t) {
    var u = new SpeechSynthesisUtterance(t); u.rate = 0.9;
    window.speechSynthesis.speak(u);
  });
}

function diagRenderQuestion() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  var level = diagLevel();
  var q = level.questions[diagState.qIndex];
  var html = "";
  if (diagState.subject === "reading_comp") {
    html += '<div style="background:#f9f9f9;border:1px solid #ddd;border-left:5px solid #0056b3;padding:16px;font-size:15px;line-height:1.6;border-radius:4px;max-height:220px;overflow-y:auto;margin-bottom:10px">' + esc(level.passage) + "</div>";
    html += '<button class="btn sm" id="dg_tts" style="margin-bottom:14px">&#128266; Read Passage Aloud</button>';
  }
  if (diagState.subject === "listening_comp") {
    diagState.qReplays = 0;
    html += '<div style="font-size:1.8em;margin:8px 0" id="dg_q_replay"></div>';
    html += '<div style="display:flex;justify-content:center;gap:26px;margin:18px 0" id="dg_lopts"></div>';
  } else {
    html += '<div style="font-size:17px;font-weight:600;margin-bottom:14px;padding-top:8px;border-top:1px solid #eee">' + diagFmt(q.q) + "</div>";
    if (diagState.subject === "reading_vocab") {
      html += '<button class="btn sm" id="dg_vtts" style="margin-bottom:12px">&#128266; Read Aloud</button>';
    }
    html += '<div style="display:flex;flex-direction:column;gap:10px" id="dg_opts"></div>';
  }
  diagShell(html, true);
  diagState.selected = null;

  var tts = document.getElementById("dg_tts");
  if (tts) tts.onclick = function () { diagSpeak(level.passage); };
  var vtts = document.getElementById("dg_vtts");
  if (vtts) vtts.onclick = function () { diagSpeak(diagCleanQuestion(q.q) + " " + q.opts.join(". ") + "."); };

  if (diagState.subject === "listening_comp") {
    var rp = document.getElementById("dg_q_replay");
    var rh = "";
    for (var i = 0; i < 3 - diagState.qReplays; i++) rh += '<span style="margin:0 8px;cursor:pointer" onclick="diagReplayQuestion()">&#128266;</span>';
    rp.innerHTML = rh;
    var lo = document.getElementById("dg_lopts");
    q.opts.forEach(function (opt, idx) {
      var b = document.createElement("button");
      b.className = "btn";
      b.setAttribute("data-diagopt", idx);
      b.style.cssText = "font-size:26px;width:84px;height:84px;border:3px solid #0056b3;border-radius:50%;background:white;color:#0056b3;font-weight:800;padding:0";
      b.textContent = idx + 1;
      b.onclick = function () { diagSelect(idx, b); };
      lo.appendChild(b);
    });
    var nums = ["One.", "Two.", "Three.", "Four.", "Five."];
    diagState.chunks = [diagCleanQuestion(q.q)];
    for (var x = 0; x < q.opts.length; x++) { diagState.chunks.push(nums[x]); diagState.chunks.push(q.opts[x]); }
    setTimeout(function () { diagSpeakChunks(diagState.chunks); }, 400);
  } else {
    var od = document.getElementById("dg_opts");
    q.opts.forEach(function (opt, idx) {
      var b = document.createElement("button");
      b.className = "btn";
      b.setAttribute("data-diagopt", idx);
      b.style.cssText = "text-align:left;padding:12px 16px;font-size:15px;border:2px solid #ddd;border-radius:8px;background:white;color:#333;font-weight:normal";
      b.textContent = opt;
      b.onclick = function () { diagSelect(idx, b); };
      od.appendChild(b);
    });
  }
}

function diagReplayQuestion() {
  if (diagState.qReplays >= 3) return;
  diagState.qReplays++;
  var rp = document.getElementById("dg_q_replay");
  if (rp) {
    var rh = "";
    for (var i = 0; i < 3 - diagState.qReplays; i++) rh += '<span style="margin:0 8px;cursor:pointer" onclick="diagReplayQuestion()">&#128266;</span>';
    rp.innerHTML = rh;
  }
  diagSpeakChunks(diagState.chunks);
}

function diagSelect(i, btn) {
  var all = document.querySelectorAll("[data-diagopt]");
  for (var b = 0; b < all.length; b++) {
    var el = all[b];
    el.style.background = "white";
    el.style.color = (diagState.subject === "listening_comp") ? "#0056b3" : "#333";
    el.style.borderColor = (diagState.subject === "listening_comp") ? "#0056b3" : "#ddd";
  }
  btn.style.background = "#0056b3";
  btn.style.color = "white";
  btn.style.borderColor = "#0056b3";
  diagState.selected = i;
  var nx = document.getElementById("dg_next");
  if (nx) nx.disabled = false;
}

function diagNextQuestion() {
  var level = diagLevel();
  var q = level.questions[diagState.qIndex];
  if (diagState.selected === q.ans) diagState.score++;
  diagState.qIndex++;
  if (diagState.qIndex < level.questions.length) { diagRenderQuestion(); }
  else {
    diagState.histNamed.push(level.name + ": " + diagState.score + "/" + level.questions.length);
    diagState.histNeutral.push(diagUnitWord() + " " + (diagState.levelIndex + 1) + ": " + diagState.score + "/" + level.questions.length);
    diagHandleLevel();
  }
}

function diagHandleLevel() {
  var level = diagLevel();
  var total = level.questions.length;
  var moveUp = false, stop = false;
  if (total === 5) { if (diagState.score >= 4) moveUp = true; else if (diagState.score === 3) stop = true; }
  else if (total === 4) { if (diagState.score === 4) moveUp = true; else if (diagState.score === 3) stop = true; }
  else if (total === 2) { if (diagState.score === 2) moveUp = true; else if (diagState.score === 1) stop = true; }
  if (moveUp) {
    diagState.passedLower = true;
    if (diagState.levelIndex < diagLevels().length - 1) {
      diagState.levelIndex++;
      alert("Great job! Let's try another " + diagSubjectNoun() + ".");
      diagLoadLevel();
    } else diagShowResults(level.ge + 0.5);
  } else if (stop) {
    diagShowResults(level.ge);
  } else {
    if (diagState.passedLower) { diagShowResults(diagLevels()[diagState.levelIndex - 1].ge); }
    else if (diagState.levelIndex > 0) {
      diagState.levelIndex--;
      alert("Let's try another " + diagSubjectNoun() + ".");
      diagLoadLevel();
    } else diagShowResults(level.ge - 0.5);
  }
}

// ── Results, save, report ───────────────────────────────────────────────────
function diagFmtTime(d) { return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
function diagDurMs() { return diagState.tEnd - diagState.tStart; }
function diagFullDur(ms) {
  var tot = Math.round(ms / 1000); var m = Math.floor(tot / 60); var s = tot % 60;
  if (m === 0) return s + " seconds";
  return m + " minutes " + s + " seconds";
}
function diagCompactDur(ms) {
  var tot = Math.round(ms / 1000); var m = Math.floor(tot / 60); var s = tot % 60;
  return m + "m " + s + "s";
}

function diagShowResults(ge) {
  diagState.tEnd = new Date();
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  var listHtml = diagState.histNeutral.map(function (item) {
    return '<div style="padding:8px 0;border-bottom:1px solid #eee;font-size:14px">' + esc(item) + "</div>";
  }).join("");
  openModal(
    '<h3 style="text-align:center">Assessment Complete!</h3>' +
    '<p style="text-align:center;margin-top:6px">Final Calculated Grade Equivalent (GE):</p>' +
    '<div style="font-size:44px;color:#0056b3;font-weight:800;margin:14px 0;text-align:center">GE ' + ge + "</div>" +
    '<div style="text-align:center;color:#555;font-size:14px;margin-bottom:12px">Started ' + diagFmtTime(diagState.tStart) + " &middot; Finished " + diagFmtTime(diagState.tEnd) + " &middot; " + diagCompactDur(diagDurMs()) + " &middot; " + esc(diagState.period) + "</div>" +
    '<div style="max-width:420px;margin:0 auto">' + listHtml + "</div>" +
    '<div class="actions" style="margin-top:18px"><button class="btn" id="dg_report">Download Report</button><button class="btn primary" id="dg_close">Close</button></div>'
  );
  document.getElementById("dg_report").onclick = function () { diagDownloadReport(ge); };
  document.getElementById("dg_close").onclick = function () {
    closeModal();
    if (typeof loadDiagnosticTimeline === "function") loadDiagnosticTimeline(diagState.studentId);
  };
  diagSaveResult(ge);
}

async function diagSaveResult(ge) {
  if (diagState.saved) return;
  diagState.saved = true;
  try {
    var r = await sb.from("diagnostic_results").insert({
      student_id: diagState.studentId,
      subject: diagState.subject,
      form: diagState.form,
      start_level: diagState.startLevelName,
      final_ge: ge,
      session_history: diagState.histNamed,
      duration_ms: diagDurMs(),
      started_at: diagState.tStart.toISOString(),
      finished_at: diagState.tEnd.toISOString(),
      testing_period: diagState.period
    });
    if (r.error) throw new Error(r.error.message || String(r.error));
  } catch (e) {
    alert("Result could not be saved to the cloud: " + (e.message || e) + " The GE shown on screen is still valid; re-run or note it manually.");
  }
}

function diagDownloadReport(ge) {
  var NL = String.fromCharCode(10);
  var st = diagFindStudent(diagState.studentId);
  var name = st ? (st.first_name + " " + st.last_name) : "Student";
  var t = "CBMPILOT DIAGNOSTIC REPORT" + NL +
    "Student: " + name + NL +
    "Assessment: " + diagSubjectLabel(diagState.subject) + " (Form " + diagState.form + ")" + NL +
    "Testing period: " + diagState.period + NL +
    "Date: " + new Date(diagState.tStart).toLocaleDateString() + NL +
    "Start time: " + diagFmtTime(diagState.tStart) + NL +
    "Completed: " + diagFmtTime(diagState.tEnd) + NL +
    "Total time: " + diagFullDur(diagDurMs()) + NL +
    "Starting level: " + diagState.startLevelName + NL +
    "Final GE: " + ge + NL + NL +
    "Session History:" + NL;
  diagState.histNamed.forEach(function (i) { t += "- " + i + NL; });
  var blob = new Blob([t], { type: "text/plain" });
  var a = document.createElement("a");
  a.download = name.replace(/\s+/g, "_") + "_Diagnostic_" + diagState.subject + "_Form" + diagState.form + ".txt";
  a.href = window.URL.createObjectURL(blob);
  a.click();
}

// ── Profile timeline (with sparklines) ──────────────────────────────────────
async function loadDiagnosticTimeline(studentId) {
  var slot = document.getElementById("diagTimelineSlot");
  if (!slot) return;
  slot.innerHTML = '<div class="mini">Loading diagnostic history...</div>';
  var rows = [];
  try {
    var r = await sb.from("diagnostic_results").select("*").eq("student_id", studentId).order("finished_at", { ascending: true });
    rows = r.data || [];
  } catch (e) {
    slot.innerHTML = '<div class="mini">Diagnostic history unavailable.</div>';
    return;
  }
  if (!rows.length) {
    slot.innerHTML = '<div class="mini">No diagnostic assessments yet. Click Run Diagnostic to capture a Baseline.</div>';
    return;
  }
  var bySubject = {};
  rows.forEach(function (row) {
    if (!bySubject[row.subject]) bySubject[row.subject] = [];
    bySubject[row.subject].push(row);
  });
  var html = "";
  Object.keys(bySubject).forEach(function (key) {
    html += '<div style="margin-bottom:14px"><div style="font-weight:700;color:#1c4d40;font-size:14px;margin-bottom:6px;display:flex;align-items:center;gap:10px">' + diagSubjectLabel(key);
    
    // Sparkline for 2+ data points
    if (bySubject[key].length >= 2) {
      var vals = bySubject[key].map(function(r) { return Number(r.final_ge) || 0; });
      var min = Math.min.apply(null, vals); var max = Math.max.apply(null, vals);
      var span = (max - min) || 1;
      var w = 80, h = 30, pad = 4;
      var pts = [];
      for (var i = 0; i < vals.length; i++) {
        var x = pad + (i * (w - pad * 2)) / (vals.length - 1);
        var y = h - pad - ((vals[i] - min) / span) * (h - pad * 2);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      html += '<svg width="' + w + '" height="' + h + '" style="vertical-align:middle;"><polyline points="' + pts.join(" ") + '" fill="none" stroke="#1c7a5a" stroke-width="2"></polyline></svg>';
    }
    
    html += "</div>";
    bySubject[key].forEach(function (row) {
      var d = row.finished_at ? new Date(row.finished_at).toLocaleDateString() : "";
      html += '<div style="display:flex;gap:10px;align-items:center;font-size:13px;padding:5px 0;border-bottom:1px dashed #e5e9ef">' +
        '<span class="pill teal">' + esc(row.testing_period || "-") + "</span>" +
        "<span><b>GE " + row.final_ge + "</b></span>" +
        '<span style="color:#6b7280">' + esc(d) + (row.duration_ms ? " &middot; " + diagCompactDur(row.duration_ms) : "") + "</span>" +
        '<span style="color:#8a8272;font-size:12px">started ' + esc(row.start_level || "-") + (row.form && row.form !== "A" ? " &middot; Form " + esc(row.form) : "") + "</span>" +
      "</div>";
    });
    html += "</div>";
  });
  slot.innerHTML = html;
}
