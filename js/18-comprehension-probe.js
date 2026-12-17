// js/18-comprehension-probe.js
// Comprehension probe wizard: teacher picks passage, curates an AI question pool
// (select 5 of 8, rewrite, edit, or add manual), then mints a student PIN.
// Drafts auto-save to localStorage per goal and survive navigation/refresh/close.
//
// v2026-12-17b:
//   - PIN checkbox: block label + inline-flex span (stylesheet can no longer detach it)
//   - No auto-popup; draft surfaces as amber chip on student page
//   - Resume / Start Over / Cancel modal; Cancel closes without deleting
//   - Start Over and Discard confirm before destroying work

var COMP_GEN_FN = SUPA_URL + '/functions/v1/generate-questions';
var COMP_FINAL_FN = SUPA_URL + '/functions/v1/finalize-probe';
var CP_DRAFT_DAYS = 7;
var cpState = { goalId: null, passages: [], passage: null, passageId: null, focus: '', requirePinResume: true, pool: [], step: 1 };

function cpDraftKey(goalId) { return 'cbmp_cp_draft_' + goalId; }

function cpLoadDraft(goalId) {
  try {
    const raw = localStorage.getItem(cpDraftKey(goalId));
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || d.v !== 1) return null;
    const age = Date.now() - new Date(d.saved_at).getTime();
    if (isNaN(age) || age > CP_DRAFT_DAYS * 24 * 60 * 60 * 1000) { localStorage.removeItem(cpDraftKey(goalId)); return null; }
    return d;
  } catch (e) { return null; }
}

function cpSave() {
  if (!cpState.goalId) return;
  try {
    localStorage.setItem(cpDraftKey(cpState.goalId), JSON.stringify({ v: 1, saved_at: new Date().toISOString(), step: cpState.step, passageId: cpState.passageId || null, focus: cpState.focus || '', requirePinResume: cpState.requirePinResume !== false, pool: cpState.pool || [] }));
  } catch (e) {}
}

function cpClearDraft() {
  if (!cpState.goalId) return;
  try { localStorage.removeItem(cpDraftKey(cpState.goalId)); } catch (e) {}
}

function openComprehensionProbeModal(goalId) {
  const g = curGoals.find(function (x) { return x.id === goalId; });
  if (!g) { location.hash = "#/student/" + curStudent.id; return; }
  const draft = cpLoadDraft(goalId);
  if (draft) { showResumePrompt(goalId, draft); return; }
  cpState = { goalId: goalId, passages: [], passage: null, passageId: null, focus: g.question_types || '', requirePinResume: true, pool: [], step: 1 };
  renderCpStep1();
}

function showResumePrompt(goalId, draft) {
  const g = curGoals.find(function (x) { return x.id === goalId; });
  const when = new Date(draft.saved_at);
  const sel = (draft.pool || []).filter(function (q) { return q.selected; }).length;
  openModal(
    '<h3>Unfinished probe found</h3>' +
    '<div class="ctx">For ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; saved ' + esc(when.toLocaleString()) + '</div>' +
    '<div class="hint">Step ' + Number(draft.step || 1) + ' of 3 &middot; ' + sel + ' of 5 questions selected. Resume where you left off, or start over.</div>' +
    '<div class="actions" style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">' +
      '<button class="btn" id="cp_cancel">Cancel</button>' +
      '<button class="btn" id="cp_fresh" style="color:#d9534f">Start over</button>' +
      '<button class="btn primary" id="cp_resume">Resume</button>' +
    '</div>'
  );
  document.getElementById('cp_cancel').onclick = closeModal;
  document.getElementById('cp_fresh').onclick = function () {
    if (!confirm('Start over? This will delete the saved draft and you cannot undo it.')) return;
    try { localStorage.removeItem(cpDraftKey(goalId)); } catch (e) {}
    cpState = { goalId: goalId, passages: [], passage: null, passageId: null, focus: (g && g.question_types) || '', requirePinResume: true, pool: [], step: 1 };
    renderCpStep1();
  };
  document.getElementById('cp_resume').onclick = function () { resumeDraft(goalId, draft); };
}

async function resumeDraft(goalId, draft) {
  cpState = { goalId: goalId, passages: [], passage: null, passageId: draft.passageId || null, focus: draft.focus || '', requirePinResume: draft.requirePinResume !== false, pool: draft.pool || [], step: Number(draft.step || 1) };
  let list = [];
  try {
    const r = await sb.from('comprehension_bank').select('id, title, body, ge_score, grade_band').lte('grade_band', 7).order('ge_score', { ascending: true });
    list = r.data || [];
  } catch (e) {}
  cpState.passages = list;
  if (cpState.passageId) {
    const p = list.find(function (x) { return String(x.id) === String(cpState.passageId); });
    if (p) { cpState.passage = p; }
    else {
      alert('The saved passage is no longer available in the bank. Starting fresh at Step 1.');
      cpState.pool = []; cpState.passageId = null; cpState.passage = null; cpState.step = 1;
      cpClearDraft();
      renderCpStep1();
      return;
    }
  }
  if (cpState.step === 2 && cpState.passage) { renderCpStep2(); }
  else if (cpState.step === 3 && cpState.passage) { renderCpStep3(); }
  else { cpState.step = 1; renderCpStep1(); }
}

function cpAuthHeaders() {
  const token = (session && session.access_token) ? session.access_token : '';
  return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token, 'apikey': SUPA_KEY };
}

async function renderCpStep1() {
  cpState.step = 1;
  openModal(
    '<div class="cp-wizard-root">' +
      '<h3>Create Comprehension Probe &middot; Step 1 of 3</h3>' +
      '<div class="ctx">For ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; progress auto-saves on this device</div>' +
      '<div class="cp-scroll">' +
        '<div class="hint" id="cp_load">Loading verified passages...</div>' +
        '<div class="field" id="cp_passage_field" style="display:none"><label>Passage</label><select id="cp_passage_sel"></select></div>' +
        '<div class="field" id="cp_preview_field" style="display:none"><label>Preview</label><div id="cp_preview" style="max-height:240px;overflow-y:auto;background:#f9f9f9;border:1px solid #e5e9ef;border-radius:8px;padding:12px;line-height:1.6;font-size:14px"></div></div>' +
        '<div class="field"><label>Question focus (optional)</label><input id="cp_focus" type="text" value="' + esc(cpState.focus) + '" placeholder="e.g. main idea, inference, sequencing"></div>' +
        '<div class="field">' +
          '<label style="display:block;text-transform:none;font-weight:600;letter-spacing:0;margin-bottom:4px">' +
            '<span style="display:inline-flex;align-items:center;gap:8px;cursor:pointer">' +
              '<input type="checkbox" id="cp_pinresume" checked style="margin:0;width:16px;height:16px;flex:0 0 auto">' +
              '<span>Require student to re-enter PIN after a break</span>' +
            '</span>' +
          '</label>' +
        '</div>' +
        '<div class="err" id="cp_err" style="min-height:18px;color:#d9534f;font-size:14px"></div>' +
      '</div>' +
      '<div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="cp_next1" disabled>Next: Generate Questions</button></div>' +
    '</div>'
  );
  document.getElementById('m_cancel').onclick = closeModal;
  const pinChk = document.getElementById('cp_pinresume');
  pinChk.checked = cpState.requirePinResume !== false;
  pinChk.onchange = function () { cpState.requirePinResume = this.checked; cpSave(); };

  let list = [];
  try {
    const compRes = await sb.from('comprehension_bank').select('id, title, body, ge_score, grade_band').lte('grade_band', 7).order('ge_score', { ascending: true });
    if (compRes.error) throw compRes.error;
    list = compRes.data || [];
  } catch (e) {
    document.getElementById('cp_load').style.display = 'none';
    document.getElementById('cp_err').textContent = 'Could not load passages: ' + (e.message || e);
    return;
  }

  cpState.passages = list;
  document.getElementById('cp_load').style.display = 'none';

  if (!list.length) {
    document.getElementById('cp_err').textContent = 'No comprehension passages in the bank yet.';
    return;
  }

  const sel = document.getElementById('cp_passage_sel');
  const bands = {};
  for (let i = 0; i < list.length; i++) { const b = list[i].grade_band; if (!bands[b]) bands[b] = []; bands[b].push(list[i]); }
  sel.innerHTML = '<option value="">Pick a passage...</option>';
  Object.keys(bands).sort(function (a, b) { return a - b; }).forEach(function (band) {
    const og = document.createElement('optgroup');
    og.label = 'Grade ' + band;
    bands[band].forEach(function (p) {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.title + ' (GE ' + Number(p.ge_score).toFixed(1) + ')';
      og.appendChild(o);
    });
    sel.appendChild(og);
  });

  if (cpState.passageId && list.find(function (x) { return String(x.id) === String(cpState.passageId); })) {
    sel.value = cpState.passageId;
  } else {
    const g = curGoals.find(function (x) { return x.id === cpState.goalId; });
    const targetGe = g && g.passage_ge ? parseFloat(String(g.passage_ge)) : NaN;
    if (!isNaN(targetGe)) {
      let closest = list[0], best = Math.abs(Number(list[0].ge_score) - targetGe);
      for (let i = 1; i < list.length; i++) { const d = Math.abs(Number(list[i].ge_score) - targetGe); if (d < best) { best = d; closest = list[i]; } }
      sel.value = closest.id;
    }
  }

  document.getElementById('cp_passage_field').style.display = 'block';
  document.getElementById('cp_preview_field').style.display = 'block';
  function refreshPreview() {
    const p = list.find(function (x) { return String(x.id) === String(sel.value); });
    cpState.passage = p || null;
    cpState.passageId = p ? p.id : null;
    const prev = document.getElementById('cp_preview');
    const nxt = document.getElementById('cp_next1');
    if (p) { prev.textContent = p.title + ' (GE ' + Number(p.ge_score).toFixed(1) + ') — ' + p.body; nxt.disabled = false; }
    else { prev.textContent = ''; nxt.disabled = true; }
    cpSave();
  }
  sel.onchange = refreshPreview;
  refreshPreview();

  document.getElementById('cp_next1').onclick = function () {
    cpState.focus = document.getElementById('cp_focus').value.trim();
    cpState.requirePinResume = document.getElementById('cp_pinresume').checked;
    if (!cpState.passage) { document.getElementById('cp_err').textContent = 'Pick a passage first.'; return; }
    cpSave();
    generateQuestionPool();
  };
}

async function generateQuestionPool() {
  const btn = document.getElementById('cp_next1');
  const errEl = document.getElementById('cp_err');
  btn.disabled = true; btn.textContent = 'Generating 8 questions...'; errEl.textContent = '';
  try {
    const res = await fetch(COMP_GEN_FN, { method: 'POST', headers: cpAuthHeaders(), body: JSON.stringify({ passage_body: cpState.passage.body, passage_ge: cpState.passage.ge_score, focus: cpState.focus, count: 8 }) });
    let data = {}; try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(data.error || ('Generation failed: ' + res.status));
    cpState.pool = (data.questions || []).map(function (q, i) { q._id = 'q' + i + '_' + Date.now(); q.selected = false; q.editing = false; return q; });
    renderCpStep2();
  } catch (err) {
    btn.disabled = false; btn.textContent = 'Next: Generate Questions';
    errEl.textContent = err.message || 'Could not generate questions.';
  }
}

function selectedCount() { return cpState.pool.filter(function (q) { return q.selected; }).length; }

function renderCpStep2() {
  cpState.step = 2;
  let cards = '';
  for (let i = 0; i < cpState.pool.length; i++) {
    const q = cpState.pool[i];
    const tag = q.manual ? ' <span style="background:#e3f1ea;color:#1c7a5a;font-size:11px;padding:1px 6px;border-radius:4px">MANUAL</span>' : (q.edited ? ' <span style="background:#fbf0d8;color:#b07a1e;font-size:11px;padding:1px 6px;border-radius:4px">EDITED</span>' : '');
    let optsHtml = '';
    for (let j = 0; j < q.options.length; j++) {
      const mark = (j === q.correct) ? ' ✓' : '';
      optsHtml += '<div style="font-size:13px;color:#374151;padding:2px 0">' + (j + 1) + '. ' + esc(q.options[j]) + mark + '</div>';
    }
    let bodyHtml = '';
    if (q.editing) {
      let eOpts = '';
      for (let k = 0; k < q.options.length; k++) {
        eOpts += '<input type="text" class="cp_eopt" data-k="' + k + '" value="' + esc(q.options[k]).replace(/"/g, '&quot;') + '" style="width:100%;margin:3px 0;padding:6px;font-size:13px" placeholder="Option ' + (k + 1) + '">';
      }
      bodyHtml =
        '<textarea class="cp_eq" rows="2" style="width:100%;font-size:13px;padding:6px;margin-bottom:6px">' + esc(q.q) + '</textarea>' +
        eOpts +
        '<div style="font-size:12px;color:#6b7280;margin:4px 0">Correct answer number:</div>' +
        '<select class="cp_ecorr" style="padding:4px;font-size:13px"><option value="0"' + (q.correct === 0 ? ' selected' : '') + '>1</option><option value="1"' + (q.correct === 1 ? ' selected' : '') + '>2</option><option value="2"' + (q.correct === 2 ? ' selected' : '') + '>3</option><option value="3"' + (q.correct === 3 ? ' selected' : '') + '>4</option></select>' +
        '<div style="margin-top:6px"><button class="btn sm primary cp_saveedit" data-i="' + i + '">Save edit</button> <button class="btn sm cp_canceledit" data-i="' + i + '">Cancel</button></div>';
    } else {
      bodyHtml =
        '<div style="font-weight:600;margin-bottom:6px">' + esc(q.q) + tag + '</div>' +
        optsHtml +
        '<div style="font-size:12px;color:#6b7280;margin-top:6px;font-style:italic">Rationale: ' + esc(q.rationale || '') + '</div>';
    }
    const chk = q.selected ? ' checked' : '';
    cards +=
      '<div class="card" style="margin-bottom:12px;padding:14px;display:block">' +
        '<div style="display:flex;gap:10px;align-items:flex-start">' +
          '<input type="checkbox" class="cp_sel" data-i="' + i + '"' + chk + ' style="margin-top:4px">' +
          '<div style="flex:1">' + bodyHtml + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;margin-top:8px">' +
          '<button class="btn sm cp_rewrite" data-i="' + i + '">↻ Rewrite</button>' +
          '<button class="btn sm cp_edit" data-i="' + i + '">✎ Edit</button>' +
          '<button class="btn sm cp_remove" data-i="' + i + '" style="color:#d9534f">Remove</button>' +
        '</div>' +
      '</div>';
  }
  const cnt = selectedCount();
  const ready = cnt === 5;
  openModal(
    '<div class="cp-wizard-root">' +
      '<h3>Create Comprehension Probe &middot; Step 2 of 3</h3>' +
      '<div class="ctx">Review the AI questions. Select exactly 5 to send to the student. Progress auto-saves on this device.</div>' +
      '<div class="cp-toolbar" style="display:flex;justify-content:space-between;align-items:center;margin:10px 0">' +
        '<div class="hint" style="margin:0"><b id="cp_cnt">' + cnt + ' of 5 selected</b></div>' +
        '<div style="display:flex;gap:6px">' +
          '<button class="btn sm" id="cp_more">+ Generate more</button>' +
          '<button class="btn sm orange" id="cp_manual">+ Add manual question</button>' +
        '</div>' +
      '</div>' +
      '<div id="cp_cards" class="cp-scroll">' + cards + '</div>' +
      '<div class="err" id="cp_err" style="min-height:18px;color:#d9534f;font-size:14px"></div>' +
      '<div class="actions"><button class="btn" id="cp_back2">Back</button><button class="btn primary" id="cp_next2"' + (ready ? '' : ' disabled') + '>Next: Confirm</button></div>' +
    '</div>'
  );

  document.getElementById('cp_back2').onclick = renderCpStep1;
  document.getElementById('cp_next2').onclick = function () { if (selectedCount() === 5) renderCpStep3(); };
  document.getElementById('cp_more').onclick = function () { topUpPool(); };
  document.getElementById('cp_manual').onclick = function () { addManualQuestion(); };
  wirePoolButtons();
  cpSave();
}

function wirePoolButtons() {
  const sels = document.querySelectorAll('.cp_sel');
  for (let a = 0; a < sels.length; a++) { sels[a].onchange = function () { const i = Number(this.getAttribute('data-i')); cpState.pool[i].selected = this.checked; updateCounter(); }; }
  const rws = document.querySelectorAll('.cp_rewrite');
  for (let b = 0; b < rws.length; b++) { rws[b].onclick = function () { rewriteOne(Number(this.getAttribute('data-i'))); }; }
  const eds = document.querySelectorAll('.cp_edit');
  for (let c = 0; c < eds.length; c++) { eds[c].onclick = function () { const i = Number(this.getAttribute('data-i')); cpState.pool[i].editing = true; renderCpStep2(); }; }
  const rms = document.querySelectorAll('.cp_remove');
  for (let d = 0; d < rms.length; d++) { rms[d].onclick = function () { const i = Number(this.getAttribute('data-i')); cpState.pool.splice(i, 1); renderCpStep2(); }; }
  const sv = document.querySelectorAll('.cp_saveedit');
  for (let e = 0; e < sv.length; e++) { sv[e].onclick = function () { saveEdit(Number(this.getAttribute('data-i'))); }; }
  const cn = document.querySelectorAll('.cp_canceledit');
  for (let f = 0; f < cn.length; f++) { cn[f].onclick = function () { const i = Number(this.getAttribute('data-i')); cpState.pool[i].editing = false; renderCpStep2(); }; }
}

function updateCounter() {
  const cnt = selectedCount();
  const el = document.getElementById('cp_cnt'); if (el) el.textContent = cnt + ' of 5 selected';
  const nxt = document.getElementById('cp_next2'); if (nxt) nxt.disabled = (cnt !== 5);
  cpSave();
}

function saveEdit(i) {
  const q = cpState.pool[i];
  const eq = document.querySelector('.cp_eq');
  const ecorr = document.querySelector('.cp_ecorr');
  const eopts = document.querySelectorAll('.cp_eopt');
  if (eq) q.q = eq.value.trim();
  const newOpts = [];
  for (let k = 0; k < eopts.length; k++) newOpts.push(eopts[k].value.trim());
  q.options = newOpts;
  q.correct = ecorr ? Number(ecorr.value) : 0;
  q.edited = true;
  q.editing = false;
  renderCpStep2();
}

async function rewriteOne(i) {
  const card = document.querySelectorAll('#cp_cards .card')[i];
  const wasSelected = cpState.pool[i].selected;
  if (card) card.style.opacity = '0.5';
  try {
    const res = await fetch(COMP_GEN_FN, { method: 'POST', headers: cpAuthHeaders(), body: JSON.stringify({ passage_body: cpState.passage.body, passage_ge: cpState.passage.ge_score, focus: cpState.focus, count: 1 }) });
    let data = {}; try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(data.error || 'Rewrite failed');
    const nq = (data.questions && data.questions[0]) || null;
    if (nq) { nq._id = 'q' + Date.now(); nq.selected = wasSelected; nq.editing = false; cpState.pool[i] = nq; }
    renderCpStep2();
  } catch (err) {
    if (card) card.style.opacity = '1';
    alert(err.message || 'Could not rewrite that question.');
  }
}

async function topUpPool() {
  const btn = document.getElementById('cp_more');
  btn.disabled = true; btn.textContent = 'Generating...';
  try {
    const res = await fetch(COMP_GEN_FN, { method: 'POST', headers: cpAuthHeaders(), body: JSON.stringify({ passage_body: cpState.passage.body, passage_ge: cpState.passage.ge_score, focus: cpState.focus, count: 4 }) });
    let data = {}; try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(data.error || 'Generation failed');
    const add = (data.questions || []).map(function (q, i) { q._id = 'qt' + Date.now() + i; q.selected = false; q.editing = false; return q; });
    cpState.pool = cpState.pool.concat(add);
    renderCpStep2();
  } catch (err) {
    btn.disabled = false; btn.textContent = '+ Generate more';
    alert(err.message || 'Could not generate more questions.');
  }
}

function addManualQuestion() {
  const nq = { _id: 'm' + Date.now(), q: '', options: ['', '', '', ''], correct: 0, rationale: 'Teacher-authored question.', manual: true, selected: false, editing: true };
  cpState.pool.push(nq);
  renderCpStep2();
}

function renderCpStep3() {
  cpState.step = 3;
  const chosen = cpState.pool.filter(function (q) { return q.selected; });
  let sum = '';
  for (let i = 0; i < chosen.length; i++) {
    sum += '<div style="padding:8px 0;border-bottom:1px solid #eee;font-size:14px"><b>Q' + (i + 1) + '.</b> ' + esc(chosen[i].q) + '</div>';
  }
  openModal(
    '<div class="cp-wizard-root">' +
      '<h3>Create Comprehension Probe &middot; Step 3 of 3</h3>' +
      '<div class="ctx">Confirm the 5 questions for ' + esc(curStudent.first_name) + ':</div>' +
      '<div class="cp-scroll">' + sum + '</div>' +
      '<div class="hint" style="margin-top:10px">Passage: ' + esc(cpState.passage.title) + ' (GE ' + Number(cpState.passage.ge_score).toFixed(1) + ') &middot; valid 24 hours</div>' +
      '<div class="err" id="cp_err" style="min-height:18px;color:#d9534f;font-size:14px"></div>' +
      '<div class="actions"><button class="btn" id="cp_back3">Back</button><button class="btn primary" id="cp_create">Create test &amp; get code</button></div>' +
    '</div>'
  );
  document.getElementById('cp_back3').onclick = renderCpStep2;
  document.getElementById('cp_create').onclick = finalizeProbe;
  cpSave();
}

async function finalizeProbe() {
  const btn = document.getElementById('cp_create');
  const errEl = document.getElementById('cp_err');
  btn.disabled = true; btn.textContent = 'Creating test...'; errEl.textContent = '';
  const chosen = cpState.pool.filter(function (q) { return q.selected; }).map(function (q) { return { q: q.q, options: q.options, correct: q.correct, rationale: q.rationale || '', manual: !!q.manual, edited: !!q.edited }; });
  try {
    const res = await fetch(COMP_FINAL_FN, { method: 'POST', headers: cpAuthHeaders(), body: JSON.stringify({ goal_id: cpState.goalId, passage_id: cpState.passage.id, passage_title: cpState.passage.title, passage_body: cpState.passage.body, passage_ge: cpState.passage.ge_score, questions: chosen, require_pin_resume: cpState.requirePinResume }) });
    let data = {}; try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(data.error || ('Failed: ' + res.status));
    cpClearDraft();
    showIssuedPin(data);
  } catch (err) {
    btn.disabled = false; btn.textContent = 'Create test & get code';
    errEl.textContent = err.message || 'Could not create the test.';
  }
}

function showIssuedPin(data) {
  const testUrl = 'https://www.cbmpilot.org/test.html';
  openModal(
    '<h3>Test Ready!</h3>' +
    '<div class="ctx">Give this code to the student:</div>' +
    '<div style="text-align:center;margin:18px 0"><div style="font-size:42px;font-weight:800;letter-spacing:10px;color:#1e3a5f;background:#eef3f9;border-radius:10px;padding:14px;display:inline-block">' + esc(data.pin) + '</div></div>' +
    '<div class="hint" style="text-align:center">Student goes to <b>' + esc(testUrl) + '</b> and enters the code above.</div>' +
    '<div class="hint" style="text-align:center;margin-top:6px">Passage: ' + esc(data.passage_title || '') + ' (GE ' + esc(data.passage_ge || '-') + ') &middot; valid 24 hours</div>' +
    '<div class="actions" style="margin-top:18px"><button class="btn" id="cp_close">Close</button><button class="btn primary" id="cp_copy">Copy code &amp; link</button></div>'
  );
  document.getElementById('cp_close').onclick = closeModal;
  document.getElementById('cp_copy').onclick = function () {
    const txt = 'Your test code is ' + data.pin + ' - go to ' + testUrl;
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { alert('Copied! Paste it to the student.'); }, function () { alert(txt); }); } else { alert(txt); }
  };
}

// ── Draft chip helpers (called by renderProfile in 05-ui.js) ──

function probeDraftInfo(studentId) {
  if (!students || !students.length) return '';
  const goals = (typeof curGoals !== 'undefined' ? curGoals : []).filter(function (g) { return g.student_id === studentId; });
  let found = null;
  for (let i = 0; i < goals.length; i++) {
    const d = cpLoadDraft(goals[i].id);
    if (d) { found = { goal: goals[i], draft: d }; break; }
  }
  if (!found) return '';
  const when = new Date(found.draft.saved_at);
  const sel = (found.draft.pool || []).filter(function (q) { return q.selected; }).length;
  return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;background:#fbf0d8;border:1px solid #e9c67a;border-radius:8px;padding:10px 14px;margin:10px 0 18px 0;font-size:13px;flex-wrap:wrap">' +
    '<div><b style="color:#7a5a1e">&#9888; Unfinished probe draft</b> &middot; Step ' + Number(found.draft.step || 1) + ' of 3 &middot; ' + sel + ' of 5 selected &middot; saved ' + esc(when.toLocaleString()) + '</div>' +
    '<div style="display:flex;gap:6px">' +
      '<button class="btn sm" id="chipDiscardDraft" style="color:#d9534f">Discard</button>' +
      '<button class="btn sm primary" id="chipResumeDraft">Resume</button>' +
    '</div>' +
  '</div>';
}

function resumeProbeDraft(studentId) {
  const goals = (typeof curGoals !== 'undefined' ? curGoals : []).filter(function (g) { return g.student_id === studentId; });
  let found = null;
  for (let i = 0; i < goals.length; i++) {
    const d = cpLoadDraft(goals[i].id);
    if (d) { found = { goalId: goals[i].id, draft: d }; break; }
  }
  if (!found) { alert('No draft found for this student.'); return; }
  showResumePrompt(found.goalId, found.draft);
}

function discardProbeDraft(studentId) {
  if (!confirm('Discard this probe draft? You cannot undo this.')) return;
  const goals = (typeof curGoals !== 'undefined' ? curGoals : []).filter(function (g) { return g.student_id === studentId; });
  let cleared = false;
  for (let i = 0; i < goals.length; i++) {
    if (cpLoadDraft(goals[i].id)) {
      try { localStorage.removeItem(cpDraftKey(goals[i].id)); } catch (e) {}
      cleared = true;
      break;
    }
  }
  if (cleared && typeof renderProfile === 'function') { renderProfile(); }
}
