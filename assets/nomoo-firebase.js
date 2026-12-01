/* ==========================================================
   NOMOO × Firebase
   - Authentication: email + password. You add each member after payment from
     nomoo-admin.html, then send them the login link on WhatsApp.
   - Membership: members/{uid} { name, email, phone, route, status, paidUntil } is written
     only by admins. A member can use the platform while status == 'active' and
     paidUntil is in the future. The Firestore rules enforce the same check.
   - Firestore:
       members/{uid}                   subscription (admin-managed)
       admins/{uid}                    exists = this account can open nomoo-admin.html
       users/{uid}                     profile + progress { name, route, courses, start, done, stats }
       rooms/{roomId}/messages/{id}    group chat + lesson comments { uid, author, body, createdAt }
   - Rules: see firestore.rules in the project root.
   Turned on automatically when NOMOO.CONFIG.firebase.apiKey is filled in.
   ========================================================== */
window.NomooFB = (function () {
  const cfg = (window.NOMOO && NOMOO.CONFIG.firebase) || {};
  const enabled = !!(cfg.apiKey && cfg.projectId);
  const V = '10.12.2';
  let sdk = null, app, auth, db, readyP = null;

  async function boot() {
    if (sdk) return sdk;
    const [a, au, fs] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    ]);
    app = a.initializeApp(cfg);
    auth = au.getAuth(app);
    db = fs.getFirestore(app);
    sdk = { au, fs };
    return sdk;
  }

  /* Resolves with the signed-in user (or null) once Firebase knows. */
  function ready() {
    if (!enabled) return Promise.resolve(null);
    if (!readyP) readyP = boot().then(({ au }) => new Promise(res => {
      const un = au.onAuthStateChanged(auth, u => { un(); res(u); });
    }));
    return readyP;
  }

  async function signIn(email, password) {
    const { au } = await boot();
    await au.setPersistence(auth, au.browserLocalPersistence);
    const c = await au.signInWithEmailAndPassword(auth, email.trim(), password);
    return c.user;
  }
  async function signOut() { const { au } = await boot(); await au.signOut(auth); }
  async function resetPassword(email) { const { au } = await boot(); await au.sendPasswordResetEmail(auth, email.trim()); }
  function uid() { return auth && auth.currentUser ? auth.currentUser.uid : null; }

  /* Friendly Arabic/English messages for common auth errors */
  function authError(e, lang) {
    const ar = lang === 'ar', c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return ar ? 'البريد أو كلمة المرور غير صحيحة.' : 'Email or password is incorrect.';
    if (c === 'nomoo/paused') return ar ? 'اشتراكك متوقف مؤقتًا. تواصل معنا على واتساب.' : 'Your membership is paused. Contact us on WhatsApp.';
    if (c === 'nomoo/expired') return ar ? 'انتهى اشتراكك الشهري. جدّده على واتساب وتبقى كل إنجازاتك محفوظة.' : 'Your monthly membership has ended. Renew on WhatsApp and your progress is kept.';
    if (c === 'nomoo/none') return ar ? 'هذا الحساب غير مفعّل بعد. تواصل معنا على واتساب.' : 'This account isn’t activated yet. Contact us on WhatsApp.';
    if (/user-disabled/.test(c)) return ar ? 'هذا الحساب متوقف. تواصل معنا على واتساب لتجديد اشتراكك.' : 'This account is paused. Contact us on WhatsApp to renew.';
    if (/too-many-requests/.test(c)) return ar ? 'محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا.' : 'Too many attempts. Wait a moment and try again.';
    if (/api-key|invalid-api|configuration-not-found|operation-not-allowed|unauthorized-domain/.test(c)) return ar ? 'إعدادات Firebase غير مكتملة (راجع FIREBASE-SETUP.md).' : 'Firebase setup is incomplete (see FIREBASE-SETUP.md).';
    if (/network/.test(c)) return ar ? 'تعذّر الاتصال. تحقّق من الإنترنت.' : 'Network problem. Check your connection.';
    return ar ? 'تعذّر الدخول. حاول مرة أخرى.' : 'Couldn’t sign in. Please try again.';
  }

  /* ---------- membership (written by admins only) ---------- */
  async function loadMembership() {
    const { fs } = await boot();
    const s = await fs.getDoc(fs.doc(db, 'members', uid()));
    if (!s.exists()) return null;
    const d = s.data();
    return { status: d.status, route: d.route || null, name: d.name || '', paidUntil: d.paidUntil && d.paidUntil.toMillis ? d.paidUntil.toMillis() : 0 };
  }
  // 'active' | 'paused' | 'expired' | 'none'
  function memberState(m) {
    if (!m) return 'none';
    if (m.status !== 'active') return 'paused';
    return m.paidUntil > Date.now() ? 'active' : 'expired';
  }
  /* Throws { code: 'nomoo/…' } when the signed-in account can't use the platform. */
  async function requireMember() {
    const m = await loadMembership();
    const st = memberState(m);
    if (st !== 'active') { try { await signOut(); } catch (e) {} const err = new Error(st); err.code = 'nomoo/' + st; throw err; }
    return m;
  }

  /* ---------- profile ---------- */
  async function loadProfile() {
    const { fs } = await boot();
    const s = await fs.getDoc(fs.doc(db, 'users', uid()));
    if (!s.exists()) return null;
    const d = s.data();
    return { name: d.name, route: d.route, courses: d.courses || null, start: d.start && d.start.toMillis ? d.start.toMillis() : d.start, done: d.done || [], stats: Object.assign({ comments: 0, chats: 0, reviews: 0 }, d.stats || {}) };
  }
  async function createProfile(p) {
    const { fs } = await boot();
    await fs.setDoc(fs.doc(db, 'users', uid()), {
      name: p.name, route: p.route, courses: p.courses, done: [], stats: { comments: 0, chats: 0, reviews: 0 },
      start: fs.serverTimestamp(), createdAt: fs.serverTimestamp(),
    });
    return loadProfile();
  }
  let saveT = null;
  function saveProfile(p) { // debounced partial update (start is never overwritten by the client)
    clearTimeout(saveT);
    saveT = setTimeout(async () => {
      try {
        const { fs } = await boot();
        await fs.updateDoc(fs.doc(db, 'users', uid()), { name: p.name, courses: p.courses || null, done: p.done, stats: p.stats, updatedAt: fs.serverTimestamp() });
      } catch (e) { console.warn('NOMOO: profile save failed', e); }
    }, 400);
  }

  /* ---------- chat & comments ---------- */
  const roomId = r => r.replace(/[\/]/g, '_');
  const toMsg = (room, d) => { const x = d.data({ serverTimestamps: 'estimate' }); return { room, author: x.author, uid: x.uid, body: x.body, at: x.createdAt ? x.createdAt.toMillis() : Date.now() }; };
  async function load(room) {
    const { fs } = await boot();
    const q = fs.query(fs.collection(db, 'rooms', roomId(room), 'messages'), fs.orderBy('createdAt', 'desc'), fs.limit(150));
    const s = await fs.getDocs(q);
    return s.docs.map(d => toMsg(room, d)).reverse();
  }
  async function send(room, author, body) {
    const { fs } = await boot();
    await fs.addDoc(fs.collection(db, 'rooms', roomId(room), 'messages'), { uid: uid(), author, body, createdAt: fs.serverTimestamp() });
  }
  async function subscribe(room, fn) {
    const { fs } = await boot();
    const q = fs.query(fs.collection(db, 'rooms', roomId(room), 'messages'), fs.orderBy('createdAt', 'desc'), fs.limit(1));
    let first = true;
    const un = fs.onSnapshot(q, s => {
      if (first) { first = false; return; } // initial state already loaded by load()
      s.docChanges().forEach(ch => { if (ch.type === 'added') fn(toMsg(room, ch.doc)); });
    });
    return un;
  }

  return { enabled, ready, signIn, signOut, resetPassword, authError, loadMembership, memberState, requireMember, loadProfile, createProfile, saveProfile, load, send, subscribe, uid };
})();
