(function () {
  "use strict";

  const AI_STORAGE_KEY = "compusat_ai_config";
  const DEFAULT_WEEK_COUNT = 8;
  const MIN_WEEK_COUNT = 4;
  const MAX_WEEK_COUNT = 12;
  const DEFAULT_MINUTES_PER_DAY = 90;

  const PROVIDER_MODELS = {
    gemini: [
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (Recommended)" },
      { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen" },
      { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash" },
      { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
    ],
    openai: [
      { id: "gpt-4o-mini", label: "GPT-4o mini (Recommended)" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 mini" },
    ],
  };

  const IELTS_SKILLS = [
    { key: "reading", label: "Reading" },
    { key: "listening", label: "Listening" },
    { key: "writing", label: "Writing" },
    { key: "speaking", label: "Speaking" },
  ];

  const MATH_DOMAINS = [
    { key: "algebra", label: "Algebra" },
    { key: "advanced", label: "Advanced Math" },
    { key: "data", label: "Problem-Solving & Data Analysis" },
    { key: "geometry", label: "Geometry & Trigonometry" },
  ];

  const SAT_RW_DOMAINS = [
    { key: "craft", label: "Craft & Structure" },
    { key: "info", label: "Information & Ideas" },
    { key: "conventions", label: "Standard English Conventions" },
    { key: "expression", label: "Expression of Ideas" },
  ];

  const MATH_ACTIVITIES = {
    algebra: [
      ["Solve 15 linear equations and systems (substitution and elimination)", "12/15 correct; log every sign error in the mistake notebook"],
      ["Work through 12 slope, parallel and perpendicular line questions", "10/12 correct in under 18 minutes"],
      ["Translate 10 word problems into equations and solve them", "9/10 correct; write the equation before solving"],
      ["Complete 15 inequality and absolute-value questions", "12/15 correct; graph each solution set"],
      ["Solve 10 systems with Desmos and 10 by hand", "16/20 correct and both methods agree"],
      ["Redo 10 Algebra questions you previously missed", "10/10 correct; explain each step aloud"],
    ],
    advanced: [
      ["Solve 15 quadratic equations by factoring, completing the square and the quadratic formula", "12/15 correct; name the method you used"],
      ["Analyse 10 parabolas: vertex, axis of symmetry and roots", "9/10 correct; sketch each graph"],
      ["Complete 12 exponential growth, decay and exponent-rule questions", "10/12 correct"],
      ["Simplify 15 rational expressions and solve 8 rational equations", "12/15 and 6/8 correct"],
      ["Work through 10 function transformation and composition questions", "8/10 correct without a calculator first"],
      ["Redo 10 Advanced Math questions you previously missed", "10/10 correct; write the rule you forgot"],
    ],
    data: [
      ["Solve 15 percent, ratio and proportion questions", "13/15 correct"],
      ["Analyse 3 tables and 3 scatterplots: mean, median, range, line of best fit", "5/6 correct; write the calculation for each"],
      ["Complete 12 probability and two-way-table questions", "10/12 correct"],
      ["Work through 10 unit-conversion and rate problems", "9/10 correct; label every unit"],
      ["Interpret 8 graphs and charts under a 10-minute timer", "7/8 correct"],
      ["Redo 10 Problem-Solving & Data Analysis questions you previously missed", "10/10 correct"],
    ],
    geometry: [
      ["Solve 12 triangle questions (Pythagorean theorem and special right triangles)", "10/12 correct"],
      ["Complete 10 circle questions: equations, arcs, sectors and inscribed angles", "8/10 correct"],
      ["Work through 10 angle, parallel-line and polygon questions", "9/10 correct"],
      ["Solve 12 trigonometry questions (sin, cos, tan, radians)", "10/12 correct"],
      ["Complete 10 volume and surface-area questions", "8/10 correct; write the formula first"],
      ["Redo 10 Geometry & Trigonometry questions you previously missed", "10/10 correct"],
    ],
  };

  const SAT_RW_ACTIVITIES = {
    craft: [
      ["Complete 20 Words in Context questions", "16/20 correct in 18 minutes"],
      ["Analyse 10 Text Structure & Purpose questions", "8/10 correct; underline the purpose phrase"],
      ["Compare 3 pairs of passages and answer 10 Cross-Text Connections questions", "8/10 correct"],
      ["Practise 10 hard vocabulary-in-context questions", "8/10 correct; write the clue you used"],
      ["Review 6 wrong Craft & Structure answers and name each trap", "6/6 explained in your own words"],
      ["Redo 10 Craft & Structure questions you previously missed", "10/10 correct"],
    ],
    info: [
      ["Complete 20 Central Ideas & Details questions", "16/20 correct"],
      ["Practise 10 Command of Evidence (Textual) questions", "8/10 correct; cite the exact line"],
      ["Solve 10 quantitative evidence (graph and table) questions", "8/10 correct"],
      ["Answer 10 Inference and Logical Completion questions", "8/10 correct; state the assumption"],
      ["Review 6 wrong Information & Ideas answers and find the evidence", "6/6 traced to the passage"],
      ["Redo 10 Information & Ideas questions you previously missed", "10/10 correct"],
    ],
    conventions: [
      ["Complete 20 sentence-boundary and punctuation questions", "16/20 correct"],
      ["Practise 10 subject-verb agreement and verb-form questions", "9/10 correct"],
      ["Work through 10 modifier, parallelism and pronoun questions", "8/10 correct"],
      ["Complete 15 hard Standard English Conventions questions", "12/15 correct in 15 minutes"],
      ["Review 6 wrong Conventions answers and write the rule", "6/6 rules written correctly"],
      ["Redo 10 Conventions questions you previously missed", "10/10 correct"],
    ],
    expression: [
      ["Complete 20 transition questions", "16/20 correct"],
      ["Practise 10 Rhetorical Synthesis (Notes) questions", "8/10 correct; write the goal first"],
      ["Work through 10 add/delete and sentence-placement questions", "8/10 correct"],
      ["Complete 15 hard Expression of Ideas questions", "12/15 correct in 15 minutes"],
      ["Review 6 wrong Expression answers and explain the logic", "6/6 explained"],
      ["Redo 10 Expression of Ideas questions you previously missed", "10/10 correct"],
    ],
  };

  const IELTS_ACTIVITIES = {
    reading: [
      ["Complete 13 Reading questions (True/False/Not Given + matching headings)", "11/13 correct in 20 minutes"],
      ["Read one Passage 2 and answer 13 questions under a 20-minute timer", "10/13 correct; underline the evidence for each answer"],
      ["Practise 10 matching-information and summary-completion questions", "8/10 correct"],
      ["Analyse 6 wrong Reading answers and write why each distractor was tempting", "6/6 explained in your own words"],
      ["Skim 2 passages in 6 minutes and write a 3-sentence summary of each", "main idea correct in both summaries"],
      ["Redo 10 Reading questions you previously missed", "10/10 on the second attempt"],
    ],
    listening: [
      ["Complete 10 Listening Part 3 multiple-choice questions", "8/10 correct; note every distractor"],
      ["Practise 10 form-completion and note-completion questions", "9/10 correct; respect the word limit"],
      ["Listen to one lecture twice and answer 10 questions", "8/10 on the second listen; write the signal words you heard"],
      ["Complete 10 map-labelling and matching questions", "8/10 correct"],
      ["Review spelling errors from your last Listening set", "rewrite 20 misspelled answers correctly"],
      ["Redo 10 Listening questions you previously missed", "10/10 on the second attempt"],
    ],
    writing: [
      ["Write one Task 2 opinion essay (250+ words) in 35 minutes", "clear thesis, 2 developed body paragraphs, 5+ linking phrases"],
      ["Write one Task 1 report (150+ words) describing a chart", "overview, key figures and comparisons in 20 minutes"],
      ["Rewrite one previous Task 2 essay and improve coherence", "add one concrete example per body paragraph"],
      ["Practise 5 complex sentence patterns (relative clauses, conditionals)", "5/5 correct and used in a paragraph"],
      ["Plan 3 Task 2 essays as 5-minute outlines, then write the full introduction for one of them", "3 outlines with a thesis and 2 main ideas, plus one 60+ word introduction"],
      ["Rewrite 8 sentences with accurate articles and prepositions", "8/8 correct"],
    ],
    speaking: [
      ["Record 3 Speaking Part 2 answers and replay each one, noting 2 fixes per answer", "3 answers with 5+ linking phrases; 6 fixes written down"],
      ["Practise 10 Speaking Part 1 questions with 2-sentence answers", "fluent answers with no long pauses"],
      ["Record a Part 3 discussion on education, then replay it and correct 5 sentences", "reasons and examples for 4 answers; 5 corrections written"],
      ["Shadow a band-8 sample answer and copy its intonation and linking phrases", "repeat the sample until 10 linking phrases are used naturally"],
      ["Review your recordings and list 5 repeated grammar errors", "5 errors written with corrected versions"],
      ["Record a full 2-minute answer on a new cue card, then replay it once", "1 minute 50 seconds to 2 minutes without stopping"],
    ],
  };

  const MATH_MOCKS = {
    algebra: ["Take a timed 22-question Algebra module with a timer", "18/22 correct; flag every guess"],
    advanced: ["Take a timed 22-question Advanced Math module with a timer", "18/22 correct; skip nothing"],
    data: ["Take a timed 22-question Data Analysis module with a timer", "18/22 correct; write every calculation"],
    geometry: ["Take a timed 22-question Geometry & Trigonometry module with a timer", "18/22 correct"],
  };

  const SAT_RW_MOCKS = {
    craft: ["Take a timed 27-question R&W module with a timer", "23/27 correct; flag uncertain answers"],
    info: ["Take a timed 27-question R&W module with a timer", "23/27 correct; cite evidence for each"],
    conventions: ["Take a timed 27-question R&W module with a timer", "23/27 correct"],
    expression: ["Take a timed 27-question R&W module with a timer", "23/27 correct"],
  };

  const IELTS_MOCKS = {
    reading: ["Take a timed 2-passage Reading test (26 questions) with a timer", "20/26 correct; record the time spent on each passage"],
    listening: ["Take a timed 40-question Listening test with a timer", "32/40 correct; check spelling"],
    writing: ["Write a full Task 2 essay under exam conditions", "250+ words, clear thesis and 2 developed body paragraphs"],
    speaking: ["Complete a full Speaking mock (Parts 1-3) with a timer", "all 3 parts complete; note 3 pronunciation fixes"],
  };

  const IELTS_FULL_MOCKS = {
    reading: ["Take a full 40-question Reading test in one sitting with a timer", "band 6.5+; log the time spent on each of the 3 passages"],
    listening: ["Take a full 40-question Listening test in one sitting with a timer", "32/40 correct; check the spelling of every answer"],
    writing: ["Complete a full Writing test (Task 1 + Task 2) in one sitting", "both tasks finished; Task 2 at 250+ words with a clear position"],
    speaking: ["Complete a full 14-minute Speaking mock (Parts 1-3) with a timer", "all 3 parts complete; note 3 pronunciation and fluency fixes"],
  };

  const FULL_MOCKS = {
    math: ["Take a full 44-question SAT Math Mock in one sitting with a timer", "record every domain score and flag each guess"],
    sat_rw: ["Take a full 54-question English Mock in one sitting with a timer", "record every domain score and flag uncertain answers"],
  };

  const REVIEW_ACTIVITIES = [
    ["Redo 10 questions you missed this week", "10/10 on the second attempt"],
    ["Review your mistake notebook and rewrite 5 corrections", "5 corrections explained in your own words"],
    ["Take a mixed mini-test of 10 questions under a timer", "80% or higher"],
    ["Review 20 academic words and use 10 in sentences", "10 correct sentences"],
  ];

  const REST_ACTIVITIES = [
    ["Light review: redo 6 questions from this week's mistake log", "6/6 correct on the second attempt"],
    ["Review 15 vocabulary cards at an easy pace", "recall at least 12 of 15"],
  ];

  const WEEK_RESPONSE_SCHEMA = {
    type: "object",
    properties: {
      week: { type: "integer" },
      focus: { type: "string" },
      phase: { type: "string" },
      title: { type: "string" },
      goal: { type: "string" },
      days: {
        type: "array",
        items: {
          type: "object",
          properties: {
            day: { type: "integer" },
            tasks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  section: { type: "string" },
                  minutes: { type: "integer" },
                  task: { type: "string" },
                  goal: { type: "string" },
                },
                required: ["section", "minutes", "task", "goal"],
              },
            },
          },
          required: ["day", "tasks"],
        },
      },
    },
    required: ["week", "focus", "days"],
  };

  function getConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(AI_STORAGE_KEY) || "{}");
      const provider = raw.provider === "openai" ? "openai" : "gemini";
      const validModels = PROVIDER_MODELS[provider].map((m) => m.id);
      const model = validModels.includes(raw.model) ? raw.model : validModels[0];
      const apiKey = typeof raw.apiKey === "string" ? raw.apiKey.trim().slice(0, 256) : "";
      return { provider, model, apiKey };
    } catch {
      return { provider: "gemini", model: PROVIDER_MODELS.gemini[0].id, apiKey: "" };
    }
  }

  function saveConfig({ provider, model, apiKey }) {
    const safeProvider = provider === "openai" ? "openai" : "gemini";
    const validModels = PROVIDER_MODELS[safeProvider].map((m) => m.id);
    const safeModel = validModels.includes(model) ? model : validModels[0];
    const safeKey = typeof apiKey === "string" ? apiKey.trim().slice(0, 256) : "";
    const next = { provider: safeProvider, model: safeModel, apiKey: safeKey };
    localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(next));
    return next;
  }

  function clearConfig() {
    const current = getConfig();
    const next = { provider: current.provider, model: current.model, apiKey: "" };
    localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(next));
    return next;
  }

  function hasApiKey() {
    return Boolean(getConfig().apiKey);
  }

  function ieltsToSatRW(ieltsScore) {
    const clamped = Math.max(0, Math.min(9, Number(ieltsScore) || 0));
    const table = [
      [0, 240],
      [3.5, 340],
      [4.0, 380],
      [4.5, 420],
      [5.0, 460],
      [5.5, 510],
      [6.0, 560],
      [6.5, 610],
      [7.0, 660],
      [7.5, 710],
      [8.0, 750],
      [8.5, 780],
      [9.0, 800],
    ];
    for (let i = 0; i < table.length - 1; i += 1) {
      const [x1, y1] = table[i];
      const [x2, y2] = table[i + 1];
      if (clamped >= x1 && clamped <= x2) {
        const ratio = (clamped - x1) / (x2 - x1);
        return Math.round((y1 + ratio * (y2 - y1)) / 10) * 10;
      }
    }
    return 600;
  }

  function clamp(value, min, max) {
    const num = Number(value);
    if (!Number.isFinite(num)) return min;
    return Math.min(max, Math.max(min, num));
  }

  function round5(value) {
    return Math.max(5, Math.round(Number(value) / 5) * 5);
  }

  function formatDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
    const date = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }

  function weeksUntil(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const target = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysLeft = Math.round((target - today) / 86400000);
    if (daysLeft < 7) return null;
    return clamp(Math.ceil(daysLeft / 7), MIN_WEEK_COUNT, MAX_WEEK_COUNT);
  }

  function cleanText(value, max) {
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  }

  function cleanList(list, max, itemLimit) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    list.forEach((item) => {
      const text = cleanText(item, itemLimit);
      if (!text || seen.has(text.toLowerCase())) return;
      seen.add(text.toLowerCase());
      out.push(text);
    });
    return out.slice(0, max);
  }

  function mistakeTopics(mistakes, section) {
    if (!Array.isArray(mistakes)) return [];
    const wanted = section === "math" ? ["math"] : ["r&w", "english", "sat english", "reading", "writing"];
    return cleanList(
      mistakes
        .filter((item) => item && item.date !== "Sample")
        .filter((item) => wanted.some((w) => String(item.section || "").toLowerCase().includes(w)))
        .map((item) => item.tag || item.title),
      8,
      48
    );
  }

  function minutesPerDayFrom(params) {
    return round5(clamp(params.minutesPerDay, 30, 240) || DEFAULT_MINUTES_PER_DAY);
  }

  function weekCountFrom(params, examDate) {
    const direct = Number(params.weekCount);
    if (Number.isFinite(direct) && direct >= MIN_WEEK_COUNT) {
      return clamp(Math.round(direct), MIN_WEEK_COUNT, MAX_WEEK_COUNT);
    }
    return weeksUntil(examDate) || DEFAULT_WEEK_COUNT;
  }

  function buildWeakAreas(domains, stats, hasStats) {
    const scored = domains.map((domain, index) => {
      const raw = stats && Number(stats[domain.key]);
      const hasScore = Number.isFinite(raw);
      return {
        ...domain,
        pct: hasScore ? clamp(raw, 0, 100) : 100,
        hasScore,
        index,
      };
    });
    scored.sort((a, b) => {
      if (a.hasScore !== b.hasScore) return a.hasScore ? -1 : 1;
      if (a.pct !== b.pct) return a.pct - b.pct;
      return a.index - b.index;
    });
    return {
      areas: scored.map((area) => ({
        key: area.key,
        label: area.label,
        pct: area.pct,
        hasScore: area.hasScore,
      })),
      missing: !hasStats,
    };
  }

  function buildIeltsInput(params) {
    const missing = [];
    const overall = clamp(Number(params.ieltsScore) || 6, 0, 9);
    const rawScores = params.ieltsScores && typeof params.ieltsScores === "object" ? params.ieltsScores : {};
    const scores = { overall };
    IELTS_SKILLS.forEach(({ key, label }) => {
      const value = Number(rawScores[key]);
      if (Number.isFinite(value) && value >= 0 && value <= 9) {
        scores[key] = value;
      } else {
        scores[key] = overall;
        missing.push(`${label} band was not provided, so your overall band (${overall.toFixed(1)}) is used.`);
      }
    });

    const targetRaw = Number(params.ieltsTargetBand);
    let targetBand = Number.isFinite(targetRaw) ? clamp(targetRaw, 0, 9) : Math.min(9, Math.max(6.5, overall + 0.5));
    if (targetBand <= overall && overall < 9) {
      targetBand = Math.min(9, overall + 0.5);
      missing.push(`Your target band must be above your current band, so ${targetBand.toFixed(1)} is used.`);
    }

    const examDate = cleanText(params.examDate, 10);
    const weekCount = weekCountFrom(params, examDate);
    const minutesPerDay = minutesPerDayFrom(params);
    if (!examDate) missing.push("No exam date was set, so an 8-week timeline is used.");
    if (!Number.isFinite(Number(params.minutesPerDay)) || Number(params.minutesPerDay) <= 0) {
      missing.push(`No daily study time was set, so ${minutesPerDay} minutes per day is assumed.`);
    }

    const weakAreas = IELTS_SKILLS
      .map((skill) => ({ ...skill, band: scores[skill.key] }))
      .sort((a, b) => a.band - b.band || IELTS_SKILLS.findIndex((s) => s.key === a.key) - IELTS_SKILLS.findIndex((s) => s.key === b.key));
    const weakest = weakAreas[0];
    const skillsText = weakAreas.map((item) => `${item.label} ${item.band.toFixed(1)}`).join(", ");
    const weakQuestionTypes = cleanList(
      [
        ...(Array.isArray(params.weakQuestionTypes) ? params.weakQuestionTypes : []),
        ...mistakeTopics(params.mistakes, "english"),
      ],
      8,
      60
    );

    const levelName = overall < 5.5 ? "Foundation" : overall < 6.5 ? "Intermediate" : overall < 7 ? "Upper-intermediate" : "Advanced";
    const summary = `You are at IELTS ${overall.toFixed(1)} (${skillsText}). ${weakest.label} is your weakest skill, so it gets the most minutes. This ${weekCount}-week plan targets band ${targetBand.toFixed(1)}${examDate ? ` by ${formatDate(examDate)}` : ""}, with concrete daily tasks, weekly timed mocks and one review day per week.${weakQuestionTypes.length ? ` Extra focus: ${weakQuestionTypes.join(", ")}.` : ""}`;

    return {
      track: "ielts",
      section: "english",
      source: "ielts",
      sourceLabel: "IELTS diagnostic",
      currentScore: ieltsToSatRW(overall),
      targetScore: ieltsToSatRW(targetBand),
      ieltsScores: scores,
      ieltsTargetBand: targetBand,
      levelName,
      examDate,
      weekCount,
      minutesPerDay,
      weakAreas,
      weakQuestionTypes,
      mistakeTopics: mistakeTopics(params.mistakes, "english"),
      missing,
      focusAreas: [
        ...weakAreas.slice(0, 2).map((item) => item.label),
        `Band ${targetBand.toFixed(1)} target`,
        "Timed practice",
        "Error log",
      ],
      title: `IELTS ${weekCount}-Week Plan: Band ${overall.toFixed(1)} to ${targetBand.toFixed(1)}`,
      summary,
    };
  }

  function buildSatEnglishInput(params) {
    const missing = [];
    const currentScore = clamp(Number(params.currentScore) || 500, 200, 800);
    const targetScore = clamp(Number(params.targetScore) || 720, 200, 800);
    const examDate = cleanText(params.examDate, 10);
    const weekCount = weekCountFrom(params, examDate);
    const minutesPerDay = minutesPerDayFrom(params);
    if (!examDate) missing.push("No exam date was set, so an 8-week timeline is used.");
    if (!Number.isFinite(Number(params.minutesPerDay)) || Number(params.minutesPerDay) <= 0) {
      missing.push(`No daily study time was set, so ${minutesPerDay} minutes per day is assumed.`);
    }

    const domainStats = params.domainStats && typeof params.domainStats === "object" ? params.domainStats : null;
    const weak = buildWeakAreas(SAT_RW_DOMAINS, domainStats, Boolean(domainStats));
    if (weak.missing) missing.push("No per-domain mock breakdown was found, so the plan starts with Craft & Structure and Information & Ideas.");
    const missedTopics = cleanList(params.missedTopics, 8, 60);
    const topics = mistakeTopics(params.mistakes, "english");

    const levelName = currentScore < 540 ? "Foundation" : currentScore < 660 ? "Intermediate" : "Advanced";
    const summary = `Your 54-question English Mock score is ${currentScore}/800. ${weak.areas[0].label} is your weakest domain${weak.areas[0].hasScore ? ` (${weak.areas[0].pct}% correct)` : ""}, so it gets the most minutes. This ${weekCount}-week plan targets ${targetScore}/800${examDate ? ` by ${formatDate(examDate)}` : ""}, with concrete daily tasks, weekly timed modules and one review day per week.${missedTopics.concat(topics).length ? ` Extra focus: ${[...new Set([...missedTopics, ...topics])].slice(0, 5).join(", ")}.` : ""}`;

    return {
      track: "sat_rw",
      section: "english",
      source: "mock54",
      sourceLabel: "54-question Mock Test",
      currentScore,
      targetScore,
      ieltsScores: null,
      ieltsTargetBand: null,
      levelName,
      examDate,
      weekCount,
      minutesPerDay,
      weakAreas: weak.areas,
      weakQuestionTypes: [...new Set([...missedTopics, ...topics])].slice(0, 8),
      mistakeTopics: topics,
      missing,
      focusAreas: [
        ...weak.areas.slice(0, 2).map((item) => item.label),
        `Target ${targetScore}`,
        "Timed modules",
        "Error log",
      ],
      title: `SAT English ${weekCount}-Week Plan`,
      summary,
    };
  }

  function buildMathInput(params) {
    const missing = [];
    const currentScore = clamp(Number(params.currentScore) || 500, 200, 800);
    const targetScore = clamp(Number(params.targetScore) || 760, 200, 800);
    const examDate = cleanText(params.examDate, 10);
    const weekCount = weekCountFrom(params, examDate);
    const minutesPerDay = minutesPerDayFrom(params);
    if (!examDate) missing.push("No test date was set, so an 8-week timeline is used.");
    if (!Number.isFinite(Number(params.minutesPerDay)) || Number(params.minutesPerDay) <= 0) {
      missing.push(`No daily study time was set, so ${minutesPerDay} minutes per day is assumed.`);
    }

    const domainStats = params.domainStats && typeof params.domainStats === "object" ? params.domainStats : null;
    const weak = buildWeakAreas(MATH_DOMAINS, domainStats, Boolean(domainStats));
    if (weak.missing) {
      missing.push("No per-domain Math Mock breakdown was found, so the plan starts with Algebra and Advanced Math.");
    }
    const topics = mistakeTopics(params.mistakes, "math");
    const levelName = currentScore < 540 ? "Foundation" : currentScore < 660 ? "Intermediate" : "Advanced";

    const summary = `Your SAT Math Mock score is ${currentScore}/800. ${weak.areas[0].label} is your weakest domain${weak.areas[0].hasScore ? ` (${weak.areas[0].pct}% correct)` : ""}, so it gets the most minutes. This ${weekCount}-week plan targets ${targetScore}/800${examDate ? ` by ${formatDate(examDate)}` : ""}, with concrete daily drills, a timed module every week and one review day per week.${topics.length ? ` Mistakes to revisit: ${topics.slice(0, 4).join(", ")}.` : ""}`;

    return {
      track: "math",
      section: "math",
      source: "math_mock",
      sourceLabel: "SAT Math Mock",
      currentScore,
      targetScore,
      ieltsScores: null,
      ieltsTargetBand: null,
      levelName,
      examDate,
      weekCount,
      minutesPerDay,
      weakAreas: weak.areas,
      weakQuestionTypes: topics,
      mistakeTopics: topics,
      missing,
      focusAreas: [
        ...weak.areas.slice(0, 2).map((item) => item.label),
        "Desmos strategy",
        "Timed modules",
        "Error log",
      ],
      title: `SAT Math ${weekCount}-Week Plan`,
      summary,
    };
  }

  function buildRoadmapInput(params) {
    if (params.section === "math" || params.track === "math") return buildMathInput(params);
    if (params.track === "ielts" || params.source === "ielts") return buildIeltsInput(params);
    return buildSatEnglishInput(params);
  }

  function phaseForWeek(weekNumber, weekCount) {
    if (weekNumber > weekCount - 2) return "Mock tests & review";
    if (weekNumber <= Math.max(1, Math.round(weekCount * 0.4))) return "Fundamentals";
    return "Topic practice";
  }

  function areaPool(input) {
    if (input.track === "ielts") return IELTS_ACTIVITIES;
    if (input.track === "math") return MATH_ACTIVITIES;
    return SAT_RW_ACTIVITIES;
  }

  function mockPool(input) {
    if (input.track === "ielts") return IELTS_MOCKS;
    if (input.track === "math") return MATH_MOCKS;
    return SAT_RW_MOCKS;
  }

  function fullMockFor(input, focusKey) {
    if (input.track === "ielts") return IELTS_FULL_MOCKS[focusKey] || IELTS_FULL_MOCKS.reading;
    if (input.track === "math") return FULL_MOCKS.math;
    return FULL_MOCKS.sat_rw;
  }

  function areaLabel(input, key) {
    const hit = input.weakAreas.find((area) => area.key === key);
    return hit ? hit.label : input.track === "ielts" ? (IELTS_SKILLS.find((s) => s.key === key)?.label || key) : key;
  }

  function splitMinutes(total, count) {
    const safeTotal = Math.max(15, Math.round(total));
    const weights = count === 3 ? [0.45, 0.35, 0.2] : count === 2 ? [0.6, 0.4] : [1];
    const values = weights.map((weight) => round5(safeTotal * weight));
    let diff = safeTotal - values.reduce((sum, value) => sum + value, 0);
    let guard = 0;
    while (diff !== 0 && guard < 20) {
      const index = diff > 0 ? values.indexOf(Math.max(...values)) : values.indexOf(Math.min(...values));
      const step = diff > 0 ? Math.min(diff, 5) : Math.max(diff, -5);
      const next = values[index] + step;
      if (next >= 5) {
        values[index] = next;
        diff -= step;
      }
      guard += 1;
    }
    return values;
  }

  function makeTask(section, minutes, entry) {
    return {
      section,
      minutes,
      task: entry[0],
      goal: entry[1],
      done: false,
    };
  }

  function buildFallbackDays(input, weekNumber, focusKey, phase) {
    const pool = areaPool(input);
    const mockActivities = mockPool(input);
    const fullMock = fullMockFor(input, focusKey);
    const others = input.weakAreas.map((area) => area.key).filter((key) => key !== focusKey);
    const days = [];
    const total = input.minutesPerDay;

    for (let day = 1; day <= 7; day += 1) {
      if (day === 7) {
        const restTotal = Math.min(45, Math.max(15, round5(total * 0.4)));
        const first = REST_ACTIVITIES[(weekNumber + 1) % REST_ACTIVITIES.length];
        const tasks = [makeTask("Review", restTotal, first)];
        days.push({ day, isRest: true, tasks });
        continue;
      }

      const companionKey = others.length ? others[(weekNumber + day) % others.length] : focusKey;
      const thirdKey = others.length > 1 ? others[(weekNumber + day + 1) % others.length] : focusKey;
      const focusEntries = pool[focusKey] || REVIEW_ACTIVITIES;
      const companionEntries = pool[companionKey] || REVIEW_ACTIVITIES;
      const thirdEntries = pool[thirdKey] || REVIEW_ACTIVITIES;

      const focusEntry = focusEntries[(weekNumber * 3 + day) % focusEntries.length];
      const companionEntry = companionEntries[(weekNumber + day * 2) % companionEntries.length];

      let sections;
      let entries;
      if (day === 6 && phase !== "Fundamentals") {
        const mock = phase === "Mock tests & review"
          ? fullMock
          : (mockActivities[focusKey] || focusEntry);
        const reviewEntry = REVIEW_ACTIVITIES[(weekNumber + 1) % REVIEW_ACTIVITIES.length];
        const reviewMinutes = Math.min(30, Math.max(15, round5(total * 0.3)));
        days.push({
          day,
          isRest: false,
          tasks: [
            makeTask(areaLabel(input, focusKey), total - reviewMinutes, mock),
            makeTask("Review", reviewMinutes, reviewEntry),
          ],
        });
        continue;
      } else if (day === 6) {
        sections = [areaLabel(input, focusKey), areaLabel(input, companionKey), "Review"];
        entries = [focusEntry, companionEntry, REVIEW_ACTIVITIES[weekNumber % REVIEW_ACTIVITIES.length]];
      } else if (day === 4) {
        sections = [areaLabel(input, focusKey), areaLabel(input, companionKey), "Review"];
        entries = [focusEntry, companionEntry, REVIEW_ACTIVITIES[(weekNumber + 1) % REVIEW_ACTIVITIES.length]];
      } else if (day === 5) {
        sections = [areaLabel(input, focusKey), areaLabel(input, thirdKey), "Review"];
        entries = [focusEntry, thirdEntries[(weekNumber + day) % thirdEntries.length], REVIEW_ACTIVITIES[(weekNumber + 2) % REVIEW_ACTIVITIES.length]];
      } else {
        sections = [areaLabel(input, focusKey), areaLabel(input, companionKey), "Review"];
        entries = [focusEntry, companionEntry, REVIEW_ACTIVITIES[(weekNumber + day) % REVIEW_ACTIVITIES.length]];
      }

      const minutes = splitMinutes(total, 3);
      days.push({
        day,
        isRest: false,
        tasks: entries.map((entry, index) => makeTask(sections[index], minutes[index], entry)),
      });
    }

    return days;
  }

  function weekPhaseTitle(input, phase, focusLabel) {
    if (phase === "Fundamentals") return `${focusLabel} fundamentals`;
    if (phase === "Topic practice") return `${focusLabel} accuracy drills`;
    return `${focusLabel} timed mock and review`;
  }

  function weekGoal(input, phase, focusLabel) {
    if (phase === "Fundamentals") {
      return `Fix the core ${focusLabel} rules and reach at least 70% accuracy on untimed practice.`;
    }
    if (phase === "Topic practice") {
      return `Raise ${focusLabel} accuracy to 85% and finish every set inside its time limit.`;
    }
    return `Complete full timed ${focusLabel} practice and keep careless errors under 3 per set.`;
  }

  function focusAreaForWeek(input, weekNumber, phase) {
    if (!input.weakAreas.length) return { key: "algebra", label: "Algebra" };
    // The weakest area always gets the primary (longest) task; the companion
    // slots in buildFallbackDays rotate through the remaining areas so every
    // skill still appears during the week.
    return input.weakAreas[0];
  }

  function buildFallbackWeek(input, weekNumber) {
    const phase = phaseForWeek(weekNumber, input.weekCount);
    const focus = focusAreaForWeek(input, weekNumber, phase);
    const days = buildFallbackDays(input, weekNumber, focus.key, phase);
    const totalMinutes = days.reduce((sum, day) => sum + day.tasks.reduce((daySum, task) => daySum + task.minutes, 0), 0);
    const focusLabel = focus.label || focus.key;
    return {
      week: weekNumber,
      focus: focusLabel,
      phase,
      title: weekPhaseTitle(input, phase, focusLabel),
      goal: weekGoal(input, phase, focusLabel),
      hours: Math.round((totalMinutes / 60) * 10) / 10,
      days,
    };
  }

  function buildPlanShell(input) {
    const weeks = [];
    for (let week = 1; week <= input.weekCount; week += 1) {
      weeks.push(buildFallbackWeek(input, week));
    }
    return {
      version: 2,
      section: input.section,
      track: input.track,
      source: input.source,
      sourceLabel: input.sourceLabel,
      currentScore: input.currentScore,
      targetScore: input.targetScore,
      ieltsScore: input.ieltsScores ? input.ieltsScores.overall : null,
      ieltsScores: input.ieltsScores,
      ieltsTargetBand: input.ieltsTargetBand,
      examDate: input.examDate || null,
      weekCount: input.weekCount,
      minutesPerDay: input.minutesPerDay,
      missingFields: input.missing.slice(0, 6),
      generatedBy: "local",
      createdAt: new Date().toISOString(),
      title: input.title,
      summary: input.summary,
      focusAreas: input.focusAreas.slice(0, 6),
      generation: {
        status: "complete",
        totalWeeks: input.weekCount,
        nextWeek: input.weekCount + 1,
        error: null,
      },
      weeks,
    };
  }

  function buildLocalRoadmap(params) {
    return buildPlanShell(buildRoadmapInput(params));
  }

  function buildWeekPrompt(input, weekNumber, weekCount, previousWeeks, correction) {
    const phase = phaseForWeek(weekNumber, weekCount);
    const focus = focusAreaForWeek(input, weekNumber, phase);
    const focusLabel = focus.label || focus.key;

    let profile;
    if (input.track === "ielts") {
      const scores = input.ieltsScores;
      profile = [
        `- Current overall band: ${scores.overall.toFixed(1)} (Listening ${scores.listening.toFixed(1)}, Reading ${scores.reading.toFixed(1)}, Writing ${scores.writing.toFixed(1)}, Speaking ${scores.speaking.toFixed(1)})`,
        `- Target overall band: ${input.ieltsTargetBand.toFixed(1)}`,
        `- Exam date: ${input.examDate ? `${input.examDate} (${formatDate(input.examDate)})` : "not set"}`,
        `- Daily study budget: ${input.minutesPerDay} minutes`,
        `- Weakest skills (most minutes): ${input.weakAreas.slice(0, 3).map((item) => `${item.label} (${item.band.toFixed(1)})`).join(", ")}`,
        input.weakQuestionTypes.length ? `- Weak question types from practice: ${input.weakQuestionTypes.join(", ")}` : "- Weak question types: not recorded (cover all four skills)",
      ].join("\n");
    } else if (input.track === "math") {
      profile = [
        `- Current SAT Math score: ${input.currentScore}/800`,
        `- Target SAT Math score: ${input.targetScore}/800`,
        `- Test date: ${input.examDate ? `${input.examDate} (${formatDate(input.examDate)})` : "not set"}`,
        `- Daily study budget: ${input.minutesPerDay} minutes`,
        `- Domain results: ${input.weakAreas.map((item) => `${item.label} ${item.hasScore ? `${item.pct}%` : "no data"}`).join(", ")}`,
        `- Weakest domains (most minutes): ${input.weakAreas.slice(0, 2).map((item) => item.label).join(", ")}`,
        input.mistakeTopics.length ? `- Topics from the mistake notebook: ${input.mistakeTopics.join(", ")}` : "- Mistake notebook: no saved Math mistakes yet",
      ].join("\n");
    } else {
      profile = [
        `- Current SAT R&W score: ${input.currentScore}/800`,
        `- Target SAT R&W score: ${input.targetScore}/800`,
        `- Test date: ${input.examDate ? `${input.examDate} (${formatDate(input.examDate)})` : "not set"}`,
        `- Daily study budget: ${input.minutesPerDay} minutes`,
        `- Domain results: ${input.weakAreas.map((item) => `${item.label} ${item.hasScore ? `${item.pct}%` : "no data"}`).join(", ")}`,
        input.weakQuestionTypes.length ? `- Topics from the mock and mistake notebook: ${input.weakQuestionTypes.join(", ")}` : "- Extra topics: none recorded",
      ].join("\n");
    }

    const previousText = previousWeeks.length
      ? previousWeeks.map((week) => `Week ${week.week} - ${week.title} (${week.phase}): ${week.goal}`).join("\n")
      : "This is the first week.";

    const role = input.track === "ielts"
      ? "You are an expert IELTS coach who has helped hundreds of students move from band 5.5 to band 7.5."
      : input.track === "math"
        ? "You are an expert Digital SAT Math tutor. You know every Algebra, Advanced Math, Problem-Solving & Data Analysis and Geometry & Trigonometry skill tested on the exam."
        : "You are an expert Digital SAT Reading & Writing tutor.";

    const trackLine = input.track === "ielts"
      ? `The plan covers Listening, Reading, Writing and Speaking. Spend the most minutes on ${input.weakAreas[0].label}.`
      : input.track === "math"
        ? `The plan covers Algebra, Advanced Math, Problem-Solving & Data Analysis and Geometry & Trigonometry. Spend the most minutes on ${input.weakAreas[0].label}.`
        : `The plan covers Craft & Structure, Information & Ideas, Standard English Conventions and Expression of Ideas. Spend the most minutes on ${input.weakAreas[0].label}.`;

    return `${role}
Build week ${weekNumber} of ${weekCount} for one student. This is the ${phase} phase.

STUDENT DATA
${profile}

PLAN SO FAR
${previousText}

THIS WEEK
- Week: ${weekNumber} of ${weekCount}
- Phase: ${phase}
- Primary focus: ${focusLabel}
- ${trackLine}

HARD RULES
1. Output exactly 7 days. Days 1-6 are study days; day 7 is a lighter review/rest day.
2. Every study day must have 2-3 tasks. Each task must include: section (skill or domain), minutes (integer), task (a concrete activity with real counts, passages or question numbers), goal (a measurable target such as "12/15 correct").
3. For every study day, the task minutes must add up exactly to ${input.minutesPerDay}.
4. Day 7 must have 1-2 light review tasks totaling at most 45 minutes.
5. Never write generic advice such as "practice more", "read books", "study hard", "review your notes" without a specific count, source or time limit.
6. Use the phase: fundamentals fix core rules; topic practice builds accuracy under time; the last two weeks are full timed mocks plus error review.
7. Rotate across the skills/domains so every one appears during the week, but give more minutes to ${focusLabel}.
8. Task descriptions must be in English.

Return ONLY valid JSON with this exact shape (no markdown, no commentary):
{"week":${weekNumber},"focus":"${focusLabel}","phase":"${phase}","title":"short week title","goal":"one measurable weekly goal","days":[{"day":1,"tasks":[{"section":"${focusLabel}","minutes":30,"task":"specific activity","goal":"measurable target"}]}]}${correction ? `\n\nYour previous JSON was rejected by the validator:\n${correction}\nReturn the corrected JSON for week ${weekNumber} only.` : ""}`;
  }

  function validateGeneratedWeek(payload, options) {
    const { weekNumber, weekCount, minutesPerDay, fallback } = options;
    const errors = [];
    if (!payload || typeof payload !== "object") {
      return { ok: false, error: "The response was not a JSON object." };
    }
    const rawDays = payload.days;
    if (!Array.isArray(rawDays) || rawDays.length !== 7) {
      errors.push(`Expected exactly 7 days but received ${Array.isArray(rawDays) ? rawDays.length : "none"}.`);
    }

    const days = [];
    if (Array.isArray(rawDays)) {
      rawDays.slice(0, 7).forEach((rawDay, index) => {
        const isRest = index === 6;
        const rawTasks = rawDay && Array.isArray(rawDay.tasks) ? rawDay.tasks : [];
        const tasks = [];
        rawTasks.slice(0, 4).forEach((rawTask) => {
          if (!rawTask || typeof rawTask !== "object") return;
          const task = cleanText(rawTask.task, 180);
          const goal = cleanText(rawTask.goal, 160);
          const section = cleanText(rawTask.section, 40);
          const minutes = Math.round(Number(rawTask.minutes));
          if (!task || task.length < 12) return;
          if (!goal || goal.length < 5) return;
          if (!section) return;
          if (!Number.isFinite(minutes) || minutes < 5 || minutes > 240) return;
          tasks.push({ section, minutes, task, goal, done: false });
        });
        if (!tasks.length) {
          errors.push(`Day ${index + 1} has no valid tasks.`);
          return;
        }
        if (isRest) {
          if (tasks.length > 2) errors.push(`Day 7 is the review day and must have at most 2 tasks.`);
        } else if (tasks.length < 2 || tasks.length > 3) {
          errors.push(`Day ${index + 1} must have 2-3 tasks but has ${tasks.length}.`);
        }

        const sum = tasks.reduce((total, task) => total + task.minutes, 0);
        if (isRest) {
          const restLimit = Math.max(45, Math.round(minutesPerDay * 0.6));
          if (sum > restLimit) errors.push(`Day 7 totals ${sum} minutes; the review day must stay at or below ${restLimit}.`);
        } else {
          const diff = minutesPerDay - sum;
          if (Math.abs(diff) > 10) {
            errors.push(`Day ${index + 1} totals ${sum} minutes but must total exactly ${minutesPerDay}.`);
          } else if (diff !== 0) {
            const last = tasks[tasks.length - 1];
            const adjusted = last.minutes + diff;
            if (adjusted >= 5) last.minutes = adjusted;
            else errors.push(`Day ${index + 1} minutes could not be normalized to ${minutesPerDay}.`);
          }
        }

        days.push({ day: index + 1, isRest, tasks });
      });
    }

    if (errors.length) {
      return { ok: false, error: errors.slice(0, 3).join(" ") };
    }

    const focus = cleanText(payload.focus, 48) || fallback.focus;
    return {
      ok: true,
      week: {
        week: weekNumber,
        focus,
        phase: phaseForWeek(weekNumber, weekCount),
        title: cleanText(payload.title, 80) || fallback.title,
        goal: cleanText(payload.goal, 200) || fallback.goal,
        hours: Math.round((days.reduce((sum, day) => sum + day.tasks.reduce((daySum, task) => daySum + task.minutes, 0), 0) / 60) * 10) / 10,
        days,
      },
    };
  }

  function formatApiError(rawText, fallback) {
    const text = String(rawText || "").trim();
    if (!text) return fallback;
    try {
      const parsed = JSON.parse(text);
      const message = parsed?.error?.message;
      if (typeof message === "string" && message.trim()) return message.trim().slice(0, 220);
    } catch {
      // Not JSON - fall through to the raw text.
    }
    return text.slice(0, 220);
  }

  async function callProviderRaw({ prompt, expectJson = false, systemPrompt, temperature = 0.4, maxOutputTokens, responseSchema }) {
    const { provider, model, apiKey } = getConfig();
    if (!apiKey) {
      throw new Error("NO_KEY");
    }

    if (provider === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const body = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature,
          ...(maxOutputTokens ? { maxOutputTokens } : {}),
          ...(expectJson ? { responseMimeType: "application/json" } : {}),
          ...(responseSchema ? { responseSchema } : {}),
        },
      };
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        throw new Error(`Gemini API error (${response.status}): ${formatApiError(errText, "Unknown error")}`);
      }
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Gemini returned an empty response.");
      return text;
    }

    const messages = [];
    if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
    messages.push({ role: "user", content: prompt });
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature,
        ...(maxOutputTokens ? { max_tokens: maxOutputTokens } : {}),
        ...(expectJson ? { response_format: { type: "json_object" } } : {}),
        messages,
      }),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`OpenAI API error (${response.status}): ${formatApiError(errText, "Unknown error")}`);
    }
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error("OpenAI returned an empty response.");
    return text;
  }

  function parseJsonResponse(text) {
    const cleaned = String(text)
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    return JSON.parse(cleaned);
  }

  async function testConnection() {
    const reply = await callProviderRaw({
      prompt: "Reply with exactly one short sentence in English confirming you are ready to help with SAT prep.",
      expectJson: false,
    });
    return reply.trim().slice(0, 180);
  }

  function clonePlan(plan) {
    if (typeof structuredClone === "function") {
      try {
        return structuredClone(plan);
      } catch {
        // Fall back to JSON cloning below.
      }
    }
    return JSON.parse(JSON.stringify(plan));
  }

  async function generateRoadmap(params, options = {}) {
    const input = buildRoadmapInput(params);
    const plan = buildPlanShell(input);
    const totalWeeks = input.weekCount;
    const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
    const onWeek = typeof options.onWeek === "function" ? options.onWeek : null;

    if (!hasApiKey()) {
      return { plan, usedAI: false, reason: "NO_KEY", fallbackWeeks: totalWeeks };
    }

    let startWeek = 1;
    const existing = options.existingPlan;
    if (existing && Array.isArray(existing.weeks)) {
      const existingGeneration = existing.generation && typeof existing.generation === "object" ? existing.generation : null;
      const storedNext = existingGeneration && Number.isFinite(Number(existingGeneration.nextWeek))
        ? Math.round(Number(existingGeneration.nextWeek))
        : 1;
      // Resume only from the weeks the previous run actually finished. The plan
      // shell already contains local fallback weeks for the rest, so scanning
      // every stored week would silently skip the remaining AI weeks.
      const resumeFrom = existingGeneration && existingGeneration.status !== "complete"
        ? Math.min(Math.max(storedNext, 1), totalWeeks + 1)
        : 1;
      const limit = Math.min(resumeFrom - 1, totalWeeks, existing.weeks.length);
      for (let index = 0; index < limit; index += 1) {
        const week = existing.weeks[index];
        if (!week || !Array.isArray(week.days) || week.days.length !== 7) break;
        plan.weeks[index] = week;
        startWeek = index + 2;
      }
      startWeek = Math.min(startWeek, totalWeeks + 1);
    }

    const provider = getConfig().provider;
    plan.generatedBy = provider;
    plan.generation = {
      status: "generating",
      totalWeeks,
      nextWeek: startWeek,
      error: null,
    };
    if (onWeek) onWeek(clonePlan(plan));

    let aiWeeks = 0;
    let fallbackWeeks = 0;
    let apiFailure = null;

    for (let weekNumber = startWeek; weekNumber <= totalWeeks; weekNumber += 1) {
      if (onProgress) {
        onProgress({ week: weekNumber, totalWeeks, phase: phaseForWeek(weekNumber, totalWeeks) });
      }
      const fallback = buildFallbackWeek(input, weekNumber);
      let generated = null;
      let lastError = "";

      for (let attempt = 0; attempt < 3 && !generated && !apiFailure; attempt += 1) {
        try {
          const text = await callProviderRaw({
            prompt: buildWeekPrompt(input, weekNumber, totalWeeks, plan.weeks.slice(0, weekNumber - 1), attempt > 0 ? lastError : ""),
            expectJson: true,
            temperature: 0.5,
            maxOutputTokens: 8192,
            responseSchema: WEEK_RESPONSE_SCHEMA,
            systemPrompt: input.track === "ielts"
              ? "You are an expert IELTS coach. Return only valid JSON."
              : input.track === "math"
                ? "You are an expert Digital SAT Math tutor. Return only valid JSON."
                : "You are an expert Digital SAT Reading & Writing tutor. Return only valid JSON.",
          });
          const parsed = parseJsonResponse(text);
          const checked = validateGeneratedWeek(parsed, {
            weekNumber,
            weekCount: totalWeeks,
            minutesPerDay: input.minutesPerDay,
            fallback,
          });
          if (checked.ok) generated = checked.week;
          else lastError = checked.error;
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          apiFailure = message === "NO_KEY" ? "NO_KEY" : message;
          break;
        }
      }

      if (generated) {
        plan.weeks[weekNumber - 1] = generated;
        aiWeeks += 1;
      } else {
        plan.weeks[weekNumber - 1] = fallback;
        fallbackWeeks += 1;
        if (!lastError && apiFailure) lastError = apiFailure;
      }

      plan.generation = {
        status: "generating",
        totalWeeks,
        nextWeek: weekNumber + 1,
        error: apiFailure || (fallbackWeeks ? `${fallbackWeeks} week(s) used the built-in template.` : null),
      };
      if (onWeek) onWeek(clonePlan(plan));
    }

    plan.generatedBy = aiWeeks > 0
      ? provider
      : fallbackWeeks > 0
        ? "local"
        : (existing && typeof existing.generatedBy === "string" ? existing.generatedBy : "local");
    plan.generation = {
      status: "complete",
      totalWeeks,
      nextWeek: totalWeeks + 1,
      error: apiFailure
        ? `AI stopped after week ${Math.max(1, aiWeeks + startWeek - 1)}: ${apiFailure}`
        : fallbackWeeks
          ? `${fallbackWeeks} week(s) used the built-in template because the AI output was incomplete.`
          : null,
    };
    if (onWeek) onWeek(clonePlan(plan));

    return {
      plan,
      usedAI: aiWeeks > 0,
      reason: apiFailure || (fallbackWeeks ? "PARTIAL_FALLBACK" : null),
      fallbackWeeks,
      aiWeeks,
    };
  }

  async function analyzeMistakes({ section, score, domainStats, wrongQuestions }) {
    if (!wrongQuestions.length) {
      return {
        usedAI: false,
        text: "Excellent! You answered every question correctly. Now focus on reducing your time and moving on to harder modules.",
      };
    }

    const domainCounts = {};
    wrongQuestions.forEach((q) => {
      domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1;
    });
    const topWeak = Object.entries(domainCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([d, c]) => `${d} (${c} mistake${c === 1 ? "" : "s"})`)
      .join(", ");

    const localSummary = `A total of ${wrongQuestions.length} mistake${wrongQuestions.length === 1 ? "" : "s"} found. The most frequent errors were in: ${topWeak}. Read the explanation for each missed question, record the cause in your mistake log, and complete 15-20 targeted questions in that domain.`;

    if (!hasApiKey()) {
      return { usedAI: false, text: localSummary, reason: "NO_KEY" };
    }

    const sampleWrong = wrongQuestions.slice(0, 10).map((q, idx) =>
      `${idx + 1}. [${q.domain}] Question: ${q.text.slice(0, 120)} | Student answer: ${q.userChoice} | Correct answer: ${q.correctChoice}`
    ).join("\n");

    const prompt = `A student scored ${score}/800 on the SAT ${section === "english" ? "English (54-question Mock)" : "Math (44-question SAT Math Mock)"} test.
Domain results: ${JSON.stringify(domainStats)}
Missed questions (sample):
${sampleWrong}

In English, give 4-5 short, specific bullet points:
1) the main error pattern,
2) which topics to fix first,
3) what technique to use in the next practice session.`;

    try {
      const text = await callProviderRaw({ prompt, expectJson: false });
      return { usedAI: true, text: text.trim().slice(0, 1800) };
    } catch (error) {
      return {
        usedAI: false,
        text: localSummary,
        reason: error instanceof Error ? error.message : "AI_ERROR",
      };
    }
  }

  window.CompuAI = {
    PROVIDER_MODELS,
    getConfig,
    saveConfig,
    clearConfig,
    hasApiKey,
    ieltsToSatRW,
    testConnection,
    generateRoadmap,
    analyzeMistakes,
    buildLocalRoadmap,
    buildRoadmapInput,
    buildFallbackWeek,
    phaseForWeek,
    weeksUntil,
  };
})();
