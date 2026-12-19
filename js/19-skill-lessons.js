// js/19-skill-lessons.js
// Skill Builder Lesson: context clues, main idea, sequencing.
// v2026-12-18l: syntax fix on the Main Idea key line (missing closing brace).
// Two print modes: clean student copy, full teacher copy.

var _skillPassages = [];
var _skillUsageSet = new Set();
var _skillLoadError = "";
var NL = String.fromCharCode(10);
var NL_REGEX = new RegExp(NL + "+");

// ── DB ──────────────────────────────────────────────────────────────────────

async function loadSkillPassages() {
  if (_skillPassages.length) return _skillPassages;
  _skillLoadError = "";
  try {
    const r = await sb.from("skill_instruction_passages")
      .select("*")
      .order("grade_band", { ascending: true })
      .order("passage_id", { ascending: true });
    if (r.error) {
      _skillLoadError = r.error.message || String(r.error);
      _skillPassages = [];
      return _skillPassages;
    }
    _skillPassages = r.data || [];
    if (!_skillPassages.length) _skillLoadError = "Table exists but contains 0 rows.";
  } catch (e) {
    _skillPassages = [];
    _skillLoadError = (e && e.message) || String(e);
  }
  return _skillPassages;
}

async function loadStudentSkillUsage(studentId) {
  _skillUsageSet = new Set();
  if (!studentId) return _skillUsageSet;
  try {
    const r = await sb.from("student_skill_usage")
      .select("passage_id")
      .eq("student_id", studentId);
    if (r.error) { _skillLoadError = r.error.message || String(r.error); }
    (r.data || []).forEach(function (row) { _skillUsageSet.add(row.passage_id); });
  } catch (e) { /* table may not exist yet */ }
  return _skillUsageSet;
}

async function markSkillPassageUsed(studentId, passageId, note) {
  const payload = {
    student_id: studentId,
    passage_id: passageId,
    used_at: new Date().toISOString(),
    teacher_note: (note || "").trim() || null
  };
  const r = await sb.from("student_skill_usage")
    .upsert(payload, { onConflict: "student_id,passage_id" });
  if (r.error) throw new Error(r.error.message || String(r.error));
  _skillUsageSet.add(passageId);
  return true;
}

// ── Entry points ────────────────────────────────────────────────────────────

function openSkillLessonForStudent(studentId) {
  openSkillBuilderPicker(studentId);
}

async function openSkillBuilderPicker(studentIdOrNull) {
  injectSkillCSS();
  await loadSkillPassages();
  if (!_skillPassages.length) {
    openModal(
      '<h3>Skill Builder</h3>' +
      '<div class="hint">No skill passages loaded.' +
      (_skillLoadError ? '<div style="margin-top:8px;font-size:12px;color:#8a6d1e">Database says: ' + esc(_skillLoadError) + '</div>' : '') +
      '<div style="margin-top:8px;font-size:12px;color:#8a6d1e">If the SQL editor shows 24 rows but the app shows this, Row Level Security is blocking reads — run the RLS policy script.</div></div>' +
      '<div class="actions"><button class="btn" id="sk_close">Close</button></div>'
    );
    document.getElementById("sk_close").onclick = closeModal;
    return;
  }
  if (studentIdOrNull) {
    await loadStudentSkillUsage(studentIdOrNull);
    renderSkillStage(studentIdOrNull, null, null);
  } else {
    renderSkillStudentPicker();
  }
}

// ── Stage 1: student picker (sidebar entry) ─────────────────────────────────

function renderSkillStudentPicker() {
  let list = ((typeof students !== "undefined" ? students : []) || []).slice();
  if (typeof curStudent !== "undefined" && curStudent && !list.some(function (s) { return s.id === curStudent.id; })) {
    list.unshift(curStudent);
  }
  let rows = "";
  if (!list.length) {
    rows = '<div class="hint" style="margin:10px 0">No students on your caseload yet.</div>';
  } else {
    list.forEach(function (s) {
      rows += '<div class="sk-student-row" data-sid="' + s.id + '">' +
        '<div class="who"><span class="av">' + initials(s.first_name, s.last_name) + '</span></div>' +
        '<div><div style="font-weight:600">' + esc(s.first_name) + " " + esc(s.last_name) + '</div>' +
        '<div class="sub" style="font-size:12px;color:#6b7280">Gr ' + esc(s.grade === 0 ? 'K' : s.grade || "-") +
        ' · ' + esc(s.eligibility || "-") + '</div></div></div>';
    });
  }
  openModal(
    '<h3>Skill Builder Lesson</h3>' +
    '<div class="ctx">Pick a student to begin.</div>' +
    '<div class="sk-student-list" style="max-height:380px;overflow-y:auto;margin:12px 0">' + rows + '</div>' +
    '<div class="actions"><button class="btn" id="sk_cancel">Cancel</button></div>'
  );
  document.getElementById("sk_cancel").onclick = closeModal;
  document.querySelectorAll(".sk-student-row").forEach(function (el) {
    el.onclick = async function () {
      const sid = el.getAttribute("data-sid");
      await loadStudentSkillUsage(sid);
      renderSkillStage(sid, null, null);
    };
  });
}

// ── Stage 2: skill → grade → passage ────────────────────────────────────────

function renderSkillStage(studentId, skill, grade) {
  const st = findStudent(studentId);
  if (!st) { closeModal(); return; }

  const skills = [
    { key: "Context Clues", icon: "&#128269;", sub: "Figure out new words from nearby text" },
    { key: "Main Idea",     icon: "&#127919;", sub: "Find the central point and its details" },
    { key: "Sequencing",    icon: "&#128256;", sub: "Put steps or events in order" }
  ];
  const cards = skills.map(function (s) {
    const active = (skill === s.key) ? ' sk-active' : '';
    return '<div class="sk-skill-card' + active + '" data-skill="' + s.key + '">' +
      '<div class="sk-skill-icon">' + s.icon + '</div>' +
      '<div><div class="sk-skill-title">' + s.key + '</div>' +
      '<div class="sk-skill-sub">' + s.sub + '</div></div></div>';
  }).join("");

  let gradeHtml = "";
  if (skill) {
    const availBands = gradeBandsForSkill(skill);
    if (!availBands.length) {
      gradeHtml = '<div class="hint" style="margin-top:10px">No passages are loaded for this skill yet.</div>';
    } else {
      const opts = ['<option value="">Pick a grade band...</option>']
        .concat(availBands.map(function (b) {
          const sel = (grade === b) ? " selected" : "";
          return '<option value="' + b + '"' + sel + '>Grade ' + b + '</option>';
        }));
      gradeHtml = '<div class="field" style="margin-top:12px"><label>Grade band</label>' +
        '<select id="sk_grade">' + opts.join("") + '</select></div>';
    }
  }

  let listHtml = "";
  if (skill && grade) {
    const list = passagesFor(studentId, skill, grade);
    if (!list.length) {
      listHtml = '<div class="hint" style="margin-top:10px">No passages for Grade ' + grade + ' ' + skill + '.</div>';
    } else {
      listHtml = '<div class="sk-passage-list" style="margin-top:14px">';
      list.forEach(function (p) {
        const used = _skillUsageSet.has(p.id);
        const cls = used ? "sk-passage-row sk-used" : "sk-passage-row";
        const badge = used
          ? '<span class="pill grey" style="font-size:11px">✓ already done</span>'
          : '<span class="pill teal" style="font-size:11px">GE ' + Number(p.fk_score).toFixed(1) + ' · ' + p.word_count + ' words</span>';
        listHtml += '<div class="' + cls + '" data-pid="' + p.id + '">' +
          '<div><div class="sk-p-title">' + esc(p.title) + '</div>' +
          '<div class="sk-p-sub">' + badge + '</div></div>' +
          (used ? '' : '<div class="sk-arrow">→</div>') +
          '</div>';
      });
      listHtml += '</div>';
    }
  }

  openModal(
    '<div class="cp-wizard-root">' +
      '<h3>Skill Builder · ' + esc(st.first_name) + ' ' + esc(st.last_name) + '</h3>' +
      '<div class="ctx">Pick a skill, then a grade band, then a passage. Passages already used by this student are grayed out.</div>' +
      '<div class="cp-scroll">' +
        '<div class="sk-skill-grid">' + cards + '</div>' +
        gradeHtml +
        listHtml +
      '</div>' +
      '<div class="actions"><button class="btn" id="sk_back">Close</button></div>' +
    '</div>'
  );

  document.getElementById("sk_back").onclick = function () {
    closeModal();
    if (typeof renderProfile === "function" && typeof curStudent !== "undefined" && curStudent && curStudent.id === studentId) {
      renderProfile();
    }
  };

  document.querySelectorAll(".sk-skill-card").forEach(function (el) {
    el.onclick = function () { renderSkillStage(studentId, el.getAttribute("data-skill"), null); };
  });

  const gsel = document.getElementById("sk_grade");
  if (gsel) gsel.onchange = function () {
    const v = gsel.value;
    renderSkillStage(studentId, skill, v ? Number(v) : null);
  };

  // Event delegation: one listener on the modal catches every passage row,
  // no matter when or how the rows were drawn. Silence is no longer possible.
  var box = document.getElementById("modalBox");
  if (box) {
    box.onclick = function (e) {
      var t = e.target;
      var row = t.closest ? t.closest(".sk-passage-row") : null;
      if (!row || row.classList.contains("sk-used")) return;
      var pid = row.getAttribute("data-pid");
      var passage = null;
      for (var i = 0; i < _skillPassages.length; i++) {
        if (_skillPassages[i].id === pid) { passage = _skillPassages[i]; break; }
      }
      if (!passage) { alert("Debug: could not find passage id " + pid); return; }
      console.log("SK open lesson:", pid, passage.title);
      renderSkillLesson(studentId, passage);
    };
  }
}

function findStudent(sid) {
  const list = (typeof students !== "undefined" ? students : []) || [];
  for (let i = 0; i < list.length; i++) if (list[i].id === sid) return list[i];
  if (typeof curStudent !== "undefined" && curStudent && curStudent.id === sid) return curStudent;
  return null;
}

function gradeBandsForSkill(skill) {
  const set = {};
  _skillPassages.forEach(function (p) { if (p.skill === skill) set[p.grade_band] = true; });
  return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
}

function passagesFor(studentId, skill, grade) {
  return _skillPassages.filter(function (p) {
    return p.skill === skill && Number(p.grade_band) === Number(grade);
  });
}

// ── Stage 3: lesson screen (with the "I Do" and "We Do"!) ──────────────────

function renderSkillLesson(studentId, p) {
  const st = findStudent(studentId);
  if (!st) { closeModal(); return; }
  console.log("SK render lesson:", p.title, "script:", !!p.teacher_script, "example:", !!p.example_passage);

  const bodyPara = p.body.split(NL_REGEX).map(function (line) {
    const t = line.trim();
    return t ? '<p>' + esc(t) + '</p>' : '';
  }).join("");

  const keyHtml = buildTeacherKey(p);

  let introHtml = '';
  if (p.teacher_script) {
    introHtml += '<div class="sk-ido-box">';
    introHtml += '<div class="sk-ido-title">&#128161; I Do: Teacher Script</div>';
    introHtml += '<div class="sk-ido-text">' + esc(p.teacher_script) + '</div>';
    introHtml += '</div>';
  }
  if (p.example_passage) {
    introHtml += '<div class="sk-wedo-box">';
    introHtml += '<div class="sk-wedo-title">&#129309; We Do: Let us look at an example</div>' +
    '<div class="sk-wedo-text">' + esc(p.example_passage) + '</div>';
    introHtml += '</div>';
  }

  openModal(
    '<div class="cp-wizard-root sk-lesson-root">' +
      '<div class="sk-lesson-header">' +
        '<div><div class="sk-lesson-eyebrow">' + esc(p.skill) + ' · Grade ' + esc(p.grade_band) + ' · GE ' + Number(p.fk_score).toFixed(1) + '</div>' +
        '<h3 style="margin:2px 0">' + esc(p.title) + '</h3>' +
        '<div class="ctx">For ' + esc(st.first_name) + ' ' + esc(st.last_name) + ' · ' + p.word_count + ' words · ' + p.sentence_count + ' sentences</div></div>' +
      '</div>' +
      '<div class="cp-scroll">' +
        introHtml +
        '<h4 style="margin:18px 0 10px;color:#1c4d40;font-size:16px">&#9997; You Do: Read the passage</h4>' +
        '<div class="sk-lesson-passage">' + bodyPara + '</div>' +
        '<div class="sk-key-toggle" style="margin-top:16px">' +
          '<label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-weight:600">' +
            '<input type="checkbox" id="sk_showkey">' +
            '<span>Show Teacher Key / Answers</span>' +
          '</label>' +
          '<div class="sub" style="font-size:12px;color:#6b7280;margin-left:26px">Student copies hide the script and answers. The teacher copy includes both.</div>' +
        '</div>' +
        '<div class="sk-teacher-key" id="sk_keybox" style="display:none">' + keyHtml + '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn" id="sk_back2">← Back</button>' +
        '<button class="btn" id="sk_print_student">Print student copy</button>' +
        '<button class="btn" id="sk_print_teacher">Print teacher copy</button>' +
        '<button class="btn primary" id="sk_done">Mark Complete</button>' +
      '</div>' +
    '</div>'
  );

  document.getElementById("sk_showkey").onchange = function () {
    document.getElementById("sk_keybox").style.display = this.checked ? "block" : "none";
  };
  document.getElementById("sk_back2").onclick = function () {
    renderSkillStage(studentId, p.skill, Number(p.grade_band));
  };
  document.getElementById("sk_print_student").onclick = function () {
    printSkillLesson(st, p, "student");
  };
  document.getElementById("sk_print_teacher").onclick = function () {
    printSkillLesson(st, p, "teacher");
  };
  document.getElementById("sk_done").onclick = function () {
    openCompleteModal(studentId, p);
  };
}

function buildTeacherKey(p) {
  if (p.skill === "Context Clues") {
    const words = (p.target_words || "").split(",").map(function (w) { return w.trim(); }).filter(Boolean);
    const cluesRaw = (p.target_word_clues || "").split("|");
    const clues = {};
    cluesRaw.forEach(function (c) {
      const i = c.indexOf(":");
      if (i > 0) clues[c.slice(0, i).trim().toLowerCase()] = c.slice(i + 1).trim();
    });
    let rows = words.map(function (w) {
      const clue = clues[w.toLowerCase()] || "(clue in passage)";
      return '<div class="sk-key-row"><div class="sk-key-word">' + esc(w) + '</div>' +
        '<div class="sk-key-clue">' + esc(clue) + '</div></div>';
    }).join("");
    return '<div class="sk-key-head">Target words &amp; clues</div>' + rows;
  }
  if (p.skill === "Main Idea") {
    const details = (p.teacher_notes || "").replace(/^Supporting details:\s*/i, "").split(";").map(function (s) { return s.trim(); }).filter(Boolean);
    const detHtml = details.length
      ? '<ul class="sk-key-details">' + details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join("") + '</ul>'
      : '';
    return '<div class="sk-key-head">Main idea (' + esc(p.main_idea_type || "implied") + ')</div>' +
      '<div class="sk-key-main">' + esc(p.main_idea || "—") + '</div>' + detHtml;
  }
  if (p.skill === "Sequencing") {
    const steps = (p.sequence_steps || "").split(/\d+\.\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
    const stepsHtml = steps.length
      ? '<ol class="sk-key-steps">' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>'
      : '<div class="hint">No step key stored.</div>';
    const note = (p.teacher_notes || "") ? '<div class="sub" style="margin-top:6px;font-size:12px;color:#6b7280">' + esc(p.teacher_notes) + '</div>' : '';
    return '<div class="sk-key-head">Step key</div>' + stepsHtml + note;
  }
  return '<div class="hint">No teacher key stored for this passage.</div>';
}

function openCompleteModal(studentId, p) {
  openModal(
    '<h3>Mark lesson complete?</h3>' +
    '<div class="ctx">This will gray out <b>' + esc(p.title) + '</b> for this student going forward.</div>' +
    '<div class="field" style="margin-top:10px"><label>Observation note (optional)</label>' +
    '<textarea id="sk_note" rows="3" placeholder="e.g. needed prompting on the second clue word; nailed the sequence on first try"></textarea></div>' +
    '<div class="err" id="sk_err" style="min-height:16px;color:#d9534f;font-size:13px"></div>' +
    '<div class="actions"><button class="btn" id="sk_ccancel">Cancel</button>' +
    '<button class="btn primary" id="sk_cconfirm">Confirm</button></div>'
  );
  document.getElementById("sk_ccancel").onclick = function () {
    renderSkillLesson(studentId, p);
  };
  document.getElementById("sk_cconfirm").onclick = async function () {
    const btn = document.getElementById("sk_cconfirm");
    const err = document.getElementById("sk_err");
    btn.disabled = true; btn.textContent = "Saving..."; err.textContent = "";
    try {
      const note = (document.getElementById("sk_note").value || "").trim();
      await markSkillPassageUsed(studentId, p.id, note);
      closeModal();
      renderSkillStage(studentId, p.skill, Number(p.grade_band));
      if (typeof renderProfile === "function" && typeof curStudent !== "undefined" && curStudent && curStudent.id === studentId) {
        renderProfile();
      }
    } catch (e) {
      btn.disabled = false; btn.textContent = "Confirm";
      err.textContent = (e && e.message) || "Could not save. Try again.";
    }
  };
}

// ── Print handouts: student copy (clean) and teacher copy (full) ────────────

function printSkillLesson(student, p, mode) {
  const el = document.getElementById("reportPrint");
  if (!el) { alert("Print area not available."); return; }
  const isTeacher = (mode === "teacher");

  const bodyPara = p.body.split(NL_REGEX).map(function (line) {
    const t = line.trim();
    return t ? '<p>' + esc(t) + '</p>' : '';
  }).join("");

  let banner = '';
  if (isTeacher) {
    banner = '<div class="sk-print-banner">Teacher copy: includes script and answer key. Not for student distribution.</div>';
  }

  let printIntro = '';
  if (isTeacher) {
    if (p.teacher_script) {
      printIntro += '<div class="sk-print-ido"><strong>I Do (Teacher Script):</strong> ' + esc(p.teacher_script) + '</div>';
    }
    if (p.example_passage) {
      printIntro += '<div class="sk-print-wedo"><strong>We Do (Example):</strong> ' + esc(p.example_passage) + '</div>';
    }
  }

  let taskLine = '';
  if (!isTeacher) {
    if (p.skill === "Context Clues") {
      taskLine = '<div class="sk-print-task">Read the passage. When you meet a new word, look at the words around it for clues. Then write what the word means.</div>';
    } else if (p.skill === "Main Idea") {
      taskLine = '<div class="sk-print-task">Read the passage. Then write the main idea in one sentence.</div>';
    } else {
      taskLine = '<div class="sk-print-task">Read the passage. Then number the events in the order they really happen.</div>';
    }
  }

  let keyHtml = '';
  if (isTeacher) {
    keyHtml = '<div class="sk-print-key"><div class="sk-print-key-head">Teacher answer key</div>' + buildTeacherKey(p) + '</div>';
  }

  el.innerHTML =
    '<div class="sk-print-wrap">' +
      banner +
      '<div class="sk-print-head">' +
        '<div class="sk-print-brand">CBMPilot · Skill Builder Lesson</div>' +
        '<div class="sk-print-student">Student: ' + esc(student.first_name) + ' ' + esc(student.last_name) +
        ' · Grade ' + esc(student.grade === 0 ? 'K' : student.grade || "-") + '</div>' +
      '</div>' +
      '<h1>' + esc(p.title) + '</h1>' +
      '<div class="sk-print-meta">' + esc(p.skill) + ' · Grade ' + esc(p.grade_band) +
      (isTeacher ? ' · GE ' + Number(p.fk_score).toFixed(1) : '') + ' · ' + p.word_count + ' words</div>' +
      printIntro +
      taskLine +
      '<h2 style="font-size:16px;margin-top:20px;border-bottom:1px solid #ccc;padding-bottom:4px">You Do: Read the passage</h2>' +
      '<div class="sk-print-body">' + bodyPara + '</div>' +
      keyHtml +
      '<div class="sk-print-foot">Date: ____________' + (isTeacher ? ' &nbsp;&nbsp; Teacher: ____________________________' : '') + '</div>' +
    '</div>';
  window.print();
  setTimeout(function () { el.innerHTML = ""; }, 600);
}

// ── CSS (injected once) ─────────────────────────────────────────────────────

function injectSkillCSS() {
  if (document.getElementById("sk-styles")) return;
  const s = document.createElement("style");
  s.id = "sk-styles";
  s.textContent = [
    ".sk-skill-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:6px}",
    ".sk-skill-card{display:flex;gap:12px;align-items:flex-start;background:#f7f9fb;border:1px solid #e5e9ef;border-radius:10px;padding:14px;cursor:pointer;transition:all .15s}",
    ".sk-skill-card:hover{border-color:#1c7a5a;background:#f0f7f4}",
    ".sk-skill-card.sk-active{border-color:#1c7a5a;background:#e3f1ea;box-shadow:0 0 0 2px rgba(28,122,90,.15)}",
    ".sk-skill-icon{font-size:22px;line-height:1}",
    ".sk-skill-title{font-weight:700;color:#1c4d40;font-size:14px}",
    ".sk-skill-sub{font-size:12px;color:#6b7280;line-height:1.4;margin-top:2px}",
    ".sk-passage-list{display:flex;flex-direction:column;gap:6px}",
    ".sk-passage-row{display:flex;justify-content:space-between;align-items:center;background:#fff;border:1px solid #e5e9ef;border-radius:8px;padding:12px 14px;cursor:pointer;transition:all .12s}",
    ".sk-passage-row:not(.sk-used):hover{border-color:#1c7a5a;background:#f0f7f4}",
    ".sk-passage-row.sk-used{background:#f3f4f6;opacity:.65;cursor:not-allowed}",
    ".sk-passage-row.sk-used .sk-p-title{text-decoration:line-through;color:#8a8272}",
    ".sk-p-title{font-weight:600;color:#1c4d40;font-size:14px}",
    ".sk-p-sub{font-size:12px;color:#6b7280;margin-top:2px}",
    ".sk-arrow{color:#1c7a5a;font-weight:700;font-size:16px}",
    ".sk-lesson-root{max-width:780px}",
    ".sk-lesson-header{border-bottom:1px solid #e5e9ef;padding-bottom:12px;margin-bottom:10px}",
    ".sk-lesson-eyebrow{font-size:11px;font-weight:700;letter-spacing:.8px;color:#1c7a5a;text-transform:uppercase}",
    ".sk-ido-box{background:#eef5fb;border:1px solid #cfe0f2;border-left:5px solid #2f6fb0;border-radius:8px;padding:16px;margin-bottom:14px}",
    ".sk-ido-title{font-weight:800;color:#2f6fb0;font-size:14px;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px}",
    ".sk-ido-text{color:#1f3a52;font-size:15px;line-height:1.6}",
    ".sk-wedo-box{background:#fbf0d8;border:1px solid #f0dca8;border-left:5px solid #e0861e;border-radius:8px;padding:16px;margin-bottom:20px}",
    ".sk-wedo-title{font-weight:800;color:#b07a1e;font-size:14px;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px}",
    ".sk-wedo-text{color:#4a3208;font-size:15px;line-height:1.6;font-style:italic}",
    ".sk-lesson-passage{background:#fafbfc;border:1px solid #e5e9ef;border-radius:10px;padding:22px 26px;font-size:16px;line-height:1.75;color:#1f2937}",
    ".sk-lesson-passage p{margin:0 0 14px}",
    ".sk-lesson-passage p:last-child{margin-bottom:0}",
    ".sk-teacher-key{margin-top:12px;background:#fffaf0;border:1px dashed #e9c67a;border-radius:10px;padding:16px 18px}",
    ".sk-key-head{font-weight:700;color:#7a5a1e;font-size:13px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px}",
    ".sk-key-row{display:flex;gap:14px;padding:6px 0;border-bottom:1px dashed #f0dca8}",
    ".sk-key-row:last-child{border-bottom:0}",
    ".sk-key-word{font-weight:700;color:#1c4d40;min-width:140px}",
    ".sk-key-clue{color:#374151;font-size:14px}",
    ".sk-key-main{background:#fff;padding:10px 12px;border-left:3px solid #1c7a5a;color:#1c4d40;font-style:italic;border-radius:0 6px 6px 0}",
    ".sk-key-details{margin:10px 0 0;padding-left:20px;color:#374151;font-size:14px}",
    ".sk-key-details li{margin:3px 0}",
    ".sk-key-steps{margin:6px 0 0;padding-left:22px;color:#374151;font-size:14px}",
    ".sk-key-steps li{margin:4px 0}",
    ".sk-student-list{display:flex;flex-direction:column;gap:6px}",
    ".sk-student-row{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #e5e9ef;border-radius:8px;padding:10px 14px;cursor:pointer;transition:all .12s}",
    ".sk-student-row:hover{border-color:#1c7a5a;background:#f0f7f4}",
    "@media print{",
    "body *{visibility:hidden}",
    "#reportPrint, #reportPrint *{visibility:visible}",
    "#reportPrint{position:absolute;left:0;top:0;width:100%;padding:24px}",
    ".sk-print-wrap{max-width:720px;margin:0 auto;font-family:Georgia,serif;color:#000}",
    ".sk-print-banner{border:2px solid #000;padding:6px 10px;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;text-align:center;font-family:Arial,sans-serif}",
    ".sk-print-head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:14px}",
    ".sk-print-brand{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#555}",
    ".sk-print-student{font-size:12px;color:#333;text-align:right}",
    ".sk-print-wrap h1{font-size:22px;margin:4px 0 2px;color:#000}",
    ".sk-print-meta{font-size:11px;color:#555;margin-bottom:14px;padding-bottom:8px;border-bottom:1px solid #ccc}",
    ".sk-print-ido{background:#f0f7f4;border:1px solid #999;padding:12px;margin-bottom:12px;font-size:13px;line-height:1.5}",
    ".sk-print-wedo{background:#fdf1dc;border:1px solid #999;padding:12px;margin-bottom:18px;font-size:13px;line-height:1.5;font-style:italic}",
    ".sk-print-task{border:1px solid #999;padding:10px 12px;font-size:13px;margin-bottom:14px;background:#fff}",
    ".sk-print-key{margin-top:18px;border:2px dashed #000;padding:12px 14px;font-size:13px}",
    ".sk-print-key-head{font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:1px;margin-bottom:8px}",
    ".sk-print-body{font-size:13px;line-height:1.65}",
    ".sk-print-body p{margin:0 0 10px}",
    ".sk-print-foot{margin-top:28px;font-size:12px;color:#333;border-top:1px solid #ccc;padding-top:10px}",
    "}"
  ].join("");
  document.head.appendChild(s);
}
