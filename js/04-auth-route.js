// js/04-auth-route.js
// Sign-in screen, magic-link auth, boot sequence, and hash router.
// NOTE: boot() is NOT called here. It runs in js/12-init.js.

function renderSignIn() {
  app.innerHTML = '<div class="signin-wrap"><div class="signin-card"><div class="logo"><span class="sq">C</span><span class="name">CBMPilot</span></div><div class="tag">SpEd Progress &middot; Compliance &middot; CBM</div><input class="email-input" id="f_email" type="email" placeholder="you@school.org"><button class="email-btn" id="go">Email me a sign-in link</button></div></div>';
  document.getElementById("go").onclick = signIn;
}

function signIn() {
  const email = document.getElementById("f_email").value.trim();
  if (!email) { alert("Type your email first."); return; }
  sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, emailRedirectTo: "https://www.cbmpilot.org" } }).then(function (res) {
    if (res.error) alert(res.error.message);
    else alert("Check your inbox - click the link to sign in.");
  });
}

function signOut() { sb.auth.signOut(); }

async function boot() {
  try {
    const res = await sb.auth.getSession();
    session = res.data.session;
    if (location.hash.indexOf("#access_token=") === 0 || location.hash.indexOf("#error=") === 0) { history.replaceState(null, "", location.pathname); }
    if (session) {
      await bootstrapProfile();
      if (!location.hash || location.hash === "#") { location.hash = "#/"; }
      route();
    } else {
      renderSignIn();
    }
    sb.auth.onAuthStateChange(function (event, s) {
      session = s;
      if (s) { bootstrapProfile().then(function () { route(); }); } else { renderSignIn(); }
    });
  } catch (err) {
    renderSignIn();
  }
}

function route() {
  if (session && profile && profile.onboarded === false) { showOnboardWizard(); return; }
  if (session && quotePendingToday()) { showQuoteGate(); return; }
  const h = location.hash || "#/";
  if (h.indexOf("#/probe/") === 0) {
    const goalId = h.slice(8);
    const need = (!curStudent || !curGoals.find(function (g) { return g.id === goalId; }));
    const p = need ? loadProfile(curStudent ? curStudent.id : null) : Promise.resolve();
    p.then(function () {
      const g = curGoals.find(function (x) { return x.id === goalId; });
      if (!g) { location.hash = "#/student/" + (curStudent ? curStudent.id : ""); return; }
      if (g.subject && g.subject.indexOf("Math") === 0) {
        renderMathProbeScreen(goalId);
      } else if (g.subject === "Reading Comprehension") {
        openComprehensionProbeModal(goalId);
      } else {
        renderProbeScreen(goalId);
      }
    });
  } else if (h.indexOf("#/student/") === 0) {
    loadProfile(h.slice(10));
  } else if (h.indexOf("#/schedule") === 0) {
    renderSchedulePage();
  } else if (h.indexOf("#/passage-bank") === 0) {
    loadCaseload().then(renderPassageBank);
  } else {
    loadCaseload().then(renderCaseload);
  }
}
