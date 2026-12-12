// js/02-utils.js
// Pure helper functions (no state, no database)

function initials(f, l) { return ((f || "?").charAt(0) + (l || "?").charAt(0)).toUpperCase(); }

function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

function fmt(d) { const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, "0"); const dd = String(d.getDate()).padStart(2, "0"); return y + "-" + m + "-" + dd; }

function today() { return fmt(new Date()); }

function weekRange() { const d = new Date(); const day = (d.getDay() + 6) % 7; const mon = new Date(d); mon.setDate(d.getDate() - day); const sun = new Date(mon); sun.setDate(mon.getDate() + 6); return { start: fmt(mon), end: fmt(sun) }; }

function ring(pct) { const c = 2 * Math.PI * 16; const off = c - (c * Math.max(0, Math.min(100, pct))) / 100; return '<svg class="ring" width="40" height="40" viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"></circle><circle class="fg" cx="20" cy="20" r="16" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"></circle><text class="ringtxt" x="20" y="24" text-anchor="middle" transform="rotate(90 20 20)">' + Math.round(pct) + '</text></svg>'; }

function card(ic, bg, fg, num, lbl) { return '<div class="card"><div class="ic" style="background:' + bg + ';color:' + fg + '">' + ic + '</div><div><div class="num">' + num + '</div><div class="lbl">' + lbl + '</div></div></div>'; }

function unitsFor(subject) {
  if (subject === "Reading Fluency") return "WCPM";
  if (subject === "Reading Comprehension") return "% correct";
  if (subject === "Math Computation") return "problems correct";
  if (subject === "Math Fluency") return "problems correct";
  if (subject === "Writing") return "words written";
  return "points";
}

// Progress percent that understands BOTH directions:
// up-goals (baseline 45 -> target 90) and down-goals (baseline 6 incidents -> target 1).
function goalPct(g) {
  const target = Number(g.target_score) || 0;
  const cur = Number(g.current_score) || 0;
  const base = g.baseline != null ? Number(g.baseline) : 0;
  const span = target - base;
  if (span === 0) return target > 0 ? Math.min(100, (cur / target) * 100) : 0;
  return ((cur - base) / span) * 100;
}

function skillLabel(s) {
  if (s === 'single_add') return "Single-Digit Addition";
  if (s === 'single_sub') return "Single-Digit Subtraction";
  if (s === 'double_add') return "2-Digit Addition";
  if (s === 'double_sub') return "2-Digit Subtraction";
  if (s === 'double_add_regroup') return "2-Digit Add (Regrouping)";
  if (s === 'double_sub_regroup') return "2-Digit Sub (Regrouping)";
  if (s === 'double_mix_regroup') return "2-Digit Add & Sub (Regrouping)";
  if (s === 'triple_add_regroup') return "3-Digit Add (Regrouping)";
  if (s === 'triple_sub_regroup') return "3-Digit Sub (Regrouping)";
  if (s === 'triple_mix_regroup') return "3-Digit Add & Sub (Regrouping)";
  if (s.indexOf('mult_') === 0) return "Multiplication - " + s.slice(5) + "s";
  return s;
}

function wordCountOf(text) { return text.trim().split(" ").length; }

function ri(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
