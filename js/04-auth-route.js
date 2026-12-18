// js/04-auth-route.js
// Sign-in / sign-up landing, password + magic-link auth, boot sequence,
// hash router, and first-run onboarding wizard.
// NOTE: boot() is NOT called here. It runs in js/12-init.js.

var authMode = 'signin';
var wizGradeSet = {};
var wizLogoRemove = false;

function authGradeChipsHtml(gradeSet) {
  var gradeList = ["K","1","2","3","4","5","6","7","8","9","10","11","12"];
  var html = "";
  for (var g = 0; g < gradeList.length; g++) {
    var gv = gradeList[gv === 0 ? "K" : gradeList[g]];
    var on = gradeSet[gradeList[g]] ? true : false;
    html += '<button class="btn sm" data-agrade="' + gradeList[g] + '" style="margin:0 6px 8px 0;' + (on ? 'background:#1c7a5a;color:#fff;border-color:#1c7a5a' : '') + '">' + gradeList[g] + '</button>';
  }
  return html;
}
function authReadGradeSet() {
  wizGradeSet = {};
  var btns = document.querySelectorAll('[data-agrade]');
  for (var b = 0; b < btns.length; b++) {
    var gv = btns[b].getAttribute('data-agrade');
    var on = btns[b].style.background === 'rgb(28, 122, 90)';
    if (on) wizGradeSet[gv] = true;
  }
}
async function authUploadLogo(fileInput, existingUrl) {
  if (!fileInput.files || !fileInput.files[0]) return existingUrl;
  var f = fileInput.files[0];
  var ext = f.name.split('.').pop() || 'png';
  var path = 'logo-' + session.user.id + '.' + ext;
  var up = await sb.storage.from('branding').upload(path, f, { upsert: true, contentType: f.type });
  if (up.error) { alert("Logo upload failed: " + up.error.message); return existingUrl; }
  return sb.storage.from('branding').getPublicUrl(path).data.publicUrl;
}

function renderLanding() {
  var formHtml = '';
  if (authMode === 'signin') {
    formHtml =
      '<div class="tag">SpEd Progress &middot; Compliance &middot; CBM</div>' +
      '<input class="email-input" id="f_email" type="email" placeholder="Email (your username)" autocomplete="email">' +
      '<input class="email-input" id="f_password" type="password" placeholder="Password" autocomplete="current-password" style="margin-top:10px">' +
      '<button class="email-btn" id="btn_signin">Sign in</button>' +
      '<div style="margin-top:14px;font-size:13px;text-align:center;line-height:1.6">' +
        '<a href="#" id="btn_forgot" style="color:#0056b3">Forgot password?</a>' +
        '<br><a href="#" id="btn_magic" style="color:#6b7280">Email me a sign-in link instead</a>' +
      '</div>' +
      '<div style="margin-top:18px;padding-top:14px;border-top:1px solid #eee;text-align:center;font-size:13px;color:#6b7280">New to CBMPilot? <a href="#" id="btn_to_signup" style="color:#0056b3;font-weight:600">Create an account</a></div>' +
      '<div class="msg" id="auth_msg" style="color:#c0392b;margin-top:12px;min-height:18px"></div>';
  } else {
    formHtml =
      '<div class="tag">Create your CBMPilot account</div>' +
      '<input class="email-input" id="f_email" type="email" placeholder="Email (will be your username)" autocomplete="email">' +
      '<input class="email-input" id="f_password" type="password" placeholder="Password (at least 6 characters)" autocomplete="new-password" style="margin-top:10px">' +
      '<input class="email-input" id="f_password2" type="password" placeholder="Confirm password" autocomplete="new-password" style="margin-top:10px">' +
      '<button class="email-btn" id="btn_signup">Create account</button>' +
      '<div style="margin-top:14px;font-size:13px;text-align:center;color:#6b7280">We\'ll send a confirmation link to your email.</div>' +
      '<div style="margin-top:18px;padding-top:14px;border-top:1px solid #eee;text-align:center;font-size:13px;color:#6b7280">Already have an account? <a href="#" id="btn_to_signin" style="color:#0056b3;font-weight:600">Sign in</a></div>' +
      '<div class="msg" id="auth_msg" style="color:#c0392b;margin-top:12px;min-height:18px"></div>';
  }
  app.innerHTML = '<div class="signin-wrap"><div class="signin-card"><div class="logo"><span class="sq">C</span><span class="name">CBMPilot</span></div>' + formHtml + '</div></div>';
  wireLanding();
}

function authMsg(t, color) {
  var el = document.getElementById('auth_msg');
  if (el) { el.textContent = t || ''; el.style.color = color || '#c0392b'; }
}

function wireLanding() {
  var bss = document.getElementById('btn_to_signup');
  var bsi = document.getElementById('btn_to_signin');
  if (bss) bss.onclick = function (e) { e.preventDefault(); authMode = 'signup'; renderLanding(); };
  if (bsi) bsi.onclick = function (e) { e.preventDefault(); authMode = 'signin'; renderLanding(); };
  var signin = document.getElementById('btn_signin');
  if (signin) signin.onclick = doPasswordSignIn;
  var signup = document.getElementById('btn_signup');
  if (signup) signup.onclick = doSignUp;
  var forgot = document.getElementById('btn_forgot');
  if (forgot) forgot.onclick = function (e) { e.preventDefault(); doForgotPassword(); };
  var magic = document.getElementById('btn_magic');
  if (magic) magic.onclick = function (e) { e.preventDefault(); doMagicLink(); };
  var pwd = document.getElementById('f_password');
  if (pwd) pwd.addEventListener('keydown', function (e) { if (e.key === 'Enter') (authMode === 'signin' ? doPasswordSignIn() : doSignUp()); });
  var email = document.getElementById('f_email');
  if (email && authMode === 'signin') email.addEventListener('keydown', function (e) { if (e.key === 'Enter' && document.getElementById('f_password').value) doPasswordSignIn(); });
}

async function doPasswordSignIn() {
  var email = (document.getElementById('f_email').value || '').trim();
  var pw = document.getElementById('f_password').value || '';
  if (!email || !pw) { authMsg("Enter your email and password."); return; }
  authMsg("Signing in...", "#1c7a5a");
  var r = await sb.auth.signInWithPassword({ email: email, password: pw });
  if (r.error) { authMsg(r.error.message); return; }
}

async function doSignUp() {
  var email = (document.getElementById('f_email').value || '').trim();
  var pw = document.getElementById('f_password').value || '';
  var pw2 = document.getElementById('f_password2').value || '';
  if (!email) { authMsg("Enter your email."); return; }
  if (pw.length < 6) { authMsg("Password must be at least 6 characters."); return; }
  if (pw !== pw2) { authMsg("Passwords do not match."); return; }
  authMsg("Creating account...", "#1c7a5a");
  var r = await sb.auth.signUp({
    email: email,
    password: pw,
    options: { emailRedirectTo: "https://www.cbmpilot.org" }
  });
  if (r.error) { authMsg(r.error.message); return; }
  authMsg("Account created! Check your inbox for a confirmation link.", "#1c7a5a");
  authMode = 'signin';
  setTimeout(function () { renderLanding(); authMsg("Check your inbox for a confirmation link, then sign in.", "#1c7a5a"); }, 50);
}

async function doForgotPassword() {
  var email = (document.getElementById('f_email').value || '').trim();
  if (!email) { authMsg("Type your email first, then click Forgot password."); return; }
  authMsg("Sending reset link...", "#1c7a5a");
  var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: "https://www.cbmpilot.org/#/reset-password" });
  if (r.error) { authMsg(r.error.message); return; }
  authMsg("Reset link sent. Check your inbox.", "#1c7a5a");
}

async function doMagicLink() {
  var email = (document.getElementById('f_email').value || '').trim();
  if (!email) { authMsg("Type your email first, then click the link."); return; }
  authMsg("Sending sign-in link...", "#1c7a5a");
  var r = await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false, emailRedirectTo: "https://www.cbmpilot.org" } });
  if (r.error) { authMsg(r.error.message); return; }
  authMsg("Check your inbox — click the link to sign in.", "#1c7a5a");
}

function signOut() { sb.auth.signOut(); }

async function boot() {
  try {
    var res = await sb.auth.getSession();
    session = res.data.session;
    if (location.hash.indexOf("#access_token=") === 0 || location.hash.indexOf("#error=") === 0) { history.replaceState(null, "", location.pathname); }
    if (session) {
      await bootstrapProfile();
      if (!location.hash || location.hash === "#") { location.hash = "#/"; }
      route();
    } else {
      renderLanding();
    }
    sb.auth.onAuthStateChange(function (event, s) {
      session = s;
      if (s) { bootstrapProfile().then(function () { route(); }); } else { authMode = 'signin'; renderLanding(); }
    });
  } catch (err) {
    renderLanding();
  }
}

function route() {
  if (session && profile && profile.onboarded === false) { showOnboardWizard(); return; }
  if (location.hash === "#/reset-password") { showResetPasswordForm(); return; }
  if (session && typeof quotePendingToday === 'function' && quotePendingToday()) { showQuoteGate(); return; }
  var h = location.hash || "#/";
  if (h.indexOf("#/probe/") === 0) {
    var goalId = h.slice(8);
    var need = (!curStudent || !curGoals.find(function (g) { return g.id === goalId; }));
    var p = need ? loadProfile(curStudent ? curStudent.id : null) : Promise.resolve();
    p.then(function () {
      var g = curGoals.find(function (x) { return x.id === goalId; });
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

function showResetPasswordForm() {
  app.innerHTML = '<div class="signin-wrap"><div class="signin-card"><div class="logo"><span class="sq">C</span><span class="name">CBMPilot</span></div><div class="tag">Set a new password</div><input class="email-input" id="rp_password" type="password" placeholder="New password (at least 6 characters)"><input class="email-input" id="rp_password2" type="password" placeholder="Confirm new password" style="margin-top:10px"><button class="email-btn" id="rp_submit">Update password</button><div class="msg" id="auth_msg" style="color:#c0392b;margin-top:12px;min-height:18px"></div></div></div>';
  document.getElementById('rp_submit').onclick = async function () {
    var pw = document.getElementById('rp_password').value || '';
    var pw2 = document.getElementById('rp_password2').value || '';
    if (pw.length < 6) { authMsg("Password must be at least 6 characters."); return; }
    if (pw !== pw2) { authMsg("Passwords do not match."); return; }
    authMsg("Updating...", "#1c7a5a");
    var r = await sb.auth.updateUser({ password: pw });
    if (r.error) { authMsg(r.error.message); return; }
    authMsg("Password updated! Redirecting...", "#1c7a5a");
    setTimeout(function () { location.hash = "#/"; }, 1200);
  };
}

function showOnboardWizard() {
  wizGradeSet = {};
  wizLogoRemove = false;
  var email = (session && session.user && session.user.email) ? session.user.email : "";
  app.innerHTML =
    '<div class="signin-wrap"><div class="signin-card" style="max-width:520px;text-align:left">' +
    '<div class="logo"><span class="sq">C</span><span class="name">CBMPilot</span></div>' +
    '<h2 style="margin:6px 0 4px">Welcome to CBMPilot</h2>' +
    '<div class="ctx" style="font-size:14px;color:#6b7280;margin-bottom:18px">You\'re signed in as <b>' + esc(email) + '</b>. Let\'s set up your profile — takes about a minute.</div>' +
    '<div class="field"><label>Teacher name</label><input id="wiz_name" class="form-control" placeholder="Your full name"></div>' +
    '<div class="field"><label>School name</label><input id="wiz_school" class="form-control" placeholder="e.g. Hopwood Middle School"></div>' +
    '<div class="field"><label>Grades you teach <span style="font-weight:normal;color:#6b7280">(tap all that apply)</span></label><div id="wiz_grades" style="margin-top:6px">' + authGradeChipsHtml({}) + '</div></div>' +
    '<div class="field"><label>School logo <span style="font-weight:normal;color:#6b7280">(optional)</span></label><div id="wiz_logo_prev" class="mini" style="margin-bottom:8px">No logo uploaded yet.</div><input type="file" id="wiz_logo" accept="image/png, image/jpeg, image/svg+xml" style="font-size:13px"></div>' +
    '<div class="actions" style="margin-top:18px"><button class="btn" id="wiz_skip">Skip for now</button><button class="btn primary" id="wiz_save">Save &amp; start using CBMPilot</button></div>' +
    '<div class="msg" id="auth_msg" style="color:#c0392b;margin-top:12px;min-height:18px"></div>' +
    '</div></div>';
  var gbtns = document.querySelectorAll('[data-agrade]');
  for (var b = 0; b < gbtns.length; b++) {
    gbtns[b].onclick = function () {
      var gv = this.getAttribute('data-agrade');
      if (wizGradeSet[gv]) { delete wizGradeSet[gv]; this.style.background = ""; this.style.color = ""; this.style.borderColor = ""; }
      else { wizGradeSet[gv] = true; this.style.background = "#1c7a5a"; this.style.color = "#fff"; this.style.borderColor = "#1c7a5a"; }
    };
  }
  document.getElementById('wiz_skip').onclick = async function () {
    var upd = await sb.from('profiles').update({ onboarded: true }).eq('id', session.user.id);
    if (upd.error) { authMsg("Could not save profile: " + upd.error.message); return; }
    await bootstrapProfile();
    location.hash = "#/";
  };
  document.getElementById('wiz_save').onclick = async function () {
    var name = (document.getElementById('wiz_name').value || '').trim();
    var school = (document.getElementById('wiz_school').value || '').trim();
    if (!name) { authMsg("Please enter your name."); return; }
    var gradesArr = Object.keys(wizGradeSet);
    var logoUrl = (profile && profile.logo_url) ? profile.logo_url : '';
    var fileInput = document.getElementById('wiz_logo');
    authMsg("Saving...", "#1c7a5a");
    logoUrl = await authUploadLogo(fileInput, logoUrl);
    var upd = await sb.from('profiles').update({
      full_name: name,
      school: school,
      grades_taught: gradesArr.join(', '),
      logo_url: logoUrl,
      onboarded: true
    }).eq('id', session.user.id);
    if (upd.error) { authMsg("Could not save profile: " + upd.error.message); return; }
    await bootstrapProfile();
    location.hash = "#/";
  };
}
