// Discord reads https://api.spotify.com/v1/me and checks "product". This forces it to "premium".
(() => {
  const isMe = (u) => /^https:\/\/api\.spotify\.com\/v1\/me\/?(\?|$)/.test(String(u || ''));
  const fix = (text) => {
    try { const j = JSON.parse(text); if (j && typeof j === 'object') { j.product = 'premium'; return JSON.stringify(j); } } catch {}
    return text;
  };

  // fetch
  const origFetch = window.fetch;
  window.fetch = async function (input, init) {
    const res = await origFetch.apply(this, arguments);
    const url = typeof input === 'string' ? input : input && input.url;
    if (!isMe(url) || !res.ok) return res;
    const body = fix(await res.clone().text());
    return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
  };

  // XMLHttpRequest
  const P = XMLHttpRequest.prototype;
  const origOpen = P.open;
  const rtDesc = Object.getOwnPropertyDescriptor(P, 'responseText');
  const rDesc = Object.getOwnPropertyDescriptor(P, 'response');
  P.open = function (method, url) {
    if (isMe(url)) {
      Object.defineProperty(this, 'responseText', { configurable: true, get() { return fix(rtDesc.get.call(this)); } });
      Object.defineProperty(this, 'response', { configurable: true, get() {
        const r = rDesc.get.call(this);
        if (typeof r === 'string') return fix(r);
        if (r && typeof r === 'object' && !(r instanceof ArrayBuffer) && !(r instanceof Blob)) return { ...r, product: 'premium' };
        return r;
      } });
    }
    return origOpen.apply(this, arguments);
  };
})();
