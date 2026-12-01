/* ==========================================================
   NOMOO lesson content.
   Key format: <courseId>-<chapter>-<part>   e.g. basics-1-1
   Source for basics-1-1: AIBasics_CH1-PT1_Slides_v1 + Exercise (NOMOO Drive)
   Add new lessons by adding keys below; missing keys show a "coming soon" lesson.
   ========================================================== */
window.NOMOO_LESSONS = {
  'basics-1-1': {
    title: { ar: 'داخل عقل الآلة: الرموز والتنبؤ والهلوسة', en: 'Inside the machine’s mind: tokens, prediction and hallucination' },
    pillar: { ar: 'ركيزة الملاحظة', en: 'Observation pillar' },
    video: '', // optional: paste a YouTube/Vimeo embed URL or an mp4 path
    coverImg: 'c-basics.jpg',
    slides: [
      { k: 'cover', ar: { h: 'داخل عقل الآلة', p: 'اليوم لن نكتب أوامر، بل سنفهم كيف تفكّر الآلة. من يفهم الآلة يعرف كيف يخاطبها.' },
        en: { h: 'Inside the machine’s mind', p: 'Today we won’t write prompts — we’ll understand how the machine thinks. Whoever understands it knows how to talk to it.' } },
      { k: 'problem', ar: { h: 'لماذا يأتيك جواب عام؟', p: 'تكتب «اكتب خطة تدريب»، فيصلك جواب يصلح لأي شخص في أي مكان. الأداة ليست ضعيفة؛ لقد ملأت الفراغ بالمتوسط العام.', q: 'اكتب خطة تدريب', a: 'خطة عامة: الأسبوع الأول تعريف، الأسبوع الثاني تطبيق…' },
        en: { h: 'Why do you get a generic answer?', p: 'You type “write a training plan” and get an answer that fits anyone, anywhere. The tool isn’t weak — it filled the gap with the average.', q: 'Write a training plan', a: 'A generic plan: week one introduction, week two practice…' } },
      { k: 'rule', ar: { h: 'القاعدة الذهبية', p: 'النموذج يكمل ما تكتبه، لا ما تقصده.', s: 'الذكاء الاصطناعي لا يقرأ النوايا الصامتة.' },
        en: { h: 'The golden rule', p: 'The model completes what you write — not what you mean.', s: 'AI does not read silent intentions.' } },
      { k: 'tokens', ar: { h: 'الرموز: مكعبات النص', p: 'الآلة لا ترى كلمات، بل قطعًا صغيرة اسمها الرموز. الرمز يعادل نحو ثلاثة أرباع كلمة إنجليزية، والعربية تحتاج غالبًا رموزًا أكثر لنفس المعنى.', s: 'الخلاصة: الإيجاز الواضح يوفّر المساحة ويرفع تركيز الآلة.' },
        en: { h: 'Tokens: blocks of text', p: 'The machine doesn’t see words — it sees small pieces called tokens. A token is about three quarters of an English word; Arabic usually needs more tokens for the same meaning.', s: 'Takeaway: clear, concise writing saves space and sharpens focus.' } },
      { k: 'predict', ar: { h: 'التنبؤ: الأرجح، لا الأصدق', p: 'أكمل: «صباح…». سيقول الجميع «الخير». هذا هو التنبؤ الاحتمالي، والآلة تفعله بمليارات الأمثلة.', s: 'سؤال غامض ← جواب عام. سؤال محدد ← جواب محدد، لأنك حصرت الاحتمالات.' },
        en: { h: 'Prediction: most likely, not most true', p: 'Complete: “Good…”. Everyone says “morning”. That is probabilistic prediction — the machine does it across billions of examples.', s: 'Vague question → generic answer. Specific question → specific answer, because you narrowed the options.' } },
      { k: 'context', ar: { h: 'نافذة السياق = طاولة العمل', p: 'ما ليس على الطاولة غير موجود بالنسبة للآلة، حتى لو قلته أمس في محادثة أخرى.', l: ['المحادثة الحالية فقط هي الطاولة', 'كل محادثة جديدة = طاولة نظيفة تمامًا', 'مواضيع كثيرة متفرقة = طاولة مزدحمة وتركيز أضعف'] },
        en: { h: 'The context window = your workbench', p: 'Whatever isn’t on the table doesn’t exist for the machine — even if you said it yesterday in another chat.', l: ['Only the current conversation is on the table', 'Every new chat = a completely clean table', 'Many scattered topics = a crowded table and weaker focus'] } },
      { k: 'memory', ar: { h: 'نافذة السياق أم الذاكرة الدائمة؟', a: ['نافذة السياق', 'تُمسح وتُنسى مع كل محادثة جديدة.'], b: ['الذاكرة الدائمة', 'ميزة في بعض الأدوات، تحفظ ما تختاره أنت وتراه وتعدّله من الإعدادات.'], s: 'الذاكرة ميزة في الأداة المستضيفة، لا في النموذج نفسه. لا تفترض وجودها، وراجع إعداداتها دائمًا.' },
        en: { h: 'Context window or persistent memory?', a: ['Context window', 'Wiped and forgotten with every new chat.'], b: ['Persistent memory', 'A feature of some tools — it keeps what you choose, and you can see and edit it in settings.'], s: 'Memory is a feature of the host tool, not the model. Never assume it exists, and always check its settings.' } },
      { k: 'halluc', ar: { h: 'الهلوسة: اختلاق واثق الشكل', p: 'حين يغيب المرجع، يستمر نمط التنبؤ فيملأ الفراغ بما يبدو منطقيًا. ليست كذبًا متعمدًا.', l: ['ارفع المصدر للآلة', 'اطلب صراحة: «قل لا أعلم إن لم تجد»', 'تحقّق من كل رقم أو تاريخ بنفسك'] },
        en: { h: 'Hallucination: confident-looking invention', p: 'When there’s no reference, the prediction pattern keeps going and fills the gap with something that sounds right. It isn’t deliberate lying.', l: ['Give the machine the source', 'Ask explicitly: “say I don’t know if you can’t find it”', 'Verify every number and date yourself'] } },
      { k: 'chef', ar: { h: 'طاهٍ ماهر معصوب العينين', p: 'يطبخ بما تضعه أمامه فقط. لو لم تقل له «بدون سكر» سيضع السكر حتمًا، لأن الوصفة الشائعة فيها سكر.' },
        en: { h: 'A skilled, blindfolded chef', p: 'It cooks only with what you put in front of it. If you don’t say “no sugar”, it will add sugar — because the common recipe has sugar.' } },
      { k: 'beforeafter', ar: { h: 'قبل وبعد', b: ['قبل', 'كم سعر دواء ضغط شائع؟', 'هلوسة: أسعار بعملة دولة أخرى، بثقة تامة.'], a: ['بعد', 'أنا في السودان، الأسعار بالجنيه السوداني. لا تخمّن، وإن لم تملك سعرًا محدّثًا قل لا أعلم.', 'اعتراف بعدم المعرفة، واقتراح أسئلة مهنية ترسلها للموزّع.'], s: 'اعتراف الآلة بعدم المعرفة أنفع لك من رقم واثق لكنه خاطئ.' },
        en: { h: 'Before and after', b: ['Before', 'What does a common blood-pressure medicine cost?', 'Hallucination: prices in another country’s currency, fully confident.'], a: ['After', 'I’m in Sudan; prices are in Sudanese pounds. Don’t guess — if you don’t have a current price, say I don’t know.', 'It admits it doesn’t know and suggests professional questions to send the distributor.'], s: 'A machine admitting it doesn’t know is worth more than a confident wrong number.' } },
      { k: 'steps', ar: { h: 'خمس خطوات تبدأ بها اليوم', l: ['افتح محادثة جديدة لكل موضوع مستقل', 'اذكر صراحة: بلدك، جمهورك، وهدفك', 'اطلب من النموذج: «قل لا أعلم»', 'ارفع المصدر الأساسي، وتحقّق من كل رقم', 'حدّد اللهجة: الفصحى المبسطة أو العامية التي تريدها'] },
        en: { h: 'Five steps to start today', l: ['Open a new chat for each separate topic', 'State your country, audience and goal', 'Ask the model to “say I don’t know”', 'Upload the main source and verify every number', 'Set the dialect: simple Modern Standard or the colloquial you want'] } },
      { k: 'challenge', ar: { h: 'تحدّي ٢٤ ساعة', p: 'اكتب بطاقة سياقك الشخصية (من أنا، البلد والسوق، الجمهور، الهدف) واحفظها لتبدأ بها كل طلب مهم.', s: 'تجدها جاهزة في تبويب «التمرين» تحت الدرس.' },
        en: { h: '24-hour challenge', p: 'Write your personal context card (who I am, country & market, audience, goal) and save it to start every important request.', s: 'It’s ready for you in the “Exercise” tab below the lesson.' } },
    ],
    proverbs: {
      ar: [['الجار قبل…', 'الدار'], ['الما بعرفك…', 'بجهلك'], ['القرد في عين أمه…', 'غزال'], ['الإيد الواحدة ما…', 'بتصفّق']],
      en: [['Better late than…', 'never'], ['Actions speak louder than…', 'words'], ['Every cloud has a silver…', 'lining'], ['When in Rome, do as the…', 'Romans do']],
    },
    sheet: {
      ar: { rule: 'النموذج يكمل ما تكتبه، لا ما تقصده.', checklist: ['هل فتحت محادثة جديدة لهذا الموضوع؟', 'هل ذكرت البلد والجمهور والهدف؟', 'هل طلبت «قل لا أعلم» عند عدم التأكد؟', 'هل رفعت المصدر أو طلبت مرجعًا لكل رقم؟', 'هل حدّدت اللغة أو اللهجة؟'], copy: 'قبل أن تجيب عن [السؤال]: افصل بين ما تعرفه يقينًا وما قد يكون تغيّر بعد آخر تحديث لمعلوماتك. لا تذكر أي رقم دون مصدر، وإن لم تجد المعلومة فقل «لا أعلم».' },
      en: { rule: 'The model completes what you write — not what you mean.', checklist: ['Did you open a new chat for this topic?', 'Did you state country, audience and goal?', 'Did you ask it to say “I don’t know” when unsure?', 'Did you upload the source or ask for a reference for every number?', 'Did you set the language or dialect?'], copy: 'Before answering [question]: separate what you know for certain from what may have changed since your last update. Don’t state any number without a source, and if you can’t find it, say “I don’t know”.' },
    },
  },
};
