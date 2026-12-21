/* ==========================================================================
   Trips and Chill: site configuration and WhatsApp utility (prototype)
   One place for business details, publish flags, navigation and WhatsApp
   messages. Pages read from window.TCSite and never hard-code these values.
   Plain data and functions only; it does not build any UI.
   ========================================================================== */
(function () {
  var CONFIG = {
    /* 'prototype': unconfirmed items show a clearly marked fallback for reviewers.
       'release':   unconfirmed items are removed from the public page entirely. */
    mode: 'prototype',

    business: {
      name: 'Trips and Chill',
      /* Official Trips and Chill WhatsApp number (supplied by the founder, 08113785376).
         Digits only, with country code. Every page reads it from here. */
      whatsappNumber: '2348113785376',
      /* Official Trips and Chill business email (supplied by the founder). Matches the
         privacy enquiries address shown on the Privacy Policy page. */
      email: 'TripsandChillsbysafari@gmail.com',
      registration: ''
    },

    /* Anything false is kept out of public-facing content. */
    publish: {
      fees: false,
      serviceTimeline: false,
      consultationPolicy: false,
      refundTerms: false,
      documentChecklists: false,
      registrationDetails: false,
      responseTime: false
    },

    /* Single source for navigation (Phase 1: four pages; About and Explore removed).
       group: 'visa' links also appear under "Visa assistance" in the footer. */
    nav: [
      { label: 'UK visa', href: 'uk.html', id: 'uk', group: 'visa' },
      { label: 'Schengen visa', href: 'schengen.html', id: 'schengen', group: 'visa' },
      { label: 'Services', href: 'services.html', id: 'services', group: 'page' }
    ],
    home: 'index.html',
    /* "Get visa assistance" takes the visitor to the visa choice on the homepage first.
       It does not open WhatsApp, so people understand the service before enquiring. */
    navCta: { label: 'Get visa assistance', href: 'index.html#visa' },

    /* Shared chrome content */
    chrome: {
      logoLabel: 'Trips and Chill · Logo',   /* placeholder until the approved logo asset is supplied */
      announcement: 'Planning a trip? Start with a clear, no-pressure conversation.',
      tagline: 'Thoughtful travel assistance for journeys across borders.',
      copyright: '© Trips and Chill. All rights reserved.',
      legal: 'Travel assistance only. Visa decisions rest with the relevant authorities.'
    },

    /* Prefilled WhatsApp messages by service. Wording for uk, schengen, flights and
       hotels is from the approved brief; insurance, tours and general are DRAFTS
       following the same pattern and need approval. */
    services: {
      general:   { title: 'General enquiry', approved: false,
                   message: "Hello Trips and Chill, I'd like to make an enquiry." },
      uk:        { title: 'UK visa assistance', approved: true,
                   message: "Hello Trips and Chill, I'm interested in your UK visa assistance service. I'd like to understand the process, service inclusions and fees." },
      schengen:  { title: 'Schengen visa assistance', approved: true,
                   message: "Hello Trips and Chill, I'm interested in your Schengen visa assistance service. I'd like to understand the process, service inclusions and fees." },
      flights:   { title: 'Flight assistance', approved: true,
                   message: "Hello Trips and Chill, I'm interested in your flight assistance service. I'd like to understand the available options." },
      hotels:    { title: 'Hotel assistance', approved: true,
                   message: "Hello Trips and Chill, I'm interested in your hotel assistance service. I'd like to understand the available options." },
      insurance: { title: 'Travel insurance assistance', approved: false,
                   message: "Hello Trips and Chill, I'm interested in your travel insurance assistance service. I'd like to understand the available options." },
      tours:     { title: 'Tour assistance', approved: false,
                   message: "Hello Trips and Chill, I'm interested in your tour assistance service. I'd like to understand the available options." }
    },

    /* Free Visa Eligibility Check offer. One place for the button label, the supporting
       explanation and the WhatsApp opening messages. Applies to visa enquiries only
       (general, UK, Schengen); other service enquiries keep their own messages above.
       Messages are DRAFTS pending founder approval. */
    eligibility: {
      approved: false,
      label: 'Get a Free Visa Eligibility Check',
      note: 'Start with a free preliminary visa eligibility check. Our team will help you understand your next steps. Visa application assistance is available separately at a service charge.',
      messages: {
        general:  "Hello Trips and Chill, I'd like to request a free visa eligibility check.",
        uk:       "Hello Trips and Chill, I'd like to request a free eligibility check for a UK visa.",
        schengen: "Hello Trips and Chill, I'd like to request a free eligibility check for a Schengen visa."
      }
    },

    /* Official sources linked from the visa pages (verify before release). */
    official: {
      uk: [
        { label: 'GOV.UK: Standard Visitor visa', url: 'https://www.gov.uk/standard-visitor' },
        { label: 'GOV.UK: All visas and immigration', url: 'https://www.gov.uk/browse/visas-immigration' }
      ],
      schengen: [
        { label: 'European Commission: Migration and Home Affairs', url: 'https://home-affairs.ec.europa.eu/' }
      ]
    }
  };

  function hasNumber() { return /^\d{8,15}$/.test(CONFIG.business.whatsappNumber || ''); }

  /* 'live'     number configured: the CTA opens WhatsApp with the message prefilled.
     'fallback' prototype and no number: the CTA shows the message and a notice instead.
     'hidden'   release and no number: the CTA is not rendered. */
  function ctaState() {
    if (hasNumber()) return 'live';
    return CONFIG.mode === 'release' ? 'hidden' : 'fallback';
  }

  function message(service, context) {
    var s = CONFIG.services[service] || CONFIG.services.general;
    var text = s.message;
    if (context) {
      var parts = [];
      if (context.name) parts.push('My name is ' + context.name + '.');
      if (context.when) parts.push('Planned travel: ' + context.when + '.');
      if (context.notes) parts.push('Notes: ' + context.notes);
      if (parts.length) text += ' ' + parts.join(' ');
    }
    return text;
  }

  /* Returns '' unless a real number is configured, so no fake link can exist. */
  function waUrl(service, context) {
    if (!hasNumber()) return '';
    return 'https://wa.me/' + CONFIG.business.whatsappNumber + '?text=' + encodeURIComponent(message(service, context));
  }

  /* Builds a wa.me link with the message encoded. Returns '#' if no number is set. */
  function waLink(text) {
    if (!hasNumber()) return '#';
    return 'https://wa.me/' + CONFIG.business.whatsappNumber + '?text=' + encodeURIComponent(text || '');
  }

  /* True when a publish flag is on, or in prototype mode when the caller wants to preview. */
  function shown(flag) { return CONFIG.publish[flag] === true; }

  window.TCSite = {
    config: CONFIG,
    ctaState: ctaState,
    message: message,
    waUrl: waUrl,
    waLink: waLink,
    eligibilityMessage: function (kind) { var m = CONFIG.eligibility.messages; return m[kind] || m.general; },
    shown: shown,
    /* Release gate: lists what must be fixed before a public release. */
    releaseIssues: function () {
      var issues = [];
      if (!hasNumber()) issues.push('WhatsApp number not configured');
      if (!CONFIG.eligibility.approved) issues.push('Free eligibility check wording not approved');
      Object.keys(CONFIG.services).forEach(function (k) {
        if (!CONFIG.services[k].approved) issues.push('WhatsApp message not approved: ' + k);
      });
      return issues;
    }
  };

  /* Pages render after load, so the browser's own jump to #section finds nothing.
     Retry briefly until the target exists, then scroll to it. */
  function scrollToHash() {
    var id = (window.location.hash || '').replace('#', '');
    if (!id) return;
    var tries = 0;
    var timer = setInterval(function () {
      var el = document.getElementById(id);
      tries += 1;
      if (el) { clearInterval(timer); el.scrollIntoView(); }
      else if (tries > 30) { clearInterval(timer); }
    }, 100);
  }
  scrollToHash();
})();
