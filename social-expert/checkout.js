(async () => {
  const $ = (id) => document.getElementById(id);
  let payments;
  try {
    await SE.load();
    payments = await SE.getJSON('payments.json');
    if (!(await SE.detect())) await SE.askCountry();
  } catch {
    $('loading').innerHTML = 'Checkout could not load. Check your connection, then <button type="button" class="link" onclick="location.reload()">reload the page</button>.';
    return;
  }
  $('loading').hidden = true;

  const items = SE.cart.all();
  if (!items.length || SE.cart.total() < SE.visitor.rule.minimumOrder) { $('empty').hidden = false; return; }

  const total = SE.format(SE.cart.total());
  $('items').innerHTML = items.map((i) => `<tr><td data-l="Platform">${SE.PLATFORMS[i.platform].name}</td><td data-l="Service">${SE.PLATFORMS[i.platform].services[i.service][0]}</td>
    <td data-l="Quantity">${i.quantity.toLocaleString('en-US')}</td><td data-l="Link"><a href="${SE.esc(i.url)}" target="_blank" rel="noopener">${SE.esc(i.url)}</a></td>
    <td data-l="Price">${SE.format(SE.price(i.platform, i.service, i.quantity))}</td></tr>`).join('');
  $('total').textContent = total;
  $('payAmount').textContent = total;
  if (SE.converted()) { $('about').textContent = `About ${SE.show(SE.cart.total())}`; $('about').hidden = false; }

  const pay = payments[SE.visitor.rule.payment];
  const row = (label, value, copy) => `<div class="row"><dt>${label}</dt><dd>${SE.esc(value)}</dd>${copy ? `<button type="button" class="copy" data-copy="${SE.esc(value)}">Copy</button>` : ''}</div>`;
  $('method').textContent = pay.method;
  $('details').innerHTML = `<p>${SE.esc(pay.description)}</p>` + (pay.qrCode
    ? `<img class="qr" src="${SE.esc(pay.qrCode)}" alt="QR code for ${SE.esc(pay.method)}">`
    : `<dl>${row('Name', pay.name)}${pay.number ? row('Number', pay.number, true) : ''}${pay.email ? row('PayPal email', pay.email, true) : ''}</dl>`);
  $('details').addEventListener('click', async (e) => {
    const value = e.target.dataset?.copy;
    if (!value) return;
    try { await navigator.clipboard.writeText(value); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Select and copy'; }
    setTimeout(() => { e.target.textContent = 'Copy'; }, 2000);
  });
  $('otherMethod').href = `https://wa.me/${SE.WHATSAPP}?text=${encodeURIComponent('Hello, I want to know about another payment method.')}`;

  $('send').addEventListener('click', () => {
    const lines = ['*New order*', ''];
    items.forEach((i, n) => lines.push(`*${n + 1}. ${SE.title(i)}*`, `Link: ${i.url}`, `Price: ${SE.format(SE.price(i.platform, i.service, i.quantity))}`, ''));
    lines.push(`*Total: ${total} (${SE.visitor.currency})*`, `Country: ${SE.countryName(SE.visitor.code)}${SE.visitor.source === 'customer' ? ' (chosen by customer)' : ''}`, `Payment: ${pay.method}`);
    const note = $('note').value.trim();
    if (note) lines.push(`Note: ${note}`);
    lines.push('', 'I am attaching my payment screenshot in this chat.');
    const data = { currency: SE.visitor.currency, value: SE.cart.total(), num_items: items.length };
    SE.track('InitiateCheckout', data);
    SE.track('Purchase', { currency: data.currency, value: data.value });
    const link = `https://wa.me/${SE.WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    $('again').href = link;
    $('sent').hidden = false;
    $('send').href = link; // the click then follows this link, so pop-up blockers do not stop it
  });
  $('fresh').addEventListener('click', () => { SE.cart.save([]); location.href = 'index.html'; });
  $('page').hidden = false;
})();
