// js/23-themes.js
// Seasonal theme engine: auto-rotates by school-year month, with manual override.
// Calendar: Aug-Dec Original | Jan-Mar Sunlit Ocean | Apr-Jul Mango Shore.
// To change boundaries, edit themeAutoKey() only.

function themeAutoKey() {
  var m = new Date().getMonth();
  if (m >= 7 && m <= 11) return "original";
  if (m >= 0 && m <= 2) return "ocean";
  return "mango";
}

function themeApply() {
  var key = themeAutoKey();
  var pref = "";
  if (typeof profile !== "undefined" && profile && profile.theme_pref) pref = String(profile.theme_pref);
  else { try { pref = localStorage.getItem("cbm_theme") || ""; } catch (e) {} }
  if (pref && pref !== "auto") key = pref;
  document.body.setAttribute("data-theme", key);
}

function themeInjectField() {
  var modal = document.getElementById("modalBox");
  if (!modal) return;
  var actions = modal.querySelector(".actions");
  if (!actions || document.getElementById("set_theme")) return;
  var wrap = document.createElement("div");
  wrap.className = "field";
  wrap.innerHTML = '<label>App theme</label>' +
    '<select id="set_theme" class="form-control">' +
      '<option value="auto">Auto (follows the school year)</option>' +
      '<option value="original">Original (fall)</option>' +
      '<option value="ocean">Sunlit Ocean (spring)</option>' +
      '<option value="mango">Mango Shore (end of year)</option>' +
      '<option value="winter">Winter Frost</option>' +
      '<option value="blossom">Cherry Blossom</option>' +
    '</select>' +
    '<div class="mini" style="margin-top:6px">Auto: Aug-Dec Original, Jan-Mar Sunlit Ocean, Apr-Jul Mango Shore.</div>';
  modal.insertBefore(wrap, actions);
  var sel = document.getElementById("set_theme");
  var cur = "auto";
  if (typeof profile !== "undefined" && profile && profile.theme_pref) cur = String(profile.theme_pref);
  sel.value = cur;
  sel.onchange = async function () {
    var v = sel.value;
    try { localStorage.setItem("cbm_theme", v); } catch (e) {}
    if (typeof session !== "undefined" && session && session.user) {
      var u = await sb.from("profiles").update({ theme_pref: v }).eq("id", session.user.id);
      if (!u.error && typeof profile !== "undefined" && profile) profile.theme_pref = v;
    }
    themeApply();
  };
}

if (typeof openSettingsModal === "function") {
  var _themeOrigSettings = openSettingsModal;
  openSettingsModal = function () { _themeOrigSettings(); themeInjectField(); };
}
if (typeof route === "function") {
  var _themeOrigRoute = route;
  route = function () { themeApply(); return _themeOrigRoute.apply(null, arguments); };
}
themeApply();
