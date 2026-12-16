// js/18-comprehension-probe.js
// Comprehension probe: AI question generation via generate-probe Edge Function,
// PIN issuance, and link display for the student-facing test page.

var COMP_FN = (window.SUPABASE_URL || 'https://uzraihdztcuywykmoodv.supabase.co') + '/functions/v1/generate-probe';

function openComprehensionProbeModal(goalId) {
  const g = curGoals.find(function (x) { return x.id === goalId; });
  if (!g) { location.hash = "#/student/" + curStudent.id; return; }
  const lvlText = g.passage_ge ? String(g.passage_ge) : "not set";
  const focusVal = g.question_types ? esc(g.question_types) : "";
  openModal('<h3>Create Comprehension Probe</h3><div class="ctx">For ' + esc(curStudent.first_name) + ' ' + esc(curStudent.last_name) + ' &middot; ' + esc(g.subject) + '</div><div class="hint" style="margin-bottom:12px">Passage level on this goal: <b>' + esc(lvlText) + '</b>. The closest verified passage will be selected automatically.</div><div class="field"><label>Question focus (optional)</label><input id="cp_focus" type="text" value="' + focusVal + '" placeholder="e.g. main idea, inference, sequencing - or leave blank for general WH- questions"></div><div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:normal"><input type="checkbox" id="cp_pinresume" checked> Require student to re-enter PIN after a break</label></div><div class="err" id="cp_err" style="min-height:20px;color:#d9534f;font-size:14px"></div><div class="actions"><button class="btn" id="m_cancel">Cancel</button><button class="btn primary" id="cp_generate">Generate Digital Test</button></div>');
  document.getElementById("m_cancel").onclick = closeModal;
  document.getElementById("cp_generate").onclick = function () { generateComprehensionProbe(goalId); };
}

async function generateComprehensionProbe(goalId) {
  const btn = document.getElementById("cp_generate");
  const errEl = document.getElementById("cp_err");
  btn.disabled = true;
  btn.textContent = "Generating questions...";
  errEl.textContent = "";
  const focus = document.getElementById("cp_focus").value.trim();
  const requirePinResume = document.getElementById("cp_pinresume").checked;
  try {
    const token = (session && session.access_token) ? session.access_token : "";
    const res = await fetch(COMP_FN, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token, "apikey": (window.SUPABASE_ANON_KEY || "") },
      body: JSON.stringify({ goal_id: goalId, focus: focus, require_pin_resume: requirePinResume })
    });
    let data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(data.error || ("Generation failed: " + res.status));
    showIssuedPin(data);
  } catch (err) {
    btn.disabled = false;
    btn.textContent = "Generate Digital Test";
    errEl.textContent = err.message || "Could not generate the test.";
  }
}

function showIssuedPin(data) {
  const testUrl = "https://www.cbmpilot.org/test.html";
  openModal('<h3>Test Ready!</h3><div class="ctx">Give this code to the student:</div><div style="text-align:center;margin:18px 0"><div style="font-size:42px;font-weight:800;letter-spacing:10px;color:#1e3a5f;background:#eef3f9;border-radius:10px;padding:14px;display:inline-block">' + esc(data.pin) + '</div></div><div class="hint" style="text-align:center">Student goes to <b>' + esc(testUrl) + '</b> and enters the code above.</div><div class="hint" style="text-align:center;margin-top:6px">Passage: ' + esc(data.passage_title || "") + ' (GE ' + esc(data.passage_ge || "-") + ') &middot; valid 24 hours</div><div class="actions" style="margin-top:18px"><button class="btn" id="cp_close">Close</button><button class="btn primary" id="cp_copy">Copy code &amp; link</button></div>');
  document.getElementById("cp_close").onclick = closeModal;
  document.getElementById("cp_copy").onclick = function () {
    const txt = "Your test code is " + data.pin + " - go to " + testUrl;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { alert("Copied! Paste it to the student."); }, function () { alert(txt); });
    } else {
      alert(txt);
    }
  };
}
