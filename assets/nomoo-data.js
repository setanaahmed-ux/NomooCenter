/* ==========================================================
   NOMOO · Super Intelligence — shared data & helpers
   Edit CONFIG below before going live.
   ========================================================== */
window.NOMOO = (function () {
  const CONFIG = {
    // WhatsApp number in international format, digits only (no + or spaces)
    whatsapp: '971565001828',
    // Monthly SETANA magazine PDF (put the file in /assets and point here)
    magazineUrl: 'assets/setana-magazine.pdf',
    magazineIssue: { ar: 'عدد ديسمبر ٢٠٢٦', en: 'December 2026 issue' },
    platformUrl: 'nomoo-platform.html',
    landingUrl: 'nomoo-landing.html',
    // Price shown on the route page. Set to null to show "ask on WhatsApp".
    price: { ar: '١٠ دولار شهريًا', en: '$10 / month' },
    // Monthly price in USD, used by the admin page to estimate monthly income.
    priceUSD: 10,
    // Public address of the site (used in the login link the admin page sends on WhatsApp).
    siteUrl: 'https://nomoocenter.com',
    // Firebase web config — Firebase console → Project settings → Your apps → Web app → Config.
    // While apiKey is empty, the platform runs in local demo mode (any login works, data stays in this browser).
    firebase: {
      apiKey: 'AIzaSyBYsyAO_EswnCafsaDvCN9nmQnaNb3eAjk',
      authDomain: 'nomoo-center-c3f77.firebaseapp.com',
      projectId: 'nomoo-center-c3f77',
      storageBucket: 'nomoo-center-c3f77.firebasestorage.app',
      messagingSenderId: '34643249808',
      appId: '1:34643249808:web:3282f1a1e23d27360a6615',
    },
    // Group chat: uses Firebase automatically when configured above; otherwise local demo.
    chat: { provider: 'auto' },
    routeDays: 45,
    lessonMinutes: 20,
  };

  /* ---------- Icons (24px grid, 1.9 stroke, rounded) ---------- */
  const P = {
    owner: 'M4 10v10h16V10M3 7l2-4h14l2 4v1a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 20v-5h4v5',
    aspiring: 'M12 21v-8M12 13c0-4.5 3-7 8-7 0 4.5-3 7-8 7zM12 15.5c0-3.5-2.4-6-6.5-6 0 3.5 2.4 6 6.5 6zM4 21h16',
    mother: 'M6 7.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 21v-1.5A6 6 0 0 1 9 13.5a6 6 0 0 1 6 6V21M15.5 11a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0M15.8 15.6A4 4 0 0 1 21.7 19v2',
    employee: 'M3 8h18v12H3zM8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13.5h18M11 13.5v1.5h2v-1.5',
    leader: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8z',
    creator: 'M3 7h12v10H3zM15 10.5l6-3.5v10l-6-3.5M6.5 10.5h.01',
    student: 'M2 9.5L12 4.5l10 5-10 5zM6 11.5v5c3.5 2.5 8.5 2.5 12 0v-5M22 9.5v5.5',
    builder: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16',
    basics: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4M10 10h4v4h-4z',
    claude: 'M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4',
    chatgpt: 'M4 5h16v11H10l-6 4.5zM8 9.5h8M8 12.5h5',
    google: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13M15.3 15.3L21 21M10.5 7.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z',
    meta: 'M7 8.5C4 8.5 2.5 10.5 2.5 12S4 15.5 7 15.5c3.5 0 6.5-7 10-7 3 0 4.5 2 4.5 3.5S20 15.5 17 15.5c-3.5 0-6.5-7-10-7z',
    garden: 'M12 21v-9M12 12c0-5 3-8 8-8 0 5-3 8-8 8zM12 14.5c0-3.5-2.5-6-7-6 0 3.8 2.8 6 7 6zM5 21h14',
    leadership: 'M5 21V4M5 4h12l-2.5 4L17 12H5',
    communication: 'M3 4.5h12v8.5H8l-5 4zM9 15.5V17h6.5l5 3.5V9H17',
    media: 'M3 10v4h4l8 5V5L7 10zM18.5 9a4.2 4.2 0 0 1 0 6',
    workflows: 'M3.5 3.5h6v6h-6zM14.5 14.5h6v6h-6zM6.5 9.5v4a4 4 0 0 0 4 4h4M17.5 3.5v8M14.5 6.5h6',
    agentic: 'M5.5 8h13v11h-13zM12 4v4M9.5 13h.01M14.5 13h.01M9.5 16h5M2.5 12v3.5M21.5 12v3.5',
    creativity: 'M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.4-1-1.9 0-3s3.4-.1 5-1.1c1.4-.9 2-2.6 2-4C21 6.6 17 3 12 3zM7.5 11h.01M10.5 7h.01M15.5 7.5h.01',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    arrow: 'M19 12H5M11 6l-6 6 6 6',
    arrowFwd: 'M5 12h14M13 6l6 6-6 6',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    download: 'M12 4v11M7 10.5l5 5 5-5M4 20h16',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7.5V12l3 2',
    calendar: 'M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4',
    play: 'M8 5.5v13l10.5-6.5z',
    users: 'M9 8a3 3 0 1 0 0-.01M3.5 20v-1a5.5 5.5 0 0 1 11 0v1M16 5.5a3 3 0 0 1 0 5.8M17.5 14.3a5.5 5.5 0 0 1 3 4.7v1',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M3 12h18M12 3c2.5 2.5 3.6 5.6 3.6 9s-1.1 6.5-3.6 9c-2.5-2.5-3.6-5.6-3.6-9S9.5 5.5 12 3z',
    chat: 'M4 5h16v11h-9l-5 4v-4H4z',
    book: 'M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5zM12 6v13.5',
    home: 'M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5',
    route: 'M6 19a2 2 0 1 0 0-.01M18 5a2 2 0 1 0 0-.01M6 17V9a3 3 0 0 1 3-3h1M18 7v8a3 3 0 0 1-3 3h-1M12 6h1M11 18h1',
    badge: 'M12 3l2.4 1.7 2.9-.2.9 2.8 2.4 1.7-.9 2.8.9 2.8-2.4 1.7-.9 2.8-2.9-.2L12 21l-2.4-1.7-2.9.2-.9-2.8-2.4-1.7.9-2.8L3.4 9.4l2.4-1.7.9-2.8 2.9.2zM9 12l2 2 4-4',
    user: 'M12 4a4 4 0 1 0 0 8 4 4 0 1 0 0-8M4 21v-1a7 7 0 0 1 14 0v1',
    logout: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10',
    send: 'M4 12l16-8-6 16-2.5-6.5zM11.5 13.5L20 4',
    menu: 'M4 7h16M4 12h16M4 17h16',
    close: 'M6 6l12 12M18 6L6 18',
    heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z',
    reply: 'M10 7L4 12l6 5M4 12h10a6 6 0 0 1 6 6',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
    magazine: 'M5 3.5h11l3 3V20.5H5zM8 8h6M8 11.5h8M8 15h8',
    target: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
    whatsapp: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 8.5c0 3.5 2.5 6.5 6.5 6.5l1-1.5-2-1-1 1c-1.3-.5-2.5-1.7-3-3l1-1-1-2z',
  };
  const STAR = 'M12 1l2.3 8.7L23 12l-8.7 2.3L12 23l-2.3-8.7L1 12l8.7-2.3z';
  function icon(name, extra) {
    if (name === 'star') return `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra || ''}><path d="${STAR}" style="fill:var(--yellow);stroke:none"/></svg>`;
    return `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra || ''}><path d="${P[name] || ''}"/></svg>`;
  }

  /* ---------- 12 courses ---------- */
  const COURSES = [
    { id: 'basics', el: 'water', img: 'water-learning.jpg',
      ar: { t: 'أساسيات الذكاء الاصطناعي', d: 'كيف تفكّر الآلة: الرموز والتنبؤ والهلوسة، ولماذا يغيّر السياق كل شيء.' },
      en: { t: 'AI Basics', d: 'How the machine thinks: tokens, prediction, hallucination, and why context changes everything.' } },
    { id: 'claude', el: 'earth', img: 'earth-nursery.jpg',
      ar: { t: 'Claude', d: 'الكتابة والتحليل وقراءة المستندات الطويلة بدقّة وأمان.' },
      en: { t: 'Claude', d: 'Writing, analysis and long-document reading with precision and care.' } },
    { id: 'chatgpt', el: 'water', img: 'water-learning.jpg',
      ar: { t: 'ChatGPT', d: 'من أول محادثة إلى مساعد يومي يكتب ويخطّط ويحسب معك.' },
      en: { t: 'ChatGPT', d: 'From the first chat to a daily assistant that writes, plans and calculates with you.' } },
    { id: 'google', el: 'earth', img: 'elements-emblem.jpg',
      ar: { t: 'Google AI', d: 'Gemini وأدوات Google: البحث الذكي والمستندات والجداول.' },
      en: { t: 'Google AI', d: 'Gemini and Google tools: smart search, Docs and Sheets.' } },
    { id: 'meta', el: 'water', img: 'air-diwan.jpg',
      ar: { t: 'Meta AI', d: 'الذكاء الاصطناعي داخل واتساب وفيسبوك وإنستغرام لعملك وبيتك.' },
      en: { t: 'Meta AI', d: 'AI inside WhatsApp, Facebook and Instagram — for your work and home.' } },
    { id: 'garden', el: 'earth', img: 'kids-garden.jpg',
      ar: { t: 'حديقة الذكاء الاصطناعي', d: 'جولة في أفضل الأدوات المجانية، وكيف تختار الأداة المناسبة لكل مهمة.' },
      en: { t: 'AI Garden', d: 'A tour of the best free tools, and how to pick the right one for each task.' } },
    { id: 'leadership', el: 'fire', img: 'fire-workshop.jpg',
      ar: { t: 'القيادة في عصر الذكاء الاصطناعي', d: 'قرارات أوضح، وفرق تعمل مع الآلة بثقة ومسؤولية.' },
      en: { t: 'Leadership in AI', d: 'Clearer decisions, and teams that work with AI confidently and responsibly.' } },
    { id: 'communication', el: 'air', img: 'veranda-about.jpg',
      ar: { t: 'التواصل بالذكاء الاصطناعي', d: 'رسائل وعروض واجتماعات أوضح، بالعربية والإنجليزية.' },
      en: { t: 'Communication in AI', d: 'Clearer messages, presentations and meetings — in Arabic and English.' } },
    { id: 'media', el: 'fire', img: 'fire-workshop.jpg',
      ar: { t: 'توليد الصور والفيديو', d: 'اصنع صورًا ومقاطع فيديو بالذكاء الاصطناعي: من الوصف إلى المشهد الجاهز.' },
      en: { t: 'AI Media Generation', d: 'Create images and video with AI — from a written description to a finished scene.' } },
    { id: 'workflows', el: 'air', img: 'badges.jpg',
      ar: { t: 'هندسة سير العمل', d: 'حوّل المهام المتكررة إلى خطوات آلية توفّر ساعات كل أسبوع.' },
      en: { t: 'AI Workflow Engineering', d: 'Turn repetitive tasks into automated steps that save hours every week.' } },
    { id: 'agentic', el: 'air', img: 'air-diwan.jpg',
      ar: { t: 'الذكاء الاصطناعي الوكيلي', d: 'وكلاء ينفّذون المهام عنك: متى تثق بهم، وكيف تراقبهم.' },
      en: { t: 'Agentic AI', d: 'Agents that do tasks for you: when to trust them and how to supervise them.' } },
    { id: 'creativity', el: 'fire', img: 'village.jpg',
      ar: { t: 'الإبداع بالذكاء الاصطناعي', d: 'أفكار وقصص وتصاميم تحمل روحك وثقافتك.' },
      en: { t: 'AI Creativity', d: 'Ideas, stories and designs that carry your spirit and culture.' } },
  ];
  const course = id => COURSES.find(c => c.id === id);

  /* ---------- 8 niches → each a 5-course, 45-day route ---------- */
  const NICHES = [
    { id: 'owner', el: 'earth', courses: ['basics', 'chatgpt', 'meta', 'media', 'workflows'],
      ar: { t: 'صاحب مشروع', s: 'عندك عمل قائم وتريد وقتًا أكثر ومبيعات أوضح', o: ['ردود واتساب وعروض أسعار في دقائق', 'محتوى تسويقي أسبوعي بهوية مشروعك', 'مهام متكررة تعمل وحدها'] },
      en: { t: 'Business owner', s: 'You run a business and want more time and clearer sales', o: ['WhatsApp replies and quotes in minutes', 'Weekly marketing content in your brand', 'Repetitive tasks that run themselves'] } },
    { id: 'aspiring', el: 'water', courses: ['basics', 'chatgpt', 'claude', 'creativity', 'communication'],
      ar: { t: 'رائد أعمال طموح أو مستقل', s: 'تبدأ مشروعك أو تبيع مهارتك أونلاين', o: ['فكرة مشروع مدروسة وخطة عمل أولى', 'ملف أعمال وعروض للعملاء', 'خدمة مستقلة جاهزة للبيع'] },
      en: { t: 'Aspiring founder or freelancer', s: 'Starting a business or selling your skill online', o: ['A tested idea and a first business plan', 'A portfolio and client proposals', 'A freelance service ready to sell'] } },
    { id: 'mother', el: 'fire', courses: ['basics', 'garden', 'google', 'communication', 'creativity'],
      ar: { t: 'الأم', s: 'تدير بيتًا وأسرة، وربما مشروعًا من البيت', o: ['تنظيم البيت والوجبات والمصاريف', 'مرافقة الأطفال في دراستهم بأمان', 'مشروع منزلي صغير بثقة'] },
      en: { t: 'Mother', s: 'Running a home and family — maybe a home business too', o: ['Organise home, meals and budget', 'Support your children’s learning safely', 'Start a small home business with confidence'] } },
    { id: 'employee', el: 'air', courses: ['basics', 'claude', 'google', 'communication', 'workflows'],
      ar: { t: 'الموظف', s: 'تريد إنجازًا أسرع وتقارير أوضح وترقية أقرب', o: ['تقارير ورسائل احترافية أسرع', 'جداول وتحليل بيانات بلا تعقيد', 'ساعات تُوفَّر كل أسبوع'] },
      en: { t: 'Employee', s: 'Faster output, clearer reports, a closer promotion', o: ['Faster professional reports and emails', 'Spreadsheets and data without the headache', 'Hours saved every week'] } },
    { id: 'leader', el: 'fire', courses: ['basics', 'leadership', 'communication', 'claude', 'agentic'],
      ar: { t: 'القائد والمدير', s: 'تقود فريقًا وتتخذ قرارات في عالم يتغير', o: ['سياسة استخدام ذكاء اصطناعي لفريقك', 'قرارات مبنية على تحليل أوضح', 'خطة تحوّل عملية لإدارتك'] },
      en: { t: 'Leader & manager', s: 'You lead a team and decide in a changing world', o: ['An AI usage policy for your team', 'Decisions built on clearer analysis', 'A practical transformation plan'] } },
    { id: 'creator', el: 'earth', courses: ['basics', 'meta', 'media', 'creativity', 'chatgpt'],
      ar: { t: 'صانع المحتوى', s: 'تكتب وتصوّر وتنشر وتريد جمهورًا يكبر', o: ['تقويم محتوى لشهر كامل', 'صور وفيديو قصير بهويتك', 'أفكار لا تنضب لقناتك'] },
      en: { t: 'Content creator', s: 'You write, film and post — and want your audience to grow', o: ['A full month content calendar', 'Images and short video in your style', 'Endless ideas for your channel'] } },
    { id: 'student', el: 'water', courses: ['basics', 'garden', 'google', 'chatgpt', 'creativity'],
      ar: { t: 'الطالب', s: 'تدرس وتريد أن تفهم أعمق وتستعد لسوق العمل', o: ['مذاكرة أذكى وتلخيص بلا غش', 'بحث موثوق بمراجع حقيقية', 'سيرة ذاتية ومشروع تخرّج أقوى'] },
      en: { t: 'Student', s: 'Studying, and preparing for the job market', o: ['Smarter study and honest summarising', 'Reliable research with real sources', 'A stronger CV and graduation project'] } },
    { id: 'builder', el: 'air', courses: ['basics', 'claude', 'workflows', 'agentic', 'google'],
      ar: { t: 'التقني وبنّاء الأنظمة', s: 'تبني أدوات وأنظمة وتريد أن تبني بالذكاء الاصطناعي', o: ['أتمتة عمليات حقيقية خطوة بخطوة', 'وكيل ذكي يعمل لمهمة محددة', 'نموذج عمل تعرضه على العملاء'] },
      en: { t: 'Tech builder', s: 'You build tools and systems — now with AI', o: ['Real process automation, step by step', 'A working agent for a specific task', 'A prototype you can show clients'] } },
  ];
  const niche = id => NICHES.find(n => n.id === id);

  /* ---------- Route engine: 5 courses × (8 lessons + 1 review) = 45 days ---------- */
  /* Custom course swaps per niche (chosen before payment, or for not-yet-started courses) */
  function routeCourses(nicheId) {
    const n = niche(nicheId) || NICHES[0];
    const c = store.get('swap.' + n.id, null);
    return Array.isArray(c) && c.length === 5 && c.every(x => course(x)) ? c : n.courses.slice();
  }
  function swapCourse(nicheId, oldId, newId) {
    const list = routeCourses(nicheId);
    const i = list.indexOf(oldId);
    if (i < 0 || !course(newId) || list.includes(newId)) return list;
    list[i] = newId; store.set('swap.' + nicheId, list); return list;
  }
  function resetSwaps(nicheId) { store.set('swap.' + nicheId, null); }
  function isCustom(nicheId) { const n = niche(nicheId); return n && routeCourses(nicheId).join() !== n.courses.join(); }

  function buildRoute(nicheId) {
    let n = niche(nicheId) || NICHES[0];
    const days = [];
    let d = 1;
    const courses = routeCourses(n.id);
    n = Object.assign({}, n, { courses });
    courses.forEach((cid, ci) => {
      for (let i = 0; i < 8; i++) {
        days.push({ day: d++, type: 'lesson', course: cid, ci, ch: Math.floor(i / 2) + 1, pt: (i % 2) + 1, idx: i });
      }
      if (ci < n.courses.length - 1) days.push({ day: d++, type: 'review', course: cid, ci });
    });
    days.push({ day: d++, type: 'grad', ci: n.courses.length - 1 });
    return { niche: n, days, phases: n.courses.map((cid, ci) => ({ course: course(cid), ci, from: ci * 9 + 1, to: ci === 4 ? 45 : ci * 9 + 9 })) };
  }

  /* ---------- Language ---------- */
  const store = {
    get(k, f) { try { const v = localStorage.getItem('nomoo.' + k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem('nomoo.' + k, JSON.stringify(v)); } catch (e) {} },
  };
  let lang = store.get('lang', 'ar');
  function num(n) { return Number(n).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US'); }
  function setLang(l) {
    lang = l; store.set('lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  }
  function L(obj) { return obj ? (obj[lang] || obj.ar) : ''; }
  function applyI18n(dict, root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.innerHTML = dict[k][lang] || dict[k].ar;
    });
    (root || document).querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      if (dict[k]) el.setAttribute('placeholder', dict[k][lang] || dict[k].ar);
    });
  }

  function waLink(text) {
    return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
  }

  /* ---------- Welcome loader ---------- */
  const GREETINGS = {
    ar: ['أهلًا وسهلًا… البيت بيتك', 'الجبنة على النار، ثواني بس', 'نرتّب لك مكتبك', 'الماء والأرض والنار والهواء… نجتمع لك'],
    en: ['Welcome — make yourself at home', 'The jebena is on, just a moment', 'Setting up your office', 'Water, earth, fire and air — gathering for you'],
  };
  function welcomeMarkup() {
    return `<div class="welcome" id="welcome" role="status" aria-live="polite">
      <div class="welcome-inner">
        <div class="w-stage" aria-hidden="true">
          <div class="w-orbit">
            <span class="w-el water"><svg viewBox="0 0 24 24"><path d="M3 10c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/></svg></span>
            <span class="w-el earth"><svg viewBox="0 0 24 24"><path d="M12 20v-7M12 13c0-4 2.5-6 6.5-6 0 4-2.5 6-6.5 6zM12 15c0-3-2-5-5.5-5 0 3 2 5 5.5 5z"/></svg></span>
            <span class="w-el fire"><svg viewBox="0 0 24 24"><path d="M12 21c-3.5 0-6-2.3-6-5.5C6 11 11 9 10 3.5c3.5 1.8 8 6 8 11.5 0 3.5-2.5 6-6 6zM12 21c-1.6 0-2.7-1-2.7-2.6 0-2 2.7-3 2.2-5.4 1.8.9 3.2 2.8 3.2 5 0 1.8-1.1 3-2.7 3z"/></svg></span>
            <span class="w-el air"><svg viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3"/></svg></span>
          </div>
          <div class="w-star"><svg viewBox="0 0 24 24"><path d="${STAR}"/></svg></div>
        </div>
        <img class="w-logo" src="assets/logo.png" alt="NOMOO">
        <div class="w-line" id="wLine"></div>
        <div class="w-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      </div>
    </div>
    <div class="curtain" id="curtain" aria-hidden="true"><div class="c-panel"></div>
      <div class="c-msg"><svg viewBox="0 0 24 24"><path d="${STAR}"/></svg><span id="cMsg"></span><div class="c-dots"><i></i><i></i><i></i><i></i></div></div>
    </div>`;
  }
  function welcome(minMs) {
    document.body.insertAdjacentHTML('afterbegin', welcomeMarkup());
    const line = document.getElementById('wLine');
    const lines = GREETINGS[lang];
    let i = 0; line.textContent = lines[0];
    const t = setInterval(() => {
      line.classList.add('swap');
      setTimeout(() => { i = (i + 1) % lines.length; line.textContent = lines[i]; line.classList.remove('swap'); }, 350);
    }, 1100);
    const start = Date.now();
    const done = () => {
      const wait = Math.max(0, (minMs || 1900) - (Date.now() - start));
      setTimeout(() => { clearInterval(t); document.getElementById('welcome').classList.add('gone'); }, wait);
    };
    if (document.readyState === 'complete') done(); else window.addEventListener('load', done);
  }
  /* Curtain transition: grows from the click point, shows a warm line, then reveals the next view */
  function transition(fn, msg, ev) {
    const c = document.getElementById('curtain');
    if (!c) { fn(); return; }
    if (ev && ev.clientX) { c.style.setProperty('--cx', ev.clientX + 'px'); c.style.setProperty('--cy', ev.clientY + 'px'); }
    document.getElementById('cMsg').textContent = msg || (lang === 'ar' ? 'لحظة… نجهّز لك الطريق' : 'One moment — preparing your path');
    c.classList.add('on');
    setTimeout(() => { fn(); window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); }, 600);
    setTimeout(() => c.classList.remove('on'), 1250);
  }

  /* Swap sheet: pick a replacement course. onPick(newId) */
  function swapSheet(nicheId, oldId, onPick) {
    const cur = routeCourses(nicheId), old = course(oldId);
    const opts = COURSES.filter(c => !cur.includes(c.id));
    const ar = lang === 'ar';
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="swT">
      <div class="sheet-h"><div><h3 id="swT">${ar ? 'استبدل' : 'Replace'} «${L(old).t}»</h3><p>${ar ? 'اختر دورة بدلها. يبقى مسارك ٤٥ يومًا كما هو.' : 'Pick a course to take its place. Your route stays 45 days.'}</p></div>
      <button class="sheet-x" type="button" aria-label="${ar ? 'إغلاق' : 'Close'}">${icon('close')}</button></div>
      ${opts.map(c => `<button class="swap-opt" type="button" data-new="${c.id}"><img src="assets/${c.img}" alt=""><div><b>${L(c).t}</b><span>${L(c).d}</span></div></button>`).join('')}
    </div>`;
    document.body.appendChild(bg);
    const prevFocus = document.activeElement;
    requestAnimationFrame(() => bg.classList.add('on'));
    const close = () => { bg.classList.remove('on'); setTimeout(() => bg.remove(), 250); document.removeEventListener('keydown', esc); if (prevFocus) prevFocus.focus(); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    bg.addEventListener('click', e => {
      if (e.target === bg || e.target.closest('.sheet-x')) return close();
      const b = e.target.closest('[data-new]');
      if (b) { swapCourse(nicheId, oldId, b.dataset.new); close(); onPick && onPick(b.dataset.new); }
    });
    setTimeout(() => { const f = bg.querySelector('.swap-opt'); f && f.focus(); }, 60);
  }

  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = icon('star') + '<span></span>'; t.querySelector('span').textContent = msg;
    t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function observeReveal(root) {
    const els = (root || document).querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
  }

  return { CONFIG, COURSES, NICHES, course, niche, buildRoute, routeCourses, swapCourse, resetSwaps, isCustom, swapSheet, icon, STAR, num, setLang, L, applyI18n, get lang() { return lang; }, waLink, welcome, transition, toast, observeReveal, store };
})();
