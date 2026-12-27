(async () => {
  const $ = (id) => document.getElementById(id);
  const names = Object.keys(SE.PLATFORMS), num = (n) => n.toLocaleString('en-US');
  const drawer = $('cart');
  try {
    await SE.load();
    if (!(await SE.detect())) await SE.askCountry();
  } catch {
    $('loading').innerHTML = 'Prices could not load. Check your connection, then <button type="button" class="link" onclick="location.reload()">reload the page</button>.';
    return;
  }
  const redraw = [];
  SE.showCountry($('country'), () => { redraw.forEach((draw) => draw()); drawCart(); });
  const error = (id, text) => { $(id).textContent = text; $(id).hidden = !text; };

  function setupCard(p) {
    const service = $(`${p}Service`), quantity = $(`${p}Quantity`), custom = $(`${p}Custom`), url = $(`${p}Url`);
    const isCustom = () => quantity.value === 'custom';
    const qty = () => Number(isCustom() ? custom.value : quantity.value);
    const ok = () => { const l = SE.limits(service.value); return Number.isInteger(qty()) && qty() >= l.min && qty() <= l.max; };
    const rangeText = () => { const l = SE.limits(service.value); return `Enter a whole number from ${num(l.min)} to ${num(l.max)}.`; };

    function drawPrice() {
      $(`${p}CustomBox`).hidden = !isCustom();
      const off = ok() ? SE.tierPercent(service.value, qty()) : 0;
      $(`${p}Price`).textContent = ok() ? SE.show(SE.price(p, service.value, qty())) : '';
      $(`${p}Off`).textContent = off > 0 ? `${off}% off` : '';
      error(`${p}QtyError`, isCustom() && custom.value !== '' && !ok() ? rangeText() : '');
    }
    function drawService() {
      const [label, example] = SE.PLATFORMS[p].services[service.value];
      quantity.replaceChildren(...SE.tiers(service.value).map(({ minQty }) =>
        new Option(`${num(minQty)} ${label} – ${SE.show(SE.price(p, service.value, minQty))}`, minQty)), new Option('Select Custom Quantity...', 'custom'));
      const l = SE.limits(service.value);
      custom.value = ''; custom.placeholder = `${num(l.min)} to ${num(l.max)}`;
      url.placeholder = example;
      drawPrice();
    }
    service.replaceChildren(...Object.entries(SE.PLATFORMS[p].services).map(([k, [label]]) => new Option(label, k)));
    drawService();
    redraw.push(() => { // new currency: update every price, keep what the customer picked
      const label = SE.PLATFORMS[p].services[service.value][0];
      [...quantity.options].forEach((o) => { if (o.value !== 'custom') o.text = `${num(+o.value)} ${label} – ${SE.show(SE.price(p, service.value, +o.value))}`; });
      drawPrice();
    });

    service.addEventListener('change', () => {
      drawService(); error(`${p}UrlError`, '');
      SE.track('ViewContent', { content_name: service.value, content_category: p, currency: SE.visitor.currency, value: SE.price(p, service.value, 1000), content_ids: [`${p}_${service.value}`] });
    });
    quantity.addEventListener('change', () => { drawPrice(); if (isCustom()) custom.focus(); });
    custom.addEventListener('input', drawPrice);
    url.addEventListener('input', () => error(`${p}UrlError`, ''));
    $(`${p}Form`).addEventListener('submit', (e) => {
      e.preventDefault();
      if (!ok()) { error(`${p}QtyError`, rangeText()); custom.focus(); return; }
      const link = url.value.trim();
      if (!SE.validLink(p, link)) { error(`${p}UrlError`, `Paste a full ${SE.PLATFORMS[p].name} link that starts with https://`); url.focus(); return; }
      const item = { platform: p, service: service.value, quantity: qty(), url: link };
      SE.cart.save([...SE.cart.all(), item]);
      SE.track('AddToCart', { content_name: item.service, content_category: p, quantity: item.quantity, currency: SE.visitor.currency, value: SE.price(p, item.service, item.quantity), content_ids: [`${p}_${item.service}`] });
      url.value = '';
      drawCart(); openCart();
    });
  }

  function drawCart() {
    const items = SE.cart.all();
    $('cartCount').textContent = items.length;
    $('cartItems').innerHTML = items.length ? items.map((i, n) => `<li><b>${SE.title(i)}</b><p>${SE.esc(i.url)}</p>
      <div><strong>${SE.show(SE.price(i.platform, i.service, i.quantity))}</strong><button type="button" class="link" data-remove="${n}" aria-label="Remove ${SE.title(i)}">Remove</button></div></li>`).join('')
      : '<li class="empty">Your cart is empty. Add a service from any platform.</li>';
    $('cartTotal').textContent = SE.show(SE.cart.total());
    $('cartPay').textContent = `You pay ${SE.format(SE.cart.total())} at checkout.`;
    $('cartPay').hidden = !items.length || !SE.converted();
    const min = SE.visitor.rule.minimumOrder, short = items.length > 0 && SE.cart.total() < min;
    error('cartError', short ? `The minimum order is ${SE.format(min)}. Add another service to continue.` : '');
    $('checkout').disabled = !items.length || short;
  }
  function openCart() { if (!drawer.open) drawer.showModal(); }
  $('cartOpen').addEventListener('click', openCart);
  $('cartClose').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) drawer.close();
    const n = e.target.dataset?.remove;
    if (n !== undefined) { const c = SE.cart.all(); c.splice(+n, 1); SE.cart.save(c); drawCart(); }
  });
  $('checkout').addEventListener('click', () => { location.href = 'checkout.html'; });
  window.addEventListener('pageshow', (e) => { if (e.persisted) drawCart(); });

  names.forEach(setupCard);
  drawCart();
  $('loading').hidden = true; $('platformCards').hidden = false;
})();
