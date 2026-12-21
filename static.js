/* Trips and Chill – static behaviour (replaces the Design runtime). Vanilla JS, no dependencies.
   Reproduces: FAQ accordion, mobile menu, enquiry-form -> WhatsApp link composition (via TCSite.waLink). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- CTA label shrink-wrap: when the label wraps onto 2+ lines, size its box to the longest
     line so text and arrow stay grouped and centred (pure progressive enhancement; CSS works without it) ---- */
  function fitCta() {
    $$('.cta-label').forEach(function (l) {
      l.style.width = '';
      var cs = getComputedStyle(l), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
      if (l.offsetParent === null || l.getBoundingClientRect().height < lh * 1.5) return;
      var r = document.createRange(); r.selectNodeContents(l);
      var w = 0; Array.prototype.forEach.call(r.getClientRects(), function (q) { w = Math.max(w, q.width); });
      if (w) l.style.width = Math.ceil(w) + 'px';
    });
  }
  window.addEventListener('resize', fitCta);
  window.addEventListener('load', fitCta);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCta);
  fitCta();

  /* ---- FAQ accordion (one open at a time, like the original) ---- */
  var items = $$('[data-faq]');
  function setFaq(openIdx) {
    items.forEach(function (it, i) {
      var open = i === openIdx, b = $('button', it), p = $('p', it), sign = b && b.lastElementChild;
      if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (p) p.hidden = !open;
      if (sign) sign.textContent = open ? '–' : '+';
    });
  }
  items.forEach(function (it, i) {
    var b = $('button', it);
    if (b) b.addEventListener('click', function () { setFaq(b.getAttribute('aria-expanded') === 'true' ? -1 : i); });
  });

  /* ---- Mobile menu ---- */
  var burger = $('.hdr-burger'), menu = $('#site-menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    var t = null;
    burger.childNodes.forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) t = n; });
    if (t) t.nodeValue = open ? 'Close' : 'Menu';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* ---- Enquiry form -> WhatsApp (text composed exactly as the original page logic) ---- */
  var CFG = {
    home: { kind: 'general', legacy: "Hello Trips and Chill, I'd like to make an enquiry.",
      fields: [['f-service', ' Service needed: ', '.'], ['f-name', ' My name is ', '.'], ['f-where', ' Destination: ', '.'], ['f-when', ' Planned travel: ', '.'], ['f-more', ' Notes: ', '']] },
    uk: { kind: 'uk', legacy: "Hello Trips and Chill, I'd like help with UK visa assistance.",
      fields: [['uk-name', ' My name is ', '.'], ['uk-type', ' Visa type: ', '.'], ['uk-when', ' Planned travel: ', '.'], ['uk-notes', ' Notes: ', '']] },
    schengen: { kind: 'schengen', legacy: "Hello Trips and Chill, I'd like help with Schengen visa assistance.",
      fields: [['sc-name', ' My name is ', '.'], ['sc-where', ' Main destination: ', '.'], ['sc-when', ' Planned travel: ', '.'], ['sc-notes', ' Notes: ', '']] }
  };
  var cfg = CFG[document.body.getAttribute('data-page')];
  if (cfg && window.TCSite) {
    var T = window.TCSite, E = T.config.eligibility;
    var anchors = $$('a[data-wa-form]'), legacy = $$('a[data-wa-legacy]');
    var homeCta = $('a[data-elig-home]'), homeNote = $('[data-elig-home]:not(a)');
    var VISA = { 'UK visa assistance': 'uk', 'Schengen visa assistance': 'schengen' };
    var val = function (id) { var el = document.getElementById(id); return el && el.value ? el.value : ''; };
    var compose = function (prefix, skip) {
      var msg = prefix;
      cfg.fields.forEach(function (f) { if (f[0] !== skip && val(f[0])) msg += f[1] + val(f[0]) + f[2]; });
      return msg;
    };
    var setLabel = function (a, text) {
      var l = $('.cta-label', a); if (l) { l.textContent = text; fitCta(); }
    };
    var update = function () {
      var kind = cfg.kind, free = true;
      if (document.body.getAttribute('data-page') === 'home') {
        kind = VISA[val('f-service')] || null; free = !!kind;
      }
      var href;
      if (free) href = T.waLink(compose(T.eligibilityMessage(kind), kind ? 'f-service' : null));
      else href = T.waLink(compose(cfg.legacy));
      anchors.forEach(function (a) { a.setAttribute('href', href); });
      if (homeCta) { setLabel(homeCta, free ? E.label : 'Continue to WhatsApp'); }
      if (homeNote) homeNote.hidden = !free;
      var lh = T.waLink(compose(cfg.legacy));
      legacy.forEach(function (a) { a.setAttribute('href', lh); });
    };
    cfg.fields.forEach(function (f) {
      var el = document.getElementById(f[0]);
      if (el) { el.addEventListener('input', update); el.addEventListener('change', update); }
    });
    $$('form').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });
    update();
  }
})();
