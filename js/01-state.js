// js/01-state.js
// Global application state and DOM handles

// --- Auth & profile ---
let session = null;
let profile = null;

// --- Caseload-level caches ---
let students = [];
let goalMap = {};
let mandateMap = {};

// --- Current student profile caches ---
let curStudent = null;
let curGoals = [];
let curMandates = [];
let curLogs = [];
let curResults = [];

// --- Passage bank (loaded once from probe_bank table) ---
let probeBank = [];

// --- Compliance report calendar picker ---
let calPick = { start: null, end: null, vy: 0, vm: 0 };

// --- Reading probe session state ---
let probeState = {
  goalId: null,
  words: [],
  errors: new Set(),
  timeLeft: 60,
  timerId: null,
  isRunning: false,
  totalWords: 0,
  stopIndex: -1,
  mode: 'error',
  endTime: null,
  band: null,
  passageId: null,
  passageTitle: '',
  passageBody: ''
};

// --- Math probe session state ---
let mathState = {
  goalId: null,
  skill: 'single_add',
  problems: [],
  errors: new Set(),
  timeLeft: 120,
  timerId: null,
  isRunning: false,
  stopIndex: -1,
  mode: 'error',
  gradingEnabled: false,
  endTime: null
};

// --- DOM handles (scripts load at end of body, so these exist) ---
const app = document.getElementById("app");
const overlay = document.getElementById("overlay");
const modalBox = document.getElementById("modalBox");
const reportPrint = document.getElementById("reportPrint");
