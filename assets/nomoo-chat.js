/* ==========================================================
   NOMOO chat & comments — one adapter for group chat and lesson comments.
   - Firebase (when NOMOO.CONFIG.firebase is filled): real-time Firestore, shared by all members.
   - Otherwise local demo: messages stay in this browser and sync between open tabs.
   Rooms: 'cohort:<routeId>', 'general', 'questions', 'lesson:<lessonKey>'
   ========================================================== */
window.NomooChat = (function () {
  const FB = window.NomooFB;
  const useFB = () => !!(FB && FB.enabled);
  const subs = {};

  /* ---------- local demo ---------- */
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('nomoo-chat') : null;
  if (bc) bc.onmessage = e => { const m = e.data; (subs[m.room] || []).forEach(fn => fn(m)); };
  const key = room => 'nomoo.msgs.' + room;
  function localLoad(room) { try { return JSON.parse(localStorage.getItem(key(room)) || '[]'); } catch (e) { return []; } }
  function localSave(room, arr) { try { localStorage.setItem(key(room), JSON.stringify(arr.slice(-300))); } catch (e) {} }

  async function load(room, seed) {
    if (useFB()) return FB.load(room);
    let arr = localLoad(room);
    if (!arr.length && seed && seed.length) { arr = seed; localSave(room, arr); }
    return arr;
  }
  async function send(room, author, body) {
    body = String(body || '').trim().slice(0, 2000);
    if (!body) return;
    if (useFB()) return FB.send(room, author, body); // the live subscription delivers it back
    const msg = { room, author, body, at: Date.now() };
    const arr = localLoad(room); arr.push(msg); localSave(room, arr);
    (subs[room] || []).forEach(fn => fn(msg));
    if (bc) bc.postMessage(msg);
    return msg;
  }
  async function subscribe(room, fn) {
    if (useFB()) return FB.subscribe(room, fn);
    (subs[room] = subs[room] || []).push(fn);
    return () => { subs[room] = (subs[room] || []).filter(f => f !== fn); };
  }
  return { load, send, subscribe, get mode() { return useFB() ? 'firebase' : 'local'; } };
})();
