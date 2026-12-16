// js/17-passage-bank.js
// Passage Bank UI and data fetching.

function getDbClient() {
  if (window.db && window.db.from) return window.db;
  if (window.sb && window.sb.from) return window.sb;
  if (typeof sb !== 'undefined' && sb && sb.from) return sb;
  if (window.supabaseClient && window.supabaseClient.from) return window.supabaseClient;
  if (window.supabase && window.supabase.from) return window.supabase;
  if (typeof supabase !== 'undefined' && supabase && supabase.from) return supabase;
  return null;
}

async function loadPassageBankData() {
  const client = getDbClient();
  if (!client) {
    console.error("Supabase client not found. Check 03-db.js for the global variable name.");
    return { fluency: [], comprehension: [] };
  }

  try {
    const fluencyRes = await client.from('probe_bank').select('id, title, body, ge_score, grade_band').lte('grade_band', 7).order('ge_score', { ascending: true });
    const compRes = await client.from('comprehension_bank').select('id, title, body, ge_score, grade_band').lte('grade_band', 7).order('ge_score', { ascending: true });

    return {
      fluency: fluencyRes.data || [],
      comprehension: compRes.data || []
    };
  } catch (err) {
    console.error("Failed to load passage bank:", err);
    return { fluency: [], comprehension: [] };
  }
}

function groupByBand(rows) {
  const bands = {};
  for (let i = 0; i < rows.length; i++) {
    const band = rows[i].grade_band;
    if (!bands[band]) bands[band] = [];
    bands[band].push(rows[i]);
  }
  return bands;
}

function renderPassageDropdowns(fluency, comprehension) {
  const fluencySelect = document.getElementById("pbFluencySelect");
  const compSelect = document.getElementById("pbCompSelect");
  
  if (fluencySelect) {
    fluencySelect.innerHTML = '<option value="">Pick a fluency passage</option>';
    const fBands = groupByBand(fluency);
    Object.keys(fBands).sort(function(a,b) { return a-b; }).forEach(function(band) {
      const group = document.createElement("optgroup");
      group.label = "Grade " + band;
      fBands[band].forEach(function(p) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.title + " (GE " + Number(p.ge_score).toFixed(1) + ")";
        group.appendChild(opt);
      });
      fluencySelect.appendChild(group);
    });
  }

  if (compSelect) {
    compSelect.innerHTML = '<option value="">Pick a comprehension passage</option>';
    const cBands = groupByBand(comprehension);
    Object.keys(cBands).sort(function(a,b) { return a-b; }).forEach(function(band) {
      const group = document.createElement("optgroup");
      group.label = "Grade " + band;
      cBands[band].forEach(function(p) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.title + " (GE " + Number(p.ge_score).toFixed(1) + ")";
        group.appendChild(opt);
      });
      compSelect.appendChild(group);
    });
  }
}

async function renderPassageBank() {
  app.innerHTML = '<div class="shell">' + sidebar("passage-bank") + '<div class="main"><div class="back" id="backBtn">&larr; Back to caseload</div><div class="toprow"><div><h1>Passage Bank</h1><div class="sub">Verified reading fluency and comprehension texts (Bands 0-7)</div></div></div><div class="cards"><div class="card" id="pbStatus" style="grid-column: 1 / -1; text-align: center; color: #2f6fb0;">Loading passages from database...</div></div><div class="section"><h2>Reading Fluency (60-second timed probes)</h2><div class="form-group"><label>Fluency Passage</label><select id="pbFluencySelect" class="input"></select></div></div><div class="section"><h2>Reading Comprehension (Untimed)</h2><div class="form-group"><label>Comprehension Passage</label><select id="pbCompSelect" class="input"></select></div></div><div class="section" id="pbViewSection" style="display:none;"><h2 id="pbViewTitle"></h2><div id="pbViewMeta" style="font-size:13px;color:#6b7280;margin-bottom:12px;"></div><div id="pbViewBody" style="line-height:1.6;font-size:16px;background:#f9f9f9;padding:16px;border-radius:8px;white-space:pre-wrap;"></div></div></div></div>';

  wireSidebar();
  document.getElementById("backBtn").onclick = function () { location.hash = "#/"; };

  const data = await loadPassageBankData();
  const statusEl = document.getElementById("pbStatus");
  
  if (data.fluency.length === 0 && data.comprehension.length === 0) {
    statusEl.textContent = "No passages loaded. Check database connection and RLS policies.";
    statusEl.style.color = "#d9534f";
    return;
  }

  statusEl.textContent = "Bank loaded: " + data.fluency.length + " fluency passages and " + data.comprehension.length + " comprehension passages. Band 8 pinned out.";
  statusEl.style.color = "#1c7a5a";

  renderPassageDropdowns(data.fluency, data.comprehension);

  const allPassages = data.fluency.concat(data.comprehension);

  function showPassage(id, type) {
    const p = allPassages.find(function(x) { return String(x.id) === String(id); });
    if (!p) return;
    document.getElementById("pbViewSection").style.display = "block";
    document.getElementById("pbViewTitle").textContent = p.title;
    const wc = p.body ? p.body.split(/\s+/).length : 0;
    document.getElementById("pbViewMeta").textContent = type + " | Grade Band " + p.grade_band + " | GE " + Number(p.ge_score).toFixed(1) + " | " + wc + " words";
    document.getElementById("pbViewBody").textContent = p.body;
  }

  document.getElementById("pbFluencySelect").onchange = function(e) {
    if (e.target.value) {
      showPassage(e.target.value, "Fluency (timed probe)");
      document.getElementById("pbCompSelect").value = "";
    } else {
      document.getElementById("pbViewSection").style.display = "none";
    }
  };

  document.getElementById("pbCompSelect").onchange = function(e) {
    if (e.target.value) {
      showPassage(e.target.value, "Comprehension (untimed)");
      document.getElementById("pbFluencySelect").value = "";
    } else {
      document.getElementById("pbViewSection").style.display = "none";
    }
  };
}
