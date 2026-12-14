// Port of the BetterDiscord plugin SpotifyListenAlong (sewsho) to a plain Chrome content script.
// It finds Discord's SpotifyStore and forces socket.isPremium = true.
(() => {
  const TAG = '[SpotifyListenAlong]';

  function getRequire() {
    const chunk = window.webpackChunkdiscord_app;
    if (!chunk || !chunk.push) return null;
    let req = null;
    chunk.push([[Symbol('sla')], {}, (r) => { req = r; }]);
    chunk.pop();
    return req;
  }

  function findStore(req) {
    for (const id in req.c) {
      const ex = req.c[id] && req.c[id].exports;
      if (!ex) continue;
      let candidates = [ex];
      try { candidates = candidates.concat(Object.values(ex)); } catch {}
      for (const c of candidates) {
        try { if (c && typeof c.getActiveSocketAndDevice === 'function') return c; } catch {}
      }
    }
    return null;
  }

  function patch(store) {
    const orig = store.getActiveSocketAndDevice;
    if (orig.__slaPatched) return;
    const wrapped = function (...args) {
      const res = orig.apply(this, args);
      if (res && res.socket) res.socket.isPremium = true;
      return res;
    };
    wrapped.__slaPatched = true;
    store.getActiveSocketAndDevice = wrapped;
    console.log(TAG, 'patched SpotifyStore');
  }

  let tries = 0;
  const timer = setInterval(() => {
    tries++;
    try {
      const req = getRequire();
      const store = req && findStore(req);
      if (store) { patch(store); clearInterval(timer); return; }
    } catch (e) { console.warn(TAG, e); }
    if (tries > 120) { clearInterval(timer); console.error(TAG, 'SpotifyStore not found'); }
  }, 1000);
})();
