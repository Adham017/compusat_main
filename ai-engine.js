(function () {
  "use strict";

  const AI_STORAGE_KEY = "compusat_ai_config";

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

  function formatApiError(rawText, fallback) {
    const text = String(rawText || "").trim();
    if (!text) return fallback;
    try {
      const parsed = JSON.parse(text);
      const message = parsed?.error?.message;
      if (typeof message === "string" && message.trim()) return message.trim().slice(0, 220);
    } catch {
      // Not JSON — fall through to the raw text.
    }
    return text.slice(0, 220);
  }

  async function callProviderRaw({ prompt, expectJson = false }) {
    const { provider, model, apiKey } = getConfig();
    if (!apiKey) {
      throw new Error("NO_KEY");
    }

    if (provider === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const body = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          ...(expectJson ? { responseMimeType: "application/json" } : {}),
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

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        ...(expectJson ? { response_format: { type: "json_object" } } : {}),
        messages: [
          {
            role: "system",
            content:
              "You are an experienced Digital SAT tutor. Write clear, practical answers in English.",
          },
          { role: "user", content: prompt },
        ],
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

  function sanitizeRoadmapPlan(raw, fallback) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.weeks) || raw.weeks.length < 4) {
      return fallback;
    }
    const safeWeeks = [];
    for (let i = 0; i < 8; i += 1) {
      const item = raw.weeks[i] || fallback.weeks[i];
      const fb = fallback.weeks[i];
      const rawTasks = Array.isArray(item?.tasks) ? item.tasks : fb.tasks;
      const tasks = rawTasks
        .filter((t) => typeof t === "string" && t.trim())
        .slice(0, 4)
        .map((t) => ({ text: t.trim().slice(0, 120), done: false }));
      while (tasks.length < 4) {
        const fbTask = fb.tasks[tasks.length] || { text: "Mixed SAT practice and mistake review", done: false };
        tasks.push({ text: fbTask.text, done: false });
      }
      safeWeeks.push({
        week: i + 1,
        title: typeof item?.title === "string" && item.title.trim() ? item.title.trim().slice(0, 70) : fb.title,
        goal: typeof item?.goal === "string" && item.goal.trim() ? item.goal.trim().slice(0, 180) : fb.goal,
        hours: Math.max(2, Math.min(20, Number(item?.hours) || fb.hours)),
        focus: typeof item?.focus === "string" && item.focus.trim() ? item.focus.trim().slice(0, 40) : fb.focus,
        tasks,
      });
    }
    const focusAreas = Array.isArray(raw.focusAreas)
      ? raw.focusAreas.filter((f) => typeof f === "string" && f.trim()).slice(0, 4).map((f) => f.trim().slice(0, 48))
      : fallback.focusAreas;

    return {
      ...fallback,
      title: typeof raw.title === "string" && raw.title.trim() ? raw.title.trim().slice(0, 80) : fallback.title,
      summary: typeof raw.summary === "string" && raw.summary.trim() ? raw.summary.trim().slice(0, 420) : fallback.summary,
      focusAreas: focusAreas.length ? focusAreas : fallback.focusAreas,
      weeks: safeWeeks,
    };
  }

  function buildLocalRoadmap(params) {
    const {
      section,
      source,
      currentScore,
      targetScore,
      ieltsScore = null,
      domainStats = {},
    } = params;

    if (section === "english") {
      const sortedDomains = Object.entries(domainStats).sort((a, b) => a[1] - b[1]);
      const domainLabels = {
        craft: "Craft & Structure",
        info: "Information & Ideas",
        conventions: "Standard English Conventions",
        expression: "Expression of Ideas",
      };
      const weakest = sortedDomains.length
        ? sortedDomains.slice(0, 2).map(([k]) => domainLabels[k] || k)
        : ieltsScore !== null && ieltsScore < 6
          ? ["Standard English Conventions", "Information & Ideas"]
          : ["Craft & Structure", "Expression of Ideas"];

      const levelName =
        currentScore < 540
          ? "Foundation"
          : currentScore < 660
            ? "Intermediate"
            : "Advanced";

      const sourceLabel =
        source === "mock54"
          ? "54-question Mock Test"
          : `IELTS ${Number(ieltsScore || 6.5).toFixed(1)}`;

      const summary =
        source === "mock54"
          ? `Based on your 54-question SAT English Mock score (${currentScore}/800), this plan prioritizes ${weakest.join(" and ")} to help you reach ${targetScore}.`
          : `Your IELTS ${Number(ieltsScore || 6.5).toFixed(1)} is approximately equivalent to ${currentScore}/800 on SAT R&W. This ${levelName.toLowerCase()}-level plan is designed to help you reach ${targetScore}.`;

      const weekTemplates =
        currentScore < 560
          ? [
              ["Sentence structure and core grammar", "Build a solid foundation in subject-verb agreement and tenses", 6, "Conventions", ["25 subject-verb agreement drills", "Rules for punctuation (commas and semicolons)", "15 SAT context words per day", "Find the main idea in 10 short passages"]],
              ["Punctuation and boundaries", "Reduce sentence-boundary errors to zero", 6, "Conventions", ["Practice distinguishing clauses and phrases", "Colon, dash, and semicolon drills", "20 Words in Context questions", "Write 5 analyses in the mistake log"]],
              ["Central ideas and evidence", "Find textual evidence in Information & Ideas questions", 7, "Information & Ideas", ["20 Central Ideas questions", "Command of Evidence (Textual) drills", "Read short science passages (30 min)", "Review vocabulary"]],
              ["Words in Context and tone", "Solve Craft & Structure vocabulary questions quickly", 7, "Craft & Structure", ["25 Words in Context drills", "Text Purpose questions", "Core transitions", "Timed 27-question Module 1 practice"]],
              ["Transitions and rhetorical synthesis", "Maximize your Expression of Ideas score", 7, "Expression of Ideas", ["30 transition drills", "Rhetorical Synthesis (Notes) technique", "Graph and table evidence questions", "Review the mistake log"]],
              ["Cross-text and inference", "Compare two passages and draw logical conclusions", 8, "Inference", ["15 Cross-Text Connections questions", "20 Logical Completion (Inference) questions", "Hard modifier and parallelism drills", "27 questions at Module 2 difficulty"]],
              ["Full R&W mock and pacing", "Stabilize your timing across 54 questions (32 min/module)", 8, "Mock & Pacing", ["Full 54-question Mock Test #2", "Analyze every mistake with AI or your log", "Strategy for flagging difficult questions", "25 extra questions on your weakest domain"]],
              ["Final polish and 700+ tactics", "Review and lock in your exam-day rhythm", 6, "Final Review", ["Redo every saved mistake", "Light 27-question warm-up module", "Final vocabulary card review", "Exam strategy and rest plan"]],
            ]
          : [
              [`Weak spot: ${weakest[0]}`, `Identify and eliminate error patterns in ${weakest[0]}`, 6, weakest[0], [`30 targeted questions on ${weakest[0]}`, "Write down why each wrong choice is wrong", "High-frequency academic words (25)", "Timed 15-minute mini-set"]],
              ["Complex boundaries and form", "Reach 100% accuracy in Standard English Conventions", 6, "Conventions", ["Non-restrictive clauses and em-dash drills", "Hard parallelism and verb-form cases", "25 quick Conventions questions", "Update the mistake log"]],
              ["Command of evidence and data", "Solve science-hypothesis and graph questions accurately", 7, "Information & Ideas", ["20 quantitative evidence (graph/table) questions", "Support/Weaken hypothesis questions", "Analyze inference traps", "20 hard Words in Context questions"]],
              ["Craft, purpose, and dual texts", "Compare passage structure and two authors' positions", 7, "Craft & Structure", ["20 Text Structure & Purpose questions", "15 Cross-Text Connections questions", "Subtle meaning differences in context", "Timed 27-question module (30 minutes)"]],
              [`${weakest[1] || "Expression of Ideas"} deep dive`, "Increase speed on transitions and rhetorical synthesis", 7, weakest[1] || "Expression", ["25 quick Rhetorical Synthesis drills", "Hard transition pairs", "Identify key sentences in long paragraphs", "Mistake analysis session"]],
              ["Hard Module 2 simulation", "Adapt to the hardest questions in Digital SAT Module 2", 8, "Hard Module 2", ["Complete a hard 27-question module", "Average 65 seconds per question", "Eliminate trap answer choices", "Work on your top 10 repeated mistakes"]],
              ["54-question control mock", "Complete a full 64-minute R&W test under real conditions", 8, "Full Mock", ["Retake the 54-question Mock Test", "Check growth by domain", "Sprint on the remaining 20% weak topics", "Vocabulary and grammar checklist"]],
              [`${targetScore}+ final preparation`, "Maintain accuracy and build exam-day confidence", 5, "Exam Ready", ["Redo every entry in the mistake log", "One light 27-question module", "Timing and stress-management practice", "Final review before the exam"]],
            ];

      return {
        section: "english",
        source,
        sourceLabel,
        currentScore,
        targetScore,
        generatedBy: "local",
        createdAt: new Date().toISOString(),
        title: `SAT English ${levelName} Plan`,
        summary,
        focusAreas: [...weakest, "Pacing (32 min/module)", "Elimination"],
        weeks: weekTemplates.map(([title, goal, hours, focus, tasks], index) => ({
          week: index + 1,
          title,
          goal,
          hours,
          focus,
          tasks: tasks.map((text) => ({ text, done: false })),
        })),
      };
    }

    // Math roadmap fallback
    const mathLabels = {
      algebra: "Algebra",
      advanced: "Advanced Math",
      data: "Problem-Solving & Data Analysis",
      geometry: "Geometry & Trigonometry",
    };
    const sortedMath = Object.entries(domainStats).sort((a, b) => a[1] - b[1]);
    const weakMath = sortedMath.length
      ? sortedMath.slice(0, 2).map(([k]) => mathLabels[k] || k)
      : ["Algebra", "Advanced Math"];

    const mathWeeks = [
      ["Linear equations and systems", "Eliminate speed and sign errors in Algebra", 6, "Algebra", ["25 linear equations and systems drills", "Slope and parallel/perpendicular lines", "Solving systems with Desmos", "Write 5 examples in the mistake log"]],
      ["Inequalities and word problems", "Translate word problems into equations with confidence", 6, "Algebra", ["20 word problems (cost/rate)", "Absolute value and inequalities drills", "Desmos graph-checking practice", "15-minute algebra speed test"]],
      ["Quadratic functions and parabolas", "Master the most common Advanced Math topics", 7, "Advanced Math", ["Vertex, standard, and factored forms", "Discriminant and sum/product of roots", "25 quadratic equation drills", "Redo questions you missed"]],
      ["Exponential and rational expressions", "Simplify exponents, roots, and functions", 7, "Advanced Math", ["20 exponent-rule examples", "Exponential growth/decay problems", "Function transformation drills", "22-question Module 1 simulation"]],
      ["Percents, ratios, and statistics", "Aim for error-free Problem-Solving & Data Analysis", 6, "Data Analysis", ["20 percent-change problems", "Mean, median, and standard deviation analysis", "Probability and two-way tables", "Scatterplot and line-of-best-fit drills"]],
      ["Geometry and trigonometry", "Angles, triangles, circles, and sin/cos", 7, "Geometry & Trig", ["Pythagorean theorem and special right triangles (30-60-90)", "Circle equations and arc length", "sin/cos/tan and radians/degrees conversion", "20 mixed geometry questions"]],
      [`Weak-topic sprint: ${weakMath[0]}`, `Raise your score in ${weakMath.join(" and ")}`, 8, weakMath[0], [`30 hard questions on ${weakMath[0]}`, `20 questions on ${weakMath[1] || "Advanced Math"}`, "Apply Desmos shortcuts quickly", "Full timed 22+22 Math test"]],
      [`${targetScore}+ final Math preparation`, "Manage time and eliminate careless errors", 6, "Exam Ready", ["Redo all Math questions in the mistake log", "Retake the final 44-question SAT Math Mock", "Review the formula and Desmos checklist", "Plan your exam-day rhythm"]],
    ];

    return {
      section: "math",
      source: "math_mock",
      sourceLabel: "SAT Math Mock",
      currentScore,
      targetScore,
      generatedBy: "local",
      createdAt: new Date().toISOString(),
      title: "SAT Math 8-Week Plan",
      summary: `Based on your SAT Math Mock score (${currentScore}/800), this plan prioritizes ${weakMath.join(" and ")} and Desmos strategy to help you reach ${targetScore}.`,
      focusAreas: [...weakMath, "Desmos Strategy", "Careless-error control"],
      weeks: mathWeeks.map(([title, goal, hours, focus, tasks], index) => ({
        week: index + 1,
        title,
        goal,
        hours,
        focus,
        tasks: tasks.map((text) => ({ text, done: false })),
      })),
    };
  }

  async function generateRoadmap(params) {
    const fallback = buildLocalRoadmap(params);
    if (!hasApiKey()) {
      return { plan: fallback, usedAI: false, reason: "NO_KEY" };
    }

    const domainText = Object.entries(params.domainStats || {})
      .map(([k, v]) => `${k}: ${v}%`)
      .join(", ");
    const missedText = (params.missedTopics || []).slice(0, 8).join("; ");

    const prompt = `You are an expert Digital SAT prep mentor. Using the student data below, create a personalized 8-week SAT ${params.section === "english" ? "Reading & Writing" : "Math"} study roadmap in English.

Student data:
- Section: ${params.section === "english" ? "SAT English (Reading & Writing)" : "SAT Math"}
- Source: ${params.source === "ielts" ? `IELTS ${params.ieltsScore}` : params.source === "mock54" ? "54-question English Mock Test" : params.source === "math_mock" ? "44-question SAT Math Mock Test" : "Math diagnostic test"}
- Current estimated score: ${params.currentScore} / 800
- Target score: ${params.targetScore} / 800
${domainText ? `- Domain results: ${domainText}` : ""}
${missedText ? `- Missed topics: ${missedText}` : ""}

Respond only in the following JSON format (no extra text):
{
  "title": "Short plan title",
  "summary": "2-3 sentences analyzing the student's level and strategy (in English)",
  "focusAreas": ["Topic 1", "Topic 2", "Topic 3", "Topic 4"],
  "weeks": [
    {
      "week": 1,
      "title": "Week 1 title",
      "goal": "Weekly goal",
      "hours": 6,
      "focus": "Primary domain",
      "tasks": ["Specific task 1", "Specific task 2", "Specific task 3", "Specific task 4"]
    }
  ]
}
Important: The "weeks" array must contain exactly 8 weeks (week 1 through 8), and each week must have exactly 4 practical tasks.`;

    try {
      const text = await callProviderRaw({ prompt, expectJson: true });
      const parsed = parseJsonResponse(text);
      const plan = sanitizeRoadmapPlan(parsed, fallback);
      plan.generatedBy = getConfig().provider;
      return { plan, usedAI: true, reason: null };
    } catch (error) {
      return {
        plan: fallback,
        usedAI: false,
        reason: error instanceof Error ? error.message : "AI_ERROR",
      };
    }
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

    const localSummary = `A total of ${wrongQuestions.length} mistake${wrongQuestions.length === 1 ? "" : "s"} found. The most frequent errors were in: ${topWeak}. Read the explanation for each missed question, record the cause in your mistake log, and complete 15–20 targeted questions in that domain.`;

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
  };
})();
