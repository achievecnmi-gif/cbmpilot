// js/25-homepage.js
// Public homepage with About + How To, shown before sign-in.
// v2026-12-19a

var homeView = "home";

function homeInjectCSS() {
  if (document.getElementById("home-styles")) return;
  var s = document.createElement("style");
  s.id = "home-styles";
  s.textContent = [
    ".home-wrap{min-height:100vh;background:var(--bg);padding:28px 20px 60px}",
    ".home-top{max-width:880px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}",
    ".home-jump{display:flex;gap:16px;align-items:center}",
    ".home-jump span{font-size:13px;font-weight:700;color:var(--growth);cursor:pointer;text-decoration:underline}",
    ".home-hero{max-width:880px;margin:46px auto 34px;text-align:center}",
    ".home-hero h1{font-size:34px;line-height:1.25;color:var(--head);font-weight:800}",
    ".home-sub{margin:14px auto 0;font-size:16px;line-height:1.6;color:var(--muted);max-width:660px}",
    ".home-section{max-width:880px;margin:0 auto 26px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:26px 28px}",
    ".home-section h2{font-size:20px;color:var(--head);margin-bottom:12px}",
    ".home-section p{font-size:14.5px;line-height:1.65;color:var(--ink);margin-bottom:12px}",
    ".home-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:16px 0}",
    ".home-card{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:16px}",
    ".home-card .ic{font-size:22px}",
    ".home-card h3{font-size:15px;color:var(--head);margin:8px 0 6px}",
    ".home-card p{font-size:13px;color:var(--muted);margin:0;line-height:1.55}",
    ".home-privacy{font-size:13px;color:var(--muted);background:var(--growthBg);border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin:0}",
    ".home-steps{list-style:none;counter-reset:hs;margin:6px 0 0}",
    ".home-steps li{counter-increment:hs;position:relative;padding:0 0 18px 52px}",
    ".home-steps li:before{content:counter(hs);position:absolute;left:0;top:0;width:34px;height:34px;border-radius:50%;background:var(--prim);color:var(--primTxt);font-weight:800;display:flex;align-items:center;justify-content:center;font-size:15px}",
    ".home-steps b{color:var(--head);display:block;margin-bottom:3px;font-size:14.5px}",
    ".home-steps span{font-size:13.5px;color:var(--muted);line-height:1.55}",
    ".home-foot{max-width:880px;margin:26px auto 0;text-align:center;font-size:12px;color:var(--muted)}",
    ".home-back{display:inline-block;margin-bottom:14px;font-size:13px;color:var(--growth);cursor:pointer;font-weight:600}"
  ].join("");
  document.head.appendChild(s);
}

function renderHomePage() {
  homeInjectCSS();
  app.innerHTML =
    '<div class="home-wrap">' +
      '<div class="home-top">' +
        '<div class="logo"><span class="sq">C</span><span class="name">CBMPilot</span></div>' +
        '<div class="home-jump"><span id="hm_jump_about">About</span><span id="hm_jump_howto">How to</span></div>' +
        '<div style="display:flex;gap:10px"><button class="btn" id="hm_signin">Sign in</button><button class="btn primary" id="hm_signup">Create account</button></div>' +
      '</div>' +
      '<div class="home-hero">' +
        '<h1>Progress monitoring that teaches, tracks, and reports — in one place.</h1>' +
        '<p class="home-sub">CBMPilot is the special educator’s one-stop shop: curriculum-based probes, adaptive diagnostics, Skill Builder lessons, service-minute compliance, and parent-ready reports, all living in your private cloud account.</p>' +
      '</div>' +
      '<div class="home-section" id="home_about">' +
        '<h2>About CBMPilot</h2>' +
        '<p>CBMPilot was built for special education teachers who carry the whole cycle: measure, teach, track, prove. Your caseload, IEP goals, and service mandates live in one private account. Probes and adaptive diagnostics return grade-equivalent scores that graph themselves across the year. And when it is time to show growth — to a parent, a team, or a district — one click prints a letterheaded report or exports the raw data.</p>' +
        '<div class="home-cards">' +
          '<div class="home-card"><div class="ic">&#128207;</div><h3>Measure</h3><p>CBM probes for fluency, math, and comprehension, plus adaptive diagnostics in five subjects. Students join from any device with a six-digit code — no student logins, ever.</p></div>' +
          '<div class="home-card"><div class="ic">&#127891;</div><h3>Teach</h3><p>A verified passage bank and Skill Builder lessons in context clues, main idea, and sequencing — plain-speech teacher scripts, modeled think-alouds, then guided practice.</p></div>' +
          '<div class="home-card"><div class="ic">&#128196;</div><h3>Report</h3><p>Progress, diagnostic, and compliance sections in one picker. Printed reports wear your school logo and name; raw data exports to Excel in a single click.</p></div>' +
        '</div>' +
        '<p class="home-privacy">Student testing screens never ask for a login and never change colors with the seasons — a one-time code opens a calm, distraction-free page. Your records stay in your private account, and the teacher’s workspace dresses itself for the school year.</p>' +
      '</div>' +
      '<div class="home-section" id="home_howto">' +
        '<h2>How to use CBMPilot</h2>' +
        '<ol class="home-steps">' +
          '<li><b>Set up your space.</b><span>Create your account, then open Settings to add your name, school, grades taught, and school logo. Pick a theme, or let the app follow the school year on its own.</span></li>' +
          '<li><b>Build your caseload.</b><span>Add students one by one or import a roster. Give each student goals with targets and due dates, and set weekly service mandates.</span></li>' +
          '<li><b>Measure.</b><span>Run a diagnostic for Baseline, Middle, or End-of-year standing, or create weekly probes. Mint a six-digit code and the student tests on any device while results save themselves.</span></li>' +
          '<li><b>Teach.</b><span>Open Skill Builder for the short lesson before the practice: the teacher script (I Do), a modeled example (We Do), then the passage (You Do). Print separate teacher and student copies.</span></li>' +
          '<li><b>Track and report.</b><span>Log service minutes against mandates, watch sparklines become growth graphs, and print parent-ready reports or export CSV whenever a meeting calls.</span></li>' +
        '</ol>' +
      '</div>' +
      '<div class="home-foot">CBMPilot &middot; SpEd Progress &middot; Compliance &middot; CBM &middot; Built for teachers, by teachers &middot; 2026</div>' +
    '</div>';
  document.getElementById("hm_signin").onclick = function () { homeView = "auth"; authMode = "signin"; renderLanding(); };
  document.getElementById("hm_signup").onclick = function () { homeView = "auth"; authMode = "signup"; renderLanding(); };
  document.getElementById("hm_jump_about").onclick = function () { var el = document.getElementById("home_about"); if (el) el.scrollIntoView({ behavior: "smooth" }); };
  document.getElementById("hm_jump_howto").onclick = function () { var el = document.getElementById("home_howto"); if (el) el.scrollIntoView({ behavior: "smooth" }); };
}

if (typeof renderLanding === "function") {
  var _homeOrigLanding = renderLanding;
  renderLanding = function () {
    if (homeView === "auth") {
      _homeOrigLanding();
      var card = document.querySelector(".signin-card");
      if (card && !document.getElementById("home_back")) {
        var back = document.createElement("div");
        back.id = "home_back";
        back.className = "home-back";
        back.textContent = "← Back to home";
        back.onclick = function () { homeView = "home"; renderLanding(); };
        card.insertBefore(back, card.firstChild);
      }
    } else {
      renderHomePage();
    }
  };
}

if (typeof signOut === "function") {
  var _homeOrigSignOut = signOut;
  signOut = function () { homeView = "home"; return _homeOrigSignOut(); };
}
