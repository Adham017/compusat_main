(function () {
  "use strict";

  const STUDY_STORAGE_KEY = "compusat_study";

  const viewMeta = {
    dashboard: ["Today\u2019s focus", "Dashboard"],
    roadmap: ["8-week AI journey", "Roadmap"],
    math: ["44-question SAT Math test", "Math Mock"],
    "english-mock": ["54-question R&W test", "English Mock"],
    skills: ["IELTS & SAT R&W", "Skills"],
    mistakes: ["Learn from mistakes", "Mistake log"],
    quiz: ["5-minute practice", "Daily quiz"],
    vocabulary: ["Build your word bank", "Vocabulary"],
    progress: ["Last 30 days", "Progress"],
    profile: ["Account, AI, and goals", "Profile"],
  };

  const MAP_NODE_COORDS = [
    { week: 1, x: 75, y: 430 },
    { week: 2, x: 218, y: 368 },
    { week: 3, x: 275, y: 252 },
    { week: 4, x: 461, y: 270 },
    { week: 5, x: 628, y: 238 },
    { week: 6, x: 720, y: 144 },
    { week: 7, x: 848, y: 96 },
    { week: 8, x: 970, y: 110 },
  ];

  const mathQuestions = window.CompuQuestions.mathMock;
  const englishMockQuestions = window.CompuQuestions.englishMock;
  const dailyQuizQuestions = window.CompuQuestions.dailyQuizzes;
  const defaultVocabList = window.CompuQuestions.defaultVocab;

  const MATH_MODULE_SIZE = 22;
  const MATH_TOTAL = mathQuestions.length;
  const MATH_MODULE_SECONDS = 2100;
  const MATH_DOMAIN_KEYS = ["algebra", "advanced", "data", "geometry"];

  const mathState = {
    module: 1,
    index: 0, // 0..21 inside current module
    answers: Array(mathQuestions.length).fill(null),
    eliminated: mathQuestions.map(() => new Set()),
    review: new Set(),
    eliminationMode: false,
    seconds: MATH_MODULE_SECONDS,
    timer: null,
    inBreak: false,
    finished: false,
  };

  const mockState = {
    module: 1,
    index: 0, // 0..26 inside current module
    answers: Array(englishMockQuestions.length).fill(null),
    eliminated: englishMockQuestions.map(() => new Set()),
    review: new Set(),
    eliminationMode: false,
    seconds: 1920,
    timer: null,
    inBreak: false,
    finished: false,
  };

  const quizState = {
    date: null,
    order: [],
    index: 0,
    score: 0,
    answered: false,
    selected: null,
  };

  let activeVocabIndex = 0;
  let activeRoadmapWeek = null;
  let lastRoadmapParams = null;
  let roadmapGenerating = false;
  let currentUser = null;
  let currentView = "dashboard";
  let toastTimer = null;
  let pointerFrame = 0;
  let lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  document.addEventListener("DOMContentLoaded", init);

  const GOOGLE_AUTH_MESSAGE = "compusat-google-auth";

  function init() {
    if (handleGoogleRedirect()) return;
    detectCapabilities();
    migrateLegacyStudyContent();
    initTheme();
    initPointerEffects();
    initAuth();
    initNavigation();
    initCommandPalette();
    initDialogs();
    recordActiveDay();
    initDashboard();
    initRoadmap();
    initEnglishMock();
    initMath();
    initSkills();
    initStudyTools();
    initAiSettings();
    initDataControls();
    restoreStudyData();
    updateDate();

    currentUser = window.CompuAuth.currentUser();
    if (currentUser) enterApp(currentUser, false);
  }

  function todayIso() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function defaultExamDateIso() {
    const d = new Date();
    d.setDate(d.getDate() + 56);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function defaultMistakes() {
    return [
      {
        id: "m-1",
        tag: "Transitions",
        title: "The roles of “however” and “therefore”",
        note: "I chose a result connector instead of a contrast one.",
        section: "R&W",
        date: "Sample",
      },
      {
        id: "m-2",
        tag: "Linear equations",
        title: "Losing a negative sign",
        note: "When dividing both sides of an equation by −2, double-check the sign.",
        section: "Math",
        date: "Sample",
      },
    ];
  }

  function defaultStudyState() {
    return {
      tasks: [false, false, false],
      ieltsScore: null,
      ieltsScores: {},
      ieltsTargetBand: 7,
      studyMinutes: {
        english: 90,
        math: 90,
      },
      englishTarget: 720,
      englishMockResult: null,
      englishMockProgress: null,
      mathMockProgress: null,
      mathScore: null,
      mathTarget: 760,
      mathDomainStats: null,
      mathWrongIndices: [],
      mathAnswers: [],
      roadmapSection: "english",
      englishPath: "ielts",
      roadmaps: {
        english: null,
        math: null,
      },
      examDate: defaultExamDateIso(),
      examTarget: 1450,
      scoreHistory: [],
      mistakes: defaultMistakes(),
      vocab: {
        learnedWords: [],
        customWords: [],
      },
      quiz: {
        date: todayIso(),
        order: null,
        index: 0,
        score: 0,
        answered: false,
        selected: null,
      },
      activeDays: [todayIso()],
    };
  }

  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function stringValue(value, limit) {
    return typeof value === "string" ? value.slice(0, limit) : "";
  }

  function hashString(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seed) {
    let state = seed || 1;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function getDailyQuizOrder(dateIso) {
    const order = dailyQuizQuestions.map((_, index) => index);
    const random = seededRandom(hashString(dateIso));
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
    }
    return order;
  }

  function sanitizeQuizState(rawQuiz) {
    const today = todayIso();
    const length = dailyQuizQuestions.length;
    const fresh = {
      date: today,
      order: getDailyQuizOrder(today),
      index: 0,
      score: 0,
      answered: false,
      selected: null,
    };
    if (!isPlainObject(rawQuiz) || rawQuiz.date !== today) return fresh;
    const order = Array.isArray(rawQuiz.order) && rawQuiz.order.length === length &&
      rawQuiz.order.every((value) => Number.isInteger(value) && value >= 0 && value < length) &&
      new Set(rawQuiz.order).size === length
      ? rawQuiz.order.slice()
      : fresh.order;
    const index = Number.isInteger(rawQuiz.index) && rawQuiz.index >= 0 && rawQuiz.index <= length ? rawQuiz.index : 0;
    const score = Number.isInteger(rawQuiz.score) && rawQuiz.score >= 0 && rawQuiz.score <= length ? rawQuiz.score : 0;
    const answered = Boolean(rawQuiz.answered) && index < length;
    const selected = Number.isInteger(rawQuiz.selected) && rawQuiz.selected >= 0 && rawQuiz.selected < 4 ? rawQuiz.selected : null;
    return { date: today, order, index, score, answered, selected: answered ? selected : null };
  }

  function planWeekTasks(week) {
    if (!isPlainObject(week)) return [];
    if (Array.isArray(week.days)) {
      return week.days.flatMap((day) => (isPlainObject(day) && Array.isArray(day.tasks) ? day.tasks : []));
    }
    return Array.isArray(week.tasks) ? week.tasks : [];
  }

  function planTasks(plan) {
    if (!isPlainObject(plan) || !Array.isArray(plan.weeks)) return [];
    return plan.weeks.flatMap(planWeekTasks);
  }

  function sanitizeIeltsScores(raw) {
    if (!isPlainObject(raw)) return {};
    const out = {};
    ["listening", "reading", "writing", "speaking", "overall"].forEach((key) => {
      const value = Number(raw[key]);
      if (Number.isFinite(value) && value >= 0 && value <= 9) out[key] = Math.round(value * 2) / 2;
    });
    return out;
  }

  function normalizePlanDays(rawDays) {
    return rawDays.slice(0, 7).map((day, index) => {
      if (!isPlainObject(day)) return null;
      const tasks = (Array.isArray(day.tasks) ? day.tasks : []).slice(0, 4)
        .filter((task) => isPlainObject(task) && typeof task.task === "string" && task.task.trim())
        .map((task) => ({
          section: stringValue(task.section, 40) || "SAT",
          minutes: Math.max(5, Math.min(240, Math.round(Number(task.minutes) || 20))),
          task: stringValue(task.task, 180),
          goal: stringValue(task.goal, 160),
          done: Boolean(task.done),
        }));
      if (!tasks.length) return null;
      return { day: index + 1, isRest: index === 6, tasks };
    }).filter(Boolean);
  }

  function normalizePlanWeeks(weeks) {
    return weeks.slice(0, 12).map((week, index) => {
      if (!isPlainObject(week)) return null;
      const days = normalizePlanDays(Array.isArray(week.days) ? week.days : []);
      if (!days.length) return null;
      const minutes = days.reduce((sum, day) => sum + day.tasks.reduce((daySum, task) => daySum + task.minutes, 0), 0);
      return {
        week: index + 1,
        focus: stringValue(week.focus, 48) || "SAT",
        phase: stringValue(week.phase, 40),
        title: stringValue(week.title, 80) || `Week ${index + 1}`,
        goal: stringValue(week.goal, 200),
        hours: Math.round((minutes / 60) * 10) / 10,
        days,
      };
    }).filter(Boolean);
  }

  function rebuildPlanFromScratch(plan) {
    const builder = window.CompuAI && window.CompuAI.buildLocalRoadmap;
    if (typeof builder !== "function") return null;
    const section = plan.section === "math" ? "math" : "english";
    const source = stringValue(plan.source, 30) ||
      (section === "math" ? "math_mock" : Number.isFinite(Number(plan.ieltsScore)) ? "ielts" : "mock54");
    const weekCount = Math.max(4, Math.min(12, Array.isArray(plan.weeks) && plan.weeks.length ? plan.weeks.length : 8));
    const rebuilt = builder({
      section,
      source,
      currentScore: Number.isFinite(Number(plan.currentScore)) ? Number(plan.currentScore) : 500,
      targetScore: Number.isFinite(Number(plan.targetScore)) ? Number(plan.targetScore) : 720,
      ieltsScore: Number.isFinite(Number(plan.ieltsScore)) ? Number(plan.ieltsScore) : null,
      ieltsScores: isPlainObject(plan.ieltsScores) ? plan.ieltsScores : null,
      ieltsTargetBand: Number.isFinite(Number(plan.ieltsTargetBand)) ? Number(plan.ieltsTargetBand) : null,
      examDate: /^\d{4}-\d{2}-\d{2}$/.test(String(plan.examDate)) ? String(plan.examDate) : "",
      weekCount,
      minutesPerDay: Number(plan.minutesPerDay) || 90,
      domainStats: {},
      mistakes: [],
    });
    if (!isPlainObject(rebuilt) || !Array.isArray(rebuilt.weeks)) return null;
    rebuilt.weeks.forEach((week, weekIndex) => {
      const oldWeek = Array.isArray(plan.weeks) ? plan.weeks[weekIndex] : null;
      if (!oldWeek) return;
      const oldTasks = planWeekTasks(oldWeek);
      planWeekTasks(week).forEach((task, taskIndex) => {
        if (oldTasks[taskIndex] && oldTasks[taskIndex].done) task.done = true;
      });
    });
    if (plan.createdAt) rebuilt.createdAt = stringValue(plan.createdAt, 40);
    if (plan.sourceLabel) rebuilt.sourceLabel = stringValue(plan.sourceLabel, 60);
    return rebuilt;
  }

  function sanitizeStoredPlan(plan) {
    if (!isPlainObject(plan) || !Array.isArray(plan.weeks) || !plan.weeks.length) return null;
    const hasLegacyWeeks = plan.weeks.some((week) => !isPlainObject(week) || !Array.isArray(week.days));
    if (hasLegacyWeeks) return rebuildPlanFromScratch(plan);
    const weeks = normalizePlanWeeks(plan.weeks);
    if (!weeks.length) return null;
    const generation = isPlainObject(plan.generation) ? plan.generation : {};
    return {
      version: 2,
      section: plan.section === "math" ? "math" : "english",
      track: stringValue(plan.track, 20) || (plan.section === "math" ? "math" : "sat_rw"),
      source: stringValue(plan.source, 30),
      sourceLabel: stringValue(plan.sourceLabel, 60) || "Diagnostic",
      currentScore: Math.max(0, Math.min(800, Number(plan.currentScore) || 0)),
      targetScore: Math.max(0, Math.min(800, Number(plan.targetScore) || 0)),
      ieltsScore: Number.isFinite(Number(plan.ieltsScore)) ? Number(plan.ieltsScore) : null,
      ieltsScores: isPlainObject(plan.ieltsScores) ? sanitizeIeltsScores(plan.ieltsScores) : null,
      ieltsTargetBand: Number.isFinite(Number(plan.ieltsTargetBand)) ? Number(plan.ieltsTargetBand) : null,
      examDate: /^\d{4}-\d{2}-\d{2}$/.test(String(plan.examDate)) ? String(plan.examDate) : null,
      weekCount: weeks.length,
      minutesPerDay: Math.max(30, Math.min(240, Number(plan.minutesPerDay) || 90)),
      missingFields: Array.isArray(plan.missingFields)
        ? plan.missingFields.filter((item) => typeof item === "string").slice(0, 6).map((item) => item.slice(0, 160))
        : [],
      generatedBy: stringValue(plan.generatedBy, 20) || "local",
      createdAt: stringValue(plan.createdAt, 40),
      title: stringValue(plan.title, 80) || "Personal plan",
      summary: stringValue(plan.summary, 420),
      focusAreas: Array.isArray(plan.focusAreas)
        ? plan.focusAreas.filter((area) => typeof area === "string").slice(0, 8).map((area) => area.slice(0, 48))
        : [],
      generation: {
        status: generation.status === "generating" || generation.status === "partial" ? generation.status : "complete",
        totalWeeks: Number.isFinite(Number(generation.totalWeeks)) && Number(generation.totalWeeks) >= weeks.length
          ? Number(generation.totalWeeks)
          : weeks.length,
        nextWeek: Number.isFinite(Number(generation.nextWeek)) ? Number(generation.nextWeek) : weeks.length + 1,
        error: stringValue(generation.error, 200),
      },
      weeks,
    };
  }

  function sanitizeStoredMistakes(list) {
    if (!Array.isArray(list)) return null;
    return list.slice(0, 60)
      .filter((item) => isPlainObject(item) && typeof item.title === "string" && item.title.trim())
      .map((item, index) => ({
        id: stringValue(item.id, 80) || `m-restored-${index}`,
        tag: stringValue(item.tag, 32) || "SAT",
        title: stringValue(item.title, 120),
        note: stringValue(item.note, 200),
        section: stringValue(item.section, 16) || "SAT",
        date: stringValue(item.date, 40),
      }));
  }

  function sanitizeStoredVocab(rawVocab) {
    const vocab = isPlainObject(rawVocab) ? rawVocab : {};
    const learnedWords = Array.isArray(vocab.learnedWords)
      ? vocab.learnedWords.filter((word) => typeof word === "string").slice(0, 200).map((word) => word.slice(0, 80))
      : [];
    const customWords = Array.isArray(vocab.customWords)
      ? vocab.customWords.slice(0, 100)
        .filter((item) => isPlainObject(item) && typeof item.word === "string" && item.word.trim())
        .map((item) => ({
          word: stringValue(item.word, 40),
          pron: stringValue(item.pron, 80) || "custom word",
          meaning: stringValue(item.meaning, 80) || "Custom vocabulary word",
          example: stringValue(item.example, 240),
        }))
      : [];
    return { learnedWords, customWords };
  }

  const LEGACY_UZBEK_TEXT_RE = /[\u2018\u02bb\u02bc]|\b(?:hafta|savol|javob|natija|maqsad|mashq|vazifa|imtihon|bosqich|tahlil|shaxsiy|kerak|uchun|bilan|yoki|keyingi|avvalgi|o\u2018rgan)\b/i;

  const LEGACY_MISTAKE_MAP = {
    "\u201cHowever\u201d va \u201ctherefore\u201d vazifasi": {
      title: "The roles of \u201chowever\u201d and \u201ctherefore\u201d",
      note: "I chose a result connector instead of a contrast one.",
    },
    "Manfiy ishorani yo\u2018qotish": {
      title: "Losing a negative sign",
      note: "When dividing both sides of an equation by \u22122, double-check the sign.",
    },
  };

  function planTextForLanguage(plan) {
    if (!isPlainObject(plan)) return "";
    const chunks = [stringValue(plan.title, 80), stringValue(plan.summary, 420)];
    if (Array.isArray(plan.focusAreas)) {
      chunks.push(...plan.focusAreas.filter((area) => typeof area === "string"));
    }
    if (Array.isArray(plan.weeks)) {
      plan.weeks.forEach((week) => {
        if (!isPlainObject(week)) return;
        chunks.push(stringValue(week.title, 80), stringValue(week.goal, 200), stringValue(week.focus, 48));
        planWeekTasks(week).forEach((task) => {
          chunks.push(stringValue(task && task.task, 180), stringValue(task && task.goal, 160), stringValue(task && task.section, 40));
        });
      });
    }
    return chunks.join(" \n ");
  }

  function planNeedsEnglish(plan) {
    return isPlainObject(plan) && LEGACY_UZBEK_TEXT_RE.test(planTextForLanguage(plan));
  }

  function rebuildPlanInEnglish(plan) {
    return rebuildPlanFromScratch(plan) || plan;
  }

  function migrateLegacyStudyContent() {
    const data = readStudyData();
    let changed = false;

    const mistakes = data.mistakes.map((item) => {
      let next = item;
      const fix = LEGACY_MISTAKE_MAP[next.title];
      if (fix) {
        next = { ...next, title: fix.title, note: fix.note };
        changed = true;
      }
      if (next.tag === "Namuna") {
        next = { ...next, tag: "Sample" };
        changed = true;
      }
      if (next.date === "Namuna") {
        next = { ...next, date: "Sample" };
        changed = true;
      }
      return next;
    });

    const customWords = data.vocab.customWords.map((item) => {
      let next = item;
      if (item.pron === "shaxsiy so\u2018z") {
        next = { ...next, pron: "custom word" };
        changed = true;
      }
      if (item.meaning === "Shaxsiy lug\u2018at so\u2018zi") {
        next = { ...next, meaning: "Custom vocabulary word" };
        changed = true;
      }
      return next;
    });

    const roadmaps = { ...data.roadmaps };
    ["english", "math"].forEach((section) => {
      if (planNeedsEnglish(roadmaps[section])) {
        roadmaps[section] = rebuildPlanInEnglish(roadmaps[section]);
        changed = true;
      }
    });

    if (changed) {
      saveStudyData({ mistakes, vocab: { ...data.vocab, customWords }, roadmaps });
    }
    return changed;
  }

  function readStudyData() {
    const base = defaultStudyState();
    try {
      const raw = JSON.parse(localStorage.getItem(STUDY_STORAGE_KEY) || "{}");
      const storedMistakes = sanitizeStoredMistakes(raw.mistakes);
      const storedHistory = Array.isArray(raw.scoreHistory)
        ? raw.scoreHistory
          .filter((item) => isPlainObject(item) && Number.isFinite(item.total) &&
            Number.isFinite(item.rw) && Number.isFinite(item.math))
          .slice(-12)
          .map((item) => ({
            label: stringValue(item.label, 40),
            total: item.total,
            rw: item.rw,
            math: item.math,
          }))
        : [];
      return {
        ...base,
        tasks: Array.isArray(raw.tasks) ? raw.tasks.slice(0, 20).map(Boolean) : base.tasks,
        ieltsScore: typeof raw.ieltsScore === "number" && Number.isFinite(raw.ieltsScore) ? raw.ieltsScore : null,
        ieltsScores: sanitizeIeltsScores(raw.ieltsScores),
        ieltsTargetBand: typeof raw.ieltsTargetBand === "number" && Number.isFinite(raw.ieltsTargetBand)
          ? Math.max(0, Math.min(9, raw.ieltsTargetBand))
          : base.ieltsTargetBand,
        studyMinutes: {
          english: Math.max(30, Math.min(240, Number(raw.studyMinutes?.english) || base.studyMinutes.english)),
          math: Math.max(30, Math.min(240, Number(raw.studyMinutes?.math) || base.studyMinutes.math)),
        },
        englishTarget: typeof raw.englishTarget === "number" && Number.isFinite(raw.englishTarget) ? Math.max(200, Math.min(800, raw.englishTarget)) : base.englishTarget,
        englishMockResult: isPlainObject(raw.englishMockResult) && typeof raw.englishMockResult.score === "number" ? raw.englishMockResult : null,
        englishMockProgress: isPlainObject(raw.englishMockProgress) && Array.isArray(raw.englishMockProgress.answers) ? raw.englishMockProgress : null,
        mathMockProgress: isPlainObject(raw.mathMockProgress) && Array.isArray(raw.mathMockProgress.answers) ? raw.mathMockProgress : null,
        mathScore: typeof raw.mathScore === "number" && Number.isFinite(raw.mathScore) ? raw.mathScore : null,
        mathTarget: typeof raw.mathTarget === "number" && Number.isFinite(raw.mathTarget) ? raw.mathTarget : base.mathTarget,
        mathDomainStats: isPlainObject(raw.mathDomainStats) ? raw.mathDomainStats : null,
        mathWrongIndices: Array.isArray(raw.mathWrongIndices)
          ? raw.mathWrongIndices.filter((index) => Number.isInteger(index) && index >= 0 && index < mathQuestions.length)
          : [],
        mathAnswers: Array.isArray(raw.mathAnswers)
          ? raw.mathAnswers.slice(0, mathQuestions.length).map((value) => (
            Number.isInteger(value) && value >= 0 && value < 4 ? value : null
          ))
          : [],
        roadmapSection: raw.roadmapSection === "math" ? "math" : "english",
        englishPath: raw.englishPath === "mock" ? "mock" : "ielts",
        roadmaps: {
          english: sanitizeStoredPlan(raw.roadmaps?.english),
          math: sanitizeStoredPlan(raw.roadmaps?.math),
        },
        examDate: typeof raw.examDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.examDate) ? raw.examDate : base.examDate,
        examTarget: typeof raw.examTarget === "number" && Number.isFinite(raw.examTarget) ? raw.examTarget : base.examTarget,
        scoreHistory: storedHistory,
        mistakes: storedMistakes !== null ? storedMistakes : base.mistakes,
        vocab: sanitizeStoredVocab(raw.vocab),
        quiz: sanitizeQuizState(raw.quiz),
        activeDays: Array.isArray(raw.activeDays) && raw.activeDays.length
          ? raw.activeDays.filter((day) => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)).slice(-60)
          : base.activeDays,
      };
    } catch {
      return base;
    }
  }

  function saveStudyData(patch = {}) {
    const current = readStudyData();
    const next = { ...current, ...patch };
    localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(next));
    return next;
  }

  function recordActiveDay() {
    const data = readStudyData();
    const today = todayIso();
    if (!data.activeDays.includes(today)) {
      saveStudyData({ activeDays: [...data.activeDays, today].slice(-60) });
    }
  }

  function getEnglishResultKind(data) {
    // The 54-question mock result is preferred over the IELTS estimate.
    if (data.englishMockResult && typeof data.englishMockResult.score === "number") return "mock";
    if (typeof data.ieltsScore === "number") return "ielts";
    return null;
  }

  function getEstimatedRWScore(data) {
    const kind = getEnglishResultKind(data);
    if (kind === "mock") return data.englishMockResult.score;
    if (kind === "ielts") return window.CompuAI.ieltsToSatRW(data.ieltsScore);
    return null;
  }

  function pushScoreSnapshot(data) {
    const rw = getEstimatedRWScore(data) ?? 500;
    const math = typeof data.mathScore === "number" ? data.mathScore : 500;
    const total = rw + math;
    const label = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" }).format(new Date());
    const history = [...(data.scoreHistory || [])];
    const last = history[history.length - 1];
    if (last && last.total === total && last.rw === rw && last.math === math) {
      return history;
    }
    history.push({ label, total, rw, math });
    return history.slice(-10);
  }

  function detectCapabilities() {
    const backdrop = CSS.supports("backdrop-filter", "blur(1px)") ||
      CSS.supports("-webkit-backdrop-filter", "blur(1px)");
    if (!backdrop) document.documentElement.classList.add("no-backdrop");

    const filterSupport = CSS.supports("backdrop-filter", 'url("#liquid-edge") blur(1px)');
    if (filterSupport) {
      $$(".liquid-filter").forEach((element) => element.classList.add("is-supported"));
    }
  }

  function initTheme() {
    const saved = localStorage.getItem("compusat_theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
    }
    $$(".theme-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        const darkBySystem = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const current = document.documentElement.dataset.theme || (darkBySystem ? "dark" : "light");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        localStorage.setItem("compusat_theme", next);
        showToast(next === "dark" ? "Dark theme enabled" : "Light theme enabled");
      });
    });
  }

  function initPointerEffects() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.addEventListener("pointermove", (event) => {
      lastPointer = { x: event.clientX, y: event.clientY };
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const xPercent = `${Math.round((lastPointer.x / window.innerWidth) * 100)}%`;
        const yPercent = `${Math.round((lastPointer.y / window.innerHeight) * 100)}%`;
        document.documentElement.style.setProperty("--mx", xPercent);
        document.documentElement.style.setProperty("--my", yPercent);

        if (!reducedMotion.matches) {
          const offsetX = (lastPointer.x / window.innerWidth - 0.5) * 20;
          const offsetY = (lastPointer.y / window.innerHeight - 0.5) * 20;
          $$(".blob").forEach((blob, index) => {
            const direction = index % 2 === 0 ? 1 : -1;
            blob.style.translate = `${offsetX * direction}px ${offsetY * direction}px`;
          });
        }
      });
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      $$(".blob").forEach((blob) => {
        blob.style.animationPlayState = document.hidden ? "paused" : "running";
      });
    });

    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches || window.innerWidth < 821) return;
        const bounds = card.getBoundingClientRect();
        const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 12;
        const rotateX = -((event.clientY - bounds.top) / bounds.height - 0.5) * 12;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  function handleGoogleRedirect() {
    if (!window.opener || !window.location.hash) return false;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const credential = params.get("id_token");
    const error = params.get("error");
    if (!credential && !error) return false;
    window.opener.postMessage(
      {
        type: GOOGLE_AUTH_MESSAGE,
        credential,
        error: error || "",
        state: params.get("state") || "",
      },
      window.location.origin,
    );
    window.close();
    return true;
  }

  function googleClientId() {
    const meta = document.querySelector('meta[name="google-oauth-client-id"]');
    return meta ? meta.content.trim() : "";
  }

  function decodeGoogleCredential(credential) {
    const parts = String(credential || "").split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    try {
      const binary = atob(padded);
      const json = decodeURIComponent(
        Array.from(binary, (character) => `%${character.charCodeAt(0).toString(16).padStart(2, "0")}`).join(""),
      );
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function initAuth() {
    const card = $("#auth-card");
    const form = $("#auth-form");
    const googleButton = $("#google-auth-button");
    const googleLabel = $("#google-auth-label");
    let mode = "login";
    let googlePopup = null;
    let googlePoll = null;
    let googleState = "";

    $$("[data-auth-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        mode = tab.dataset.authTab;
        const signup = mode === "signup";
        card.classList.toggle("signup", signup);
        $$("[data-auth-tab]").forEach((item) => {
          item.setAttribute("aria-selected", String(item === tab));
        });
        $$(".signup-only").forEach((item) => {
          item.hidden = !signup;
        });
        $("#auth-form-title").textContent = signup
          ? "Create your personal profile"
          : "Sign in to continue";
        $("#auth-form-copy").textContent = signup
          ? "Your plan is stored safely on this device."
          : "Your plan and results are waiting on this device.";
        $(".auth-submit").textContent = signup ? "Create profile" : "Log in";
        if (googleLabel) {
          googleLabel.textContent = signup ? "Sign up with Google" : "Continue with Google";
        }
        $("#auth-password").autocomplete = signup ? "new-password" : "current-password";
        clearAuthErrors();
      });
    });

    function stopGooglePolling() {
      if (googlePoll) {
        window.clearInterval(googlePoll);
        googlePoll = null;
      }
      googlePopup = null;
    }

    googleButton.addEventListener("click", () => {
      clearAuthErrors();
      const clientId = googleClientId();
      if (!clientId) {
        $("#auth-status").textContent =
          "Google sign-in is not configured yet. A Google OAuth Client ID is required.";
        return;
      }
      const redirectUri = `${window.location.origin}${window.location.pathname}`;
      googleState = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "id_token",
        scope: "openid email profile",
        state: googleState,
        nonce: googleState,
        prompt: "select_account",
      });
      googlePopup = window.open(
        `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
        "compusat-google-auth",
        "popup=yes,width=520,height=680",
      );
      if (!googlePopup) {
        $("#auth-status").textContent = "The browser blocked the popup window. Please allow popups.";
        return;
      }
      if (googlePoll) window.clearInterval(googlePoll);
      googlePoll = window.setInterval(() => {
        if (!googlePopup || !googlePopup.closed) return;
        stopGooglePolling();
        if (!$("#auth-status").textContent) {
          $("#auth-status").textContent = "The Google window was closed.";
        }
      }, 700);
    });

    window.addEventListener("message", async (event) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.type !== GOOGLE_AUTH_MESSAGE) return;
      stopGooglePolling();
      if (data.state && googleState && data.state !== googleState) {
        $("#auth-status").textContent = "The Google response did not match. Please try again.";
        return;
      }
      if (data.error) {
        $("#auth-status").textContent =
          data.error === "access_denied"
            ? "Google sign-in was cancelled."
            : "An error occurred during Google sign-in.";
        return;
      }
      const payload = decodeGoogleCredential(data.credential);
      const clientId = googleClientId();
      const validIssuer =
        payload && (payload.iss === "accounts.google.com" || payload.iss === "https://accounts.google.com");
      if (
        !payload ||
        !payload.email ||
        !validIssuer ||
        payload.aud !== clientId ||
        Number(payload.exp) * 1000 < Date.now()
      ) {
        $("#auth-status").textContent = "Could not verify the Google token. Please try again.";
        return;
      }
      if (payload.email_verified === false || payload.email_verified === "false") {
        $("#auth-status").textContent = "Your Google email address is not verified.";
        return;
      }
      try {
        const profile = await window.CompuAuth.signInWithGoogle({
          name: payload.name,
          email: payload.email,
          googleSub: payload.sub,
        });
        $("#auth-status").textContent = "Success. Opening your plan…";
        window.setTimeout(() => enterApp(profile, true), 500);
      } catch (error) {
        $("#auth-status").textContent =
          error instanceof Error ? error.message : "An error occurred during Google sign-in.";
      }
    });

    $$(".password-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        const input = $("input", button.parentElement);
        if (!input) return;
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        const useEl = $("use", button);
        if (useEl) useEl.setAttribute("href", showing ? "#i-eye" : "#i-eye-off");
      });
    });

    $("#auth-password").addEventListener("input", (event) => {
      const value = event.target.value;
      let strength = 0;
      if (value.length >= 8) strength += 1;
      if (/[A-Z]/.test(value) && /[a-z]/.test(value)) strength += 1;
      if (/\d/.test(value)) strength += 1;
      if (/[^A-Za-z0-9]/.test(value) && value.length >= 12) strength += 1;
      $(".strength").dataset.strength = String(strength);
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearAuthErrors();
      const values = {
        name: $("#auth-name").value.trim(),
        email: $("#auth-email").value.trim(),
        password: $("#auth-password").value,
        confirm: $("#auth-confirm").value,
      };
      if (!validateAuth(values, mode)) return;

      const submit = $(".auth-submit");
      submit.disabled = true;
      submit.textContent = mode === "signup" ? "Creating profile…" : "Checking…";
      try {
        const profile = mode === "signup"
          ? await window.CompuAuth.signUp(values)
          : await window.CompuAuth.logIn(values);
        $("#auth-status").textContent = "Success. Opening your plan…";
        window.setTimeout(() => enterApp(profile, true), 650);
      } catch (error) {
        $("#auth-status").textContent = error instanceof Error ? error.message : "An error occurred while signing in.";
      } finally {
        submit.disabled = false;
        submit.textContent = mode === "signup" ? "Create profile" : "Log in";
      }
    });

    $("#guest-button").addEventListener("click", () => {
      const profile = window.CompuAuth.continueAsGuest();
      window.setTimeout(() => enterApp(profile, true), 450);
    });
  }

  function validateAuth(values, mode) {
    let valid = true;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (mode === "signup" && values.name.length < 2) {
      setFieldError("name-error", "Your name must be at least 2 characters long.");
      valid = false;
    }
    if (!emailPattern.test(values.email) || values.email.length > 120) {
      setFieldError("email-error", "Enter a valid email address.");
      valid = false;
    }
    if (values.password.length < 8 || values.password.length > 128) {
      setFieldError("password-error", "Password must be 8–128 characters long.");
      valid = false;
    }
    if (mode === "signup" && values.password !== values.confirm) {
      setFieldError("confirm-error", "Passwords do not match.");
      valid = false;
    }
    return valid;
  }

  function setFieldError(id, message) {
    const element = document.getElementById(id);
    if (element) element.textContent = message;
  }

  function clearAuthErrors() {
    $$(".field-error, #auth-status", $("#auth-card")).forEach((element) => {
      element.textContent = "";
    });
  }

  function runViewTransition(update) {
    if (!document.startViewTransition) {
      update();
      return;
    }
    const transition = document.startViewTransition(update);
    transition.ready.catch(() => {});
    transition.finished.catch(() => {});
  }

  function enterApp(profile, animated) {
    currentUser = profile;
    const auth = $("#auth-screen");
    const app = $("#app-shell");
    const swap = () => {
      auth.hidden = true;
      app.hidden = false;
      setProfile(profile);
      refreshDashboardAndProgress();
      updateDockIndicator();
      $("#main-content").focus({ preventScroll: true });
    };
    if (animated) {
      runViewTransition(swap);
    } else {
      swap();
    }
  }

  function setProfile(profile) {
    const rawName = safeStoredString(profile.name, 60);
    const name = rawName === "Mehmon" ? "Guest" : rawName || "Guest";
    const email = safeStoredString(profile.email, 120);
    const initial = (name.charAt(0) || "M").toUpperCase();
    $("#greeting-name").textContent = `Hello, ${name}`;
    $("#profile-name").textContent = name;
    $("#profile-email").textContent = email || "Local guest profile";
    $("#avatar-initial").textContent = initial;
    $("#profile-initial").textContent = initial;
  }

  function safeStoredString(value, limit) {
    return typeof value === "string" ? value.slice(0, limit) : "";
  }

  function initNavigation() {
    $$("[data-view]").forEach((control) => {
      control.addEventListener("click", () => navigate(control.dataset.view));
    });
    $$("[data-view-link]").forEach((control) => {
      control.addEventListener("click", (event) => {
        event.preventDefault();
        navigate(control.dataset.viewLink);
      });
    });
    window.addEventListener("resize", updateDockIndicator);
    document.addEventListener("keydown", (event) => {
      if (event.altKey && /^[1-9]$/.test(event.key)) {
        const view = Object.keys(viewMeta).filter((v) => v !== "english-mock")[Number(event.key) - 1];
        if (view) navigate(view);
      }
    });
  }

  function pauseMockTimer() {
    if (!mockState.finished && !mockState.inBreak) saveMockProgress();
    window.clearInterval(mockState.timer);
    mockState.timer = null;
  }

  function pauseMathTimer() {
    if (!mathState.finished && !mathState.inBreak) saveMathProgress();
    window.clearInterval(mathState.timer);
    mathState.timer = null;
  }

  function navigate(view) {
    if (!viewMeta[view] || view === currentView) {
      closeOpenDialogs();
      return;
    }
    const change = () => {
      const previousView = currentView;
      currentView = view;
      $$("[data-view-panel]").forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.viewPanel === view);
      });
      const navView = view === "english-mock" ? "roadmap" : view;
      $$(".dock-item, .mobile-tabs button").forEach((item) => {
        const active = item.dataset.view === navView;
        item.classList.toggle("active", active);
        if (item.classList.contains("dock-item")) {
          active ? item.setAttribute("aria-current", "page") : item.removeAttribute("aria-current");
        }
      });
      $("#view-kicker").textContent = viewMeta[view][0];
      $("#view-title").textContent = viewMeta[view][1];
      closeOpenDialogs();
      updateDockIndicator();
      if (previousView === "math" && view !== "math") {
        pauseMathTimer();
      }
      if (previousView === "english-mock" && view !== "english-mock") {
        pauseMockTimer();
      }
      if (view === "math") {
        syncMathView();
        if (!mathState.finished && !mathState.inBreak) startMathTimer();
      }
      if (view === "roadmap") {
        renderRoadmapView();
      }
      if (view === "dashboard" || view === "progress") {
        refreshDashboardAndProgress();
      }
      $("#main-content").focus({ preventScroll: true });
    };
    runViewTransition(change);
  }

  function updateDockIndicator() {
    const active = $(".dock-item.active");
    const indicator = $(".dock-indicator");
    const nav = $(".dock nav");
    if (!active || !indicator || !nav) return;
    const navBounds = nav.getBoundingClientRect();
    const activeBounds = active.getBoundingClientRect();
    indicator.style.transform = `translateY(${activeBounds.top - navBounds.top}px)`;
  }

  function initCommandPalette() {
    const dialog = $("#command-palette");
    const input = $("#command-input");
    const list = $(".command-list", dialog);
    const render = (query = "") => {
      list.replaceChildren();
      Object.entries(viewMeta)
        .filter(([, labels]) => labels.join(" ").toLowerCase().includes(query.toLowerCase()))
        .forEach(([view, labels], index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute("role", "option");
          button.setAttribute("aria-selected", String(index === 0));
          const name = document.createElement("span");
          const shortcut = document.createElement("kbd");
          name.textContent = labels[1];
          shortcut.textContent = view === "english-mock" ? "Mock" : `⌥${Object.keys(viewMeta).filter((v) => v !== "english-mock").indexOf(view) + 1}`;
          button.append(name, shortcut);
          button.addEventListener("click", () => {
            if (view === "english-mock") openEnglishMockView();
            else navigate(view);
          });
          list.append(button);
        });
    };

    function open() {
      render();
      dialog.showModal();
      input.value = "";
      input.focus();
    }

    $(".command-trigger").addEventListener("click", open);
    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dialog.open ? dialog.close() : open();
      }
    });
    input.addEventListener("input", () => render(input.value.slice(0, 80)));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        const selected = $('[aria-selected="true"]', list);
        if (selected) selected.click();
      }
    });
  }

  function initDialogs() {
    $("#more-button").addEventListener("click", () => $("#more-sheet").showModal());
    $$(".dialog-close").forEach((button) => {
      button.addEventListener("click", () => button.closest("dialog").close());
    });
    $$("dialog").forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
    });
  }

  function closeOpenDialogs() {
    $$("dialog[open]").forEach((dialog) => dialog.close());
  }

  // ==================== DASHBOARD & PROGRESS ====================
  function initDashboard() {
    refreshDashboardAndProgress();
  }

  function refreshDashboardAndProgress() {
    const data = readStudyData();

    // 1. Exam countdown
    const today = new Date(`${todayIso()}T00:00:00`);
    const exam = new Date(`${data.examDate}T00:00:00`);
    const daysLeft = Math.max(0, Math.round((exam - today) / 86400000));
    const digitsWrap = $("#countdown-digits");
    if (digitsWrap) {
      digitsWrap.replaceChildren();
      String(daysLeft).padStart(2, "0").split("").forEach((ch) => {
        const span = document.createElement("span");
        span.textContent = ch;
        digitsWrap.append(span);
      });
      const unit = document.createElement("small");
      unit.textContent = "days";
      digitsWrap.append(unit);
      digitsWrap.setAttribute("aria-label", `${daysLeft} days until the test`);
      $("#countdown-date-label").textContent = `${new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(exam)} · Digital SAT`;
    }

    // 2. Overall progress (roadmap tasks + daily tasks)
    let totalTasks = 0;
    let doneTasks = 0;
    ["english", "math"].forEach((sec) => {
      planTasks(data.roadmaps[sec]).forEach((task) => {
        totalTasks += 1;
        if (task.done) doneTasks += 1;
      });
    });
    if (totalTasks === 0) {
      totalTasks = data.tasks.length || 3;
      doneTasks = data.tasks.filter(Boolean).length;
    }
    const percent = Math.round((doneTasks / totalTasks) * 100);
    $("#overall-progress-label").textContent = `${percent}%`;
    $("#overall-progress-count").dataset.count = String(percent);
    $("#overall-progress-count").textContent = String(percent);
    const ring = $("#overall-ring-value");
    if (ring) {
      const circumference = 2 * Math.PI * 49;
      ring.style.strokeDasharray = String(circumference);
      ring.style.strokeDashoffset = String(circumference * (1 - percent / 100));
    }
    $("#overall-progress-sub").textContent =
      data.roadmaps.english || data.roadmaps.math
        ? `${doneTasks} / ${totalTasks} roadmap tasks completed`
        : "Calculated automatically once a roadmap is created";

    // 3. Streak & Heatmap
    const streak = computeStreak(data.activeDays);
    $("#streak-days").dataset.count = String(streak);
    $("#streak-days").textContent = String(streak);
    $("#best-streak-label").textContent = `Active days: ${data.activeDays.length}`;
    renderHeatmap(data.activeDays);

    // 4. Dashboard tasks synced with active roadmap's current week
    renderDashboardTasks(data);

    // 5. Score tile
    const rw = getEstimatedRWScore(data);
    const math = typeof data.mathScore === "number" ? data.mathScore : null;
    const total = (rw ?? 500) + (math ?? 500);
    $("#dash-rw-score").textContent = rw !== null ? String(rw) : "—";
    $("#dash-math-score").textContent = math !== null ? String(math) : "—";
    $("#total-sat-score").dataset.count = String(total);
    $("#total-sat-score").textContent = String(total);
    $("#progress-total-score").textContent = String(total);
    const gaugePct = Math.max(4, Math.min(100, Math.round(((total - 400) / 1200) * 100)));
    $("#total-gauge-fill").style.width = `${gaugePct}%`;
    $("#rw-benchmark").textContent = String(rw ?? 500);
    $("#math-benchmark").textContent = String(math ?? 500);
    const diff = total - data.examTarget;
    $("#score-delta").textContent =
      rw === null && math === null ? "Diagnostic pending" : diff >= 0 ? "Goal reached!" : `${Math.abs(diff)} points to goal`;

    // 6. Trend charts
    renderTrendCharts(data);
  }

  function computeStreak(activeDays) {
    if (!activeDays.length) return 1;
    const set = new Set(activeDays);
    let streak = 0;
    const cursor = new Date(`${todayIso()}T00:00:00`);
    while (true) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, "0");
      const d = String(cursor.getDate()).padStart(2, "0");
      if (!set.has(`${y}-${m}-${d}`)) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return Math.max(1, streak);
  }

  function renderHeatmap(activeDays) {
    const container = $("#activity-heatmap");
    if (!container) return;
    container.replaceChildren();
    const set = new Set(activeDays);
    const cursor = new Date(`${todayIso()}T00:00:00`);
    cursor.setDate(cursor.getDate() - 20);
    for (let i = 0; i < 21; i += 1) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, "0");
      const d = String(cursor.getDate()).padStart(2, "0");
      const iso = `${y}-${m}-${d}`;
      const cell = document.createElement("i");
      if (set.has(iso)) {
        cell.className = iso === todayIso() ? "l3" : i % 2 === 0 ? "l2" : "l1";
      }
      cell.title = iso;
      container.append(cell);
      cursor.setDate(cursor.getDate() + 1);
    }
    $("#active-days-label").textContent = `${activeDays.length} active days this month`;
  }

  function renderDashboardTasks(data) {
    const list = $("#dashboard-tasks-list");
    if (!list) return;
    list.replaceChildren();

    const activePlan = data.roadmaps[data.roadmapSection] || data.roadmaps.english || data.roadmaps.math;
    if (activePlan && Array.isArray(activePlan.weeks)) {
      const activeWeek = activePlan.weeks.find((w) => planWeekTasks(w).some((t) => !t.done)) ||
        activePlan.weeks[activePlan.weeks.length - 1];
      const days = Array.isArray(activeWeek.days) ? activeWeek.days : [];
      const activeDay = days.find((day) => day.tasks.some((task) => !task.done)) || days[days.length - 1];
      if (!activeDay) return;
      const tasksToShow = activeDay.tasks.slice(0, 3);
      tasksToShow.forEach((task, idx) => {
        const label = document.createElement("label");
        label.className = `task${task.done ? " checked" : ""}`;
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = Boolean(task.done);
        input.addEventListener("change", () => {
          const latest = readStudyData();
          const targetPlan = latest.roadmaps[activePlan.section];
          const targetDay = targetPlan?.weeks?.[activeWeek.week - 1]?.days?.[activeDay.day - 1];
          if (!targetDay?.tasks?.[idx]) return;
          targetDay.tasks[idx].done = input.checked;
          saveStudyData({ roadmaps: latest.roadmaps });
          label.classList.toggle("checked", input.checked);
          refreshDashboardAndProgress();
          renderRoadmapView();
          if (targetDay.tasks.every((t) => t.done)) {
            showToast(`Week ${activeWeek.week} · Day ${activeDay.day} complete!`);
            burstConfetti();
          }
        });
        const box = document.createElement("span");
        const title = document.createElement("b");
        title.textContent = task.task;
        const meta = document.createElement("small");
        meta.textContent = `Week ${activeWeek.week} · Day ${activeDay.day} · ${task.minutes} min`;
        label.append(input, box, title, meta);
        list.append(label);
      });
      const doneCount = tasksToShow.filter((t) => t.done).length;
      $("#task-ratio").textContent = `${doneCount} / ${tasksToShow.length}`;
      return;
    }

    const fallbackTasks = [
      ["Take the IELTS check or the 54-question Mock Test", "English"],
      ["Complete the 44-question SAT Math Mock test", "Math"],
      ["Add your AI key in Profile", "AI"],
    ];
    fallbackTasks.forEach(([text, tag], idx) => {
      const checked = Boolean(data.tasks[idx]);
      const label = document.createElement("label");
      label.className = `task${checked ? " checked" : ""}`;
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = checked;
      input.addEventListener("change", () => {
        const latest = readStudyData();
        const tasks = [...latest.tasks];
        tasks[idx] = input.checked;
        saveStudyData({ tasks });
        label.classList.toggle("checked", input.checked);
        const done = tasks.slice(0, 3).filter(Boolean).length;
        $("#task-ratio").textContent = `${done} / 3`;
        if (done === 3) {
          showToast("All of today\u2019s tasks are complete");
          burstConfetti();
        }
      });
      const box = document.createElement("span");
      const title = document.createElement("b");
      title.textContent = text;
      const meta = document.createElement("small");
      meta.textContent = tag;
      label.append(input, box, title, meta);
      list.append(label);
    });
    const doneCount = data.tasks.slice(0, 3).filter(Boolean).length;
    $("#task-ratio").textContent = `${doneCount} / 3`;
  }

  function renderTrendCharts(data) {
    const history = data.scoreHistory && data.scoreHistory.length
      ? data.scoreHistory
      : [{ label: "Start", total: (getEstimatedRWScore(data) ?? 500) + (data.mathScore ?? 500) }];
    const points = history.length === 1 ? [history[0], history[0]] : history;

    const plotInto = (lineEl, areaEl, dotEl, width, height, padX, padTop, padBottom) => {
      if (!lineEl || !areaEl) return;
      const usableW = width - padX * 2;
      const usableH = height - padTop - padBottom;
      const coords = points.map((p, idx) => {
        const x = padX + (idx / (points.length - 1)) * usableW;
        const norm = Math.max(0, Math.min(1, (p.total - 400) / 1200));
        const y = Math.round(padTop + (1 - norm) * usableH);
        return [Math.round(x), y];
      });
      const dLine = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
      const last = coords[coords.length - 1];
      const first = coords[0];
      const baseBottom = height - 10;
      const dArea = `${dLine} L${last[0]} ${baseBottom} L${first[0]} ${baseBottom} Z`;
      lineEl.setAttribute("d", dLine);
      areaEl.setAttribute("d", dArea);
      if (dotEl) {
        dotEl.setAttribute("cx", String(last[0]));
        dotEl.setAttribute("cy", String(last[1]));
      }
    };

    plotInto($("#dash-trend-line"), $("#dash-trend-area"), $("#dash-trend-dot"), 440, 120, 10, 16, 20);
    plotInto($("#progress-trend-line"), $("#progress-trend-area"), null, 720, 260, 30, 35, 30);
    $("#trend-span-label").textContent = `${history.length} ${history.length === 1 ? "entry" : "entries"}`;
  }

  function animateCounters() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$("[data-count]").forEach((element) => {
      const target = Number(element.dataset.count);
      if (reduce) {
        element.textContent = String(target);
        return;
      }
      const start = performance.now();
      const duration = 650;
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - progress) ** 3;
        element.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function updateDate() {
    $("#today-label").textContent = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date());
  }

  // ==================== ROADMAP (ENGLISH & MATH + AI) ====================
  function initRoadmap() {
    // Section switcher: English vs Math
    $$("[data-roadmap-section]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const section = btn.dataset.roadmapSection;
        saveStudyData({ roadmapSection: section });
        activeRoadmapWeek = null;
        renderRoadmapView();
        refreshDashboardAndProgress();
      });
    });

    // English path switcher: IELTS vs 54-question Mock
    $$("[data-english-path]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const path = btn.dataset.englishPath;
        saveStudyData({ englishPath: path });
        activeRoadmapWeek = null;
        renderRoadmapView();
        renderSkillsResult(readStudyData());
        refreshDashboardAndProgress();
      });
    });

    // IELTS roadmap generation in Roadmap view
    $("#roadmap-ielts-panel").addEventListener("submit", async (event) => {
      event.preventDefault();
      const input = $("#roadmap-ielts-score");
      const targetInput = $("#roadmap-english-target");
      const overall = Number(input.value);
      const target = Number(targetInput.value);
      const error = $("#roadmap-ielts-error");
      error.textContent = "";
      if (!input.value || overall < 0 || overall > 9 || overall * 2 !== Math.round(overall * 2)) {
        error.textContent = "Enter an overall band from 0 to 9 in 0.5 steps.";
        return;
      }
      if (!targetInput.value || !Number.isFinite(target) || target < 200 || target > 800 || target % 10 !== 0) {
        error.textContent = "Enter a target SAT R&W score from 200 to 800 in steps of 10.";
        return;
      }
      const skillInputs = [
        ["listening", "#roadmap-ielts-listening", "Listening"],
        ["reading", "#roadmap-ielts-reading", "Reading"],
        ["writing", "#roadmap-ielts-writing", "Writing"],
        ["speaking", "#roadmap-ielts-speaking", "Speaking"],
      ];
      const skillValues = {};
      for (const [key, selector, label] of skillInputs) {
        const element = $(selector);
        const raw = element ? element.value.trim() : "";
        if (!raw) continue;
        const value = Number(raw);
        if (!Number.isFinite(value) || value < 0 || value > 9 || value * 2 !== Math.round(value * 2)) {
          error.textContent = `Enter the ${label} band from 0 to 9 in 0.5 steps, or leave it blank.`;
          return;
        }
        skillValues[key] = value;
      }
      await runEnglishIeltsRoadmap(overall, target, skillValues);
    });

    [
      "#roadmap-ielts-score",
      "#roadmap-ielts-listening",
      "#roadmap-ielts-reading",
      "#roadmap-ielts-writing",
      "#roadmap-ielts-speaking",
      "#roadmap-english-target",
      "#roadmap-english-exam-date",
    ].forEach((selector) => {
      const element = $(selector);
      if (!element) return;
      element.addEventListener("input", () => {
        updateEnglishEstimateHint();
        updateExamDateWords();
      });
    });

    // Start or resume 54-question English Mock
    $("#start-english-mock").addEventListener("click", openEnglishMockView);
    $("#regen-mock-roadmap").addEventListener("click", async () => {
      const targetInput = $("#roadmap-english-target");
      const target = Number(targetInput && targetInput.value);
      if (!targetInput || !targetInput.value || !Number.isFinite(target) || target < 200 || target > 800 || target % 10 !== 0) {
        showToast("Enter a target SAT R&W score from 200 to 800 in steps of 10");
        return;
      }
      const params = collectRoadmapParams("english");
      if (params.source !== "mock54") return;
      await generateAndStoreRoadmap(params);
    });

    // Math section roadmap buttons
    $("#start-math-from-roadmap").addEventListener("click", () => {
      navigate("math");
    });
    $("#generate-math-roadmap").addEventListener("click", async () => {
      const data = readStudyData();
      if (typeof data.mathScore !== "number") {
        showToast("Take the 44-question SAT Math Mock test first");
        navigate("math");
        return;
      }
      await generateAndStoreRoadmap(collectRoadmapParams("math"));
    });

    $("#roadmap-resume").addEventListener("click", async () => {
      const data = readStudyData();
      await generateAndStoreRoadmap(collectRoadmapParams(data.roadmapSection), { resume: true });
    });

    $("#roadmap-retry").addEventListener("click", async () => {
      if (!lastRoadmapParams) {
        showToast("Choose a section and start again");
        return;
      }
      await generateAndStoreRoadmap(lastRoadmapParams);
    });

    // SVG Map nodes click/keyboard
    $$(".map-node").forEach((node) => {
      const open = () => {
        const data = readStudyData();
        const plan = data.roadmaps[data.roadmapSection];
        if (!plan) {
          showToast("Create a roadmap for this section first");
          return;
        }
        const weekNum = Number(node.dataset.week);
        if (!plan.weeks[weekNum - 1]) {
          showToast("Your plan is shorter than 8 weeks");
          return;
        }
        activeRoadmapWeek = weekNum;
        renderRoadmapView();
        const tabs = $("#roadmap-week-tabs");
        if (tabs) tabs.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      node.addEventListener("click", open);
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      });
    });

    renderRoadmapView();
  }

  function readRoadmapSettings(section) {
    const data = readStudyData();
    const dateInput = $(section === "math" ? "#roadmap-math-exam-date" : "#roadmap-english-exam-date");
    const minutesInput = $(section === "math" ? "#roadmap-math-minutes" : "#roadmap-english-minutes");
    const examDate = dateInput && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) ? dateInput.value : data.examDate;
    const minutesPerDay = minutesInput
      ? Math.max(30, Math.min(240, Number(minutesInput.value) || 90))
      : data.studyMinutes[section] || 90;
    return { examDate, minutesPerDay };
  }

  function readIeltsFormValues() {
    const readBand = (selector) => {
      const element = $(selector);
      const raw = element ? element.value.trim() : "";
      if (!raw) return null;
      const value = Number(raw);
      return Number.isFinite(value) && value >= 0 && value <= 9 ? Math.round(value * 2) / 2 : null;
    };
    return {
      overall: readBand("#roadmap-ielts-score"),
      listening: readBand("#roadmap-ielts-listening"),
      reading: readBand("#roadmap-ielts-reading"),
      writing: readBand("#roadmap-ielts-writing"),
      speaking: readBand("#roadmap-ielts-speaking"),
    };
  }

  function updateEnglishEstimateHint() {
    const hint = $("#ielts-estimate-hint");
    if (!hint) return;
    const data = readStudyData();
    const targetInput = $("#roadmap-english-target");
    const target = Math.max(200, Math.min(800, Number(targetInput && targetInput.value) || data.englishTarget || 720));
    if (data.englishMockResult) {
      hint.textContent = `Your 54-question mock result (${data.englishMockResult.score}/800) is used instead of the IELTS estimate.`;
      return;
    }
    const values = readIeltsFormValues();
    const overall = values.overall ?? (typeof data.ieltsScore === "number" ? data.ieltsScore : null);
    if (overall === null) {
      hint.textContent = "Enter your IELTS bands (input only) to see an estimated SAT R&W score.";
      return;
    }
    const estimate = window.CompuAI.estimateSatRwFromIelts(overall, values);
    hint.textContent = `Estimated current SAT R&W: ~${estimate.estimatedScore}/800 (IELTS ${overall.toFixed(1)}). Rough estimate, not an official conversion. Gap to your ${target} target: ${Math.max(0, target - estimate.estimatedScore)} points.`;
  }

  function updateExamDateWords() {
    const input = $("#roadmap-english-exam-date");
    const out = $("#roadmap-english-exam-words");
    if (!input || !out) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.value)) {
      out.textContent = "No exam date selected yet.";
      return;
    }
    const date = new Date(`${input.value}T00:00:00`);
    out.textContent = Number.isNaN(date.getTime())
      ? "No exam date selected yet."
      : `Exam: ${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}`;
  }

  function collectRoadmapParams(section) {
    const data = readStudyData();
    const settings = readRoadmapSettings(section);
    const weekCount = window.CompuAI.weeksUntil(settings.examDate) || 8;

    if (section === "math") {
      const target = Math.max(200, Math.min(800, Number($("#roadmap-math-target").value) || data.mathTarget || 760));
      return {
        section: "math",
        track: "math",
        source: "math_mock",
        currentScore: typeof data.mathScore === "number" ? data.mathScore : 500,
        targetScore: target,
        domainStats: data.mathDomainStats || {},
        mistakes: data.mistakes,
        examDate: settings.examDate,
        minutesPerDay: settings.minutesPerDay,
        weekCount,
      };
    }

    const targetInput = $("#roadmap-english-target");
    const target = Math.max(200, Math.min(800, Number(targetInput && targetInput.value) || data.englishTarget || 720));
    if (data.englishMockResult) {
      // The 54-question mock result is always preferred over the IELTS estimate.
      return {
        section: "english",
        track: "sat_rw",
        source: "mock54",
        currentScore: data.englishMockResult.score,
        targetScore: target,
        domainStats: data.englishMockResult.domainStats,
        missedTopics: data.englishMockResult.missedTopics || [],
        mistakes: data.mistakes,
        examDate: settings.examDate,
        minutesPerDay: settings.minutesPerDay,
        weekCount,
      };
    }

    const overall = typeof data.ieltsScore === "number"
      ? data.ieltsScore
      : (readIeltsFormValues().overall ?? 6);
    const estimate = window.CompuAI.estimateSatRwFromIelts(overall, data.ieltsScores || {});
    return {
      section: "english",
      track: "sat_rw",
      source: "ielts_estimate",
      currentScore: estimate.estimatedScore,
      targetScore: target,
      ieltsScore: overall,
      ieltsScores: data.ieltsScores || {},
      domainStats: estimate.domainStats,
      mistakes: data.mistakes,
      examDate: settings.examDate,
      minutesPerDay: settings.minutesPerDay,
      weekCount,
    };
  }

  function setRoadmapProgress(week, totalWeeks, message, note) {
    const box = $("#roadmap-progress");
    if (!box) return;
    box.hidden = false;
    const safeTotal = Math.max(1, Number(totalWeeks) || 8);
    const pct = Math.max(0, Math.min(100, Math.round((Number(week) / safeTotal) * 100)));
    $("#roadmap-progress-text").textContent = message || `Week ${week} of ${safeTotal} is being generated…`;
    $("#roadmap-progress-pct").textContent = `${pct}%`;
    $("#roadmap-progress-fill").style.width = `${pct}%`;
    if (note) $("#roadmap-progress-note").textContent = note;
  }

  async function runEnglishIeltsRoadmap(ieltsScore, targetScore, skillValues = {}) {
    const updated = saveStudyData({
      ieltsScore,
      ieltsScores: { ...skillValues, overall: ieltsScore },
      englishTarget: Math.max(200, Math.min(800, Number(targetScore) || 720)),
      roadmapSection: "english",
      englishPath: "ielts",
    });
    const history = pushScoreSnapshot(updated);
    saveStudyData({ scoreHistory: history });

    $("#ielts-score").value = String(ieltsScore);
    $("#roadmap-ielts-score").value = String(ieltsScore);
    renderSkillsResult(readStudyData());

    await generateAndStoreRoadmap(collectRoadmapParams("english"));
  }

  async function generateAndStoreRoadmap(params, options = {}) {
    if (roadmapGenerating) {
      showToast("Your roadmap is still being generated");
      return;
    }
    roadmapGenerating = true;
    lastRoadmapParams = params;
    const section = params.section;
    const totalWeeks = Math.max(1, Number(params.weekCount) || 8);
    const setupEls = [$("#roadmap-english-setup"), $("#roadmap-math-setup"), $("#roadmap-summary-card")];
    setupEls.forEach((el) => el && el.classList.add("is-loading"));
    $("#roadmap-error").hidden = true;
    setRoadmapProgress(
      0,
      totalWeeks,
      "Preparing your plan…",
      window.CompuAI.hasApiKey()
        ? "One week is generated per request, so the plan is never cut off. Keep this tab open."
        : "No AI key found, so a complete local plan is built instantly. Add a key in Profile for a personalized plan."
    );
    showToast(window.CompuAI.hasApiKey() ? "Building your roadmap week by week…" : "Building your local plan…");

    try {
      const data = readStudyData();
      const existingPlan = options.resume ? data.roadmaps[section] : null;
      const result = await window.CompuAI.generateRoadmap(
        { ...params, mistakes: params.mistakes || data.mistakes },
        {
          existingPlan,
          onProgress: ({ week, totalWeeks: total }) => {
            setRoadmapProgress(week, total, `Week ${week} of ${total} is being generated…`);
          },
          onWeek: (partial) => {
            const latest = readStudyData();
            saveStudyData({ roadmaps: { ...latest.roadmaps, [section]: partial } });
          },
        }
      );

      const latest = readStudyData();
      saveStudyData({
        roadmaps: { ...latest.roadmaps, [section]: result.plan },
        roadmapSection: section,
        examDate: params.examDate || latest.examDate,
        studyMinutes: { ...latest.studyMinutes, [section]: params.minutesPerDay },
        ...(section === "english"
          ? { englishTarget: result.plan.targetScore }
          : { mathTarget: result.plan.targetScore }),
      });

      activeRoadmapWeek = null;
      renderRoadmapView();
      refreshDashboardAndProgress();

      if (result.usedAI && result.fallbackWeeks) {
        showToast(`Roadmap ready — ${result.fallbackWeeks} week(s) use the built-in template`);
      } else if (result.usedAI) {
        showToast("Your personal roadmap is ready!");
      } else if (result.reason === "NO_KEY") {
        showToast("Local plan created. Add an AI key in Profile for a personalized plan.");
      } else if (result.reason === "PARTIAL_FALLBACK") {
        showToast("AI output was incomplete, so the built-in plan was used");
      } else {
        showToast("AI was unavailable, so a complete local plan was created");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      $("#roadmap-error").hidden = false;
      $("#roadmap-error-text").textContent = message === "NO_KEY"
        ? "Add your API key in Profile, then try again."
        : message;
      showToast("Roadmap generation failed — you can retry");
    } finally {
      roadmapGenerating = false;
      setupEls.forEach((el) => el && el.classList.remove("is-loading"));
      const progress = $("#roadmap-progress");
      if (progress) progress.hidden = true;
    }
  }

  function renderRoadmapView() {
    const data = readStudyData();
    const section = data.roadmapSection;
    const englishPath = data.englishPath;

    // Update AI status bar
    const aiCfg = window.CompuAI.getConfig();
    if (aiCfg.apiKey) {
      $("#ai-mode-badge").textContent = `AI active: ${aiCfg.provider === "gemini" ? "Gemini" : "OpenAI"} (${aiCfg.model})`;
      $("#ai-mode-desc").textContent = "Roadmap and mistake analysis run through AI using your API key.";
    } else {
      $("#ai-mode-badge").textContent = "Local mode";
      $("#ai-mode-desc").textContent = "To use a personal AI roadmap, enter your Gemini or OpenAI API key in the Profile section.";
    }

    // Section switcher UI
    const secSwitch = $("#roadmap-section-switch");
    secSwitch.classList.toggle("is-math", section === "math");
    $$("[data-roadmap-section]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.roadmapSection === section));
    });

    $("#roadmap-english-setup").hidden = section !== "english";
    $("#roadmap-math-setup").hidden = section !== "math";

    // English sub-path UI
    const pathSwitch = $("#english-path-switch");
    pathSwitch.classList.toggle("is-mock", englishPath === "mock");
    $$("[data-english-path]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.englishPath === englishPath));
    });
    $("#roadmap-ielts-panel").hidden = englishPath !== "ielts";
    $("#roadmap-mock-panel").hidden = englishPath !== "mock";
    const englishActions = $("#roadmap-english-actions");
    if (englishActions) englishActions.hidden = englishPath === "mock";

    if (typeof data.ieltsScore === "number") {
      $("#roadmap-ielts-score").value = String(data.ieltsScore);
    }
    $("#roadmap-english-target").value = String(Math.max(200, Math.min(800, data.englishTarget || 720)));
    $("#roadmap-math-target").value = String(data.mathTarget || 760);
    $("#roadmap-english-exam-date").value = data.examDate || "";
    $("#roadmap-math-exam-date").value = data.examDate || "";
    $("#roadmap-english-minutes").value = String(data.studyMinutes.english || 90);
    $("#roadmap-math-minutes").value = String(data.studyMinutes.math || 90);
    updateEnglishEstimateHint();
    updateExamDateWords();

    const savedScores = data.ieltsScores || {};
    [
      ["listening", "#roadmap-ielts-listening"],
      ["reading", "#roadmap-ielts-reading"],
      ["writing", "#roadmap-ielts-writing"],
      ["speaking", "#roadmap-ielts-speaking"],
    ].forEach(([key, selector]) => {
      const element = $(selector);
      if (element) element.value = Number.isFinite(savedScores[key]) ? String(savedScores[key]) : "";
    });

    // Mock launch box status
    if (data.englishMockProgress && !data.englishMockProgress.finished) {
      const answeredCount = (data.englishMockProgress.answers || []).filter((a) => a !== null).length;
      $("#start-english-mock").textContent = `Resume (${answeredCount}/54)`;
    } else {
      $("#start-english-mock").textContent = data.englishMockResult
        ? "Retake the 54-question Mock Test"
        : "Start the 54-question Mock Test";
    }

    if (data.englishMockResult) {
      $("#mock-last-summary").textContent = `Last result: ${data.englishMockResult.score}/800 (${data.englishMockResult.rawCorrect}/54 correct)`;
      $("#regen-mock-roadmap").hidden = false;
      $("#view-last-mock").hidden = false;
    } else {
      $("#mock-last-summary").textContent = "No 54-question mock test has been taken yet.";
      $("#regen-mock-roadmap").hidden = true;
      $("#view-last-mock").hidden = true;
    }

    renderMathSetup(data);

    // Render active section's plan
    const plan = data.roadmaps[section];
    const summaryCard = $("#roadmap-summary-card");
    const planBox = $("#roadmap-plan");
    const emptyBox = $("#roadmap-empty");

    if (!plan || !Array.isArray(plan.weeks) || !plan.weeks.length) {
      summaryCard.hidden = true;
      planBox.hidden = true;
      emptyBox.hidden = false;
      $("#roadmap-empty-title").textContent = section === "english"
        ? "No English roadmap yet"
        : "No SAT Math roadmap yet";
      $("#roadmap-empty-copy").textContent = section === "english"
        ? "Enter your IELTS bands or take the 54-question Mock Test above. The plan is built one week at a time, so nothing gets cut off."
        : "Take the 44-question SAT Math Mock test above, then click \u201cBuild Roadmap\u201d. Your weakest domains get the most minutes.";
      updateJourneyMap(null, section);
      return;
    }

    emptyBox.hidden = true;
    planBox.hidden = false;
    summaryCard.hidden = false;
    $("#roadmap-source-tag").textContent = `${plan.section === "english" ? "English" : "Math"} · ${plan.sourceLabel || "Diagnostic"} · ${plan.generatedBy === "local" ? "Local" : `AI (${plan.generatedBy})`}`;
    $("#roadmap-plan-title").textContent = plan.title;
    $("#roadmap-score-range").textContent = `${plan.currentScore} → ${plan.targetScore}`;
    $("#roadmap-ai-summary-text").textContent = plan.summary;

    const focusBox = $("#roadmap-focus-tags");
    focusBox.replaceChildren();
    (plan.focusAreas || []).forEach((area) => {
      const span = document.createElement("span");
      span.textContent = area;
      focusBox.append(span);
    });

    const defaultsEl = $("#roadmap-defaults");
    if (plan.missingFields && plan.missingFields.length) {
      defaultsEl.hidden = false;
      defaultsEl.textContent = `Defaults used: ${plan.missingFields.join(" ")}`;
    } else {
      defaultsEl.hidden = true;
      defaultsEl.textContent = "";
    }

    const paused = Boolean(plan.generation && plan.generation.status !== "complete");
    $("#roadmap-resume").hidden = !paused;
    $("#roadmap-resume-note").hidden = !paused;
    if (paused && plan.generation.nextWeek) {
      $("#roadmap-resume-note").textContent =
        `Generation paused after week ${Math.max(1, plan.generation.nextWeek - 1)} of ${plan.generation.totalWeeks || plan.weeks.length}. Resume to finish the remaining weeks.`;
    }
    const genNote = $("#roadmap-gen-note");
    if (genNote) {
      const genError = !paused && plan.generation ? plan.generation.error : "";
      genNote.hidden = !genError;
      genNote.textContent = genError ? `Note: ${genError}` : "";
    }

    if (activeRoadmapWeek === null || activeRoadmapWeek > plan.weeks.length) {
      const incompleteWeek = plan.weeks.find((week) => planWeekTasks(week).some((task) => !task.done));
      activeRoadmapWeek = incompleteWeek ? incompleteWeek.week : plan.weeks.length;
    }

    updateJourneyMap(plan, section);
    renderWeekTabs(plan);
    renderRoadmapWeek(plan, activeRoadmapWeek);
  }

  function renderMathSetup(data) {
    const taken = typeof data.mathScore === "number";
    $("#roadmap-math-current-score").textContent = taken ? `${data.mathScore} / 800` : "Not taken";

    const generateBtn = $("#generate-math-roadmap");
    generateBtn.disabled = !taken;
    generateBtn.textContent = taken
      ? data.roadmaps.math ? "Rebuild Roadmap" : "Build Roadmap"
      : "Take the Mock Test first";

    const stepOne = $("#roadmap-math-step-1");
    const stepTwo = $("#roadmap-math-step-2");
    if (stepOne) stepOne.classList.toggle("is-done", taken);
    if (stepTwo) stepTwo.classList.toggle("is-done", Boolean(data.roadmaps.math));

    const hint = $("#roadmap-math-hint");
    hint.textContent = taken
      ? "Your mock result is ready. Build a day-by-day plan that prioritizes your weakest domains."
      : "The Build button unlocks after you finish the 44-question SAT Math Mock.";

    const breakdown = $("#roadmap-math-domains");
    breakdown.replaceChildren();
    if (data.mathDomainStats) {
      [
        ["algebra", "Algebra"],
        ["advanced", "Advanced Math"],
        ["data", "Problem-Solving & Data Analysis"],
        ["geometry", "Geometry & Trigonometry"],
      ].forEach(([key, label]) => {
        const pct = Math.max(0, Math.min(100, Number(data.mathDomainStats[key]) || 0));
        const row = document.createElement("div");
        row.className = "domain-row";
        const name = document.createElement("span");
        name.textContent = label;
        const barWrap = document.createElement("div");
        barWrap.className = "domain-bar";
        const fill = document.createElement("i");
        fill.style.width = `${pct}%`;
        barWrap.append(fill);
        const value = document.createElement("b");
        value.textContent = `${pct}%`;
        row.append(name, barWrap, value);
        breakdown.append(row);
      });
      $("#roadmap-math-domains").hidden = false;
    } else {
      $("#roadmap-math-domains").hidden = true;
    }
  }

  function renderWeekTabs(plan) {
    const tabs = $("#roadmap-week-tabs");
    tabs.replaceChildren();
    plan.weeks.forEach((week) => {
      const tasks = planWeekTasks(week);
      const done = tasks.filter((task) => task.done).length;
      const pct = Math.round((done / (tasks.length || 1)) * 100);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `week-tab${week.week === activeRoadmapWeek ? " is-active" : ""}${pct === 100 ? " is-done" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(week.week === activeRoadmapWeek));
      const label = document.createElement("strong");
      label.textContent = `Week ${week.week}`;
      const focus = document.createElement("small");
      focus.textContent = week.focus || "SAT";
      const count = document.createElement("em");
      count.textContent = `${done}/${tasks.length}`;
      const bar = document.createElement("span");
      bar.className = "week-tab-bar";
      const fill = document.createElement("i");
      fill.style.width = `${pct}%`;
      bar.append(fill);
      btn.append(label, focus, count, bar);
      btn.addEventListener("click", () => {
        activeRoadmapWeek = week.week;
        renderWeekTabs(plan);
        renderRoadmapWeek(plan, week.week);
        $("#roadmap-week-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      tabs.append(btn);
    });
  }

  function renderRoadmapWeek(plan, weekNumber) {
    const week = plan.weeks[weekNumber - 1];
    if (!week) return;
    const allTasks = planWeekTasks(week);
    const done = allTasks.filter((task) => task.done).length;
    $("#roadmap-week-phase").textContent = week.phase || `Week ${week.week}`;
    $("#roadmap-week-title").textContent = week.title || `Week ${week.week}`;
    $("#roadmap-week-goal").textContent = week.goal || "";
    $("#roadmap-week-progress").textContent = `${done} / ${allTasks.length} tasks`;
    $("#roadmap-week-minutes").textContent = `${plan.minutesPerDay || 90} min/day`;

    const grid = $("#roadmap-day-grid");
    grid.replaceChildren();
    (week.days || []).forEach((day) => {
      const dayTotal = day.tasks.reduce((sum, task) => sum + task.minutes, 0);
      const dayDone = day.tasks.length && day.tasks.every((task) => task.done);
      const card = document.createElement("article");
      card.className = `day-card${day.isRest ? " is-rest" : ""}${dayDone ? " is-done" : ""}`;
      const head = document.createElement("header");
      const title = document.createElement("strong");
      title.textContent = day.isRest ? `Day ${day.day} · Review & rest` : `Day ${day.day}`;
      const minutes = document.createElement("span");
      minutes.className = "tag";
      minutes.textContent = `${dayTotal} min`;
      head.append(title, minutes);

      const list = document.createElement("div");
      list.className = "day-tasks";
      day.tasks.forEach((task, taskIndex) => {
        const label = document.createElement("label");
        label.className = `day-task${task.done ? " checked" : ""}`;
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = Boolean(task.done);
        input.addEventListener("change", () => {
          const latest = readStudyData();
          const target = latest.roadmaps[plan.section]?.weeks?.[weekNumber - 1]?.days?.[day.day - 1]?.tasks?.[taskIndex];
          if (!target) return;
          target.done = input.checked;
          saveStudyData({ roadmaps: latest.roadmaps });
          renderRoadmapView();
          refreshDashboardAndProgress();
          const refreshed = readStudyData();
          const refreshedDay = refreshed.roadmaps[plan.section]?.weeks?.[weekNumber - 1]?.days?.[day.day - 1];
          if (refreshedDay && refreshedDay.tasks.every((item) => item.done)) {
            showToast(`Week ${weekNumber} · Day ${day.day} complete!`);
            burstConfetti();
          }
        });
        const box = document.createElement("span");
        box.className = "day-task-box";
        const body = document.createElement("div");
        body.className = "day-task-body";
        const meta = document.createElement("div");
        meta.className = "day-task-meta";
        const sectionTag = document.createElement("span");
        sectionTag.className = "tag";
        sectionTag.textContent = task.section;
        const taskMinutes = document.createElement("b");
        taskMinutes.textContent = `${task.minutes} min`;
        meta.append(sectionTag, taskMinutes);
        const text = document.createElement("b");
        text.className = "day-task-text";
        text.textContent = task.task;
        const goal = document.createElement("small");
        goal.textContent = `Goal: ${task.goal}`;
        body.append(meta, text, goal);
        label.append(input, box, body);
        list.append(label);
      });

      card.append(head, list);
      grid.append(card);
    });
  }

  function updateJourneyMap(plan, section) {
    const nodes = $$(".map-node");
    const donePath = $("#journey-done-path");
    const walker = $("#avatar-walker");

    let currentWeek = 1;
    if (plan && Array.isArray(plan.weeks)) {
      const incomplete = plan.weeks.find((week) => planWeekTasks(week).some((task) => !task.done));
      currentWeek = incomplete ? incomplete.week : plan.weeks.length;
    }

    nodes.forEach((node) => {
      const weekNum = Number(node.dataset.week);
      const circle = $("circle", node);
      const weekObj = plan?.weeks?.[weekNum - 1];
      const weekTasks = planWeekTasks(weekObj);
      const isDone = Boolean(weekTasks.length && weekTasks.every((task) => task.done));
      const isHidden = Boolean(plan) && !weekObj;
      const isCurrent = !isHidden && (Boolean(plan && !isDone && weekNum === currentWeek) || (!plan && weekNum === 1));
      node.classList.toggle("done", isDone);
      node.classList.toggle("current", isCurrent);
      node.classList.toggle("is-hidden", isHidden);
      if (circle) circle.setAttribute("r", isCurrent ? "28" : "24");
    });

    const coord = MAP_NODE_COORDS[currentWeek - 1] || MAP_NODE_COORDS[0];
    if (walker) {
      walker.setAttribute("transform", `translate(${coord.x - 36} ${coord.y - 63})`);
    }

    if (donePath && typeof donePath.getTotalLength === "function") {
      const totalLen = donePath.getTotalLength() || 1100;
      const doneWeeks = plan ? plan.weeks.filter((week) => {
        const tasks = planWeekTasks(week);
        return tasks.length && tasks.every((task) => task.done);
      }).length : 0;
      const totalWeeks = plan && plan.weeks.length ? plan.weeks.length : 8;
      const progressRatio = plan ? Math.max(0.05, Math.min(1, doneWeeks / totalWeeks)) : 0;
      donePath.style.strokeDasharray = String(totalLen);
      donePath.style.strokeDashoffset = String(totalLen * (1 - progressRatio));
    }

    const currentLabel = $("#map-current-label");
    if (currentLabel) {
      currentLabel.replaceChildren();
      const weekData = plan?.weeks?.[currentWeek - 1];
      const line1 = document.createTextNode(weekData ? weekData.title.slice(0, 26) : `${section === "english" ? "English" : "Math"} path`);
      const br = document.createElement("br");
      const strong = document.createElement("strong");
      strong.textContent = weekData ? `Week ${currentWeek} · Current stage` : "Create a plan above";
      currentLabel.append(line1, br, strong);
    }

    const goalLabel = $("#map-goal-label");
    if (goalLabel) {
      goalLabel.textContent = plan ? `Goal: ${plan.targetScore}` : "Week 8: Goal";
    }
  }

  // ==================== 54-QUESTION ENGLISH MOCK TEST ====================
  function initEnglishMock() {
    $("#mock-timer-toggle").addEventListener("click", (event) => {
      event.currentTarget.classList.toggle("hidden-time");
    });

    $("#mock-eliminate-toggle").addEventListener("click", () => {
      mockState.eliminationMode = !mockState.eliminationMode;
      $("#mock-answer-list").classList.toggle("elimination-mode", mockState.eliminationMode);
      $("#mock-eliminate-toggle").textContent = mockState.eliminationMode
        ? "Finish eliminating"
        : "Eliminate choices";
      saveMockProgress();
    });

    $("#mock-mark-review").addEventListener("click", (event) => {
      const globalIdx = getMockGlobalIndex();
      mockState.review.has(globalIdx) ? mockState.review.delete(globalIdx) : mockState.review.add(globalIdx);
      event.currentTarget.classList.toggle("marked", mockState.review.has(globalIdx));
      renderMockNav();
      saveMockProgress();
      showToast(mockState.review.has(globalIdx) ? "Marked for review" : "Mark removed");
    });

    $("#mock-prev-question").addEventListener("click", () => {
      if (mockState.index > 0) {
        mockState.index -= 1;
        saveMockProgress();
        renderMockQuestion();
      }
    });

    $("#mock-next-question").addEventListener("click", nextMockQuestion);

    $("#mock-start-module-2").addEventListener("click", () => {
      mockState.module = 2;
      mockState.index = 0;
      mockState.inBreak = false;
      mockState.seconds = 1920;
      $("#mock-module-break").hidden = true;
      $("#mock-question-stage").hidden = false;
      $("#mock-question-nav").hidden = false;
      saveMockProgress();
      renderMockQuestion();
      startMockTimer();
    });

    $("#mock-exit-btn").addEventListener("click", () => {
      window.clearInterval(mockState.timer);
      saveMockProgress();
      navigate("roadmap");
    });

    $("#retry-mock").addEventListener("click", resetEnglishMock);

    $("#mock-build-roadmap").addEventListener("click", async () => {
      const data = readStudyData();
      if (!data.englishMockResult) return;
      navigate("roadmap");
      saveStudyData({ roadmapSection: "english", englishPath: "mock" });
      renderRoadmapView();
      await generateAndStoreRoadmap(collectRoadmapParams("english"));
    });

    $("#mock-ai-analyze").addEventListener("click", runMockAiAnalysis);
    $("#view-last-mock").addEventListener("click", showSavedMockResults);
  }

  function openEnglishMockView() {
    const data = readStudyData();
    if (data.englishMockProgress && !data.englishMockProgress.finished) {
      mockState.module = data.englishMockProgress.module === 2 ? 2 : 1;
      mockState.index = Math.max(0, Math.min(26, Number(data.englishMockProgress.index) || 0));
      mockState.answers = Array.isArray(data.englishMockProgress.answers) && data.englishMockProgress.answers.length === 54
        ? data.englishMockProgress.answers
        : Array(54).fill(null);
      mockState.seconds = Math.max(30, Number(data.englishMockProgress.seconds) || 1920);
      mockState.inBreak = Boolean(data.englishMockProgress.inBreak);
      mockState.finished = false;
      mockState.review = new Set(
        (Array.isArray(data.englishMockProgress.review) ? data.englishMockProgress.review : [])
          .filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < englishMockQuestions.length)
      );
      mockState.eliminated = englishMockQuestions.map((_, questionIdx) => {
        const stored = Array.isArray(data.englishMockProgress.eliminated?.[questionIdx])
          ? data.englishMockProgress.eliminated[questionIdx]
          : [];
        return new Set(stored.filter((opt) => Number.isInteger(opt) && opt >= 0 && opt < 4));
      });
      mockState.eliminationMode = false;
      $("#mock-answer-list").classList.remove("elimination-mode");
      $("#mock-eliminate-toggle").textContent = "Eliminate choices";
    } else {
      resetMockStateOnly();
    }

    $("#mock-results").hidden = true;
    $("#mock-ai-analysis").hidden = true;
    $("#mock-module-break").hidden = !mockState.inBreak;
    $("#mock-question-stage").hidden = mockState.inBreak;
    $("#mock-question-nav").hidden = mockState.inBreak;

    navigate("english-mock");
    if (!mockState.inBreak) {
      renderMockQuestion();
      startMockTimer();
    }
  }

  function resetMockStateOnly() {
    mockState.module = 1;
    mockState.index = 0;
    mockState.answers = Array(englishMockQuestions.length).fill(null);
    mockState.eliminated = englishMockQuestions.map(() => new Set());
    mockState.review = new Set();
    mockState.eliminationMode = false;
    mockState.seconds = 1920;
    mockState.inBreak = false;
    mockState.finished = false;
    $("#mock-answer-list").classList.remove("elimination-mode");
    $("#mock-eliminate-toggle").textContent = "Eliminate choices";
  }

  function resetEnglishMock() {
    resetMockStateOnly();
    saveStudyData({ englishMockProgress: null });
    $("#mock-results").hidden = true;
    $("#mock-ai-analysis").hidden = true;
    $("#mock-module-break").hidden = true;
    $("#mock-question-stage").hidden = false;
    $("#mock-question-nav").hidden = false;
    renderMockQuestion();
    startMockTimer();
  }

  function getMockGlobalIndex() {
    return (mockState.module - 1) * 27 + mockState.index;
  }

  function saveMockProgress() {
    if (mockState.finished) return;
    saveStudyData({
      englishMockProgress: {
        module: mockState.module,
        index: mockState.index,
        answers: mockState.answers,
        seconds: mockState.seconds,
        inBreak: mockState.inBreak,
        finished: false,
        review: [...mockState.review],
        eliminated: mockState.eliminated.map((set) => [...set]),
      },
    });
  }

  function renderMockQuestion() {
    const globalIdx = getMockGlobalIndex();
    const q = englishMockQuestions[globalIdx];
    $("#mock-question-number").textContent = `${mockState.index + 1} / 27`;
    $("#mock-heading").textContent = `SAT English Mock · Module ${mockState.module} (Total ${globalIdx + 1}/54)`;
    $("#mock-question-domain").textContent = q.domain;
    $("#mock-module-badge").textContent = `Module ${mockState.module} · ${mockState.module === 1 ? "1–27" : "28–54"}`;
    $("#mock-passage").textContent = q.passage;
    $("#mock-question-text").textContent = q.text;
    $("#mock-question-feedback").textContent = "";
    $("#mock-prev-question").disabled = mockState.index === 0;
    $("#mock-next-question").textContent =
      mockState.index === 26
        ? mockState.module === 1
          ? "Finish Module 1"
          : "Finish test (54/54)"
        : "Next question";
    $("#mock-mark-review").classList.toggle("marked", mockState.review.has(globalIdx));

    const answerList = $("#mock-answer-list");
    answerList.replaceChildren();
    answerList.classList.toggle("elimination-mode", mockState.eliminationMode);

    q.options.forEach((option, optionIdx) => {
      const button = document.createElement("button");
      const letter = document.createElement("span");
      const text = document.createElement("b");
      const eliminate = document.createElement("span");
      button.type = "button";
      button.className = "answer-option";
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", String(mockState.answers[globalIdx] === optionIdx));
      button.classList.toggle("selected", mockState.answers[globalIdx] === optionIdx);
      button.classList.toggle("eliminated", mockState.eliminated[globalIdx].has(optionIdx));

      letter.textContent = String.fromCharCode(65 + optionIdx);
      text.textContent = option;
      eliminate.className = "eliminate-button";
      eliminate.textContent = "×";
      eliminate.setAttribute("aria-label", `Eliminate ${option}`);
      eliminate.addEventListener("click", (event) => {
        event.stopPropagation();
        const set = mockState.eliminated[globalIdx];
        set.has(optionIdx) ? set.delete(optionIdx) : set.add(optionIdx);
        saveMockProgress();
        renderMockQuestion();
      });
      button.addEventListener("click", () => {
        if (mockState.eliminated[globalIdx].has(optionIdx)) return;
        mockState.answers[globalIdx] = optionIdx;
        saveMockProgress();
        renderMockQuestion();
      });
      button.append(letter, text, eliminate);
      answerList.append(button);
    });

    renderMockNav();
  }

  function renderMockNav() {
    const nav = $("#mock-question-nav");
    nav.replaceChildren();
    const offset = (mockState.module - 1) * 27;
    for (let i = 0; i < 27; i += 1) {
      const globalIdx = offset + i;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = String(i + 1);
      btn.classList.toggle("active", i === mockState.index);
      btn.classList.toggle("answered", mockState.answers[globalIdx] !== null);
      btn.classList.toggle("flagged", mockState.review.has(globalIdx));
      btn.setAttribute("aria-label", `Question ${i + 1}`);
      btn.addEventListener("click", () => {
        mockState.index = i;
        saveMockProgress();
        renderMockQuestion();
      });
      nav.append(btn);
    }
  }

  function nextMockQuestion() {
    if (mockState.index < 26) {
      mockState.index += 1;
      saveMockProgress();
      renderMockQuestion();
      return;
    }

    if (mockState.module === 1) {
      window.clearInterval(mockState.timer);
      mockState.inBreak = true;
      saveMockProgress();
      $("#mock-question-stage").hidden = true;
      $("#mock-question-nav").hidden = true;
      $("#mock-module-break").hidden = false;
      return;
    }

    finishEnglishMock();
  }

  function startMockTimer() {
    window.clearInterval(mockState.timer);
    const updateLabel = () => {
      const min = Math.floor(mockState.seconds / 60);
      const sec = String(mockState.seconds % 60).padStart(2, "0");
      $("#mock-timer-value").textContent = `${min}:${sec}`;
    };
    updateLabel();
    mockState.timer = window.setInterval(() => {
      mockState.seconds = Math.max(0, mockState.seconds - 1);
      updateLabel();
      if (mockState.seconds % 10 === 0) saveMockProgress();
      if (mockState.seconds === 0) {
        window.clearInterval(mockState.timer);
        if (mockState.module === 1) {
          mockState.inBreak = true;
          $("#mock-question-stage").hidden = true;
          $("#mock-question-nav").hidden = true;
          $("#mock-module-break").hidden = false;
          showToast("Module 1 time is up");
        } else {
          finishEnglishMock();
        }
      }
    }, 1000);
  }

  function finishEnglishMock() {
    window.clearInterval(mockState.timer);
    mockState.finished = true;

    const rawCorrect = englishMockQuestions.filter((q, idx) => mockState.answers[idx] === q.answer).length;
    const scaledScore = Math.min(800, Math.max(200, 200 + Math.round((rawCorrect / 54) * 60) * 10));

    const domainKeys = ["craft", "info", "conventions", "expression"];
    const domainStats = {};
    domainKeys.forEach((key) => {
      const related = englishMockQuestions.map((q, idx) => ({ ...q, idx })).filter((q) => q.key === key);
      const correct = related.filter((q) => mockState.answers[q.idx] === q.answer).length;
      domainStats[key] = related.length ? Math.round((correct / related.length) * 100) : 0;
    });

    const wrongQuestions = englishMockQuestions
      .map((q, idx) => ({ ...q, idx }))
      .filter((q) => mockState.answers[q.idx] !== q.answer);

    const missedTopics = [...new Set(wrongQuestions.map((q) => q.domain))];

    const resultObj = {
      score: scaledScore,
      rawCorrect,
      total: 54,
      domainStats,
      missedTopics,
      wrongIndices: wrongQuestions.map((q) => q.idx),
      answers: [...mockState.answers],
      completedAt: new Date().toISOString(),
    };

    const updated = saveStudyData({
      englishMockResult: resultObj,
      englishMockProgress: null,
      englishPath: "mock",
    });
    const history = pushScoreSnapshot(updated);
    saveStudyData({ scoreHistory: history });

    $("#mock-question-stage").hidden = true;
    $("#mock-question-nav").hidden = true;
    $("#mock-module-break").hidden = true;
    $("#mock-results").hidden = false;

    countTo($("#mock-result-score"), scaledScore);
    $("#mock-raw-summary").textContent = `${rawCorrect} / 54 correct answers`;

    domainKeys.forEach((key) => {
      const pct = domainStats[key];
      $(`#mock-bar-label-${key}`).textContent = `${pct}%`;
      window.setTimeout(() => {
        $(`[data-mock-bar="${key}"]`).style.width = `${pct}%`;
      }, 120);
    });

    const needleProgress = (scaledScore - 200) / 600;
    $("#mock-result-needle").style.transform = `rotate(${-72 + needleProgress * 144}deg)`;

    renderMockErrorReview(wrongQuestions, mockState.answers);
    renderSkillsResult(readStudyData());
    refreshDashboardAndProgress();
    showToast(`54-question English Mock complete: ${scaledScore}/800`);
  }

  function renderMockErrorReview(wrongQuestions, answers = mockState.answers) {
    const review = $("#mock-error-review");
    review.replaceChildren();
    if (!wrongQuestions.length) {
      const msg = document.createElement("p");
      msg.textContent = "Perfect! You answered all 54 questions correctly.";
      review.append(msg);
      return;
    }

    wrongQuestions.forEach((q) => {
      const card = document.createElement("article");
      card.className = "error-review-card";
      const label = document.createElement("span");
      label.className = "tag warning";
      label.textContent = `Module ${q.module} · ${q.domain}`;
      const title = document.createElement("h3");
      title.textContent = `Question ${q.idx + 1}: ${q.text}`;
      const copy = document.createElement("p");
      const selected = Array.isArray(answers) && Number.isInteger(answers[q.idx]) ? answers[q.idx] : null;
      copy.textContent = selected === null
        ? `No answer. Correct: ${q.options[q.answer]}. ${q.explanation}`
        : `You: ${q.options[selected]}. Correct: ${q.options[q.answer]}. ${q.explanation}`;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "button button-quiet";
      addBtn.style.marginTop = "var(--space-3)";
      addBtn.style.minHeight = "38px";
      addBtn.textContent = "Add to mistake log";
      addBtn.addEventListener("click", () => {
        addMistakeEntry({
          tag: q.domain,
          title: `Mock #${q.idx + 1}: ${q.text.slice(0, 70)}`,
          note: q.explanation,
          section: "R&W",
        });
        addBtn.disabled = true;
        addBtn.textContent = "Added ✓";
      });

      card.append(label, title, copy, addBtn);
      review.append(card);
    });
  }

  async function runMockAiAnalysis() {
    const data = readStudyData();
    const res = data.englishMockResult;
    if (!res) return;
    const box = $("#mock-ai-analysis");
    box.hidden = false;
    box.textContent = window.CompuAI.hasApiKey() ? "AI is analyzing your mistakes…" : "Preparing mistake analysis…";

    const savedAnswers = Array.isArray(res.answers) && res.answers.length === englishMockQuestions.length
      ? res.answers
      : mockState.answers;
    const wrongQuestions = (res.wrongIndices || [])
      .filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < englishMockQuestions.length)
      .map((idx) => {
        const q = englishMockQuestions[idx];
        const userAns = Number.isInteger(savedAnswers[idx]) ? savedAnswers[idx] : null;
        return {
          domain: q.domain,
          text: q.text,
          userChoice: userAns === null ? "Not answered" : q.options[userAns],
          correctChoice: q.options[q.answer],
        };
      });

    const out = await window.CompuAI.analyzeMistakes({
      section: "english",
      score: res.score,
      domainStats: res.domainStats,
      wrongQuestions,
    });
    box.replaceChildren();
    const h = document.createElement("h3");
    h.textContent = out.usedAI ? "AI Mistake Analysis" : "Analysis summary (Local)";
    const p = document.createElement("p");
    p.textContent = out.text;
    box.append(h, p);
  }

  function showSavedMockResults() {
    const data = readStudyData();
    const res = data.englishMockResult;
    if (!res) {
      showToast("No saved mock result found");
      return;
    }
    window.clearInterval(mockState.timer);
    mockState.timer = null;
    mockState.finished = true;
    mockState.inBreak = false;
    const answers = Array.isArray(res.answers) && res.answers.length === englishMockQuestions.length
      ? res.answers.slice()
      : Array(englishMockQuestions.length).fill(null);
    mockState.answers = answers;
    mockState.module = 2;
    mockState.index = 26;

    navigate("english-mock");
    $("#mock-question-stage").hidden = true;
    $("#mock-question-nav").hidden = true;
    $("#mock-module-break").hidden = true;
    $("#mock-results").hidden = false;
    $("#mock-ai-analysis").hidden = true;

    countTo($("#mock-result-score"), res.score);
    $("#mock-raw-summary").textContent = `${res.rawCorrect} / ${res.total || 54} correct answers`;

    const domainKeys = ["craft", "info", "conventions", "expression"];
    domainKeys.forEach((key) => {
      const pct = Math.max(0, Math.min(100, Number(res.domainStats?.[key]) || 0));
      $(`#mock-bar-label-${key}`).textContent = `${pct}%`;
      const bar = $(`[data-mock-bar="${key}"]`);
      if (bar) bar.style.width = "0%";
      window.setTimeout(() => {
        const targetBar = $(`[data-mock-bar="${key}"]`);
        if (targetBar) targetBar.style.width = `${pct}%`;
      }, 120);
    });

    const needleProgress = (Number(res.score) - 200) / 600;
    $("#mock-result-needle").style.transform = `rotate(${-72 + needleProgress * 144}deg)`;
    const wrongQuestions = (Array.isArray(res.wrongIndices) ? res.wrongIndices : [])
      .filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < englishMockQuestions.length)
      .map((idx) => ({ ...englishMockQuestions[idx], idx }));
    renderMockErrorReview(wrongQuestions, answers);
  }

  // ==================== 44-QUESTION SAT MATH MOCK TEST ====================
  function initMath() {
    applyMathProgressFromData(readStudyData());

    $("#timer-toggle").addEventListener("click", (event) => {
      event.currentTarget.classList.toggle("hidden-time");
    });

    $("#eliminate-toggle").addEventListener("click", () => {
      mathState.eliminationMode = !mathState.eliminationMode;
      $("#answer-list").classList.toggle("elimination-mode", mathState.eliminationMode);
      $("#eliminate-toggle").textContent = mathState.eliminationMode
        ? "Finish eliminating"
        : "Eliminate choices";
      saveMathProgress();
    });

    $("#mark-review").addEventListener("click", (event) => {
      const globalIdx = getMathGlobalIndex();
      mathState.review.has(globalIdx)
        ? mathState.review.delete(globalIdx)
        : mathState.review.add(globalIdx);
      event.currentTarget.classList.toggle("marked", mathState.review.has(globalIdx));
      renderMathNav();
      saveMathProgress();
      showToast(mathState.review.has(globalIdx) ? "Marked for review" : "Mark removed");
    });

    $("#prev-question").addEventListener("click", prevMathQuestion);
    $("#next-question").addEventListener("click", nextMathQuestion);
    $("#retry-math").addEventListener("click", resetMath);

    $("#math-start-module-2").addEventListener("click", () => {
      mathState.module = 2;
      mathState.index = 0;
      mathState.inBreak = false;
      mathState.seconds = MATH_MODULE_SECONDS;
      $("#math-module-break").hidden = true;
      $("#math-results").hidden = true;
      $("#question-stage").hidden = false;
      $("#question-nav").hidden = false;
      saveMathProgress();
      renderMathQuestion();
      startMathTimer();
    });

    $("#math-exit-btn").addEventListener("click", () => {
      window.clearInterval(mathState.timer);
      mathState.timer = null;
      saveMathProgress();
      navigate("roadmap");
    });

    $("#math-build-roadmap").addEventListener("click", async () => {
      const data = readStudyData();
      if (typeof data.mathScore !== "number") return;
      navigate("roadmap");
      saveStudyData({ roadmapSection: "math" });
      renderRoadmapView();
      await generateAndStoreRoadmap(collectRoadmapParams("math"));
    });

    $("#math-ai-analyze").addEventListener("click", runMathAiAnalysis);

    let touchStart = 0;
    $("#question-stage").addEventListener("touchstart", (event) => {
      touchStart = event.changedTouches[0].clientX;
    }, { passive: true });
    $("#question-stage").addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].clientX - touchStart;
      if (Math.abs(delta) < 60) return;
      if (delta < 0) nextMathQuestion();
      else prevMathQuestion();
    }, { passive: true });

    syncMathView();
  }

  function getMathGlobalIndex() {
    return (mathState.module - 1) * MATH_MODULE_SIZE + mathState.index;
  }

  function resetMathStateOnly() {
    mathState.module = 1;
    mathState.index = 0;
    mathState.answers = Array(mathQuestions.length).fill(null);
    mathState.eliminated = mathQuestions.map(() => new Set());
    mathState.review = new Set();
    mathState.eliminationMode = false;
    mathState.seconds = MATH_MODULE_SECONDS;
    mathState.inBreak = false;
    mathState.finished = false;
    $("#answer-list").classList.remove("elimination-mode");
    $("#eliminate-toggle").textContent = "Eliminate choices";
  }

  function applyMathProgressFromData(data) {
    const progress = data.mathMockProgress;
    if (progress && !progress.finished && Array.isArray(progress.answers)) {
      mathState.module = progress.module === 2 ? 2 : 1;
      mathState.index = Math.max(0, Math.min(MATH_MODULE_SIZE - 1, Number(progress.index) || 0));
      mathState.answers = progress.answers.length === mathQuestions.length
        ? progress.answers.map((value) => (Number.isInteger(value) && value >= 0 && value < 4 ? value : null))
        : Array(mathQuestions.length).fill(null);
      mathState.eliminated = mathQuestions.map((_, questionIdx) => {
        const stored = Array.isArray(progress.eliminated?.[questionIdx])
          ? progress.eliminated[questionIdx]
          : [];
        return new Set(stored.filter((opt) => Number.isInteger(opt) && opt >= 0 && opt < 4));
      });
      mathState.review = new Set(
        (Array.isArray(progress.review) ? progress.review : [])
          .filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < mathQuestions.length)
      );
      mathState.seconds = Math.max(30, Number(progress.seconds) || MATH_MODULE_SECONDS);
      mathState.inBreak = Boolean(progress.inBreak);
      mathState.eliminationMode = false;
      mathState.finished = false;
      return;
    }

    resetMathStateOnly();
    if (typeof data.mathScore === "number" &&
      Array.isArray(data.mathAnswers) &&
      data.mathAnswers.length === mathQuestions.length) {
      mathState.answers = data.mathAnswers.map((value) => (Number.isInteger(value) && value >= 0 && value < 4 ? value : null));
      mathState.module = 2;
      mathState.index = MATH_MODULE_SIZE - 1;
      mathState.finished = true;
    }
  }

  function buildMathResultFromData(data) {
    if (typeof data.mathScore !== "number") return null;
    const answers = Array.isArray(data.mathAnswers) && data.mathAnswers.length === mathQuestions.length
      ? data.mathAnswers.map((value) => (Number.isInteger(value) && value >= 0 && value < 4 ? value : null))
      : Array(mathQuestions.length).fill(null);
    const rawCorrect = mathQuestions.filter((question, index) => answers[index] === question.answer).length;
    const domainStats = {};
    MATH_DOMAIN_KEYS.forEach((domain) => {
      const related = mathQuestions.map((question, index) => ({ question, index }))
        .filter((item) => item.question.key === domain);
      const correct = related.filter((item) => answers[item.index] === item.question.answer).length;
      domainStats[domain] = related.length ? Math.round((correct / related.length) * 100) : 0;
    });
    const wrongIndices = mathQuestions
      .map((question, index) => (answers[index] === question.answer ? -1 : index))
      .filter((index) => index !== -1);
    return {
      score: data.mathScore,
      rawCorrect,
      total: MATH_TOTAL,
      domainStats,
      wrongIndices,
      answers,
      completedAt: "",
    };
  }

  function syncMathView(data = readStudyData()) {
    const breakEl = $("#math-module-break");
    const resultsEl = $("#math-results");
    const stageEl = $("#question-stage");
    const navEl = $("#question-nav");
    if (mathState.finished) {
      const result = buildMathResultFromData(data);
      if (result) {
        mathState.finished = true;
        breakEl.hidden = true;
        resultsEl.hidden = false;
        stageEl.hidden = true;
        navEl.hidden = true;
        renderMathResults(result, result.answers);
        return;
      }
      mathState.finished = false;
    }
    breakEl.hidden = !mathState.inBreak;
    resultsEl.hidden = true;
    stageEl.hidden = mathState.inBreak;
    navEl.hidden = mathState.inBreak;
    if (mathState.inBreak) {
      updateMathTimerLabel();
      return;
    }
    renderMathQuestion();
    updateMathTimerLabel();
  }

  function saveMathProgress() {
    if (mathState.finished) return;
    saveStudyData({
      mathMockProgress: {
        module: mathState.module,
        index: mathState.index,
        answers: mathState.answers,
        seconds: mathState.seconds,
        inBreak: mathState.inBreak,
        finished: false,
        review: [...mathState.review],
        eliminated: mathState.eliminated.map((set) => [...set]),
      },
    });
  }

  function renderMathQuestion() {
    const globalIdx = getMathGlobalIndex();
    const question = mathQuestions[globalIdx];
    if (!question) return;
    $("#math-question-number").textContent = `${mathState.index + 1} / ${MATH_MODULE_SIZE}`;
    $("#math-heading").textContent = `SAT Math Mock · Module ${mathState.module} (Total ${globalIdx + 1}/${MATH_TOTAL})`;
    $("#question-domain").textContent = question.domain;
    $("#math-module-badge").textContent = `Module ${mathState.module} · ${mathState.module === 1 ? "1–22" : "23–44"}`;
    $("#question-text").textContent = question.text;
    const support = $("#question-support");
    support.textContent = question.support || "";
    support.hidden = !question.support;
    $("#question-feedback").textContent = "";
    $("#prev-question").disabled = mathState.index === 0;
    $("#next-question").textContent =
      mathState.index === MATH_MODULE_SIZE - 1
        ? mathState.module === 1
          ? "Finish Module 1"
          : `Finish test (${MATH_TOTAL}/${MATH_TOTAL})`
        : "Next question";
    $("#mark-review").classList.toggle("marked", mathState.review.has(globalIdx));

    const answerList = $("#answer-list");
    answerList.replaceChildren();
    answerList.classList.toggle("elimination-mode", mathState.eliminationMode);

    question.options.forEach((option, optionIndex) => {
      const button = document.createElement("button");
      const letter = document.createElement("span");
      const text = document.createElement("b");
      const eliminate = document.createElement("span");
      button.type = "button";
      button.className = "answer-option";
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", String(mathState.answers[globalIdx] === optionIndex));
      button.classList.toggle("selected", mathState.answers[globalIdx] === optionIndex);
      button.classList.toggle("eliminated", mathState.eliminated[globalIdx].has(optionIndex));
      letter.textContent = String.fromCharCode(65 + optionIndex);
      text.textContent = option;
      eliminate.className = "eliminate-button";
      eliminate.textContent = "×";
      eliminate.setAttribute("aria-label", `Eliminate ${option}`);
      eliminate.addEventListener("click", (event) => {
        event.stopPropagation();
        const set = mathState.eliminated[globalIdx];
        set.has(optionIndex) ? set.delete(optionIndex) : set.add(optionIndex);
        saveMathProgress();
        renderMathQuestion();
      });
      button.addEventListener("click", () => {
        if (mathState.eliminated[globalIdx].has(optionIndex)) return;
        mathState.answers[globalIdx] = optionIndex;
        saveMathProgress();
        renderMathQuestion();
      });
      button.append(letter, text, eliminate);
      answerList.append(button);
    });

    renderMathNav();
  }

  function renderMathNav() {
    const nav = $("#question-nav");
    nav.replaceChildren();
    const offset = (mathState.module - 1) * MATH_MODULE_SIZE;
    for (let i = 0; i < MATH_MODULE_SIZE; i += 1) {
      const globalIdx = offset + i;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(i + 1);
      button.classList.toggle("active", i === mathState.index);
      button.classList.toggle("answered", mathState.answers[globalIdx] !== null);
      button.classList.toggle("flagged", mathState.review.has(globalIdx));
      button.setAttribute("aria-label", `Question ${globalIdx + 1}`);
      button.addEventListener("click", () => {
        mathState.index = i;
        saveMathProgress();
        renderMathQuestion();
      });
      nav.append(button);
    }
  }

  function prevMathQuestion() {
    if (mathState.index > 0) {
      mathState.index -= 1;
      saveMathProgress();
      renderMathQuestion();
    }
  }

  function nextMathQuestion() {
    if (mathState.index < MATH_MODULE_SIZE - 1) {
      mathState.index += 1;
      saveMathProgress();
      renderMathQuestion();
      return;
    }

    if (mathState.module === 1) {
      window.clearInterval(mathState.timer);
      mathState.timer = null;
      mathState.inBreak = true;
      saveMathProgress();
      $("#question-stage").hidden = true;
      $("#question-nav").hidden = true;
      $("#math-results").hidden = true;
      $("#math-module-break").hidden = false;
      return;
    }

    finishMath();
  }

  function updateMathTimerLabel() {
    const minutes = Math.floor(mathState.seconds / 60);
    const seconds = String(mathState.seconds % 60).padStart(2, "0");
    $("#timer-value").textContent = `${minutes}:${seconds}`;
  }

  function startMathTimer() {
    if (mathState.finished || mathState.inBreak || mathState.seconds <= 0 || currentView !== "math") return;
    window.clearInterval(mathState.timer);
    updateMathTimerLabel();
    mathState.timer = window.setInterval(() => {
      mathState.seconds = Math.max(0, mathState.seconds - 1);
      updateMathTimerLabel();
      if (mathState.seconds % 10 === 0) saveMathProgress();
      if (mathState.seconds === 0) {
        window.clearInterval(mathState.timer);
        mathState.timer = null;
        if (mathState.module === 1) {
          mathState.inBreak = true;
          saveMathProgress();
          $("#question-stage").hidden = true;
          $("#question-nav").hidden = true;
          $("#math-results").hidden = true;
          $("#math-module-break").hidden = false;
          showToast("Module 1 time is up");
        } else {
          finishMath();
        }
      }
    }, 1000);
  }

  function finishMath() {
    window.clearInterval(mathState.timer);
    mathState.timer = null;
    mathState.finished = true;
    mathState.inBreak = false;

    const rawCorrect = mathQuestions.filter((question, index) => mathState.answers[index] === question.answer).length;
    const scaledScore = Math.min(800, Math.max(200, 200 + Math.round((rawCorrect / MATH_TOTAL) * 60) * 10));

    const domainStats = {};
    MATH_DOMAIN_KEYS.forEach((domain) => {
      const related = mathQuestions.map((question, index) => ({ question, index }))
        .filter((item) => item.question.key === domain);
      const correct = related.filter((item) => mathState.answers[item.index] === item.question.answer).length;
      domainStats[domain] = related.length ? Math.round((correct / related.length) * 100) : 0;
    });

    const wrongIndices = mathQuestions
      .map((question, index) => (mathState.answers[index] === question.answer ? -1 : index))
      .filter((index) => index !== -1);

    const resultObj = {
      score: scaledScore,
      rawCorrect,
      total: MATH_TOTAL,
      domainStats,
      wrongIndices,
      answers: [...mathState.answers],
      completedAt: new Date().toISOString(),
    };

    const updated = saveStudyData({
      mathScore: scaledScore,
      mathDomainStats: domainStats,
      mathWrongIndices: wrongIndices,
      mathAnswers: [...mathState.answers],
      mathMockProgress: null,
    });
    const history = pushScoreSnapshot(updated);
    saveStudyData({ scoreHistory: history });

    renderMathResults(resultObj, mathState.answers);
    renderRoadmapView();
    refreshDashboardAndProgress();
    showToast(`44-question SAT Math Mock complete: ${scaledScore}/800`);
  }

  function renderMathResults(result, answers) {
    $("#question-stage").hidden = true;
    $("#question-nav").hidden = true;
    $("#math-module-break").hidden = true;
    $("#math-results").hidden = false;
    $("#math-ai-analysis").hidden = true;

    countTo($("#result-score"), result.score);
    $("#math-raw-summary").textContent = `${result.rawCorrect} / ${MATH_TOTAL} correct answers`;

    MATH_DOMAIN_KEYS.forEach((domain) => {
      const pct = Math.max(0, Math.min(100, Number(result.domainStats?.[domain]) || 0));
      const label = $(`#math-bar-label-${domain}`);
      if (label) label.textContent = `${pct}%`;
      const bar = $(`[data-domain-bar="${domain}"]`);
      if (bar) bar.style.width = "0%";
      window.setTimeout(() => {
        const targetBar = $(`[data-domain-bar="${domain}"]`);
        if (targetBar) targetBar.style.width = `${pct}%`;
      }, 120);
    });

    const needleProgress = (Number(result.score) - 200) / 600;
    const needle = $("#result-needle");
    if (needle) needle.style.transform = `rotate(${-72 + needleProgress * 144}deg)`;

    const wrongQuestions = mathQuestions
      .map((question, index) => ({ question, index }))
      .filter((item) => answers[item.index] !== item.question.answer)
      .map((item) => ({ ...item.question, idx: item.index }));
    renderErrorReview(wrongQuestions, answers);
  }

  async function runMathAiAnalysis() {
    const data = readStudyData();
    if (typeof data.mathScore !== "number") return;
    const box = $("#math-ai-analysis");
    box.hidden = false;
    box.textContent = window.CompuAI.hasApiKey() ? "AI is analyzing your mistakes…" : "Preparing mistake analysis…";

    const savedAnswers = Array.isArray(data.mathAnswers) && data.mathAnswers.length === MATH_TOTAL
      ? data.mathAnswers
      : mathState.answers;
    const wrongQuestions = mathQuestions
      .map((question, index) => ({ question, index }))
      .filter((item) => savedAnswers[item.index] !== item.question.answer)
      .map((item) => {
        const userAns = Number.isInteger(savedAnswers[item.index]) ? savedAnswers[item.index] : null;
        return {
          domain: item.question.domain,
          text: item.question.text,
          userChoice: userAns === null ? "Not answered" : item.question.options[userAns],
          correctChoice: item.question.options[item.question.answer],
        };
      });

    const out = await window.CompuAI.analyzeMistakes({
      section: "math",
      score: data.mathScore,
      domainStats: data.mathDomainStats || {},
      wrongQuestions,
    });
    box.replaceChildren();
    const h = document.createElement("h3");
    h.textContent = out.usedAI ? "AI Math Analysis" : "Analysis summary (Local)";
    const p = document.createElement("p");
    p.textContent = out.text;
    box.append(h, p);
  }

  function countTo(element, target) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      element.textContent = String(target);
      return;
    }
    const start = performance.now();
    const animate = (now) => {
      const progress = Math.min(1, (now - start) / 700);
      element.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  function resetMath() {
    window.clearInterval(mathState.timer);
    mathState.timer = null;
    resetMathStateOnly();
    saveStudyData({ mathMockProgress: null });
    $("#question-stage").hidden = false;
    $("#question-nav").hidden = false;
    $("#math-module-break").hidden = true;
    $("#math-results").hidden = true;
    $("#math-ai-analysis").hidden = true;
    $("#error-review").replaceChildren();
    $$("[data-domain-bar]").forEach((bar) => {
      bar.style.width = "0";
    });
    $("#result-score").textContent = "0";
    $("#math-raw-summary").textContent = `0 / ${MATH_TOTAL} correct answers`;
    updateMathTimerLabel();
    renderMathQuestion();
    saveMathProgress();
    startMathTimer();
  }

  function renderErrorReview(wrongQuestions = [], answers = mathState.answers) {
    const review = $("#error-review");
    review.replaceChildren();
    if (!wrongQuestions.length) {
      const message = document.createElement("p");
      message.textContent = "You answered every question correctly.";
      review.append(message);
      return;
    }
    wrongQuestions.forEach((question) => {
      const index = question.idx;
      const card = document.createElement("article");
      const label = document.createElement("span");
      const title = document.createElement("h3");
      const copy = document.createElement("p");
      card.className = "error-review-card";
      label.className = "tag warning";
      label.textContent = question.domain;
      title.textContent = `Question ${index + 1}: ${question.text}`;
      const selected = Array.isArray(answers) && Number.isInteger(answers[index]) ? answers[index] : null;
      copy.textContent = selected === null
        ? `No answer. Correct: ${question.options[question.answer]}. ${question.explanation}`
        : `You: ${question.options[selected]}. Correct: ${question.options[question.answer]}. ${question.explanation}`;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "button button-quiet";
      addBtn.style.marginTop = "var(--space-3)";
      addBtn.style.minHeight = "38px";
      addBtn.textContent = "Add to mistake log";
      addBtn.addEventListener("click", () => {
        addMistakeEntry({
          tag: question.domain,
          title: `Math #${index + 1}: ${question.text.slice(0, 70)}`,
          note: question.explanation,
          section: "Math",
        });
        addBtn.disabled = true;
        addBtn.textContent = "Added ✓";
      });

      card.append(label, title, copy, addBtn);
      review.append(card);
    });
  }

  // ==================== SKILLS VIEW (SYNCED WITH ROADMAP) ====================
  function initSkills() {
    $("#ielts-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const input = $("#ielts-score");
      const score = Number(input.value);
      const error = $("#ielts-error");
      error.textContent = "";
      if (!input.value || score < 0 || score > 9 || score * 2 !== Math.round(score * 2)) {
        error.textContent = "Enter a score from 0 to 9 in 0.5 steps.";
        return;
      }
      const data = readStudyData();
      await runEnglishIeltsRoadmap(score, data.englishTarget || 720, data.ieltsScores || {});
    });

    $("#skills-launch-mock").addEventListener("click", openEnglishMockView);
  }

  function renderIeltsResult(score) {
    const result = $("#ielts-result");
    result.replaceChildren();
    const eyebrow = document.createElement("p");
    const title = document.createElement("h3");
    const copy = document.createElement("p");
    const focus = document.createElement("div");
    eyebrow.className = "eyebrow";
    focus.className = "result-focus";
    const satEq = window.CompuAI.ieltsToSatRW(score);
    eyebrow.textContent = `IELTS ${score.toFixed(1)} ≈ SAT R&W ${satEq} (rough estimate, not official)`;

    let level;
    let description;
    let areas;
    if (score < 5.5) {
      level = "Foundation plan";
      description = "Start by strengthening grammar basics and finding the main idea in short passages.";
      areas = ["Sentence structure", "Core vocabulary", "Main idea"];
    } else if (score < 7) {
      level = "Intermediate plan";
      description = "Focus on adapting to the SAT format, transitions, and evidence questions.";
      areas = ["Transitions", "Evidence", "Punctuation"];
    } else {
      level = "Advanced plan";
      description = "Focus on hard inference questions, rhetorical synthesis, and time management.";
      areas = ["Inference", "Rhetorical synthesis", "Pacing"];
    }
    title.textContent = level;
    copy.textContent = description;
    areas.forEach((area) => {
      const tag = document.createElement("span");
      tag.textContent = area;
      focus.append(tag);
    });
    const goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "button button-quiet";
    goBtn.style.marginTop = "var(--space-5)";
    goBtn.textContent = "Open Roadmap";
    goBtn.addEventListener("click", () => {
      saveStudyData({ roadmapSection: "english" });
      renderRoadmapView();
      navigate("roadmap");
    });
    result.append(eyebrow, title, copy, focus, goBtn);
  }

  function renderSkillsEmpty() {
    const result = $("#ielts-result");
    result.replaceChildren();
    const svgNs = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNs, "svg");
    svg.setAttribute("class", "empty-illustration");
    svg.setAttribute("viewBox", "0 0 180 120");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNs, "path");
    path.setAttribute("d", "M25 95c25-42 47-64 70-66 20-2 34 15 60 58");
    const circle = document.createElementNS(svgNs, "circle");
    circle.setAttribute("cx", "95");
    circle.setAttribute("cy", "29");
    circle.setAttribute("r", "9");
    const pathTwo = document.createElementNS(svgNs, "path");
    pathTwo.setAttribute("d", "M25 95h130M54 72l14 8 18-26");
    svg.append(path, circle, pathTwo);
    const title = document.createElement("h3");
    title.textContent = "Your personal plan is not ready";
    const copy = document.createElement("p");
    copy.textContent = "Enter your IELTS score or take the 54-question Mock Test — the result syncs with your Roadmap.";
    result.append(svg, title, copy);
  }

  function renderSkillsResult(data) {
    const kind = getEnglishResultKind(data);
    if (kind === "mock") {
      renderSkillsMockSummary(data.englishMockResult);
    } else if (kind === "ielts") {
      renderIeltsResult(data.ieltsScore);
    } else {
      renderSkillsEmpty();
    }
  }

  function renderSkillsMockSummary(mockResult) {
    if (!mockResult) return;
    const result = $("#ielts-result");
    result.replaceChildren();
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "54-question Mock Test result";
    const title = document.createElement("h3");
    title.textContent = `SAT R&W: ${mockResult.score} / 800`;
    const copy = document.createElement("p");
    copy.textContent = `${mockResult.rawCorrect} of 54 questions answered correctly.`;
    const focus = document.createElement("div");
    focus.className = "result-focus";
    Object.entries(mockResult.domainStats || {}).forEach(([k, v]) => {
      const span = document.createElement("span");
      span.textContent = `${k}: ${v}%`;
      focus.append(span);
    });
    result.append(eyebrow, title, copy, focus);
  }

  // ==================== STUDY TOOLS (MISTAKES, QUIZ, VOCAB) ====================
  function initStudyTools() {
    $("#add-mistake").addEventListener("click", () => {
      const text = window.prompt("Describe the mistake briefly (up to 120 characters):");
      if (!text || !text.trim()) return;
      addMistakeEntry({
        tag: "Personal",
        title: text.trim().slice(0, 120),
        note: "Review this mistake again in your next practice session.",
        section: "SAT",
      });
    });

    $("#add-word").addEventListener("click", () => {
      const word = window.prompt("Enter a new word (up to 40 characters):");
      if (!word || !word.trim()) return;
      const meaning = window.prompt("Enter its meaning (up to 80 characters):") || "Custom vocabulary word";
      const data = readStudyData();
      const customWords = [
        {
          word: word.trim().slice(0, 40),
          pron: "custom word",
          meaning: meaning.trim().slice(0, 80),
          example: "“Add your own SAT context sentence while practicing.”",
        },
        ...data.vocab.customWords,
      ];
      saveStudyData({ vocab: { ...data.vocab, customWords } });
      activeVocabIndex = 0;
      renderVocabulary();
      showToast(`${word.trim().slice(0, 40)} added to vocabulary`);
    });

    $("#vocab-learned-btn").addEventListener("click", () => {
      const allWords = getAllVocabWords();
      const current = allWords[activeVocabIndex];
      if (!current) return;
      const data = readStudyData();
      const learnedSet = new Set(data.vocab.learnedWords);
      learnedSet.add(current.word);
      saveStudyData({ vocab: { ...data.vocab, learnedWords: [...learnedSet] } });
      activeVocabIndex = (activeVocabIndex + 1) % allWords.length;
      renderVocabulary();
      showToast(`${current.word} marked as learned`);
    });

    $("#quiz-next-btn").addEventListener("click", () => {
      quizState.index += 1;
      quizState.answered = false;
      quizState.selected = null;
      saveQuizState();
      renderDailyQuiz();
    });

    $("#quiz-restart-btn").addEventListener("click", () => {
      quizState.index = 0;
      quizState.score = 0;
      quizState.answered = false;
      quizState.selected = null;
      saveQuizState();
      renderDailyQuiz();
    });

    syncQuizStateFromStore();
    renderMistakes();
    renderDailyQuiz();
    renderVocabulary();
  }

  function syncQuizStateFromStore() {
    const quiz = readStudyData().quiz;
    quizState.date = quiz.date;
    quizState.order = quiz.order;
    quizState.index = quiz.index;
    quizState.score = quiz.score;
    quizState.answered = quiz.answered;
    quizState.selected = quiz.selected;
  }

  function saveQuizState() {
    saveStudyData({
      quiz: {
        date: quizState.date,
        order: quizState.order,
        index: quizState.index,
        score: quizState.score,
        answered: quizState.answered,
        selected: quizState.selected,
      },
    });
  }

  function addMistakeEntry({ tag, title, note, section }) {
    const data = readStudyData();
    const entry = {
      id: `m-${Date.now()}`,
      tag: safeStoredString(tag, 32) || "SAT",
      title: safeStoredString(title, 120),
      note: safeStoredString(note, 200),
      section: safeStoredString(section, 16) || "SAT",
      date: new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" }).format(new Date()),
    };
    saveStudyData({ mistakes: [entry, ...data.mistakes].slice(0, 60) });
    renderMistakes();
    showToast("Mistake added to the log");
  }

  function renderMistakes() {
    const data = readStudyData();
    const container = $("#mistake-list");
    container.replaceChildren();
    if (!data.mistakes.length) {
      const empty = document.createElement("p");
      empty.className = "helper-note";
      empty.textContent = "No saved mistakes yet.";
      container.append(empty);
      return;
    }
    data.mistakes.forEach((m) => {
      const card = document.createElement("article");
      card.className = "solid-card mistake-card";
      const head = document.createElement("div");
      head.className = "mistake-card-head";
      const tag = document.createElement("span");
      tag.className = "tag warning";
      tag.textContent = m.tag;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "mistake-delete-btn";
      del.textContent = "Delete";
      del.addEventListener("click", () => {
        const latest = readStudyData();
        saveStudyData({ mistakes: latest.mistakes.filter((item) => item.id !== m.id) });
        renderMistakes();
      });
      head.append(tag, del);

      const title = document.createElement("h3");
      title.textContent = m.title;
      const copy = document.createElement("p");
      copy.textContent = m.note;
      const meta = document.createElement("small");
      meta.textContent = `${m.date} · ${m.section}`;
      card.append(head, title, copy, meta);
      container.append(card);
    });
  }

  function renderDailyQuiz() {
    if (quizState.date !== todayIso() || !Array.isArray(quizState.order) || !quizState.order.length) {
      syncQuizStateFromStore();
      saveQuizState();
    }
    const q = dailyQuizQuestions[quizState.order[quizState.index]];
    const optionsBox = $("#quiz-options");
    const feedback = $("#quiz-feedback");
    const nextBtn = $("#quiz-next-btn");
    const restartBtn = $("#quiz-restart-btn");
    optionsBox.replaceChildren();

    if (!q) {
      $("#quiz-counter").textContent = "Completed";
      $("#quiz-score-badge").textContent = `Score: ${quizState.score} / ${dailyQuizQuestions.length}`;
      $("#quiz-question-text").textContent = `Daily quiz complete! You answered ${quizState.score} of ${dailyQuizQuestions.length} questions correctly.`;
      feedback.textContent = "";
      nextBtn.hidden = true;
      restartBtn.hidden = false;
      if (quizState.score >= 4) burstConfetti();
      return;
    }

    $("#quiz-counter").textContent = `Question ${quizState.index + 1} / ${dailyQuizQuestions.length}`;
    const answeredCount = quizState.index + (quizState.answered ? 1 : 0);
    $("#quiz-score-badge").textContent = `Score: ${quizState.score} / ${answeredCount}`;
    $("#quiz-question-text").textContent = q.text;
    feedback.textContent = "";
    nextBtn.hidden = !quizState.answered;
    restartBtn.hidden = true;

    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      if (quizState.answered) {
        if (idx === q.answer) btn.classList.add("correct");
        if (idx === quizState.selected && idx !== q.answer) btn.classList.add("wrong");
      }
      const letter = document.createTextNode(`${String.fromCharCode(65 + idx)} `);
      const span = document.createElement("span");
      span.textContent = opt;
      btn.append(letter, span);
      btn.addEventListener("click", () => {
        if (quizState.answered) return;
        quizState.answered = true;
        quizState.selected = idx;
        const isCorrect = idx === q.answer;
        if (isCorrect) quizState.score += 1;
        saveQuizState();
        renderDailyQuiz();
      });
      optionsBox.append(btn);
    });

    if (quizState.answered) {
      const isCorrect = quizState.selected === q.answer;
      feedback.textContent = `${isCorrect ? "Correct!" : "Incorrect."} ${q.explanation}`;
      nextBtn.hidden = false;
      nextBtn.textContent = quizState.index === dailyQuizQuestions.length - 1 ? "View results" : "Next question";
    }
  }

  function getAllVocabWords() {
    const data = readStudyData();
    return [...data.vocab.customWords, ...defaultVocabList];
  }

  function renderVocabulary() {
    const words = getAllVocabWords();
    const data = readStudyData();
    const learnedSet = new Set(data.vocab.learnedWords);
    const current = words[activeVocabIndex] || words[0];

    $("#vocab-word").textContent = current.word;
    $("#vocab-pron").textContent = current.pron;
    $("#vocab-meaning").textContent = current.meaning;
    $("#vocab-example").textContent = current.example;
    $("#vocab-learned-btn").textContent = learnedSet.has(current.word) ? "Learned ✓ (Next)" : "I learned it";

    const list = $("#vocab-queue-list");
    list.replaceChildren();
    words.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const span = document.createElement("span");
      span.textContent = `${item.word}${learnedSet.has(item.word) ? " ✓" : ""}`;
      const small = document.createElement("small");
      small.textContent = item.meaning;
      span.append(small);
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#i-chevron");
      svg.append(use);
      btn.append(span, svg);
      btn.addEventListener("click", () => {
        activeVocabIndex = idx;
        renderVocabulary();
      });
      list.append(btn);
    });
  }

  // ==================== AI SETTINGS & EXAM GOAL ====================
  function initAiSettings() {
    const providerSelect = $("#ai-provider-select");
    const modelSelect = $("#ai-model-select");
    const keyInput = $("#ai-api-key");
    const statusTag = $("#ai-settings-status-tag");
    const feedback = $("#ai-settings-feedback");

    const populateModels = (provider, selectedModel) => {
      modelSelect.replaceChildren();
      (window.CompuAI.PROVIDER_MODELS[provider] || []).forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.label;
        modelSelect.append(opt);
      });
      if (selectedModel) modelSelect.value = selectedModel;
    };

    const syncUi = () => {
      const cfg = window.CompuAI.getConfig();
      providerSelect.value = cfg.provider;
      populateModels(cfg.provider, cfg.model);
      keyInput.value = cfg.apiKey;
      statusTag.textContent = cfg.apiKey ? "Connected" : "Not set";
    };

    providerSelect.addEventListener("change", () => {
      populateModels(providerSelect.value);
    });

    $("#ai-settings-form").addEventListener("submit", (event) => {
      event.preventDefault();
      feedback.textContent = "";
      const saved = window.CompuAI.saveConfig({
        provider: providerSelect.value,
        model: modelSelect.value,
        apiKey: keyInput.value,
      });
      statusTag.textContent = saved.apiKey ? "Saved" : "Not set";
      renderRoadmapView();
      showToast(saved.apiKey ? "AI settings saved" : "AI key cleared");
    });

    $("#ai-test-btn").addEventListener("click", async () => {
      feedback.textContent = "Testing…";
      window.CompuAI.saveConfig({
        provider: providerSelect.value,
        model: modelSelect.value,
        apiKey: keyInput.value,
      });
      try {
        const reply = await window.CompuAI.testConnection();
        feedback.style.color = "var(--color-primary-dark)";
        feedback.textContent = `Connection successful: ${reply}`;
        statusTag.textContent = "Active";
        renderRoadmapView();
      } catch (err) {
        feedback.style.color = "var(--color-error)";
        feedback.textContent = err instanceof Error && err.message !== "NO_KEY"
          ? err.message
          : "Enter an API key first.";
      }
    });

    $("#ai-clear-btn").addEventListener("click", () => {
      window.CompuAI.clearConfig();
      keyInput.value = "";
      feedback.textContent = "";
      statusTag.textContent = "Not set";
      renderRoadmapView();
      showToast("AI key deleted");
    });

    $("#exam-goal-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const dateVal = $("#exam-date-input").value;
      const targetVal = Math.max(800, Math.min(1600, Number($("#exam-target-input").value) || 1450));
      saveStudyData({
        ...(dateVal && /^\d{4}-\d{2}-\d{2}$/.test(dateVal) ? { examDate: dateVal } : {}),
        examTarget: targetVal,
      });
      refreshDashboardAndProgress();
      showToast("Exam goal updated");
    });

    syncUi();
  }

  // ==================== DATA CONTROLS & IMPORT/EXPORT ====================
  function initDataControls() {
    $("#transparency-toggle").addEventListener("change", (event) => {
      document.documentElement.dataset.reducedTransparency = String(event.target.checked);
      localStorage.setItem("compusat_transparency", String(event.target.checked));
    });
    const savedTransparency = localStorage.getItem("compusat_transparency") === "true";
    $("#transparency-toggle").checked = savedTransparency;
    document.documentElement.dataset.reducedTransparency = String(savedTransparency);

    $("#logout-button").addEventListener("click", () => {
      if (currentView !== "dashboard") navigate("dashboard");
      pauseMockTimer();
      pauseMathTimer();
      window.CompuAuth.logOut();
      currentUser = null;
      $("#app-shell").hidden = true;
      $("#auth-screen").hidden = false;
      $("#auth-form").reset();
      showToast("Session ended");
    });

    $("#export-data").addEventListener("click", () => {
      const data = {
        version: 2,
        profile: {
          name: safeStoredString(currentUser?.name, 60),
          email: safeStoredString(currentUser?.email, 120),
        },
        study: readStudyData(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "compusat-data.json";
      link.click();
      URL.revokeObjectURL(link.href);
      showToast("Data exported");
    });

    $("#import-data").addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        showToast("File is larger than 2 MB");
        return;
      }
      try {
        const parsed = JSON.parse(await file.text());
        const validated = validateImport(parsed);
        const base = defaultStudyState();
        const merged = {
          ...base,
          ...validated.study,
          roadmaps: { ...base.roadmaps, ...(validated.study.roadmaps || {}) },
          vocab: { ...base.vocab, ...(validated.study.vocab || {}) },
          quiz: { ...base.quiz, ...(validated.study.quiz || {}) },
        };
        localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(merged));
        migrateLegacyStudyContent();
        syncQuizStateFromStore();
        renderDailyQuiz();
        restoreStudyData();
        renderRoadmapView();
        renderMistakes();
        renderVocabulary();
        refreshDashboardAndProgress();
        showToast("Data imported safely");
      } catch {
        showToast("Invalid JSON format or schema");
      }
    });
  }

  function invalidImport() {
    throw new Error("invalid");
  }

  function readImportString(value, max, min = 0) {
    if (typeof value !== "string" || value.length < min || value.length > max) invalidImport();
    return value;
  }

  function readImportNumber(value, min, max) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) invalidImport();
    return value;
  }

  function readImportInteger(value, min, max) {
    if (!Number.isInteger(value) || value < min || value > max) invalidImport();
    return value;
  }

  function readImportBoolean(value) {
    if (typeof value !== "boolean") invalidImport();
    return value;
  }

  function readImportDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) invalidImport();
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) invalidImport();
    const [year, month, day] = value.split("-").map(Number);
    if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) invalidImport();
    return value;
  }

  function validateImportedDomainStats(stats, keys) {
    if (!isPlainObject(stats)) invalidImport();
    assertRequiredKeys(stats, keys);
    const normalized = {};
    keys.forEach((key) => {
      normalized[key] = readImportNumber(stats[key], 0, 100);
    });
    return normalized;
  }

  function validateImportedPlan(plan) {
    if (plan === null) return null;
    if (!isPlainObject(plan)) invalidImport();
    assertKnownKeys(plan, [
      "version",
      "section",
      "track",
      "source",
      "sourceLabel",
      "currentScore",
      "targetScore",
      "ieltsScore",
      "ieltsScores",
      "ieltsTargetBand",
      "examDate",
      "weekCount",
      "minutesPerDay",
      "missingFields",
      "generatedBy",
      "createdAt",
      "title",
      "summary",
      "focusAreas",
      "generation",
      "weeks",
    ]);
    if (plan.section !== "english" && plan.section !== "math") invalidImport();
    if (!Array.isArray(plan.weeks) || plan.weeks.length < 4 || plan.weeks.length > 12) invalidImport();
    const normalized = sanitizeStoredPlan(plan);
    if (!normalized) invalidImport();
    return normalized;
  }

  function validateImportedMockResult(value) {
    if (!isPlainObject(value)) invalidImport();
    assertKnownKeys(value, [
      "score",
      "rawCorrect",
      "total",
      "domainStats",
      "missedTopics",
      "wrongIndices",
      "completedAt",
      "answers",
    ]);
    if (value.missedTopics !== undefined && (!Array.isArray(value.missedTopics) || value.missedTopics.length > 8)) invalidImport();
    if (value.wrongIndices !== undefined &&
      (!Array.isArray(value.wrongIndices) || value.wrongIndices.length > englishMockQuestions.length)) invalidImport();
    const result = {
      score: readImportNumber(value.score, 200, 800),
      rawCorrect: readImportInteger(value.rawCorrect, 0, englishMockQuestions.length),
      total: value.total === undefined ? englishMockQuestions.length : readImportInteger(value.total, 1, englishMockQuestions.length),
      domainStats: validateImportedDomainStats(value.domainStats, ["craft", "info", "conventions", "expression"]),
      missedTopics: (value.missedTopics || []).map((topic) => readImportString(topic, 60)),
      wrongIndices: (value.wrongIndices || []).map((idx) => readImportInteger(idx, 0, englishMockQuestions.length - 1)),
      completedAt: value.completedAt === undefined ? "" : readImportString(value.completedAt, 40),
    };
    if (value.answers !== undefined) {
      if (!Array.isArray(value.answers) || value.answers.length !== englishMockQuestions.length) invalidImport();
      result.answers = value.answers.map((answer) => (answer === null ? null : readImportInteger(answer, 0, 3)));
    }
    return result;
  }

  function validateImportedMockProgress(value) {
    if (!isPlainObject(value)) invalidImport();
    assertKnownKeys(value, [
      "module",
      "index",
      "answers",
      "seconds",
      "inBreak",
      "finished",
      "review",
      "eliminated",
    ]);
    if (value.module !== 1 && value.module !== 2) invalidImport();
    if (!Array.isArray(value.answers) || value.answers.length !== englishMockQuestions.length) invalidImport();
    const progress = {
      module: value.module,
      index: readImportInteger(value.index, 0, 26),
      answers: value.answers.map((answer) => (answer === null ? null : readImportInteger(answer, 0, 3))),
      seconds: readImportNumber(value.seconds, 0, 1920),
      inBreak: readImportBoolean(value.inBreak),
      finished: readImportBoolean(value.finished),
    };
    if (value.review !== undefined) {
      if (!Array.isArray(value.review) || value.review.length > englishMockQuestions.length) invalidImport();
      progress.review = value.review.map((idx) => readImportInteger(idx, 0, englishMockQuestions.length - 1));
    }
    if (value.eliminated !== undefined) {
      if (!Array.isArray(value.eliminated) || value.eliminated.length !== englishMockQuestions.length) invalidImport();
      progress.eliminated = value.eliminated.map((options) => {
        if (!Array.isArray(options) || options.length > 4) invalidImport();
        return options.map((option) => readImportInteger(option, 0, 3));
      });
    }
    return progress;
  }

  function validateImportedMathMockProgress(value) {
    if (!isPlainObject(value)) invalidImport();
    assertKnownKeys(value, [
      "module",
      "index",
      "answers",
      "seconds",
      "inBreak",
      "finished",
      "review",
      "eliminated",
    ]);
    if (value.module !== 1 && value.module !== 2) invalidImport();
    if (!Array.isArray(value.answers) || value.answers.length !== mathQuestions.length) invalidImport();
    const progress = {
      module: value.module,
      index: readImportInteger(value.index, 0, MATH_MODULE_SIZE - 1),
      answers: value.answers.map((answer) => (answer === null ? null : readImportInteger(answer, 0, 3))),
      seconds: readImportNumber(value.seconds, 0, MATH_MODULE_SECONDS),
      inBreak: readImportBoolean(value.inBreak),
      finished: readImportBoolean(value.finished),
    };
    if (value.review !== undefined) {
      if (!Array.isArray(value.review) || value.review.length > mathQuestions.length) invalidImport();
      progress.review = value.review.map((idx) => readImportInteger(idx, 0, mathQuestions.length - 1));
    }
    if (value.eliminated !== undefined) {
      if (!Array.isArray(value.eliminated) || value.eliminated.length !== mathQuestions.length) invalidImport();
      progress.eliminated = value.eliminated.map((options) => {
        if (!Array.isArray(options) || options.length > 4) invalidImport();
        return options.map((option) => readImportInteger(option, 0, 3));
      });
    }
    return progress;
  }

  function validateImportedQuiz(value) {
    if (!isPlainObject(value)) invalidImport();
    assertRequiredKeys(value, ["date", "order", "index", "score", "answered", "selected"]);
    const length = dailyQuizQuestions.length;
    let order = null;
    if (value.order !== null) {
      if (!Array.isArray(value.order) || value.order.length !== length) invalidImport();
      order = value.order.map((idx) => readImportInteger(idx, 0, length - 1));
      if (new Set(order).size !== length) invalidImport();
    }
    return {
      date: readImportDate(value.date),
      order,
      index: readImportInteger(value.index, 0, length),
      score: readImportInteger(value.score, 0, length),
      answered: readImportBoolean(value.answered),
      selected: value.selected === null ? null : readImportInteger(value.selected, 0, 3),
    };
  }

  function validateImportedStudy(study) {
    if (!isPlainObject(study)) invalidImport();
    const allowedStudyKeys = [
      "tasks",
      "ieltsScore",
      "ieltsScores",
      "ieltsTargetBand",
      "studyMinutes",
      "englishTarget",
      "englishMockResult",
      "englishMockProgress",
      "mathMockProgress",
      "mathScore",
      "mathTarget",
      "mathDomainStats",
      "mathWrongIndices",
      "mathAnswers",
      "roadmapSection",
      "englishPath",
      "roadmaps",
      "examDate",
      "examTarget",
      "scoreHistory",
      "mistakes",
      "vocab",
      "quiz",
      "activeDays",
    ];
    assertKnownKeys(study, allowedStudyKeys);
    const normalized = {};

    if (study.tasks !== undefined) {
      if (!Array.isArray(study.tasks) || study.tasks.length > 20 ||
        study.tasks.some((item) => typeof item !== "boolean")) invalidImport();
      normalized.tasks = study.tasks.slice();
    }
    if (study.ieltsScore !== undefined) {
      normalized.ieltsScore = study.ieltsScore === null ? null : readImportNumber(study.ieltsScore, 0, 9);
    }
    if (study.ieltsScores !== undefined) {
      if (!isPlainObject(study.ieltsScores)) invalidImport();
      assertKnownKeys(study.ieltsScores, ["listening", "reading", "writing", "speaking", "overall"]);
      normalized.ieltsScores = {};
      ["listening", "reading", "writing", "speaking", "overall"].forEach((key) => {
        if (study.ieltsScores[key] !== undefined) {
          normalized.ieltsScores[key] = readImportNumber(study.ieltsScores[key], 0, 9);
        }
      });
    }
    if (study.ieltsTargetBand !== undefined) {
      normalized.ieltsTargetBand = study.ieltsTargetBand === null ? null : readImportNumber(study.ieltsTargetBand, 0, 9);
    }
    if (study.studyMinutes !== undefined) {
      if (!isPlainObject(study.studyMinutes)) invalidImport();
      assertKnownKeys(study.studyMinutes, ["english", "math"]);
      normalized.studyMinutes = {
        english: readImportNumber(study.studyMinutes.english === undefined ? 90 : study.studyMinutes.english, 30, 240),
        math: readImportNumber(study.studyMinutes.math === undefined ? 90 : study.studyMinutes.math, 30, 240),
      };
    }
    if (study.englishTarget !== undefined) normalized.englishTarget = readImportNumber(study.englishTarget, 200, 800);
    if (study.englishMockResult !== undefined) {
      normalized.englishMockResult = study.englishMockResult === null ? null : validateImportedMockResult(study.englishMockResult);
    }
    if (study.englishMockProgress !== undefined) {
      normalized.englishMockProgress = study.englishMockProgress === null ? null : validateImportedMockProgress(study.englishMockProgress);
    }
    if (study.mathMockProgress !== undefined) {
      normalized.mathMockProgress = study.mathMockProgress === null
        ? null
        : validateImportedMathMockProgress(study.mathMockProgress);
    }
    if (study.mathScore !== undefined) {
      normalized.mathScore = study.mathScore === null ? null : readImportNumber(study.mathScore, 200, 800);
    }
    if (study.mathTarget !== undefined) normalized.mathTarget = readImportNumber(study.mathTarget, 500, 800);
    if (study.mathDomainStats !== undefined) {
      normalized.mathDomainStats = study.mathDomainStats === null
        ? null
        : validateImportedDomainStats(study.mathDomainStats, ["algebra", "advanced", "data", "geometry"]);
    }
    if (study.mathWrongIndices !== undefined) {
      if (!Array.isArray(study.mathWrongIndices) || study.mathWrongIndices.length > mathQuestions.length) invalidImport();
      normalized.mathWrongIndices = study.mathWrongIndices.map((idx) => readImportInteger(idx, 0, mathQuestions.length - 1));
    }
    if (study.mathAnswers !== undefined) {
      if (!Array.isArray(study.mathAnswers) || study.mathAnswers.length > mathQuestions.length) invalidImport();
      normalized.mathAnswers = study.mathAnswers.map((answer) => (answer === null ? null : readImportInteger(answer, 0, 3)));
    }
    if (study.roadmapSection !== undefined) {
      if (study.roadmapSection !== "english" && study.roadmapSection !== "math") invalidImport();
      normalized.roadmapSection = study.roadmapSection;
    }
    if (study.englishPath !== undefined) {
      if (study.englishPath !== "ielts" && study.englishPath !== "mock") invalidImport();
      normalized.englishPath = study.englishPath;
    }
    if (study.roadmaps !== undefined) {
      if (!isPlainObject(study.roadmaps)) invalidImport();
      assertRequiredKeys(study.roadmaps, ["english", "math"]);
      normalized.roadmaps = {
        english: validateImportedPlan(study.roadmaps.english),
        math: validateImportedPlan(study.roadmaps.math),
      };
    }
    if (study.examDate !== undefined) normalized.examDate = readImportDate(study.examDate);
    if (study.examTarget !== undefined) normalized.examTarget = readImportNumber(study.examTarget, 800, 1600);
    if (study.scoreHistory !== undefined) {
      if (!Array.isArray(study.scoreHistory) || study.scoreHistory.length > 12) invalidImport();
      normalized.scoreHistory = study.scoreHistory.map((item) => {
        if (!isPlainObject(item)) invalidImport();
        assertRequiredKeys(item, ["label", "total", "rw", "math"]);
        return {
          label: readImportString(item.label, 40),
          total: readImportNumber(item.total, 0, 1600),
          rw: readImportNumber(item.rw, 0, 800),
          math: readImportNumber(item.math, 0, 800),
        };
      });
    }
    if (study.mistakes !== undefined) {
      if (!Array.isArray(study.mistakes) || study.mistakes.length > 60) invalidImport();
      normalized.mistakes = study.mistakes.map((item) => {
        if (!isPlainObject(item)) invalidImport();
        assertRequiredKeys(item, ["id", "tag", "title", "note", "section", "date"]);
        return {
          id: readImportString(item.id, 80),
          tag: readImportString(item.tag, 32),
          title: readImportString(item.title, 120, 1),
          note: readImportString(item.note, 200),
          section: readImportString(item.section, 16),
          date: readImportString(item.date, 40),
        };
      });
    }
    if (study.vocab !== undefined) {
      if (!isPlainObject(study.vocab)) invalidImport();
      assertRequiredKeys(study.vocab, ["learnedWords", "customWords"]);
      if (!Array.isArray(study.vocab.learnedWords) || study.vocab.learnedWords.length > 200) invalidImport();
      if (!Array.isArray(study.vocab.customWords) || study.vocab.customWords.length > 100) invalidImport();
      normalized.vocab = {
        learnedWords: study.vocab.learnedWords.map((word) => readImportString(word, 80)),
        customWords: study.vocab.customWords.map((item) => {
          if (!isPlainObject(item)) invalidImport();
          assertRequiredKeys(item, ["word", "pron", "meaning", "example"]);
          return {
            word: readImportString(item.word, 40, 1),
            pron: readImportString(item.pron, 80),
            meaning: readImportString(item.meaning, 80),
            example: readImportString(item.example, 240),
          };
        }),
      };
    }
    if (study.quiz !== undefined) normalized.quiz = validateImportedQuiz(study.quiz);
    if (study.activeDays !== undefined) {
      if (!Array.isArray(study.activeDays) || study.activeDays.length > 60) invalidImport();
      normalized.activeDays = study.activeDays.map((day) => readImportDate(day));
    }
    return normalized;
  }

  function assertRequiredKeys(value, keys) {
    assertKnownKeys(value, keys);
    if (keys.some((key) => !Object.prototype.hasOwnProperty.call(value, key))) invalidImport();
  }

  function validateImport(value) {
    if (!isPlainObject(value)) invalidImport();
    assertRequiredKeys(value, ["version", "profile", "study"]);
    if (value.version !== 1 && value.version !== 2) invalidImport();
    if (!isPlainObject(value.profile)) invalidImport();
    assertRequiredKeys(value.profile, ["name", "email"]);
    return {
      version: value.version,
      profile: {
        name: readImportString(value.profile.name, 60),
        email: readImportString(value.profile.email, 120),
      },
      study: validateImportedStudy(value.study),
    };
  }

  function assertKnownKeys(value, keys) {
    if (Object.keys(value).some((key) => !keys.includes(key))) throw new Error("unknown key");
  }

  function restoreStudyData() {
    const data = readStudyData();
    $("#exam-date-input").value = data.examDate;
    $("#exam-target-input").value = String(data.examTarget);

    if (typeof data.ieltsScore === "number") {
      $("#ielts-score").value = String(data.ieltsScore);
      $("#roadmap-ielts-score").value = String(data.ieltsScore);
    }
    renderSkillsResult(data);
    applyMathProgressFromData(data);
    syncMathView(data);
    renderRoadmapView();
    refreshDashboardAndProgress();
  }

  function burstConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = $("#confetti");
    const context = canvas.getContext("2d");
    const scale = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * scale;
    canvas.height = window.innerHeight * scale;
    context.scale(scale, scale);
    const styles = getComputedStyle(document.documentElement);
    const colors = [
      styles.getPropertyValue("--color-primary").trim(),
      styles.getPropertyValue("--color-accent").trim(),
      styles.getPropertyValue("--color-white").trim(),
    ];
    const pieces = Array.from({ length: 42 }, () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -10 - 4,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
    }));
    let frame = 0;
    const draw = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach((piece) => {
        piece.vy += 0.35;
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.rotation += 0.12;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.65);
        context.restore();
      });
      frame += 1;
      if (frame < 85) requestAnimationFrame(draw);
      else context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
    requestAnimationFrame(draw);
  }

  function showToast(message) {
    const toast = $("#toast");
    $("span", toast).textContent = String(message).slice(0, 140);
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }
})();
