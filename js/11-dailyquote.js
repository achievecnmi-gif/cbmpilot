// js/11-dailyquote.js
// Daily motivational quote gate: shows once per day, before any route renders.
// Fails OPEN: if anything here errors, the app renders normally.

const QUOTE_KEY = "cbm_quote_day";

const QUOTE_CSS = `
#quoteGate { position: fixed; inset: 0; background: linear-gradient(160deg, #0f3a2e 0%, #16463a 100%); z-index: 999; display: flex; align-items: center; justify-content: center; padding: 24px; }
.quote-card { position: relative; background: #faf6ee; border-radius: 16px; padding: 44px 46px 34px; max-width: 560px; width: 100%; box-shadow: 0 24px 60px rgba(0,0,0,0.35); text-align: center; }
.quote-mark { font-size: 54px; line-height: 1; color: #e0861e; font-family: Georgia, serif; margin-bottom: 10px; }
.quote-text { font-family: Georgia, serif; font-style: italic; font-size: 22px; line-height: 1.55; color: #1c4d40; margin-bottom: 14px; }
.quote-by { font-size: 14px; color: #7a7365; margin-bottom: 22px; }
.quote-hello { font-size: 13px; color: #7a7365; margin-bottom: 16px; }
.quote-x { position: absolute; top: 12px; right: 14px; background: none; border: none; font-size: 22px; color: #8a8272; cursor: pointer; line-height: 1; }
.quote-x:hover { color: #1c4d40; }
@media print { #quoteGate { display: none !important; } }
`;
(function () { const st = document.createElement("style"); st.textContent = QUOTE_CSS; document.head.appendChild(st); })();

const QUOTES = [
  { t: "People will forget what you said, people will forget what you did, but people will never forget how you made them feel.", b: "Maya Angelou" },
  { t: "I am the decisive element in the classroom. It is my personal approach that creates the climate.", b: "Haim Ginott" },
  { t: "Look for the helpers. You will always find people who are helping.", b: "Fred Rogers" },
  { t: "Education is not the filling of a pail, but the lighting of a fire.", b: "W.B. Yeats" },
  { t: "The mind is not a vessel to be filled, but a fire to be kindled.", b: "Plutarch" },
  { t: "Every child deserves a champion: an adult who will never give up on them.", b: "Rita Pierson" },
  { t: "Kids don't learn from people they don't like.", b: "Rita Pierson" },
  { t: "It is the supreme art of the teacher to awaken joy in creative expression and knowledge.", b: "Albert Einstein" },
  { t: "Tell me and I forget, teach me and I may remember, involve me and I learn.", b: "Benjamin Franklin" },
  { t: "Success is the sum of small efforts, repeated day in and day out.", b: "Robert Collier" },
  { t: "The expert in anything was once a beginner.", b: "Helen Hayes" },
  { t: "Believe you can and you're halfway there.", b: "Theodore Roosevelt" },
  { t: "It always seems impossible until it's done.", b: "Nelson Mandela" },
  { t: "Do the best you can until you know better. Then when you know better, do better.", b: "Maya Angelou" },
  { t: "Children are great imitators. So give them something great to imitate.", b: "Unknown" },
  { t: "Teaching is the one profession that creates all other professions.", b: "Unknown" },
  { t: "A teacher affects eternity; he can never tell where his influence stops.", b: "Henry Adams" },
  { t: "The beautiful thing about learning is that no one can take it away from you.", b: "B.B. King" },
  { t: "Slow progress is still progress.", b: "Unknown" },
  { t: "Small steps every day.", b: "Unknown" },
  { t: "You don't have to be great to start, but you have to start to be great.", b: "Zig Ziglar" },
  { t: "Perseverance is not a long race; it is many short races one after the other.", b: "Walter Elliot" },
  { t: "There are no shortcuts to any place worth going.", b: "Beverly Sills" },
  { t: "Wonder rather than doubt is the root of all knowledge.", b: "Abraham Joshua Heschel" },
  { t: "Every student can learn, just not on the same day, in the same way.", b: "George Evans" },
  { t: "Fair is not always equal, and equal is not always fair.", b: "Unknown" },
  { t: "The goal is progress, not perfection.", b: "Unknown" },
  { t: "Celebrate the tiny wins; they compound.", b: "Unknown" },
  { t: "A year from now you may wish you had started today.", b: "Karen Lamb" },
  { t: "The best time to plant a tree was 20 years ago. The second best time is now.", b: "Chinese proverb" },
  { t: "Patience is not the ability to wait, but the ability to keep a good attitude while waiting.", b: "Joyce Meyer" },
  { t: "Gentle persistence outlives talent.", b: "Unknown" },
  { t: "You teach who you are, not just what you know.", b: "Unknown" },
  { t: "Behind every student who believes in themselves is a teacher who believed in them first.", b: "Unknown" },
  { t: "Data tells you where to go; relationships get you there.", b: "Unknown" },
  { t: "Progress monitoring is an act of hope.", b: "Unknown" },
  { t: "The IEP is a promise; the schedule is how we keep it.", b: "Unknown" }
];

function quotePendingToday() {
  try { return localStorage.getItem(QUOTE_KEY) !== today(); } catch (e) { return false; }
}

function quoteForToday() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const doy = Math.floor((now - start) / 86400000);
  return QUOTES[doy % QUOTES.length];
}

function greetingWord() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function longDateToday() {
  const d = new Date();
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const mons = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return days[d.getDay()] + ", " + mons[d.getMonth()] + " " + d.getDate();
}

function showQuoteGate() {
  if (document.getElementById("quoteGate")) return;
  const q = quoteForToday();
  const name = (profile && profile.full_name) ? ", " + esc(profile.full_name) : "";
  const gate = document.createElement("div");
  gate.id = "quoteGate";
  gate.innerHTML = '<div class="quote-card"><button class="quote-x" id="quoteX" title="Dismiss">&times;</button><div class="quote-mark">&#10077;</div><div class="quote-text">' + esc(q.t) + '</div><div class="quote-by">&mdash; ' + esc(q.b) + '</div><div class="quote-hello">' + greetingWord() + name + ' &middot; ' + longDateToday() + '</div><button class="btn primary" id="quoteGo">Start my day</button></div>';
  document.body.appendChild(gate);
  document.getElementById("quoteX").onclick = dismissQuoteGate;
  document.getElementById("quoteGo").onclick = dismissQuoteGate;
}

function dismissQuoteGate() {
  try { localStorage.setItem(QUOTE_KEY, today()); } catch (e) {}
  const gate = document.getElementById("quoteGate");
  if (gate) gate.remove();
  route();
}
