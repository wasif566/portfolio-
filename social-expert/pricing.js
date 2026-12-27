/* Shared by index.html and checkout.html.
   One country rule decides price, currency and payment everywhere.
   Rules live in countries.json, rates in services.json. */
const SE = (() => {
  const SYMBOLS = { USD: '$', EUR: '€', GBP: '£', INR: '₹', PKR: 'Rs ' };
  const WHATSAPP = '923266438812';
  const PLATFORMS = {
    instagram: { name: 'Instagram', hosts: ['instagram.com', 'instagr.am'], services: {
      followers: ['Followers', 'https://instagram.com/your-profile'], likes: ['Likes', 'https://instagram.com/p/your-post'],
      views: ['Views', 'https://instagram.com/reel/your-reel'], comments: ['Comments', 'https://instagram.com/p/your-post'] } },
    facebook: { name: 'Facebook', hosts: ['facebook.com', 'fb.com', 'fb.watch'], services: {
      followers: ['Followers', 'https://facebook.com/your-page'], postlikes: ['Post likes', 'https://facebook.com/your-page/posts/your-post'],
      followerslikes: ['Followers + likes', 'https://facebook.com/your-page'], reactions: ['Reactions', 'https://facebook.com/your-page/posts/your-post'],
      views: ['Views', 'https://facebook.com/watch/your-video'], comments: ['Comments', 'https://facebook.com/your-page/posts/your-post'] } },
    youtube: { name: 'YouTube', hosts: ['youtube.com', 'youtu.be'], services: {
      subscribers: ['Subscribers', 'https://youtube.com/@your-channel'], likes: ['Likes', 'https://youtube.com/watch?v=your-video'],
      views: ['Views', 'https://youtube.com/watch?v=your-video'], comments: ['Comments', 'https://youtube.com/watch?v=your-video'] } },
    tiktok: { name: 'TikTok', hosts: ['tiktok.com'], services: {
      followers: ['Followers', 'https://tiktok.com/@your-username'], likes: ['Likes', 'https://tiktok.com/@your-username/video/your-video'],
      views: ['Views', 'https://tiktok.com/@your-username/video/your-video'], comments: ['Comments', 'https://tiktok.com/@your-username/video/your-video'] } }
  };

  let rates, discounts, rules, geo, exchange, visitor = null, shown = null;

  const getJSON = async (file) => {
    const r = await fetch(file, { cache: 'no-cache' });
    if (!r.ok) throw new Error(file);
    return r.json();
  };
  async function load() {
    const [s, d, c, g, x] = await Promise.all(['services.json', 'discounts.json', 'countries.json', 'geo-data.json', 'currencies.json'].map(getJSON));
    rates = s; discounts = d; rules = c.rules; geo = g; exchange = x;
  }

  /* ---------- Country ---------- */
  const store = {
    get(k, area = sessionStorage) { try { return JSON.parse(area.getItem(k)); } catch { return null; } },
    set(k, v, area = sessionStorage) { try { area.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } }
  };
  const isCode = (c) => typeof c === 'string' && /^[A-Z]{2}$/.test(c);

  async function lookup(url, key) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 2500);
    try {
      const r = await fetch(url, { signal: stop.signal });
      const code = r.ok ? (await r.json())[key] : null;
      if (!isCode(code)) throw new Error('no country');
      return code;
    } finally { clearTimeout(timer); }
  }

  function setVisitor(code, source) {
    const name = Object.keys(rules).find((r) => rules[r].countries.includes(code)) || Object.keys(rules).find((r) => rules[r].countries.includes('*'));
    visitor = { code, source, ruleName: name, rule: rules[name], currency: rules[name].priceList };
    const pick = store.get('shownCurrency'); // kept only while the country stays the same
    shown = pick && pick.country === code && exchange[pick.currency] > 0 ? pick.currency : visitor.currency;
    store.set('visitorCountry', { code, source, at: Date.now() });
    return visitor;
  }

  /* IP address first (three services), then the device time zone.
     Returns null when nothing works, so the page asks instead of guessing. */
  async function detect() {
    const saved = store.get('visitorCountry');
    if (saved && isCode(saved.code) && Date.now() - saved.at < 30 * 60 * 1000) return setVisitor(saved.code, saved.source);
    try { return setVisitor(await lookup('https://api.country.is/', 'country'), 'ip'); } catch { /* next */ }
    try {
      return setVisitor(await Promise.any([
        lookup('https://get.geojs.io/v1/ip/country.json', 'country'),
        lookup('https://ipwhois.app/json/', 'country_code')
      ]), 'ip');
    } catch { /* next */ }
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* next */ }
    return geo.timezones[zone] ? setVisitor(geo.timezones[zone], 'timezone') : null;
  }

  function countryName(code) {
    if (code === 'UK') code = 'GB';
    try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code); } catch { return code; }
  }
  /* Flags are grouped by first letter: flags/P.json holds PK, PL, PT... */
  async function loadFlag(img, code) {
    if (code === 'UK') code = 'GB';
    try {
      const svg = (await getJSON(`flags/${code[0]}.json`))[code];
      if (svg) img.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
    } catch { /* the currency name still shows */ }
  }

  /* Resolves once the customer has picked a country. */
  function askCountry() {
    return new Promise((resolve) => {
      const box = document.createElement('dialog');
      box.className = 'ask';
      box.innerHTML = `<form method="dialog"><h2>Choose your country</h2>
        <p>We could not detect it. Prices and payment options depend on where you are.</p>
        <label for="askCountry">Country</label><select id="askCountry" required><option value="">Select a country</option></select>
        <button class="btn">Show prices</button></form>`;
      const select = box.querySelector('select');
      geo.codes.map((c) => [countryName(c), c]).sort((a, b) => a[0].localeCompare(b[0]))
        .forEach(([n, c]) => select.add(new Option(n, c)));
      box.addEventListener('cancel', (e) => e.preventDefault());
      box.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const v = setVisitor(select.value, 'customer');
        box.close(); box.remove(); resolve(v);
      });
      document.body.append(box);
      box.showModal();
    });
  }

  /* ---------- Price ---------- */
  const tiers = (service) => discounts[service === 'comments' ? 'comments' : 'other'];
  const limits = (service) => (service === 'comments' ? { min: 50, max: 100000 } : { min: 200, max: 10000000 });
  function tierPercent(service, qty) {
    let p = 0;
    tiers(service).forEach((t) => { if (qty >= t.minQty) p = t.percent; });
    return p;
  }
  const round2 = (n) => Math.round((n + 1e-9) * 100) / 100;
  function price(platform, service, qty) {
    const rate = rates[visitor.currency][platform][service];
    return round2(rate * qty / 1000 * (1 - tierPercent(service, qty) / 100) * (1 - visitor.rule.discountPercent / 100));
  }
  /* format: the real price, in the currency the customer pays.
     show: the same real price converted to the currency picked in the header.
     Conversion always starts from the price set for the visitor's own country. */
  function format(n, currency = visitor.currency) {
    const digits = Number.isInteger(round2(n)) ? 0 : 2;
    return SYMBOLS[currency] + round2(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  const converted = () => shown !== visitor.currency;
  const show = (n) => format(converted() ? n / exchange[visitor.currency] * exchange[shown] : n, shown);

  /* ---------- Cart: stores what was ordered, never the price ---------- */
  const validItem = (i) => {
    if (!i || !PLATFORMS[i.platform]?.services[i.service] || !Number.isInteger(i.quantity)) return false;
    const l = limits(i.service);
    return i.quantity >= l.min && i.quantity <= l.max && validLink(i.platform, i.url);
  };
  const cart = {
    all() { const c = store.get('cart', localStorage); return Array.isArray(c) ? c.filter(validItem) : []; },
    save(items) { store.set('cart', items.map(({ platform, service, quantity, url }) => ({ platform, service, quantity, url })), localStorage); },
    total() { return round2(cart.all().reduce((s, i) => s + price(i.platform, i.service, i.quantity), 0)); }
  };
  function validLink(platform, text) {
    try {
      const u = new URL(text);
      const host = u.hostname.toLowerCase();
      return /^https?:$/.test(u.protocol) && u.pathname.length > 1 && PLATFORMS[platform].hosts.some((h) => host === h || host.endsWith('.' + h));
    } catch { return false; }
  }

  const title = (i) => `${i.quantity.toLocaleString('en-US')} ${PLATFORMS[i.platform].name} ${PLATFORMS[i.platform].services[i.service][0].toLowerCase()}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function showCountry(el, onChange) {
    el.innerHTML = `<img alt="" width="20" height="15"><span title="${esc(countryName(visitor.code))}">${visitor.currency} (${SYMBOLS[visitor.currency].trim()})</span>`;
    loadFlag(el.querySelector('img'), visitor.code);
    if (onChange) {
      const select = document.createElement('select');
      select.setAttribute('aria-label', 'Show prices in');
      [visitor.currency, ...Object.keys(exchange).filter((c) => c !== visitor.currency && SYMBOLS[c] && exchange[c] > 0)]
        .forEach((c) => select.add(new Option(`${c} (${SYMBOLS[c].trim()})`, c, false, c === shown)));
      select.addEventListener('change', () => {
        shown = select.value;
        store.set('shownCurrency', { country: visitor.code, currency: shown });
        onChange();
      });
      el.append(select);
    } else el.insertAdjacentHTML('beforeend', `<b>${visitor.currency}</b>`);
    el.hidden = false;
  }
  const track = (event, data) => { if (typeof fbq === 'function') fbq('track', event, data); };

  return { PLATFORMS, WHATSAPP, load, detect, askCountry, countryName, tiers, limits, tierPercent, price, format, show, converted, cart, validLink, title, esc, showCountry, track, getJSON,
    get visitor() { return visitor; } };
})();
