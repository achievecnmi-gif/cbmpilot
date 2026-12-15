// passageBank.js - CBMPilot data layer
// Reads verified passages from Supabase. Band 8 stays pinned out (grade_band <= 7).

async function loadFluencyPassages(supabase) {
  const result = await supabase
    .from('probe_bank')
    .select('id, title, body, ge_score, grade_band')
    .lte('grade_band', 7)
    .order('ge_score', { ascending: true });
  if (result.error) throw result.error;
  return result.data;
}

async function loadComprehensionPassages(supabase) {
  const result = await supabase
    .from('comprehension_bank')
    .select('id, title, body, ge_score, grade_band')
    .lte('grade_band', 7)
    .order('ge_score', { ascending: true });
  if (result.error) throw result.error;
  return result.data;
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

function fillPassageDropdown(selectEl, rows, placeholder) {
  selectEl.innerHTML = '';
  const ph = document.createElement('option');
  ph.value = '';
  ph.textContent = placeholder;
  selectEl.appendChild(ph);
  const bands = groupByBand(rows);
  const bandKeys = Object.keys(bands).sort(function (a, b) { return Number(a) - Number(b); });
  for (let b = 0; b < bandKeys.length; b++) {
    const key = bandKeys[b];
    const group = document.createElement('optgroup');
    group.label = 'Grade ' + key;
    const list = bands[key];
    for (let i = 0; i < list.length; i++) {
      const opt = document.createElement('option');
      opt.value = String(list[i].id);
      opt.textContent = list[i].title + ' (GE ' + Number(list[i].ge_score).toFixed(1) + ')';
      group.appendChild(opt);
    }
    selectEl.appendChild(group);
  }
}

async function initPassageBank(supabase, fluencySelectEl, comprehensionSelectEl) {
  const fluency = await loadFluencyPassages(supabase);
  const comprehension = await loadComprehensionPassages(supabase);
  if (fluencySelectEl) fillPassageDropdown(fluencySelectEl, fluency, 'Pick a fluency passage');
  if (comprehensionSelectEl) fillPassageDropdown(comprehensionSelectEl, comprehension, 'Pick a comprehension passage');
  return { fluency: fluency, comprehension: comprehension };
}
