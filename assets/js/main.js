/* J2T ELEC — interactions (aucune dépendance) */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Thème clair / sombre ─────────────────────────────────────────────── */
  var themeToggle = $('[data-theme-toggle]');
  var lightSwitch = $('[data-light-switch]');
  var themeMeta = $('meta[name="theme-color"]');
  var themeListeners = [];

  function applyTheme(theme, options) {
    options = options || {};
    if (options.animate && !reducedMotion) {
      root.classList.add('theming');
      window.setTimeout(function () { root.classList.remove('theming'); }, 500);
    }
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.content = theme === 'dark' ? '#07140F' : '#F4F2EB';
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre');
    }
    if (lightSwitch) lightSwitch.setAttribute('aria-checked', String(theme === 'light'));
    if (options.persist) {
      try { localStorage.setItem('j2t-theme', theme); } catch (e) { /* stockage indisponible */ }
    }
    themeListeners.forEach(function (fn) { fn(theme); });
  }

  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', { animate: true, persist: true });
    });
  }

  /* ── En-tête : état au défilement ─────────────────────────────────────── */
  var header = $('.header');
  var dock = $('[data-dock]');
  var contact = $('#devis');
  var contactVisible = false;
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 12);
    if (dock) dock.classList.toggle('is-visible', y > 520 && !contactVisible);
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ── Menu mobile ──────────────────────────────────────────────────────── */
  var menuToggle = $('[data-menu-toggle]');
  var menu = $('#menu-mobile');

  function setMenu(open) {
    if (!menu || !menuToggle) return;
    menu.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    header.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle && menu) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus();
      }
    });
    window.matchMedia('(min-width: 1001px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ── Apparitions au défilement ────────────────────────────────────────── */
  var revealEls = $$('[data-reveal]');
  var stepLists = $$('[data-steps]');

  function reveal(el) {
    el.classList.add('is-in');
    // Une fois l'animation jouée, on rend l'élément à ses styles naturels
    // (sinon le délai d'apparition retarderait aussi les effets de survol).
    window.setTimeout(function () {
      el.removeAttribute('data-reveal');
      el.classList.remove('is-in');
      el.style.removeProperty('--d');
    }, 1800);
  }

  if ('IntersectionObserver' in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        if (entry.target.hasAttribute('data-steps')) entry.target.classList.add('is-in');
        else reveal(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.concat(stepLists).forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.removeAttribute('data-reveal'); });
    stepLists.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── Navigation : section courante ────────────────────────────────────── */
  var navLinks = $$('.nav a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (link) { byId[link.getAttribute('href').slice(1)] = link; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = byId[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ── Barre d'action mobile : masquée quand le formulaire est visible ──── */
  if (dock && contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      contactVisible = entries[0].isIntersecting;
      onScroll();
    }, { threshold: 0.08 }).observe(contact);
  }

  /* ── Tableau électrique interactif ────────────────────────────────────── */
  var board = $('#tableau');
  if (board) {
    var LIMIT_KW = 12;
    var switches = $$('.switch', board);
    var kwEl = $('[data-board-kw]', board);
    var gaugeEl = $('[data-board-gauge]', board);
    var statusEl = $('[data-board-status]', board);
    var liveEl = $('[data-board-live]', board);
    var shown = 0;
    var raf = null;
    var tripTimer = null;

    var isOn = function (sw) { return sw.getAttribute('aria-checked') === 'true'; };
    var format = function (n) {
      return n.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    };
    var total = function () {
      return switches.reduce(function (sum, sw) { return sum + (isOn(sw) ? parseFloat(sw.dataset.kw) : 0); }, 0);
    };

    function render(instant) {
      var target = total();
      gaugeEl.style.setProperty('--p', Math.min(target / LIMIT_KW, 1).toFixed(3));
      window.cancelAnimationFrame(raf);
      if (instant || reducedMotion) {
        shown = target;
        kwEl.textContent = format(target);
        return;
      }
      var from = shown;
      var start = null;
      (function tick(now) {
        if (start === null) start = now;
        var t = Math.min((now - start) / 500, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        shown = from + (target - from) * eased;
        kwEl.textContent = format(shown);
        if (t < 1) raf = window.requestAnimationFrame(tick);
      })(performance.now());
    }

    function trip() {
      board.classList.add('is-tripped');
      statusEl.textContent = 'Surcharge';
      liveEl.textContent = 'Surcharge : le tableau a disjoncté. Un tableau bien dimensionné évite ça.';
      switches.forEach(function (sw) {
        if (sw !== lightSwitch) sw.setAttribute('aria-checked', 'false');
      });
      render();
      window.clearTimeout(tripTimer);
      tripTimer = window.setTimeout(function () {
        board.classList.remove('is-tripped');
        statusEl.textContent = 'Sous tension';
      }, 6000);
    }

    switches.forEach(function (sw) {
      sw.addEventListener('click', function () {
        var next = !isOn(sw);
        if (sw === lightSwitch) {
          applyTheme(next ? 'light' : 'dark', { animate: true, persist: true });
        } else {
          sw.setAttribute('aria-checked', String(next));
        }
        if (board.classList.contains('is-tripped')) {
          window.clearTimeout(tripTimer);
          board.classList.remove('is-tripped');
          statusEl.textContent = 'Sous tension';
        }
        if (total() > LIMIT_KW) {
          trip();
        } else {
          render();
          liveEl.textContent = 'Puissance appelée : ' + format(total()) + ' kilowatts.';
        }
      });
    });

    themeListeners.push(function () { render(); });
    render(true);
  }

  /* ── Liens « service » : présélection dans le formulaire ──────────────── */
  var form = $('#form-devis');

  $$('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (!form) return;
      var radio = $$('input[name="besoin"]', form).filter(function (input) {
        return input.value === link.dataset.service;
      })[0];
      if (radio) radio.checked = true;
    });
  });

  /* ── Formulaire de devis ──────────────────────────────────────────────── */
  if (form) {
    var successBox = $('[data-form-success]');
    var successTitle = $('[data-form-success-title]');
    var successText = $('[data-form-success-text]');
    var errorBox = $('[data-form-error]', form);
    var submitBtn = $('.form__submit', form);

    var validators = {
      nom: function (v) { return v.trim().length >= 2; },
      telephone: function (v) {
        var digits = v.replace(/[\s.\-()]/g, '');
        return /^(?:\+33|0033|0)[1-9]\d{8}$/.test(digits);
      },
      email: function (v) { return v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
      code_postal: function (v) { return v.trim() === '' || /^\d{5}$/.test(v.trim()); }
    };

    function check(input) {
      var rule = validators[input.name];
      if (!rule) return true;
      var valid = rule(input.value);
      var error = document.getElementById(input.getAttribute('aria-describedby'));
      input.setAttribute('aria-invalid', String(!valid));
      if (error) error.hidden = valid;
      return valid;
    }

    Object.keys(validators).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      // On valide à la sortie du champ, puis en direct une fois l'erreur affichée.
      input.addEventListener('blur', function () { if (input.value !== '') check(input); });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') check(input);
      });
    });

    function showSuccess(title, text) {
      successTitle.textContent = title;
      successText.textContent = text;
      form.hidden = true;
      successBox.hidden = false;
      successBox.focus();
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      errorBox.hidden = true;

      var invalid = Object.keys(validators)
        .map(function (name) { return form.elements[name]; })
        .filter(function (input) { return input && !check(input); });
      if (invalid.length) {
        invalid[0].focus();
        return;
      }

      // Piège anti-robots : un humain ne remplit pas ce champ invisible.
      if (form.elements.site_web.value) {
        showSuccess('Demande bien reçue.', 'Merci ! Nous vous rappelons sous 24 h ouvrées.');
        return;
      }

      var data = new FormData(form);
      data.delete('site_web');
      var endpoint = form.dataset.endpoint;

      if (!endpoint) {
        // Pas de service d'envoi configuré : on prépare un e-mail ou, à défaut, un SMS prérempli.
        var lines = [
          'Demande de devis — ' + (data.get('besoin') || ''),
          'Nom : ' + data.get('nom'),
          'Téléphone : ' + data.get('telephone'),
          'E-mail : ' + (data.get('email') || '—'),
          'Code postal : ' + (data.get('code_postal') || '—'),
          '',
          data.get('message') || ''
        ];
        var body = encodeURIComponent(lines.join('\n').trim());
        if (form.dataset.mailto) {
          window.location.href = 'mailto:' + form.dataset.mailto +
            '?subject=' + encodeURIComponent('Demande de devis — ' + (data.get('besoin') || 'J2T ELEC SERVICE')) +
            '&body=' + body;
          showSuccess('Votre e-mail est prêt.', 'Il ne vous reste qu’à l’envoyer depuis votre messagerie, qui vient de s’ouvrir.');
        } else {
          window.location.href = 'sms:' + form.dataset.sms + '?&body=' + body;
          showSuccess('Votre message est prêt.', 'Il ne vous reste qu’à l’envoyer depuis votre application SMS, qui vient de s’ouvrir. Rien ne s’est ouvert ? Appelez-nous directement.');
        }
        return;
      }

      submitBtn.setAttribute('aria-busy', 'true');
      fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          showSuccess('Demande bien reçue.', 'Merci ! Nous vous rappelons sous 24 h ouvrées.');
        })
        .catch(function () {
          errorBox.textContent = 'L’envoi n’a pas abouti. Réessayez dans un instant ou appelez-nous directement.';
          errorBox.hidden = false;
        })
        .then(function () { submitBtn.removeAttribute('aria-busy'); });
    });
  }

  /* ── Année du pied de page ────────────────────────────────────────────── */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
