(function () {
  "use strict";

  // 54 Digital SAT Reading & Writing Mock Questions (2 modules x 27 questions)
  const englishMock = [
    // ================= MODULE 1 (Questions 1-27) =================
    {
      id: "rw-m1-1",
      module: 1,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Although nineteenth-century naturalist Mary Treat corresponded extensively with Charles Darwin, historians long overlooked her contributions to evolutionary botany. Recent archival research, however, has _____ Treat's reputation as a meticulous experimenter whose observations of carnivorous plants directly informed Darwin's own publications.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["concealed", "simplified", "questioned", "restored"],
      answer: 3,
      explanation: "Kontekstda olimaning ilgari e'tibordan chetda qolgan obro'si yangi tadqiqotlar orqali tiklangani aytilmoqda ('restored').",
    },
    {
      id: "rw-m1-2",
      module: 1,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Critics initially dismissed the architect's plan to replace concrete retaining walls along the riverfront with terraced wetlands as merely cosmetic. Yet during the next spring flood, the wetlands absorbed peak runoff and prevented street inundation, demonstrating that the design was anything but _____.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["conventional", "superficial", "durable", "feasible"],
      answer: 1,
      explanation: "Tanqidchilar loyihani shunchaki tashqi bezak ('merely cosmetic') deb o'ylashgan, ammo u amalda toshqinni to'xtatib, yuzaki ('superficial') emasligini isbotladi.",
    },
    {
      id: "rw-m1-3",
      module: 1,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "In analyzing medieval trade ledgers from Genoa, economist Nadia Rossi avoids sweeping generalizations about Mediterranean commerce. Instead, she focuses on shipping contracts from a single decade, arguing that _____ examination of local transactions reveals pricing patterns obscured in broader surveys.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["a granular", "an outdated", "an impulsive", "a speculative"],
      answer: 0,
      explanation: "Umumiy xulosalar o'rniga bitta o'n yillikdagi shartnomalarni chuqur va mayda detallargacha ('granular') o'rganish nazarda tutilgan.",
    },
    {
      id: "rw-m1-4",
      module: 1,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Astronomers studying exoplanet atmospheres often confront faint signals buried beneath stellar noise. To isolate water-vapor absorption lines, researchers developed a calibration technique that suppresses interference without _____ the subtle spectral peaks they hope to measure.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["verifying", "replicating", "amplifying", "attenuating"],
      answer: 3,
      explanation: "Shovqinni bostirishda foydali spektral cho'qqilarni kuchsizlantirmaslik ('attenuating') kerak.",
    },
    {
      id: "rw-m1-5",
      module: 1,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "In 2019, acoustic ecologists recorded reef soundscapes across twenty Pacific lagoons. Healthy reefs crackled with snapping shrimp and fish calls, whereas bleached reefs fell noticeably quiet. Because larval fish navigate toward reef sounds when settling, the researchers warn that acoustic silence may slow reef recovery even after water temperatures stabilize.",
      text: "Which choice best states the main purpose of the text?",
      options: [
        "To explain why acoustic loss on bleached reefs could hinder their biological recovery",
        "To argue that rising water temperatures have stopped affecting coral reefs",
        "To describe new underwater microphones designed for tracking larval fish",
        "To compare snapping shrimp populations in Pacific and Atlantic lagoons"
      ],
      answer: 0,
      explanation: "Matn oqargan riflardagi tovushning pasayishi yosh baliqlarning rifga qaytishini sekinlashtirishi mumkinligini tushuntiradi.",
    },
    {
      id: "rw-m1-6",
      module: 1,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "The following text is adapted from a 1912 essay on urban parks.\nPublic gardens ought not to be fenced museums of rare specimens admired only from gravel paths. When children may cross the turf and neighbors gather beneath mature oaks, a park ceases to be an ornament and becomes part of the city's daily breath.",
      text: "Which choice best describes the function of the first sentence in the text as a whole?",
      options: [
        "It introduces a restrictive view of parks that the author rejects in the following sentence.",
        "It summarizes historical laws governing the maintenance of public gardens.",
        "It praises city planners for protecting rare botanical specimens from foot traffic.",
        "It explains why gravel paths are less expensive to maintain than open lawns."
      ],
      answer: 0,
      explanation: "Birinchi gap bog'larni faqat uzoqdan tomosha qilinadigan yopiq muzey sifatida ko'radigan qarashni keltirib, keyingi gapda uni rad etadi.",
    },
    {
      id: "rw-m1-7",
      module: 1,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Text 1: Urban planner Elena Vance contends that expanding bus rapid transit (BRT) lanes is the quickest way for mid-sized cities to cut commuter emissions, since dedicated bus corridors cost a fraction of underground rail and can be installed within two years.\nText 2: Transit researcher Kenji Sato notes that while BRT systems launch rapidly, cities that convert existing traffic lanes without increasing bus frequency often experience crowded platforms and riders returning to private cars within months.",
      text: "Based on the texts, how would Sato (Text 2) most likely respond to Vance's argument (Text 1)?",
      options: [
        "By proposing that cities eliminate public transit altogether in favor of electric cars",
        "By arguing that underground rail is always cheaper to build than dedicated bus lanes",
        "By agreeing that BRT is fast to build, while cautioning that service frequency determines whether commuters stay on board",
        "By claiming that mid-sized cities produce fewer commuter emissions than rural towns"
      ],
      answer: 2,
      explanation: "Sato BRT tez ishga tushishini tan oladi, lekin avtobus qatnovi chastotasi oshirilmasa yo'lovchilar yana shaxsiy mashinaga qaytishini ta'kidlaydi.",
    },
    {
      id: "rw-m1-8",
      module: 1,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Biologists tagged 180 monarch butterflies in eastern Ontario to test whether roadside wildflower strips help migrating insects conserve energy. Butterflies captured near diverse wildflower corridors stored 22 percent more lipid reserves than those sampled along mowed grass medians, even though both groups traveled similar daily distances.",
      text: "Which choice best states the main idea of the text?",
      options: [
        "Tagging devices increase the amount of lipids monarch butterflies require during flight.",
        "Diverse roadside wildflower strips appear to boost migrating monarchs' energy reserves.",
        "Mowed grass medians force monarch butterflies to fly significantly longer distances each day.",
        "Eastern Ontario has fewer wildflower species than other regions along the migration route."
      ],
      answer: 1,
      explanation: "Tadqiqot yovvoyi gullar ekilgan yo'l yoqalari kapalaklarning lipid (energiya) zaxirasini oshirishini ko'rsatmoqda.",
    },
    {
      id: "rw-m1-9",
      module: 1,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Some historians argue that the rapid spread of mechanical clocks in fourteenth-century European towns immediately replaced task-oriented labor with strict hourly schedules. Historian Clara Lindholm disputes this, noting that municipal ordinances from 1340 to 1420 continued to define agricultural and craft workdays by sunrise, daylight, and church bells rather than clock chimes.",
      text: "Which finding, if true, would most directly support Lindholm's argument?",
      options: [
        "Several cathedral towns installed decorative astronomical clocks during the fifteenth century.",
        "Guild pay records from 1395 still calculated wages by completed garments rather than hours worked.",
        "Town councils spent large sums repairing public clock towers damaged by winter storms.",
        "Clockmakers in northern Italy formed an independent trade guild in 1410."
      ],
      answer: 1,
      explanation: "1395-yildagi ish haqi soatga emas, bajarilgan ish miqdoriga qarab hisoblangani soatlar darhol soatbay tartibni joriy qilmaganini tasdiqlaydi.",
    },
    {
      id: "rw-m1-10",
      module: 1,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Average Leaf Nitrogen (%) by Soil Treatment:\n• Control (No amendment): 1.8%\n• Compost only: 2.3%\n• Biochar only: 1.9%\n• Biochar + Compost: 3.1%\n\nAgronomists tested whether porous charcoal (biochar) improves nutrient retention in sandy soils.",
      text: "Which choice most accurately uses the data to describe the effect of combining biochar with compost?",
      options: [
        "Leaf nitrogen reached 3.1%, higher than with either biochar alone (1.9%) or compost alone (2.3%).",
        "Compost alone doubled leaf nitrogen compared with the control treatment.",
        "Biochar alone produced higher leaf nitrogen than compost alone.",
        "Combining biochar with compost reduced leaf nitrogen below the control level."
      ],
      answer: 0,
      explanation: "Jadvalga ko'ra, Biochar + Compost (3.1%) alohida qo'llangan holatlardan (1.9% va 2.3%) yuqori natija bergan.",
    },
    {
      id: "rw-m1-11",
      module: 1,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "In a study of bilingual toddlers, psychologists measured response times when switching between two sorting rules—first sorting cards by color, then by shape. Bilingual children adapted to the new rule faster than monolingual peers, even though both groups scored identically on vocabulary tests. The researchers conclude that managing two language systems daily strengthens _____.",
      text: "Which choice most logically completes the text?",
      options: [
        "speed of physical hand movement during card games",
        "general cognitive flexibility independent of vocabulary size",
        "the ability to memorize color names earlier than shape names",
        "monolingual children's scores on standardized reading exams"
      ],
      answer: 1,
      explanation: "Lug'at boyligi bir xil bo'lsa-da, qoidani tez o'zgartira olish umumiy kognitiv moslashuvchanlik bilan bog'liq.",
    },
    {
      id: "rw-m1-12",
      module: 1,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Geologists drilling beneath Antarctic ice shelves discovered ancient pollen grains from temperate beech forests in sediment layers dated to 34 million years ago. Because modern Antarctica is almost entirely ice-covered, the presence of these pollen grains indicates that _____.",
      text: "Which choice most logically completes the text?",
      options: [
        "temperate beech trees have adapted to survive beneath thick glacial ice sheets",
        "Antarctica once experienced a much milder climate capable of supporting forest ecosystems",
        "Antarctic sediment layers formed long after the continent froze completely",
        "winds recently blew modern pollen grains from South America to Antarctic bedrock"
      ],
      answer: 1,
      explanation: "34 million yil avvalgi qatlamda mo'tadil iqlim o'rmonlari changi topilishi Antarktida qachonlardir iliqroq bo'lganini bildiradi.",
    },
    {
      id: "rw-m1-13",
      module: 1,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "A literary critic claims that poet Maya Angelou frequently used short, declarative sentences after longer rhythmic stanzas to create moments of emotional stillness and emphasis.",
      text: "Which quotation from an analysis of Angelou's poetry best illustrates the critic's claim?",
      options: [
        "\"Published in 1978, the collection quickly entered university literature syllabi nationwide.\"",
        "\"Throughout her career, Angelou collaborated with composers, actors, and civil rights leaders.\"",
        "\"Angelou's early memoirs chronicle her childhood travels across Arkansas and California.\"",
        "\"After four flowing lines describing restless ocean tides, the stanza ends abruptly with two three-word statements that bring the reader to a halt.\""
      ],
      answer: 3,
      explanation: "Ushbu iqtibos uzun ritmik satrlardan keyin qisqa va keskin gaplar kelishini aniq misol bilan ko'rsatadi.",
    },
    {
      id: "rw-m1-14",
      module: 1,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "City Water Savings (Million Liters/Year) After Leak-Sensor Installation:\n• District A (Old cast-iron pipes): 420\n• District B (Mixed steel/PVC): 215\n• District C (New PVC pipes): 65\n\nEngineers wanted to determine where smart acoustic leak sensors yield the greatest return on investment.",
      text: "Which conclusion is best supported by the data?",
      options: [
        "PVC pipes cannot be monitored by acoustic leak sensors.",
        "District C wasted more water than District A before smart sensors were installed.",
        "District B saved more water than District A and District C combined.",
        "Districts with older pipe infrastructure saved substantially more water after sensor installation than newer districts."
      ],
      answer: 3,
      explanation: "Eski quvurli District A da 420 mln litr tejalgan, yangi PVC quvurli District C da esa 65 mln litr.",
    },
    {
      id: "rw-m1-15",
      module: 1,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Marine biologist Sylvia Earle has spent more than seven thousand hours underwater, leading over a hundred expeditions. Her decades of deep-sea exploration _____ inspired a generation of ocean conservationists.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["is", "was", "have", "has"],
      answer: 2,
      explanation: "Ega ko'plikda: 'decades' ('Her decades of deep-sea exploration'), shuning uchun ko'plikdagi fe'l 'have' kerak.",
    },
    {
      id: "rw-m1-16",
      module: 1,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Built in 1889 for the Exposition Universelle in Paris, the Eiffel Tower was initially intended to stand for only twenty years; _____ its usefulness as a radiotelegraph antenna saved it from demolition.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["therefore,", "however", "however;", "however,"],
      answer: 3,
      explanation: "Nuqtali verguldan keyin keluvchi bog'lovchi ravish ('however') ortidan vergul qo'yiladi va ma'no jihatdan qarama-qarshilik bor.",
    },
    {
      id: "rw-m1-17",
      module: 1,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "When potter Maria Martinez revived the black-on-black ceramic tradition of San Ildefonso Pueblo in the early twentieth century, she polished each vessel with a smooth stone before firing _____ its distinctive matte-and-gloss contrast.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["and creating", "creating it", "to create", "created"],
      answer: 2,
      explanation: "Maqsadni bildirish uchun infinitiv ('to create') grammatik jihatdan to'g'ri va ravon.",
    },
    {
      id: "rw-m1-18",
      module: 1,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "In 2021, researchers analyzing ice cores from Greenland identified volcanic ash particles from an ancient eruption _____ occurred nearly ten thousand miles away in Alaska.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["that", "who", "whom", "where"],
      answer: 0,
      explanation: "Jonsiz narsa/hodisa ('an ancient eruption') uchun nisbiy olmosh 'that' ishlatiladi.",
    },
    {
      id: "rw-m1-19",
      module: 1,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Known for weaving intricate mathematical ratios into her textile sculptures, artist Toshiko Horiuchi MacAdam _____ vibrant nylon playgrounds that invite children to climb inside the artwork.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["knitting", "to knit", "knits", "having knitted"],
      answer: 2,
      explanation: "Gapning asosiy kesimi yetishmayapti; birlikdagi ega ('artist Toshiko Horiuchi MacAdam') uchun 'knits' kerak.",
    },
    {
      id: "rw-m1-20",
      module: 1,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Though the bristlecone pine grows less than a millimeter in trunk diameter during harsh drought years, _____ can survive for nearly five millennia in the White Mountains of California.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["they", "those", "these", "it"],
      answer: 3,
      explanation: "Oldingi qismda birlikdagi 'the bristlecone pine' haqida gap ketmoqda, shuning uchun birlik olmoshi 'it' kerak.",
    },
    {
      id: "rw-m1-21",
      module: 1,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "The library's rare-book room enforces strict climate controls: temperature stays near 18 degrees Celsius, humidity remains steady at 45 percent, and _____ filter out ultraviolet rays.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["glass panels are tinted to", "tinting glass panels", "with tinted glass panels", "tinted glass panels"],
      answer: 3,
      explanation: "Ro'yxatdagi parallel tuzilish: 'temperature stays..., humidity remains..., and [subject] filter...'. 'tinted glass panels' parallel ega bo'ladi.",
    },
    {
      id: "rw-m1-22",
      module: 1,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "Many desert beetles harvest morning fog by angling their textured wing covers into coastal winds. _____ engineers have designed mesh water collectors patterned after the beetles' microscopic bumps to capture drinking water in arid villages.",
      text: "Which choice completes the text with the most logical transition?",
      options: ["Earlier in the decade,", "Regardless of this finding,", "By contrast,", "Inspired by this mechanism,"],
      answer: 3,
      explanation: "Muhandislar qo'ng'iz mexanizmidan ilhomlanib ('Inspired by this mechanism,') shunga o'xshash tizim yaratishgan.",
    },
    {
      id: "rw-m1-23",
      module: 1,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "Solar panels convert sunlight directly into electricity with zero moving parts. _____ concentrated solar power plants use mirrors to focus sunlight onto fluid-filled tubes that drive steam turbines.",
      text: "Which choice completes the text with the most logical transition?",
      options: ["By contrast,", "Similarly,", "Consequently,", "For instance,"],
      answer: 0,
      explanation: "Ikki xil quyosh texnologiyasi o'zaro solishtirilib, farqi ko'rsatilmoqda ('By contrast,').",
    },
    {
      id: "rw-m1-24",
      module: 1,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "Soil microbes break down fallen leaves into nutrients that tree roots can absorb. Without this underground decomposition cycle, forest soils would rapidly lose fertility; _____ mature trees depend heavily on microscopic fungi and bacteria.",
      text: "Which choice completes the text with the most logical transition?",
      options: ["for example,", "meanwhile,", "thus,", "nonetheless,"],
      answer: 2,
      explanation: "Ikkinchi qism birinchi gapning mantiqiy natijasini bildiradi ('thus,').",
    },
    {
      id: "rw-m1-25",
      module: 1,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "While researching the Samarkand paper mills of the eighth century, a student has taken the following notes:\n• Papermakers in Samarkand used linen and hemp fibers rather than papyrus.\n• The resulting sheets were smoother and more durable than parchment.\n• Merchants carried Samarkand paper across Eurasia along Silk Road routes.\n• Widespread availability of durable paper lowered the cost of copying books.",
      text: "The student wants to emphasize how Samarkand paper affected book production. Which choice most effectively uses relevant information from the notes?",
      options: [
        "Parchment was less smooth than paper produced from hemp fibers.",
        "Merchants traveled along Silk Road routes across Eurasia carrying goods from Samarkand.",
        "Samarkand papermakers preferred linen and hemp fibers over papyrus in the eighth century.",
        "Because Samarkand's linen-and-hemp paper was durable and widely traded, it made copying books significantly less expensive."
      ],
      answer: 3,
      explanation: "Savol Samarqand qog'ozining kitob ko'chirishga (book production) ta'sirini ta'kidlashni so'ragan.",
    },
    {
      id: "rw-m1-26",
      module: 1,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "While researching geothermal energy in Iceland, a student has taken the following notes:\n• Nearly 90 percent of Icelandic homes are heated using geothermal water.\n• Deep boreholes tap naturally heated subterranean reservoirs.\n• Using geothermal heat avoids burning imported fossil fuels during winter.\n• The Hellisheidi plant also generates electricity from geothermal steam.",
      text: "The student wants to highlight an environmental and economic benefit of geothermal heating in Iceland. Which choice most effectively uses relevant information from the notes?",
      options: [
        "By heating nearly 90 percent of its homes with underground geothermal water, Iceland reduces its reliance on imported fossil fuels.",
        "Deep boreholes reach water reservoirs located beneath Iceland's surface.",
        "The Hellisheidi plant uses subterranean steam reservoirs in Iceland.",
        "Winters in Iceland require indoor heating systems in most residential buildings."
      ],
      answer: 0,
      explanation: "Geotermal suv bilan uylarning 90 foizini isitish haqidagi variant ekologik va iqtisodiy foydani (import qilinadigan yoqilg'idan voz kechishni) hamda 90 foiz qamrovni birga ko'rsatadi.",
    },
    {
      id: "rw-m1-27",
      module: 1,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "While researching satellite navigation, a student has taken the following notes:\n• GPS satellites carry atomic clocks accurate to within billionths of a second.\n• According to Einstein's theory of relativity, gravity weakens slightly at high orbital altitudes.\n• Consequently, satellite clocks run roughly 38 microseconds faster per day than clocks on Earth.\n• Engineers adjust satellite clock frequencies before launch to prevent positioning errors.",
      text: "The student wants to explain why engineers adjust GPS satellite clocks before launch. Which choice most effectively uses relevant information from the notes?",
      options: [
        "GPS satellites contain atomic clocks that measure time to within billionths of a second.",
        "Because weaker gravity in orbit makes satellite clocks run about 38 microseconds faster daily, engineers adjust them beforehand to keep GPS positions accurate.",
        "Albert Einstein formulated the theory of relativity long before GPS satellites launched.",
        "Clocks on Earth experience stronger gravitational pull than clocks in deep space."
      ],
      answer: 1,
      explanation: "Orbitadagi zaif gravitatsiya soatlarni kuniga 38 mikrosekund tezlashtirishi va xatolarni oldini olish uchun ularni oldindan sozlash sababini tushuntiruvchi variant aynan shu.",
    },

    // ================= MODULE 2 (Questions 28-54) =================
    {
      id: "rw-m2-1",
      module: 2,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Although playwright Lorraine Hansberry's early drafts of 'A Raisin in the Sun' contained sprawling subplots spanning multiple neighborhoods, her final script _____ the action within a single modest apartment, heightening the emotional tension among family members.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["compressed", "dispersed", "parodied", "postponed"],
      answer: 0,
      explanation: "Keng tarqalgan syujetlar o'rniga yakuniy ssenariyda voqea bitta kichik kvartiraga siqib/jamlab ('compressed') berilgan.",
    },
    {
      id: "rw-m2-2",
      module: 2,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Botanists once assumed that alpine cushion plants grow slowly solely because freezing winds stunt their shoots. Field experiments show, however, that this compact form is not a passive consequence of damage but an active adaptation that traps heat—a finding that _____ earlier assumptions.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["defers", "corroborates", "mirrors", "overturns"],
      answer: 3,
      explanation: "Oldingi taxminlar noto'g'ri ekanini ko'rsatuvchi yangi dalil ularni ag'daradi/rad etadi ('overturns').",
    },
    {
      id: "rw-m2-3",
      module: 2,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Some commentators feared that open-access digital archives would diminish visits to physical museums. Instead, curatorial surveys indicate that online high-resolution catalogs whet visitors' curiosity, making virtual browsing _____ rather than a rival to in-person attendance.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["an imitation of", "a substitute for", "a barrier against", "a catalyst for"],
      answer: 3,
      explanation: "Onlayn kataloglar tashrif buyuruvchilarda qiziqish uyg'otib, jonli tashrifga turtki ('a catalyst for') bo'lmoqda.",
    },
    {
      id: "rw-m2-4",
      module: 2,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Unlike sensationalized travelogues that exaggerated desert hazards to thrill readers, surveyor Gertrude Bell's letters remained remarkably _____: she recorded camel rations, well depths, and tribal treaties with dry precision.",
      text: "Which choice completes the text with the most logical and precise word or phrase?",
      options: ["ambiguous", "melodramatic", "matter-of-fact", "ornate"],
      answer: 2,
      explanation: "Mubolag'ali sayohatnomalardan farqli ravishda uning xatlari aniq, vazmin va faktlarga asoslangan ('matter-of-fact') edi.",
    },
    {
      id: "rw-m2-5",
      module: 2,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "For decades, paleoanthropologists relied mainly on fossilized jawbones to infer early hominins' diets. Recently, chemists began analyzing calcium isotopes preserved in tooth enamel alongside microscopic wear scratches. While scratches reflect only the final weeks of an individual's life, isotope ratios record years of dietary habits, offering a far longer timeline.",
      text: "Which choice best describes the overall structure of the text?",
      options: [
        "It criticizes chemists for ignoring archaeological field excavations.",
        "It argues that fossilized jawbones are too fragile to be examined in modern chemistry laboratories.",
        "It notes a traditional research method, introduces a newer dual-method approach, and contrasts the timescales captured by each newer technique.",
        "It proves that early hominins ate mostly plant roots rather than meat."
      ],
      answer: 2,
      explanation: "Matn eski usulni aytadi, keyin yangi ikki usulni tanishtiradi va ularning vaqt qamrovi (haftalar vs yillar) farqini taqqoslaydi.",
    },
    {
      id: "rw-m2-6",
      module: 2,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "The following text is from a 1920 essay on architectural acoustics.\nA concert hall cannot be judged by blueprints alone; timber ages, plaster cures, and even the woolen coats of an audience alter reverberation. Until an orchestra plays to a full house, the room's true voice remains an unanswered question.",
      text: "As used in the text, what does the phrase 'true voice' most nearly mean?",
      options: [
        "Cost of importing timber for the stage floor",
        "Actual acoustic character during a live performance",
        "Political message conveyed by the orchestra's conductor",
        "Visual harmony between the hall's exterior and interior"
      ],
      answer: 1,
      explanation: "Kontekstda 'true voice' zalning jonli ijro vaqtidagi haqiqiy akustik xususiyatini anglatadi.",
    },
    {
      id: "rw-m2-7",
      module: 2,
      domain: "Craft and Structure",
      key: "craft",
      passage:
        "Text 1: Agronomist Luis Ortega argues that vertical indoor farms will soon replace conventional leafy-green agriculture near megacities because hydroponic towers use 95 percent less water and operate year-round without pesticides.\nText 2: Agricultural economist Hannah Brooks acknowledges the water savings of vertical farms but points out that artificial LED lighting consumes immense electricity, keeping indoor lettuce far costlier than field-grown produce whenever regional grid power relies on fossil fuels.",
      text: "Based on the texts, what do Ortega and Brooks agree on regarding vertical indoor farms?",
      options: [
        "They achieve significant reductions in water consumption compared with traditional farming.",
        "They have completely eliminated conventional agriculture around megacities.",
        "They consume minimal electricity when equipped with LED lighting.",
        "They already sell leafy greens at lower retail prices than outdoor farms."
      ],
      answer: 0,
      explanation: "Ortega ham, Brooks ham vertikal fermalar suvni sezilarli darajada tejashini tan oladi.",
    },
    {
      id: "rw-m2-8",
      module: 2,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Neuroscientists monitored sleep cycles in octopuses and observed two distinct phases: a quiet pale state and brief 60-second active bouts during which the animals' skin flashed vivid patterns and their eyes twitched. Because active sleep appeared even in isolated tanks free from predators or prey, researchers suggest it serves an internal neurological function rather than immediate camouflage.",
      text: "Which choice best states the main idea of the text?",
      options: [
        "Color changes in sleeping octopuses last longer than those in awake octopuses.",
        "Active color-changing sleep in octopuses likely supports internal brain processes rather than camouflage.",
        "Octopuses sleep only when predators are absent from their immediate environment.",
        "Isolated laboratory tanks prevent octopuses from entering quiet sleep."
      ],
      answer: 1,
      explanation: "Yirtqichsiz muhitda ham rang o'zgarishi kuzatilgani bu holat niqoblanish emas, ichki nevrologik vazifa uchun ekanini ko'rsatadi.",
    },
    {
      id: "rw-m2-9",
      module: 2,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Researchers hypothesized that urban streetlights suppress nocturnal pollination by confusing hawkmoths. In a two-summer field trial, meadows lit by amber-filtered LEDs experienced a 62 percent drop in nocturnal moth visits compared with dark control meadows, resulting in 13 percent fewer fruits set on native campion flowers.",
      text: "Which finding, if observed in a follow-up study, would best clarify whether moths compensate during daytime hours?",
      options: [
        "Comparing total fruit production in meadows where daytime bees had access to the flowers versus meadows covered during the day",
        "Measuring the electrical wattage consumed by amber-filtered LEDs versus standard streetlamps",
        "Recording the color preferences of migratory birds passing over the lit meadows",
        "Counting how many hawkmoths reside in forested areas twenty miles away from the city"
      ],
      answer: 0,
      explanation: "Kunduzgi changlatuvchilarga (arilar) kirish imkoniyati bor va yo'q o'tloqlarni solishtirish kunduzgi kompensatsiyani aniqlaydi.",
    },
    {
      id: "rw-m2-10",
      module: 2,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Share of Household Electricity Used by Heating vs. Cooling (2023 Survey):\n• Region North: Heating 52% | Cooling 8%\n• Region Central: Heating 34% | Cooling 22%\n• Region South: Heating 14% | Cooling 44%\n\nPolicy analysts compared regional grid peak loads across seasons.",
      text: "Which statement is directly supported by the survey data?",
      options: [
        "Combined heating and cooling account for less than half of electricity in Region North.",
        "Heating accounts for a larger share of household electricity in Region North than cooling does in Region South.",
        "Region South uses no electricity for household heating.",
        "Region Central uses more electricity for cooling than for heating."
      ],
      answer: 1,
      explanation: "Region North da isitish 52%, Region South da sovutish 44% — demak 52% > 44%.",
    },
    {
      id: "rw-m2-11",
      module: 2,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "In medieval Central Asia, astronomical tables known as 'zij' combined trigonometric calculations with centuries of naked-eye planetary observations. When Ulugh Beg's observatory in Samarkand recalculated the length of the sidereal year in 1437, its measurement differed from modern atomic-clock values by barely one minute—achieved without a single telescope. This accuracy demonstrates that _____.",
      text: "Which choice most logically completes the text?",
      options: [
        "trigonometric tables were rarely consulted outside European universities before 1600",
        "modern atomic clocks are less reliable for measuring planetary orbits than naked-eye sightings",
        "fifteenth-century astronomers in Samarkand secretly possessed glass refracting telescopes",
        "large-scale precision masonry instruments and sustained observation could yield remarkably exact astronomical data"
      ],
      answer: 3,
      explanation: "Teleskopsiz bunday aniqlikka erishilgani yirik va aniq astronomik qurilmalar hamda uzoq kuzatuvlar kuchini ko'rsatadi.",
    },
    {
      id: "rw-m2-12",
      module: 2,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Economist Priya Nair examined public library circulation after cities eliminated overdue fines. Rather than seeing borrowed books vanish, libraries reported a 14 percent rise in returned overdue items and a surge in new youth memberships. Nair concludes that punitive late fees had primarily _____.",
      text: "Which choice most logically completes the text?",
      options: [
        "deterred patrons with overdue books from coming back to the library at all",
        "forced libraries to purchase fewer digital audiobooks each quarter",
        "increased the speed at which adult patrons read historical novels",
        "prevented librarians from cataloging donated paperback collections"
      ],
      answer: 0,
      explanation: "Jarimalar bekor qilingach kechikkan kitoblar qaytishi va yangi a'zolar ko'paygani — jarimalar odamlarni kutubxonadan uzoqlashtirib kelganini bildiradi.",
    },
    {
      id: "rw-m2-13",
      module: 2,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "A marine ecologist proposes that sea otters indirectly protect coastal kelp forests from overgrazing by keeping sea urchin populations in check.",
      text: "Which observation from Pacific coastal waters most strongly supports the ecologist's hypothesis?",
      options: [
        "Commercial fishermen harvest more salmon in northern waters than in southern estuaries.",
        "In bays where sea otter numbers rebounded after hunting bans, sea urchin density fell sharply and kelp canopy area tripled within five years.",
        "Sea otters spend several hours daily grooming their dense waterproof fur.",
        "Kelp fronds grow fastest during summer months when coastal upwelling delivers cold nutrients."
      ],
      answer: 1,
      explanation: "Dengiz qunduzlari ko'payganda dengiz kirpilari kamayib, kelp o'rmonlari uch baravar oshgani gipotezani to'g'ridan-to'g'ri tasdiqlaydi.",
    },
    {
      id: "rw-m2-14",
      module: 2,
      domain: "Information and Ideas",
      key: "info",
      passage:
        "Battery Cost per Kilowatt-Hour (USD) & Global EV Adoption:\n• 2014: $590/kWh · 0.3M EVs sold\n• 2018: $185/kWh · 2.1M EVs sold\n• 2022: $151/kWh · 10.5M EVs sold\n• 2024: $115/kWh · 17.1M EVs sold",
      text: "Which choice best describes the relationship shown in the data?",
      options: [
        "Between 2018 and 2022, battery costs dropped by more than $200 per kilowatt-hour.",
        "Global electric vehicle sales rose fastest during years when battery prices increased.",
        "As battery costs declined from $590 to $115 per kilowatt-hour, global electric vehicle sales grew more than fiftyfold.",
        "By 2024, battery prices had fallen to less than one-tenth of their 2014 level."
      ],
      answer: 2,
      explanation: "Batareya narxi $590 dan $115 ga tushishi bilan EV sotuvi 0.3M dan 17.1M ga (57 baravar) oshgan.",
    },
    {
      id: "rw-m2-15",
      module: 2,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Neither the lead archaeologist nor her graduate assistants _____ able to decipher the eroded inscription until high-contrast 3D laser scans revealed the faint letters.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["were", "was", "has been", "is"],
      answer: 0,
      explanation: "'Neither A nor B' konstruksiyasida fe'l yaqinroq turgan egaga ('graduate assistants' — ko'plik, o'tgan zamon 'revealed') moslashadi: 'were'.",
    },
    {
      id: "rw-m2-16",
      module: 2,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Developed by computer scientist Grace Hopper and her team in the 1950s, the first compiler translated human-readable English words into machine _____ laying the groundwork for modern programming languages.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["code", "code,", "code;", "code:"],
      answer: 1,
      explanation: "Partisip ibora ('laying the groundwork...') asosiy gapdan vergul bilan ajratiladi: 'code,'.",
    },
    {
      id: "rw-m2-17",
      module: 2,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Each of the solar arrays mounted on the research station's roof _____ equipped with a dust sensor that alerts engineers when cleaning is needed.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["is", "are", "were", "have been"],
      answer: 0,
      explanation: "Ega 'Each' har doim birlikda bo'ladi, shuning uchun birlikdagi fe'l 'is' ishlatiladi.",
    },
    {
      id: "rw-m2-18",
      module: 2,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Architect Balkrishna Doshi designed low-cost housing complexes in Indore that incorporate shaded courtyards and natural ventilation; _____ residents enjoy cooler interiors without expensive air conditioning.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["despite this,", "as a result;", "as a result", "as a result,"],
      answer: 3,
      explanation: "Nuqtali verguldan keyin keluvchi natija iborasi ('as a result,') vergul bilan ajratiladi.",
    },
    {
      id: "rw-m2-19",
      module: 2,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Stretching more than 1,400 miles along Australia's northeastern coast, the Great Barrier Reef—the world's largest coral reef _____ visible even from low Earth orbit.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["system is", "system, is", "system—is", "system—are"],
      answer: 2,
      explanation: "Tire ('—') bilan boshlangan qo'shimcha izoh tire ('—') bilan yopilishi kerak, ega birlikda ('Reef') bo'lgani uchun 'is' keladi.",
    },
    {
      id: "rw-m2-20",
      module: 2,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "During the annual bird count, volunteers recorded forty-two distinct warbler species in the reserve, _____ impressed ornithologists tracking habitat restoration.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["what", "a figure that", "which it", "that"],
      answer: 1,
      explanation: "Oldingi butun faktga ishora qilish uchun apozitiv ibora 'a figure that' grammatik jihatdan aniq va comma splice dan saqlaydi.",
    },
    {
      id: "rw-m2-21",
      module: 2,
      domain: "Standard English Conventions",
      key: "conventions",
      passage:
        "Before submitting her dissertation on Silk Road ceramics, historian Dilnoza Karimova verified every archival citation, checked all museum catalog numbers, and _____ three translated inscriptions.",
      text: "Which choice completes the text so that it conforms to the conventions of Standard English?",
      options: ["reexamining", "to reexamine", "reexamined", "she reexamined"],
      answer: 2,
      explanation: "Parallel o'tgan zamon fe'llari: 'verified..., checked..., and reexamined...'.",
    },
    {
      id: "rw-m2-22",
      module: 2,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "Traditional concrete production emits large quantities of carbon dioxide when limestone is heated in kilns. _____ researchers have formulated an alternative binder using industrial slag that cures at room temperature and cuts emissions by nearly half.",
      text: "Which choice completes the text with the most logical transition?",
      options: ["Admittedly,", "In other words,", "To address this problem,", "For instance,"],
      answer: 2,
      explanation: "Muammo (katta CO2 chiqindisi) aytilgandan so'ng unga yechim ('To address this problem,') keltirilmoqda.",
    },
    {
      id: "rw-m2-23",
      module: 2,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "Most violins made in Cremona during the 1700s were varnished with pine resin and linseed oil. _____ chemical analysis of a 1715 Stradivarius revealed trace mineral salts likely applied to preserve the spruce wood against fungi.",
      text: "Which choice completes the text with the most logical transition?",
      options: ["Otherwise,", "In contrast,", "Additionally,", "Consequently,"],
      answer: 2,
      explanation: "Asosiy lak qatlamiga qo'shimcha ravishda mineral tuzlar ham topilgani ('Additionally,') aytilmoqda.",
    },
    {
      id: "rw-m2-24",
      module: 2,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "Public transit passes seem expensive upfront for low-income commuters who pay monthly fares in one lump sum. _____ several cities introduced fare-capping smartcards that charge per ride and automatically stop billing once riders reach the monthly pass total.",
      text: "Which choice completes the text with the most logical transition?",
      options: ["Specifically,", "Accordingly,", "Meanwhile,", "Nevertheless,"],
      answer: 1,
      explanation: "Birinchi gapdagi muammoga javoban shaharlar shunga mos tizim joriy qilgan ('Accordingly,').",
    },
    {
      id: "rw-m2-25",
      module: 2,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "While researching seagrass meadows, a student has taken the following notes:\n• Seagrass meadows cover less than 0.2 percent of the ocean floor.\n• Despite their small area, they store roughly 10 percent of all carbon buried in marine sediments each year.\n• Dense seagrass roots trap organic debris and slow coastal erosion.\n• Warming waters and boat anchors threaten meadow habitats.",
      text: "The student wants to emphasize the disproportionately large role seagrass plays in carbon storage. Which choice most effectively uses relevant information from the notes?",
      options: [
        "Boat anchors and rising sea temperatures pose serious threats to seagrass meadows.",
        "Seagrass roots help reduce coastal erosion by trapping organic debris.",
        "Although seagrass covers under 0.2 percent of the ocean floor, it accounts for roughly 10 percent of annual marine sediment carbon storage.",
        "Marine sediments store carbon beneath oceans across the entire globe."
      ],
      answer: 2,
      explanation: "Kichik maydon (0.2%) va katta uglerod saqlash ulushi (10%) o'rtasidagi nomutanosiblikni ta'kidlaydi.",
    },
    {
      id: "rw-m2-26",
      module: 2,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "While researching silent-film composer Florence Price, a student has taken the following notes:\n• Florence Price became the first Black woman to have a symphony performed by a major US orchestra in 1933.\n• Her Symphony No. 1 blended classical European forms with spirituals and Juba dance rhythms.\n• Hundreds of her manuscripts were rediscovered in an abandoned Illinois house in 2009.\n• Major orchestras have recently recorded these newly recovered works.",
      text: "The student wants to introduce Florence Price's musical style and explain why her work has experienced a recent revival. Which choice most effectively uses relevant information from the notes?",
      options: [
        "Known for blending classical symphony forms with spirituals and Juba rhythms, Florence Price's music has surged back into concert halls following the 2009 rediscovery of hundreds of lost manuscripts.",
        "Modern orchestras frequently record symphonies composed in the early twentieth century.",
        "Hundreds of musical manuscripts were stored inside an abandoned house in Illinois until 2009.",
        "In 1933, a major US orchestra performed Florence Price's Symphony No. 1 for the first time."
      ],
      answer: 0,
      explanation: "Uslubi (klassika + spiritual/Juba) va yaqindagi qayta tiklanish sababi (2009-yilgi qo'lyozmalar) birga berilgan.",
    },
    {
      id: "rw-m2-27",
      module: 2,
      domain: "Expression of Ideas",
      key: "expression",
      passage:
        "While researching urban heat islands, a student has taken the following notes:\n• Dark asphalt streets absorb up to 90 percent of incoming solar radiation.\n• Light-colored reflective coatings applied to streets can lower surface temperatures by 6 to 10 degrees Celsius.\n• Phoenix tested reflective pavement across 36 miles of residential roads.\n• Residents reported cooler evening sidewalks without increased glare.",
      text: "The student wants to present evidence from Phoenix that supports using reflective street coatings. Which choice most effectively uses relevant information from the notes?",
      options: [
        "Dark asphalt roads absorb up to 90 percent of solar radiation during sunny afternoons.",
        "When Phoenix coated 36 miles of residential roads with reflective pavement, surface temperatures cooled and residents noticed cooler evening sidewalks without added glare.",
        "Phoenix is located in a desert climate with high summer temperatures.",
        "Urban heat islands occur when cities contain dense concentrations of pavement and rooftops."
      ],
      answer: 1,
      explanation: "Phoenix tajribasidagi aniq dalil va natijani ko'rsatadi.",
    },
  ];

  // 16 Digital SAT Math Diagnostic Questions (4 domains x 4 questions)
  const mathDiagnostic = [
    // Algebra (4)
    {
      domain: "Algebra",
      key: "algebra",
      text: "3x − 7 = 20 bo‘lsa, x ning qiymati nechaga teng?",
      support: "Tenglamani yeching va eng mos javobni tanlang.",
      options: ["7", "8", "9", "11"],
      answer: 2,
      explanation: "3x = 27, demak x = 9.",
    },
    {
      domain: "Algebra",
      key: "algebra",
      text: "2(x + 4) = 3x − 1 tenglamada x nechaga teng?",
      support: "Qavsni oching, so‘ng x li hadlarni bir tomonga o‘tkazing.",
      options: ["7", "8", "9", "10"],
      answer: 2,
      explanation: "2x + 8 = 3x − 1 => x = 9.",
    },
    {
      domain: "Algebra",
      key: "algebra",
      text: "y = 4x + 5 to‘g‘ri chiziqqa parallel bo‘lgan va (2, 11) nuqtadan o‘tadigan chiziq tenglamasini toping.",
      support: "Parallel chiziqlarning burchak koeffitsiyenti (slope) bir xil bo‘ladi.",
      options: ["y = 4x + 3", "y = 4x − 3", "y = −4x + 19", "y = 0.25x + 10.5"],
      answer: 0,
      explanation: "Slope m = 4. 11 = 4(2) + b => b = 3. Demak y = 4x + 3.",
    },
    {
      domain: "Algebra",
      key: "algebra",
      text: "Tenglamalar sistemasini yeching: 2x + y = 14 va x − y = 4. 3x nechaga teng?",
      support: "Ikkala tenglamani hadlab qo‘shib ko‘ring.",
      options: ["6", "12", "18", "24"],
      answer: 2,
      explanation: "(2x + y) + (x − y) = 14 + 4 => 3x = 18.",
    },

    // Advanced Math (4)
    {
      domain: "Advanced Math",
      key: "advanced",
      text: "f(x) = x² − 4x + 3. f(5) ning qiymati nechaga teng?",
      support: "x o‘rniga 5 ni qo‘yib, ifodani soddalashtiring.",
      options: ["3", "8", "12", "18"],
      answer: 1,
      explanation: "f(5) = 25 − 20 + 3 = 8.",
    },
    {
      domain: "Advanced Math",
      key: "advanced",
      text: "x² − 5x + 6 = 0 tenglamaning ildizlari qaysi?",
      support: "Kvadrat ifodani ikkita ko‘paytuvchiga ajrating.",
      options: ["1 va 6", "2 va 3", "−2 va −3", "1 va 5"],
      answer: 1,
      explanation: "(x − 2)(x − 3) = 0, demak x = 2 va x = 3.",
    },
    {
      domain: "Advanced Math",
      key: "advanced",
      text: "2^(3x − 1) = 32 bo‘lsa, x ning qiymatini toping.",
      support: "32 ni 2 ning darajasi ko‘rinishida yozing.",
      options: ["1", "2", "3", "4"],
      answer: 1,
      explanation: "32 = 2^5. 3x − 1 = 5 => 3x = 6 => x = 2.",
    },
    {
      domain: "Advanced Math",
      key: "advanced",
      text: "g(x) = 3(x − 4)² + 7 parabolaning eng kichik qiymati nechaga teng?",
      support: "Vertex shaklida berilgan kvadrat funksiyani tahlil qiling.",
      options: ["3", "4", "7", "19"],
      answer: 2,
      explanation: "(x − 4)² ≥ 0 bo‘lgani uchun eng kichik qiymat x = 4 da 7 ga teng.",
    },

    // Problem-Solving & Data Analysis (4)
    {
      domain: "Problem-Solving & Data Analysis",
      key: "data",
      text: "Bir mahsulot narxi avval 20% oshirildi, so‘ng yangi narxdan 20% chegirma berildi. Yakuniy narx dastlabkisiga nisbatan qanday o‘zgardi?",
      support: "Dastlabki narxni 100 deb olib hisoblang.",
      options: ["O‘zgarmadi", "4% kamaydi", "4% oshdi", "10% kamaydi"],
      answer: 1,
      explanation: "100 × 1.20 = 120; 120 × 0.80 = 96. Demak 4% kamaydi.",
    },
    {
      domain: "Problem-Solving & Data Analysis",
      key: "data",
      text: "5 ta sonning o‘rta arifmetigi 18 ga teng. Agar 6-son qo‘shilganda o‘rta arifmetik 20 bo‘lsa, 6-son nechaga teng?",
      support: "Avval 5 ta son yig‘indisini, keyin 6 ta son yig‘indisini toping.",
      options: ["20", "24", "28", "30"],
      answer: 3,
      explanation: "5×18 = 90; 6×20 = 120. 6-son = 120 − 90 = 30.",
    },
    {
      domain: "Problem-Solving & Data Analysis",
      key: "data",
      text: "Xaritada 2 cm masofa haqiqiy 15 km ni bildiradi. Ikki shahar orasidagi masofa xaritada 7 cm bo‘lsa, haqiqiy masofa necha km?",
      support: "Proporsiya tuzing.",
      options: ["45 km", "50 km", "52.5 km", "60 km"],
      answer: 2,
      explanation: "(7 / 2) × 15 = 3.5 × 15 = 52.5 km.",
    },
    {
      domain: "Problem-Solving & Data Analysis",
      key: "data",
      text: "Qutida 4 ta yashil, 5 ta ko‘k va 3 ta oq shar bor. Tasodifiy bitta shar olinsa, uning yashil bo‘lish ehtimoli nechaga teng?",
      support: "Yashil sharlar sonini jami sharlar soniga bo‘ling.",
      options: ["1/4", "1/3", "5/12", "4/9"],
      answer: 1,
      explanation: "Jami 4 + 5 + 3 = 12 shar. 4/12 = 1/3.",
    },

    // Geometry & Trigonometry (4)
    {
      domain: "Geometry & Trigonometry",
      key: "geometry",
      text: "Radiusi 6 bo‘lgan aylananing yuzi qaysi ifoda bilan beriladi?",
      support: "Aylana yuzi formulasidan foydalaning: S = πr².",
      options: ["6π", "12π", "24π", "36π"],
      answer: 3,
      explanation: "S = π × 6² = 36π.",
    },
    {
      domain: "Geometry & Trigonometry",
      key: "geometry",
      text: "To‘g‘ri burchakli uchburchakning katetlari 5 va 12 ga teng. Gipotenuzaning uzunligini toping.",
      support: "Pifagor teoremasini qo‘llang.",
      options: ["13", "15", "17", "19"],
      answer: 0,
      explanation: "√(5² + 12²) = √(25 + 144) = √169 = 13.",
    },
    {
      domain: "Geometry & Trigonometry",
      key: "geometry",
      text: "Uchburchakning burchaklari 2 : 3 : 4 nisbatda. Eng katta burchak necha gradus?",
      support: "Uchburchak ichki burchaklari yig‘indisi 180° ga teng.",
      options: ["60°", "72°", "80°", "90°"],
      answer: 2,
      explanation: "2k + 3k + 4k = 180° => 9k = 180° => k = 20°. Eng kattasi 4×20° = 80°.",
    },
    {
      domain: "Geometry & Trigonometry",
      key: "geometry",
      text: "sin(x) = 3/5 va x o‘tkir burchak bo‘lsa, cos(x) ning qiymati nechaga teng?",
      support: "sin²(x) + cos²(x) = 1 ayniyatdan foydalaning.",
      options: ["2/5", "3/4", "4/5", "5/4"],
      answer: 2,
      explanation: "cos(x) = √(1 − 9/25) = √(16/25) = 4/5.",
    },
  ];

  // Daily 5-question mini quiz
  const dailyQuizzes = [
    {
      text: "3(x − 2) = 15 bo‘lsa, x ning qiymati nechaga teng?",
      options: ["3", "5", "7", "9"],
      answer: 2,
      explanation: "x − 2 = 5 => x = 7.",
    },
    {
      text: "Matnda muallif bir fikrga qarama-qarshi dalil keltirmoqchi bo‘lsa, qaysi transition eng mos?",
      options: ["Therefore", "However", "Similarly", "For instance"],
      answer: 1,
      explanation: "'However' qarama-qarshi fikrni bog‘lash uchun ishlatiladi.",
    },
    {
      text: "Agar f(x) = 2x² − 1 bo‘lsa, f(3) nechaga teng?",
      options: ["11", "17", "18", "35"],
      answer: 1,
      explanation: "2 × 3² − 1 = 18 − 1 = 17.",
    },
    {
      text: "'Neither the teacher nor the students _____ ready.' Bo‘sh o‘ringa qaysi so‘z mos?",
      options: ["was", "is", "were", "has been"],
      answer: 2,
      explanation: "'nor' dan keyingi ega ('students') ko‘plikda bo‘lgani uchun 'were' keladi.",
    },
    {
      text: "To‘g‘ri burchakli to‘rtburchakning eni 6, bo‘yi 8 bo‘lsa, diagonali nechaga teng?",
      options: ["10", "12", "14", "48"],
      answer: 0,
      explanation: "√(6² + 8²) = √100 = 10.",
    },
  ];

  // Default SAT Vocabulary Queue
  const defaultVocab = [
    {
      word: "substantiate",
      pron: "/səbˈstan(t)SHēˌāt/ · verb",
      meaning: "Dalil yoki fakt bilan tasdiqlamoq.",
      example: "“The author uses data to substantiate the central claim.”",
    },
    {
      word: "ambiguous",
      pron: "/amˈbiɡyo͞oəs/ · adj",
      meaning: "Ikki ma’noli, noaniq.",
      example: "“The treaty's ambiguous wording led to competing interpretations.”",
    },
    {
      word: "concede",
      pron: "/kənˈsēd/ · verb",
      meaning: "Qarshi dalilni tan olmoq, yon bermoq.",
      example: "“While the critic concedes that the plot moves slowly, she praises the prose.”",
    },
    {
      word: "empirical",
      pron: "/əmˈpirik(ə)l/ · adj",
      meaning: "Kuzatuv va tajribaga asoslangan.",
      example: "“The researchers provided empirical evidence from three field trials.”",
    },
    {
      word: "corroborate",
      pron: "/kəˈräbəˌrāt/ · verb",
      meaning: "Qo‘shimcha dalil bilan quvvatlamoq.",
      example: "“New ice-core samples corroborate the earlier climate timeline.”",
    },
    {
      word: "mitigate",
      pron: "/ˈmidəˌɡāt/ · verb",
      meaning: "Zararni yumshatmoq, kamaytirmoq.",
      example: "“Coastal wetlands help mitigate storm-surge flooding.”",
    },
  ];

  window.CompuQuestions = {
    englishMock,
    mathDiagnostic,
    dailyQuizzes,
    defaultVocab,
  };
})();
