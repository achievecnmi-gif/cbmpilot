// js/24-letterhead.js
// Stamps the school logo + school name onto every printed document
// (compliance reports, mandate reports, probe passages) and preloads
// the logo so the combined report's image never misses the print dialog.

var letterheadPreloaded = "";

function letterheadPreload() {
  try {
    if (typeof profile !== "undefined" && profile && profile.logo_url && letterheadPreloaded !== profile.logo_url) {
      letterheadPreloaded = profile.logo_url;
      var im = new Image();
      im.src = profile.logo_url;
    }
  } catch (e) {}
}

function letterheadHtml() {
  var school = "";
  var logo = "";
  try {
    if (typeof profile !== "undefined" && profile) {
      school = profile.school || "";
      logo = profile.logo_url || "";
    }
  } catch (e) {}
  var inner = "";
  if (logo) inner += '<img src="' + logo + '" style="height:54px;object-fit:contain;display:block;margin:0 auto 6px auto">';
  if (school) inner += '<div style="font-size:17px;font-weight:800;color:#1c4d40;font-family:Arial,sans-serif">' + school + '</div>';
  if (!inner) return "";
  return '<div class="cbm-letterhead" style="text-align:center;margin:0 0 16px 0;border-bottom:2px solid #1c4d40;padding-bottom:10px">' + inner + '</div>';
}

function letterheadInject() {
  var head = letterheadHtml();
  if (!head) return;
  var targets = [];
  var rp = document.getElementById("reportPrint");
  if (rp) targets.push(rp);
  var areas = document.querySelectorAll(".print-area");
  for (var a = 0; a < areas.length; a++) targets.push(areas[a]);
  for (var i = 0; i < targets.length; i++) {
    var el = targets[i];
    if (!el || el.querySelector(".cbm-letterhead")) continue;
    if (el.textContent.trim() === "" && !el.querySelector("img")) continue;
    el.insertAdjacentHTML("afterbegin", head);
  }
}

function letterheadRemove() {
  var nodes = document.querySelectorAll(".cbm-letterhead");
  for (var i = 0; i < nodes.length; i++) {
    if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
  }
}

window.addEventListener("beforeprint", letterheadInject);
window.addEventListener("afterprint", letterheadRemove);

if (typeof route === "function") {
  var _lhOrigRoute = route;
  route = function () { letterheadPreload(); return _lhOrigRoute.apply(null, arguments); };
}
letterheadPreload();
