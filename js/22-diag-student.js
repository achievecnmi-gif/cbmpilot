// js/22-diag-student.js
// Student portal engine for diag.html. No teacher login needed:
// the six-digit code is the credential; diag_fetch / diag_submit are the clerks.
// Audio plays from pre-signed URLs stamped into the session at mint time.

var DS_SB = (typeof sb !== "undefined") ? sb : supabase.createClient(SUPA_URL, SUPA_KEY);

var ds = {
  code: "", subject: "", levelIndex: 0, qIndex: 0, score: 0, selected: null,
  histNamed: [], histNeutral: [], passedLower: false, audioPlayer: null,
  playsUsed: 0, qReplays: 0, audioPhase: false, tStart: null, tEnd: null,
  chunks: [], audioUrls: {}, startLevelName: "", submitted: false
};

function dsShow(id) {
  ["code-screen", "quiz-screen", "results-screen"].forEach(function (s) {
    document.getElementById(s).classList.add("hidden");
  });
  document.getElementById(id).classList.remove("hidden");
}
function dsMsg(t) { document.getElementById("ds-msg").textContent = t || ""; }

function dsAudioBase(level) {
  var p = level.audio || "";
  var i = p.lastIndexOf("/");
  return i >= 0 ? p.slice(i + 1) : p;
}

function dsBegin() {
  var v = String(document.getElementById("ds-code").value || "").trim();
  if (!/^\d{6}$/.test(v)) { dsMsg("Please enter the six-digit code exactly as your teacher gave it."); return; }
  dsMsg("Checking code...");
  dsFetch(v);
}

async function dsFetch(code) {
  var r = await DS_SB.rpc("diag_fetch", { p_code: code });
  if (r.error) { dsMsg("Could not reach the server. Check your internet connection and try again."); return; }
  var d = r.data || {};
  if (d.error) { dsMsg(d.error); return; }
  ds.code = code;
  ds.subject = d.subject;
  ds.audioUrls = d.audio_urls || {};
  var levels = DB_DIAG[ds.subject] || [];
  var idx = -1;
  for (var i = 0; i < levels.length; i++) if (levels[i].id === d.start_level_id) idx = i;
  if (idx < 0) idx = 0;
  ds.levelIndex = idx;
  ds.startLevelName = levels[idx].name;
  ds.tStart = new Date();
  dsMsg("");
  dsShow("quiz-screen");
  dsLoadLevel();
}

// ── engine ──────────────────────────────────────────────────────────────────
function dsLevels() { return DB_DIAG[ds.subject]; }
function dsLevel() { return dsLevels()[ds.levelIndex]; }

function dsUnitWord() {
  if (ds.subject === "reading_comp") return "Passage";
  if (ds.subject === "listening_comp") return "Story";
  if (ds.subject === "reading_vocab") return "List";
  return "Set";
}
function dsItemWord() {
  return (ds.subject === "math_comp" || ds.subject === "math_wp") ? "Problem" : "Question";
}
function dsSubjectNoun() {
  if (ds.subject === "reading_comp") return "passage";
  if (ds.subject === "listening_comp") return "story";
  if (ds.subject === "reading_vocab") return "list of words";
  return "set of problems";
}

function dsLoadLevel() {
  ds.score = 0; ds.qIndex = 0; ds.playsUsed = 0; ds.qReplays = 0;
  if (ds.subject === "listening_comp") { ds.audioPhase = true; dsRenderAudio(); }
  else { ds.audioPhase = false; dsRenderQuestion(); }
}

function dsUpdateProgress() {
  var total = dsLevel().questions.length;
  var el = document.getElementById("ds-progress");
  if (ds.audioPhase) { el.textContent = dsUnitWord() + " " + (ds.levelIndex + 1) + " | Listening"; return; }
  el.textContent = dsUnitWord() + " " + (ds.levelIndex + 1) + " | " + dsItemWord() + " " + (ds.qIndex + 1) + " of " + total;
}

function dsRenderAudio() {
  dsUpdateProgress();
  var level = dsLevel();
  var c = document.getElementById("quiz-content");
  c.innerHTML = '<div class="audio-player"><div class="replay-chances" id="ds-audio-controls"></div>' +
    '<button class="play-btn" id="ds-play">&#9654; Play Story</button>' +
    '<p id="ds-audio-status" style="color:#c0392b;margin-top:15px"></p>' +
    '<button class="btn btn-primary hidden" id="ds-ready">I\'m ready for questions</button></div>';
  document.getElementById("ds-next").disabled = true;
  document.getElementById("ds-play").onclick = function () { dsDoPlay(); };
  document.getElementById("ds-ready").onclick = function () {
    ds.audioPhase = false; ds.qIndex = 0; dsRenderQuestion();
  };
  var url = ds.audioUrls[dsAudioBase(level)];
  if (!url) {
    document.getElementById("ds-audio-status").textContent = "Audio is not available for this story yet. Tell your teacher.";
    document.getElementById("ds-ready").classList.remove("hidden");
    dsRenderAudioControls();
    return;
  }
  ds.audioPlayer = new Audio(url);
  ds.audioPlayer.onended = function () { document.getElementById("ds-ready").classList.remove("hidden"); };
  ds.audioPlayer.onerror = function () {
    document.getElementById("ds-audio-status").textContent = "Audio could not play. Tell your teacher.";
    document.getElementById("ds-ready").classList.remove("hidden");
  };
  dsRenderAudioControls();
}

function dsRenderAudioControls() {
  var box = document.getElementById("ds-audio-controls");
  var playBtn = document.getElementById("ds-play");
  if (!box) return;
  if (playBtn) playBtn.disabled = (ds.playsUsed > 0);
  var speakerCount = (ds.playsUsed === 0) ? 2 : (3 - ds.playsUsed);
  var html = "";
  for (var i = 0; i < speakerCount; i++) html += '<span onclick="dsDoPlay()">&#128266;</span>';
  box.innerHTML = html;
}

function dsDoPlay() {
  if (ds.playsUsed >= 3) return;
  var ap = ds.audioPlayer;
  if (!ap) return;
  if (!ap.paused && !ap.ended) return;
  ds.playsUsed++;
  dsRenderAudioControls();
  ap.currentTime = 0;
  ap.play();
}

function dsFmt(q) {
  var s = q.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return s.replace(/\*\*(.+?)\*\*/g, "<strong><em>$1</em></strong>");
}
function dsCleanQuestion(q) { return q.replace(/^\d+\.\s*/, ""); }

function dsSpeak(t) {
  if (!window.speechSynthesis) return;
  var u = new SpeechSynthesisUtterance(t); u.rate = 0.9;
  window.speechSynthesis.speak(u);
}
function dsSpeakChunks(chunks) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  chunks.forEach(function (t) {
    var u = new SpeechSynthesisUtterance(t); u.rate = 0.9;
    window.speechSynthesis.speak(u);
  });
}

function dsRenderQuestion() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  var level = dsLevel();
  var q = level.questions[ds.qIndex];
  dsUpdateProgress();
  var c = document.getElementById("quiz-content");
  c.innerHTML = "";

  if (ds.subject === "reading_comp") {
    var p = document.createElement("div"); p.className = "passage-container"; p.textContent = level.passage; c.appendChild(p);
    var tts = document.createElement("button"); tts.className = "tts-btn"; tts.textContent = "\u{1F50A} Read Passage Aloud";
    tts.onclick = function () { dsSpeak(level.passage); }; c.appendChild(tts);
  }

  if (ds.subject === "listening_comp") {
    ds.qReplays = 0;
    var replay = document.createElement("div"); replay.className = "replay-chances"; replay.id = "ds-q-replay";
    var rh = "";
    for (var i = 0; i < 3; i++) rh += '<span onclick="dsReplayQuestion()">&#128266;</span>';
    replay.innerHTML = rh; c.appendChild(replay);
    var lo = document.createElement("div"); lo.className = "listening-options";
    q.opts.forEach(function (opt, idx) {
      var b = document.createElement("button"); b.className = "listening-btn"; b.textContent = idx + 1;
      b.onclick = function () { dsSelect(idx, b); }; lo.appendChild(b);
    });
    c.appendChild(lo);
    var nums = ["One.", "Two.", "Three.", "Four.", "Five."];
    ds.chunks = [dsCleanQuestion(q.q)];
    for (var x = 0; x < q.opts.length; x++) { ds.chunks.push(nums[x]); ds.chunks.push(q.opts[x]); }
    setTimeout(function () { dsSpeakChunks(ds.chunks); }, 400);
  } else {
    var qt = document.createElement("div"); qt.className = "question-text"; qt.innerHTML = dsFmt(q.q); c.appendChild(qt);
    if (ds.subject === "reading_vocab") {
      var vt = document.createElement("button"); vt.className = "tts-btn"; vt.textContent = "\u{1F50A} Read Aloud";
      vt.onclick = function () { dsSpeak(dsCleanQuestion(q.q) + " " + q.opts.join(". ") + "."); }; c.appendChild(vt);
    }
    var od = document.createElement("div"); od.className = "options";
    q.opts.forEach(function (opt, idx) {
      var b = document.createElement("button"); b.className = "option-btn"; b.textContent = opt;
      b.onclick = function () { dsSelect(idx, b); }; od.appendChild(b);
    });
    c.appendChild(od);
  }
  document.getElementById("ds-next").disabled = true;
  ds.selected = null;
}

function dsReplayQuestion() {
  if (ds.qReplays >= 3) return;
  ds.qReplays++;
  var box = document.getElementById("ds-q-replay");
  if (box) {
    var rh = "";
    for (var i = 0; i < 3 - ds.qReplays; i++) rh += '<span onclick="dsReplayQuestion()">&#128266;</span>';
    box.innerHTML = rh;
  }
  dsSpeakChunks(ds.chunks);
}

function dsSelect(i, btn) {
  var cls = (ds.subject === "listening_comp") ? ".listening-btn" : ".option-btn";
  document.querySelectorAll(cls).forEach(function (b) { b.classList.remove("selected"); });
  btn.classList.add("selected");
  ds.selected = i;
  document.getElementById("ds-next").disabled = false;
}

function dsNext() {
  var level = dsLevel();
  var q = level.questions[ds.qIndex];
  if (ds.selected === q.ans) ds.score++;
  ds.qIndex++;
  if (ds.qIndex < level.questions.length) { dsRenderQuestion(); }
  else {
    ds.histNamed.push(level.name + ": " + ds.score + "/" + level.questions.length);
    ds.histNeutral.push(dsUnitWord() + " " + (ds.levelIndex + 1) + ": " + ds.score + "/" + level.questions.length);
    dsHandleLevel();
  }
}

function dsHandleLevel() {
  var level = dsLevel();
  var total = level.questions.length;
  var moveUp = false, stop = false;
  if (total === 5) { if (ds.score >= 4) moveUp = true; else if (ds.score === 3) stop = true; }
  else if (total === 4) { if (ds.score === 4) moveUp = true; else if (ds.score === 3) stop = true; }
  else if (total === 2) { if (ds.score === 2) moveUp = true; else if (ds.score === 1) stop = true; }
  if (moveUp) {
    ds.passedLower = true;
    if (ds.levelIndex < dsLevels().length - 1) {
      ds.levelIndex++;
      alert("Great job! Let's try another " + dsSubjectNoun() + ".");
      dsLoadLevel();
    } else dsShowResults(level.ge + 0.5);
  } else if (stop) {
    dsShowResults(level.ge);
  } else {
    if (ds.passedLower) { dsShowResults(dsLevels()[ds.levelIndex - 1].ge); }
    else if (ds.levelIndex > 0) {
      ds.levelIndex--;
      alert("Let's try another " + dsSubjectNoun() + ".");
      dsLoadLevel();
    } else dsShowResults(level.ge - 0.5);
  }
}

// ── results + filing ────────────────────────────────────────────────────────
function dsFmtTime(d) { return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
function dsCompactDur(ms) {
  var tot = Math.round(ms / 1000); var m = Math.floor(tot / 60); var s = tot % 60;
  return m + "m " + s + "s";
}

function dsShowResults(ge) {
  ds.tEnd = new Date();
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  dsShow("results-screen");
  document.getElementById("ds-ge").textContent = "GE " + ge;
  document.getElementById("ds-time").textContent =
    "Started " + dsFmtTime(ds.tStart) + " · Finished " + dsFmtTime(ds.tEnd) + " · " + dsCompactDur(ds.tEnd - ds.tStart);
  var hl = document.getElementById("ds-history");
  hl.innerHTML = "";
  ds.histNeutral.forEach(function (item) {
    var li = document.createElement("li"); li.textContent = item; hl.appendChild(li);
  });
  dsSubmit(ge);
}

async function dsSubmit(ge) {
  if (ds.submitted) return;
  ds.submitted = true;
  var note = document.getElementById("ds-note");
  note.textContent = "Sending your score...";
  var r = await DS_SB.rpc("diag_submit", {
    p_code: ds.code,
    p_final_ge: ge,
    p_session_history: ds.histNamed,
    p_duration_ms: (ds.tEnd - ds.tStart),
    p_started_at: ds.tStart.toISOString(),
    p_finished_at: ds.tEnd.toISOString(),
    p_start_level_name: ds.startLevelName
  });
  var d = r.data || {};
  if (r.error || d.error) {
    note.textContent = "Your score could not be sent (" + ((d && d.error) || (r.error && r.error.message) || "connection") + "). Tell your teacher so they can record it by hand.";
  } else {
    note.textContent = "Done! Your teacher can see this score on your profile now.";
  }
}

window.addEventListener("load", function () {
  if (typeof SUPA_URL === "undefined" || typeof DB_DIAG === "undefined") {
    dsMsg("This page is missing its configuration. Tell your teacher.");
    return;
  }
  document.getElementById("ds-begin").onclick = dsBegin;
  document.getElementById("ds-code").addEventListener("keydown", function (e) {
    if (e.key === "Enter") dsBegin();
  });
  document.getElementById("ds-next").onclick = dsNext;
});
