/* Wasif Creative Studio: promo card (left) + WhatsApp icon (right) for every demo website.
   Edit the texts here once and all demos update. Uses a shadow root, so it cannot affect a demo's own design. */
(function () {
  "use strict";
  var NUMBER = "923266438812";
  var CARD_MESSAGE = "Hi Wasif, I visited your portfolio and I'm looking for a professional website or another service for my business. I'd like to discuss my requirements with you.";
  var ICON_MESSAGE = "Hello Wasif, I am interested in your website development services. Please share your packages and pricing.";
  var CARD_DELAY = 4000;

  var script = document.currentScript;
  if (!script || document.getElementById("wasif-promo")) return;
  var base = script.src.replace(/[^\/]*$/, "");
  var showIcon = script.getAttribute("data-icon") !== "off"; // data-icon="off" keeps the demo's own icon
  function wa(text) { return "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(text); }

  // Private font names, so the demo's own fonts are never changed.
  if (window.FontFace && document.fonts) {
    [["Wasif Manrope", "manrope.woff2"], ["Wasif DM Sans", "dm-sans.woff2"]].forEach(function (f) {
      document.fonts.add(new FontFace(f[0], "url(" + base + f[1] + ")", { weight: "200 900", display: "swap" }));
    });
  }

  if (showIcon) { // Hide the demo's old floating icon so there are not two.
    var hide = document.createElement("style");
    hide.textContent = ".floating-whatsapp,.whatsapp-float,.floating-wa,a.whatsapp[aria-label]{display:none!important}";
    document.head.appendChild(hide);
  }

  var css = '\
:host{all:initial}\
*{box-sizing:border-box}\
.card{position:fixed;left:24px;bottom:10vh;z-index:49;width:min(390px,calc(100vw - 32px));background:#fff;border:1px solid #e6e6e1;border-top:4px solid #d4af37;border-radius:16px;box-shadow:0 18px 55px #071f1838;color:#17372d;font:400 14px/1.55 "Wasif DM Sans","DM Sans",Arial,sans-serif;text-align:left;opacity:0;transform:translateY(18px);transition:opacity .24s ease,transform .24s ease;overflow:hidden}\
.card[hidden]{display:none}\
.card.is-visible{opacity:1;transform:translateY(0)}\
.main{display:flex;gap:14px;align-items:flex-start;padding:22px 20px 20px;text-decoration:none;color:inherit;outline-offset:-4px}\
.ico{display:grid;place-items:center;flex:0 0 44px;height:44px;border-radius:50%;background:#064e3b;color:#fff;font-size:23px;box-shadow:inset 0 0 0 2px #d4af37}\
.copy{display:flex;flex-direction:column;gap:8px;padding-right:6px}\
.copy strong{font-family:"Wasif Manrope","Manrope",sans-serif;font-size:17px;line-height:1.25;color:#064e3b;padding-right:12px}\
.copy>span{font-size:12px;line-height:1.65;color:#58675f}\
.copy>b{display:inline-flex;align-self:flex-start;gap:9px;align-items:center;background:#064e3b;color:#fff;border-radius:7px;padding:11px 14px;margin-top:3px;font-size:11px;line-height:1.2}\
.copy>b span{color:#d4af37;font-size:15px}\
.close{position:absolute;right:8px;top:7px;z-index:2;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:#f3f5f2;color:#27453b;font:400 23px/1 "Wasif DM Sans",Arial,sans-serif;cursor:pointer}\
.close:hover{background:#e6eee8}\
.close:focus-visible,.main:focus-visible{outline:3px solid #d4af37;outline-offset:3px}\
.main:focus-visible{outline-offset:-4px}\
.wa{position:fixed;right:24px;bottom:25vh;width:60px;height:60px;display:flex;align-items:center;justify-content:center;background:#25D366;color:#fff;border:2px solid #fff;border-radius:50%;box-shadow:0 5px 18px rgba(0,0,0,.25);z-index:49;text-decoration:none;transition:transform .25s ease,box-shadow .25s ease}\
.wa svg{width:34px;height:34px}\
.wa:hover{transform:scale(1.1);box-shadow:0 8px 24px rgba(0,0,0,.3)}\
.wa:focus-visible{outline:3px solid #D4AF37;outline-offset:4px}\
@media(max-width:720px){.card{left:5px;bottom:calc(88px + env(safe-area-inset-bottom));width:calc(100vw - 24px)}.main{padding:20px 16px 17px;gap:11px}.ico{flex-basis:39px;height:39px;font-size:20px}.copy strong{font-size:15px}.copy>span{font-size:11px}.copy>b{font-size:10px;padding:10px 12px}}\
@media(max-width:600px){.wa{right:16px;bottom:18vh;width:54px;height:54px}.wa svg{width:30px;height:30px}}\
@media(prefers-reduced-motion:reduce){.card,.wa{transition:none}}';

  var icon = '<a class="wa" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" title="Chat with us on WhatsApp"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 .8A15.1 15.1 0 0 0 3.1 23.7L1 31l7.5-2A15.1 15.1 0 1 0 16 .8Zm0 27.5a12.3 12.3 0 0 1-6.3-1.7l-.5-.3-4.5 1.2 1.2-4.4-.3-.5A12.4 12.4 0 1 1 16 28.3Zm6.8-9.3c-.4-.2-2.1-1-2.4-1.1-.3-.1-.6-.2-.8.2-.2.4-.9 1.1-1.1 1.3-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.8-1.8-1-.9-1.7-2-1.9-2.4-.2-.4 0-.6.2-.8l.6-.7c.2-.2.2-.4.4-.6.1-.2 0-.5 0-.7l-1.1-2.7c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.5 1.5 3.7c.2.2 2.6 4 6.3 5.5.9.4 1.6.6 2.1.7.9.3 1.7.2 2.3.1.7-.1 2.1-.9 2.4-1.8.3-.9.3-1.6.2-1.8-.1-.1-.3-.2-.7-.4Z"/></svg></a>';
  var card = '<div class="card" role="dialog" aria-labelledby="t" aria-describedby="m" hidden><button class="close" type="button" aria-label="Close WhatsApp promotion">\u00d7</button><a class="main" target="_blank" rel="noopener noreferrer"><span class="ico" aria-hidden="true">\u260f</span><span class="copy"><strong id="t">Need a Website for Your Business?</strong><span id="m">Looking for a professional website for your business? Message me on WhatsApp to discuss your requirements.</span><b>Chat with us on WhatsApp <span aria-hidden="true">\u2197</span></b></span></a></div>';

  var host = document.createElement("div");
  host.id = "wasif-promo";
  var root = host.attachShadow({ mode: "open" });
  root.innerHTML = "<style>" + css + "</style>" + card + (showIcon ? icon : "");
  document.body.appendChild(host);

  if (showIcon) root.querySelector(".wa").href = wa(ICON_MESSAGE);
  var box = root.querySelector(".card");
  var main = root.querySelector(".main");
  var close = root.querySelector(".close");
  main.href = wa(CARD_MESSAGE);
  window.setTimeout(function () {
    box.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("is-visible"); }); });
  }, CARD_DELAY);
  function dismiss() {
    box.classList.remove("is-visible");
    window.setTimeout(function () { box.hidden = true; }, 220);
  }
  close.addEventListener("click", dismiss);
  main.addEventListener("keydown", function (event) { if (event.key === "Escape") dismiss(); });
})();
