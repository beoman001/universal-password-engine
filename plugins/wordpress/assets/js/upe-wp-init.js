/* Universal Password Engine — WordPress progressive initializer (zero network calls) */
(function () {
  'use strict';

  function init() {
    var sdk = window.UniversalPasswordEngine;
    var cfg = window.upeWpConfig;
    if (!sdk || typeof sdk.attachToInput !== 'function' || !cfg) {
      return;
    }

    var selectors = ['.upe-attach'];
    if (cfg.attachWpForms) {
      selectors.push('#resetpassform #pass1');
    }

    var targets = document.querySelectorAll(selectors.join(','));
    targets.forEach(function (el) {
      if (!(el instanceof HTMLInputElement)) return;
      if (el.getAttribute('data-upe-attached') === 'true') return;
      el.setAttribute('data-upe-attached', 'true');

      sdk.attachToInput(el, {
        policy: cfg.policy || 'STANDARD',
        preventSubmit: Boolean(cfg.preventSubmit),
        showRequirements: Boolean(cfg.showRequirements),
        showSuggestions: Boolean(cfg.showSuggestions),
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
