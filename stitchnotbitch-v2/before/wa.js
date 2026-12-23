/* Stitchnotbitch — floating "chat on WhatsApp" button (Joanna's own number).
 *
 * One file, loaded with `defer` on every page, same pattern as consent.js. The button
 * is built here and not in the HTML because the home page already sits past the 14 KB
 * first-window budget (see NOTES.md): nothing new goes inline.
 *  - It is a plain link to wa.me. Nothing is requested from WhatsApp until the visitor
 *    taps it, so it needs no consent and sets no cookie.
 *  - Hidden while the cookie banner is open: same corner, and the banner must never be
 *    covered. Done in CSS — consent.js puts .cb first in <body>, this button goes last.
 *  - The link sits in its own small <aside> landmark ("Contact"), so it is not loose
 *    content outside the page's landmarks and screen-reader users can jump to it.
 *  - Copy follows <html lang> and re-renders when legal.html's EN/ES toggle flips it.
 *  - On a toy page the pre-filled message names the toy, so Joanna knows which one.
 *  - Wide screens: a pill with words. Phones: the round green button only; the words
 *    stay in the page for screen readers.
 *  - The halo pulses three times and then rests; never under prefers-reduced-motion.
 *
 * PHONE must match content.json site.whatsapp and the number printed in legal.html —
 * generate.py warns if they drift. Wording stays "chat / ask": the site is a showcase,
 * it takes no orders (legal.html says so).
 */
(function () {
  var PHONE = "34602527760";

  var COPY = {
    en: {
      land: "Contact", a: "Chat with Joanna", b: "on WhatsApp",
      hi: "Hi Joanna! I found you on stitchnotbitch.com",
      toy: "Hi Joanna! I'm looking at {toy} on stitchnotbitch.com"
    },
    es: {
      land: "Contacto", a: "Habla con Joanna", b: "por WhatsApp",
      hi: "¡Hola Joanna! Te he encontrado en stitchnotbitch.com",
      toy: "¡Hola Joanna! Estoy viendo {toy} en stitchnotbitch.com"
    }
  };

  var GLYPH = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

  // Green #1A9E4B: 3.5:1 under the white glyph (WhatsApp's own #25D366 is 2:1).
  var CSS =
    ".wa{position:fixed;z-index:900;right:1.25rem;bottom:max(1.25rem,env(safe-area-inset-bottom));display:inline-flex;align-items:center;gap:.9rem;padding:.42rem .42rem .42rem 1.3rem;background:#FFF;color:#5E4A52;border-radius:999px;text-decoration:none;box-shadow:0 10px 28px rgba(94,74,82,.2),0 2px 6px rgba(94,74,82,.1);font-family:\"Nunito\",system-ui,sans-serif;transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s;}" +
    ".wa:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(94,74,82,.26),0 3px 8px rgba(94,74,82,.12);}" +
    ".wa:active{transform:translateY(0);}" +
    ".wa:focus-visible{outline:3px solid #5E4A52;outline-offset:3px;}" +
    ".wa__t{display:flex;flex-direction:column;gap:.1rem;line-height:1.1;text-align:left;white-space:nowrap;}" +
    ".wa__a{font-family:\"Quicksand\",system-ui,sans-serif;font-weight:700;font-size:.98rem;}" +
    ".wa__b{font-size:.78rem;color:#7D6A72;}" +
    ".wa__i{position:relative;display:grid;place-items:center;flex:none;width:2.9rem;height:2.9rem;border-radius:50%;background:#1A9E4B;color:#FFF;}" +
    ".wa__i svg{display:block;width:1.5rem;height:1.5rem;}" +
    ".wa__i::after{content:\"\";position:absolute;inset:0;border-radius:50%;border:2px solid #1A9E4B;opacity:0;pointer-events:none;}" +
    "@media (prefers-reduced-motion:no-preference){.wa__i::after{animation:wa-halo 2.6s cubic-bezier(.22,1,.36,1) 1.5s 3;}}" +
    "@keyframes wa-halo{from{opacity:.7;transform:scale(1);}to{opacity:0;transform:scale(1.7);}}" +
    "@media (prefers-reduced-motion:reduce){.wa{transition:none;}.wa:hover{transform:none;}}" +
    ".cb:not([hidden])~.wa-w{display:none;}" +
    // room under the footer, so the button never sits on its links at the end of the page
    ".foot{padding-bottom:5.9rem;}" +
    "@media (max-width:47.99rem){" +
      ".foot{padding-bottom:5.4rem;}" +
      ".wa{right:.9rem;bottom:max(.9rem,env(safe-area-inset-bottom));padding:.28rem;gap:0;}" +
      ".wa__t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);}" +
      ".wa__i{width:3.2rem;height:3.2rem;}" +
      ".wa__i svg{width:1.7rem;height:1.7rem;}" +
    "}" +
    "@media print{.wa-w{display:none;}}";

  var box, link;
  function lang() { return /^es/i.test(document.documentElement.lang) ? "es" : "en"; }

  function render() {
    var t = COPY[lang()];
    box.setAttribute("aria-label", t.land);
    var h1 = /\/toys\//.test(location.pathname) && document.querySelector("h1");
    var name = h1 ? h1.textContent.replace(/\s+/g, " ").trim() : "";
    var msg = name ? t.toy.replace("{toy}", name) : t.hi;
    link.href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg);
    link.innerHTML = '<span class="wa__t"><span class="wa__a">' + t.a + '</span> <span class="wa__b">' + t.b + "</span></span>" +
      '<span class="wa__i" aria-hidden="true">' + GLYPH + "</span>";
  }

  function init() {
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    box = document.createElement("aside");
    box.className = "wa-w";
    link = document.createElement("a");
    link.className = "wa";
    link.target = "_blank";
    link.rel = "noopener";
    box.appendChild(link);
    render();
    document.body.appendChild(box);

    // legal.html switches EN/ES in place — keep the button in the reader's language.
    new MutationObserver(render)
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
