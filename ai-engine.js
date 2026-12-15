(function () {
  "use strict";

  const AI_STORAGE_KEY = "compusat_ai_config";

  const PROVIDER_MODELS = {
    gemini: [
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (Tavsiya etiladi)" },
      { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen" },
      { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash" },
      { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
    ],
    openai: [
      { id: "gpt-4o-mini", label: "GPT-4o mini (Tavsiya etiladi)" },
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
        throw new Error(`Gemini API xatosi (${response.status}): ${formatApiError(errText, "Noma’lum xato")}`);
      }
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Gemini bo‘sh javob qaytardi.");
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
              "Siz tajribali Digital SAT repetitorisiz. Javoblarni o‘zbek tilida, aniq va amaliy yozing.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`OpenAI API xatosi (${response.status}): ${formatApiError(errText, "Noma’lum xato")}`);
    }
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error("OpenAI bo‘sh javob qaytardi.");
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
      prompt: "Reply with exactly one short sentence in Uzbek confirming you are ready to help with SAT prep.",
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
        const fbTask = fb.tasks[tasks.length] || { text: "Aralash SAT mashqi va xatolar tahlili", done: false };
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
          ? "Foundation (Asosiy poydevor)"
          : currentScore < 660
            ? "Intermediate (O‘rta-yuqori o‘sish)"
            : "Advanced (700+ strategiya)";

      const sourceLabel =
        source === "mock54"
          ? "54 savolli Mock Test"
          : `IELTS ${Number(ieltsScore || 6.5).toFixed(1)}`;

      const summary =
        source === "mock54"
          ? `54 savolli SAT English Mock natijangiz (${currentScore}/800) asosida ${targetScore} ballga chiqish uchun ${weakest.join(" va ")} yo‘nalishlariga ustuvorlik berildi.`
          : `IELTS ${Number(ieltsScore || 6.5).toFixed(1)} darajangiz taxminan ${currentScore}/800 SAT R&W balliga teng. Reja ${levelName} bosqichida ${targetScore} ballga chiqish uchun tuzildi.`;

      const weekTemplates =
        currentScore < 560
          ? [
              ["Gap tuzilishi va asosiy grammatika", "Subject-verb agreement va zamonlar asosini mustahkamlash", 6, "Conventions", ["Subject-verb agreement 25 ta mashq", "Tinish belgilari (vergul va nuqtali vergul) qoidalari", "Kuniga 15 ta SAT kontekst so‘zi", "10 ta qisqa matnda main idea topish"]],
              ["Tinish belgilari va Boundaries", "Sentence boundaries xatolarini nolga tushirish", 6, "Conventions", ["Clause va phrase farqlash mashqi", "Colon, dash va semicolon testlari", "20 ta Words in Context savoli", "Xatolar daftariga 5 ta tahlil yozish"]],
              ["Asosiy g‘oya va dalillar", "Information & Ideas savollarida matndan dalil topish", 7, "Information & Ideas", ["Central Ideas 20 ta savol", "Command of Evidence (Textual) mashqlari", "Qisqa ilmiy matnlar o‘qish (30 daq)", "So‘z boyligini takrorlash"]],
              ["Words in Context va ohang", "Craft & Structure lug‘at savollarini tez yechish", 7, "Craft & Structure", ["25 ta Words in Context drill", "Matn maqsadi (Text Purpose) savollari", "Transitions asosiy bog‘lovchilari", "1-modul 27 savolli vaqtli mashq"]],
              ["Transitions va Rhetorical Synthesis", "Expression of Ideas bo‘limidan maksimal ball olish", 7, "Expression of Ideas", ["Transitions 30 ta mashq", "Rhetorical Synthesis (Notes) texnikasi", "Grafik va jadvalli dalil savollari", "Xatolar daftarini qayta ishlash"]],
              ["Cross-Text va Inference", "Ikki matnni solishtirish va mantiqiy xulosa chiqarish", 8, "Inference", ["15 ta Cross-Text Connections savoli", "20 ta Logical Completion (Inference)", "Qiyin modifier va parallelism testlari", "2-modul darajasidagi 27 savol"]],
              ["To‘liq R&W Mock va Pacing", "54 savolda vaqt taqsimotini (32 daq/modul) barqarorlashtirish", 8, "Mock & Pacing", ["54 savolli to‘liq Mock Test #2", "Har bir xatoni AI/daftar bilan tahlil qilish", "Qiyin savollarni belgilab o‘tish taktikasi", "Zaif domen bo‘yicha 25 ta qo‘shimcha savol"]],
              ["Yakuniy sayqal va 700+ taktika", "Oxirgi takrorlash va imtihon kuni ritmini ushlash", 6, "Final Review", ["Barcha saqlangan xatolarni qayta yechish", "Yengil 27 savolli isinish moduli", "Lug‘at kartochkalarini yakuniy ko‘rish", "Imtihon strategiyasi va dam olish rejasi"]],
            ]
          : [
              [`Zaif nuqta: ${weakest[0]}`, `${weakest[0]} bo‘yicha xato patternlarini aniqlash va bartaraf etish`, 6, weakest[0], [`${weakest[0]} bo‘yicha 30 ta maqsadli savol`, "Har bir noto‘g‘ri variant sababini yozish", "Yuqori chastotali akademik so‘zlar (25 ta)", "Vaqtli 15 daqiqalik mini-set"]],
              ["Murakkab Boundaries & Form", "Standard English Conventions da 100% aniqlikka chiqish", 6, "Conventions", ["Non-restrictive clauses va em-dash mashqi", "Parallelism va verb form qiyin holatlari", "25 ta Conventions tezkor testi", "Xatolar daftarini yangilash"]],
              ["Command of Evidence & Data", "Ilmiy gipoteza va grafik savollarini xatosiz yechish", 7, "Information & Ideas", ["Quantitative evidence (grafik/jadval) 20 savol", "Support/Weaken hypothesis savollari", "Inference mantiqiy tuzoqlarini tahlil qilish", "20 ta Words in Context (hard)"]],
              ["Craft, Purpose & Dual Texts", "Matn tuzilishi va ikki muallif pozitsiyasini solishtirish", 7, "Craft & Structure", ["Text Structure & Purpose 20 ta savol", "Cross-Text Connections 15 ta savol", "Kontekstda nozik ma’no farqlari", "27 savolli vaqtli modul (30 daqiqada)"]],
              [`${weakest[1] || "Expression of Ideas"} chuqurlashtirish`, "Transitions va Rhetorical Synthesis tezligini oshirish", 7, weakest[1] || "Expression", ["Rhetorical Synthesis 25 ta tezkor mashq", "Transitions qiyin juftliklari", "Uzoq abzaslarda kalit gapni ajratish", "Xatolar tahlili sessiyasi"]],
              ["Hard Module 2 simulyatsiyasi", "Digital SAT 2-modulining yuqori qiyinlikdagi savollariga moslashish", 8, "Hard Module 2", ["Hard-level 27 savolli modul yechish", "Har savolga o‘rtacha 65 soniya ritm", "Chalg‘ituvchi (trap) variantlarni eliminatsiya qilish", "Top 10 takroriy xato ustida ishlash"]],
              ["54 savolli nazorat Mock Test", "Real sharoitda 64 daqiqalik to‘liq R&W sinovi", 8, "Full Mock", ["54 savolli Mock Testni qayta topshirish", "Domenlar bo‘yicha o‘sishni tekshirish", "Qolgan 20% zaif mavzularga sprint", "Lug‘at va grammatika chek-listi"]],
              [`${targetScore}+ yakuniy tayyorgarlik`, "Aniqlikni saqlash va imtihon kuni ishonchini mustahkamlash", 5, "Exam Ready", ["Xatolar daftaridagi barcha yozuvlarni yechish", "1 ta yengil 27 savolli modul", "Vaqt va stress boshqaruvi mashqi", "Imtihondan oldingi yakuniy ko‘rik"]],
            ];

      return {
        section: "english",
        source,
        sourceLabel,
        currentScore,
        targetScore,
        generatedBy: "local",
        createdAt: new Date().toISOString(),
        title: `SAT English ${levelName}`,
        summary,
        focusAreas: [...weakest, "Pacing (32 daq/modul)", "Elimination"],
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
      data: "Problem-Solving & Data",
      geometry: "Geometry & Trig",
    };
    const sortedMath = Object.entries(domainStats).sort((a, b) => a[1] - b[1]);
    const weakMath = sortedMath.length
      ? sortedMath.slice(0, 2).map(([k]) => mathLabels[k] || k)
      : ["Algebra", "Advanced Math"];

    const mathWeeks = [
      ["Chiziqli tenglamalar va sistemalar", "Algebra asosida tezlik va ishora xatolarini yo‘qotish", 6, "Algebra", ["25 ta linear equations va systems mashqi", "Slope va parallel/perpendikulyar chiziqlar", "Desmos da sistema yechish usullari", "Xatolar daftariga 5 ta misol yozish"]],
      ["Tengsizliklar va matnli masalalar", "So‘zli masalalarni tenglamaga aylantirish mahorati", 6, "Algebra", ["20 ta word problems (cost/rate) mashqi", "Absolute value va inequalities testlari", "Desmos grafik tekshiruv mashqi", "15 daqiqalik tezkor algebra testi"]],
      ["Kvadrat funksiyalar va Parabola", "Advanced Math ning eng ko‘p uchraydigan mavzularini egallash", 7, "Advanced Math", ["Vertex, standard va factored shakllar", "Diskriminant va ildizlar yig‘indisi/ko‘paytmasi", "25 ta quadratic equations mashqi", "Xato qilingan misollarni qayta yechish"]],
      ["Ko‘rsatkichli va Ratsional ifodalar", "Darajalar, ildizlar va funksiyalarni soddalashtirish", 7, "Advanced Math", ["Exponent rules 20 ta misol", "Exponential growth/decay masalalari", "Function transformations mashqi", "22 savolli 1-modul simulyatsiyasi"]],
      ["Foizlar, Nisbatlar va Statistika", "Problem-Solving & Data Analysis da xatosiz natija", 6, "Data Analysis", ["Foiz o‘zgarishi (percent change) 20 ta masala", "Mean, median, standard deviation tahlili", "Ehtimollik va ikki tomonlama jadvallar", "Scatterplot va line of best fit mashqlari"]],
      ["Geometriya va Trigonometriya", "Burchaklar, uchburchaklar, aylana va sin/cos", 7, "Geometry & Trig", ["Pifagor va maxsus uchburchaklar (30-60-90)", "Aylana tenglamasi va yoy uzunligi", "sin/cos/tan va radian-gradus o‘girish", "20 ta aralash geometriya testi"]],
      [`Zaif mavzular sprinti: ${weakMath[0]}`, `${weakMath.join(" va ")} bo‘yicha ballni ko‘tarish`, 8, weakMath[0], [`${weakMath[0]} bo‘yicha 30 ta qiyin savol`, `${weakMath[1] || "Advanced Math"} bo‘yicha 20 ta savol`, "Desmos shortcut larini tezlikda qo‘llash", "To‘liq 22+22 savolli Math vaqtli test"]],
      [`${targetScore}+ Yakuniy Math tayyorgarlik`, "Vaqt boshqaruvi va diqqat xatolarini bartaraf etish", 6, "Exam Ready", ["Barcha xato daftaridagi Math savollarni yechish", "Yakuniy 44 savolli SAT Math Mock testini qayta topshirish", "Formula va Desmos chek-listini ko‘rish", "Imtihon kuni ritmini rejalashtirish"]],
    ];

    return {
      section: "math",
      source: "math_mock",
      sourceLabel: "SAT Math Mock",
      currentScore,
      targetScore,
      generatedBy: "local",
      createdAt: new Date().toISOString(),
      title: "SAT Math 8 haftalik reja",
      summary: `SAT Math Mock natijangiz (${currentScore}/800) asosida ${targetScore} ballga chiqish uchun ${weakMath.join(" va ")} yo‘nalishlari va Desmos strategiyasi birinchi o‘ringa qo‘yildi.`,
      focusAreas: [...weakMath, "Desmos Strategiya", "No-careless errors"],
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

    const prompt = `Sen professional Digital SAT tayyorgarlik mentorisan. Quyidagi talaba ma'lumotlari asosida o‘zbek tilida shaxsiy 8 haftalik SAT ${params.section === "english" ? "Reading & Writing" : "Math"} o‘quv rejasini (roadmap) tuzib ber.

Ma'lumotlar:
- Bo‘lim: ${params.section === "english" ? "SAT English (Reading & Writing)" : "SAT Math"}
- Manba: ${params.source === "ielts" ? `IELTS ${params.ieltsScore}` : params.source === "mock54" ? "54 savolli English Mock Test" : params.source === "math_mock" ? "44 savolli SAT Math Mock Test" : "Math diagnostika testi"}
- Joriy taxminiy ball: ${params.currentScore} / 800
- Maqsad ball: ${params.targetScore} / 800
${domainText ? `- Domenlar natijasi: ${domainText}` : ""}
${missedText ? `- Xato qilingan mavzular: ${missedText}` : ""}

Faqat quyidagi JSON formatida javob qaytar (ortiqcha matnsiz):
{
  "title": "Qisqa reja sarlavhasi",
  "summary": "2-3 jumlada talaba darajasi tahlili va strategiya (o‘zbek tilida)",
  "focusAreas": ["Mavzu 1", "Mavzu 2", "Mavzu 3", "Mavzu 4"],
  "weeks": [
    {
      "week": 1,
      "title": "1-hafta sarlavhasi",
      "goal": "Hafta maqsadi",
      "hours": 6,
      "focus": "Asosiy domen",
      "tasks": ["Aniq vazifa 1", "Aniq vazifa 2", "Aniq vazifa 3", "Aniq vazifa 4"]
    }
  ]
}
Muhim: "weeks" massivida aniq 8 ta hafta (week 1 dan 8 gacha) va har bir haftada aniq 4 ta amaliy vazifa bo‘lsin.`;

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
        text: "Ajoyib! Ushbu testda barcha savollarga to‘g‘ri javob berdingiz. Endi vaqtni qisqartirish va qiyinroq modullarga o‘tish tavsiya etiladi.",
      };
    }

    const domainCounts = {};
    wrongQuestions.forEach((q) => {
      domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1;
    });
    const topWeak = Object.entries(domainCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([d, c]) => `${d} (${c} ta xato)`)
      .join(", ");

    const localSummary = `Jami ${wrongQuestions.length} ta xato aniqlandi. Eng ko‘p xatolar: ${topWeak}. Har bir xato savolning izohini o‘qib, xato sababini "Xatolar daftari"ga yozing va shu domen bo‘yicha 15–20 ta maqsadli savol ishlang.`;

    if (!hasApiKey()) {
      return { usedAI: false, text: localSummary, reason: "NO_KEY" };
    }

    const sampleWrong = wrongQuestions.slice(0, 10).map((q, idx) =>
      `${idx + 1}. [${q.domain}] Savol: ${q.text.slice(0, 120)} | Talaba javobi: ${q.userChoice} | To‘g‘ri javob: ${q.correctChoice}`
    ).join("\n");

    const prompt = `Talaba SAT ${section === "english" ? "English (54 savolli Mock)" : "Math (44 savolli SAT Math Mock)"} testidan ${score}/800 ball oldi.
Domen natijalari: ${JSON.stringify(domainStats)}
Xato qilingan savollar (namuna):
${sampleWrong}

O‘zbek tilida 4-5 ta qisqa, aniq punkt bilan:
1) Asosiy xato patterni nimada ekanini,
2) Qaysi mavzularni birinchi navbatda tuzatish kerakligini,
3) Keyingi mashqda qanday texnika qo‘llash kerakligini tushuntirib ber.`;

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
  };
})();
