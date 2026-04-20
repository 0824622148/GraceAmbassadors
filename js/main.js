/* ============================================================
   GRACE AMBASSADORS CHURCH — main.js
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. NAVBAR — scroll shadow + hamburger menu + active link
  ---------------------------------------------------------- */
  var navbar     = document.getElementById('navbar');
  var hamburger  = document.getElementById('hamburger');
  var navLinks   = document.getElementById('navLinks');

  // Scroll shadow
  if (navbar) {
    function onNavScroll() {
      navbar.classList.toggle('navbar--scrolled', window.scrollY > 20);
    }
    window.addEventListener('scroll', onNavScroll, { passive: true });
    onNavScroll();
  }

  // Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    navLinks.querySelectorAll('.navbar__link').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('click', function (e) {
      if (navbar && !navbar.contains(e.target) && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ----------------------------------------------------------
     2. ACTIVE NAV LINK — IntersectionObserver per section
  ---------------------------------------------------------- */
  var navLinkEls = document.querySelectorAll('.navbar__link[href^="#"]');

  if (navLinkEls.length > 0 && 'IntersectionObserver' in window) {
    var sectionIds = Array.from(navLinkEls).map(function (l) {
      return l.getAttribute('href').replace('#', '');
    });

    var activeSection = null;

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          activeSection = entry.target.id;
          navLinkEls.forEach(function (link) {
            var href = link.getAttribute('href');
            link.classList.toggle('active', href === '#' + activeSection);
          });
        }
      });
    }, {
      rootMargin: '-40% 0px -55% 0px',
      threshold: 0
    });

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------
     3. GIVE FORM — frequency toggle + amount selection
  ---------------------------------------------------------- */
  var freqBtns       = document.querySelectorAll('.give-freq-btn');
  var amountBtns     = document.querySelectorAll('.give-amount-btn');
  var customWrap     = document.getElementById('customAmountWrap');
  var customInput    = document.getElementById('customAmount');
  var proceedBtn     = document.getElementById('proceedBtn');
  var giveError      = document.getElementById('giveError');

  freqBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      freqBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });

  amountBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      amountBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      clearGiveError();

      var isCustom = btn.dataset.amount === 'custom';
      if (customWrap) {
        customWrap.style.display = isCustom ? 'block' : 'none';
        if (isCustom && customInput) customInput.focus();
        else if (customInput) customInput.value = '';
      }
    });
  });

  if (proceedBtn) {
    proceedBtn.addEventListener('click', function () {
      var activeFreqBtn  = document.querySelector('.give-freq-btn.active');
      var activeAmtBtn   = document.querySelector('.give-amount-btn.active');

      if (!activeAmtBtn) {
        showGiveError('Please select a donation amount to continue.');
        return;
      }

      var isCustom = activeAmtBtn.dataset.amount === 'custom';
      var amount;

      if (isCustom) {
        amount = parseFloat(customInput ? customInput.value : '');
        if (!amount || amount < 5) {
          showGiveError('Please enter a valid amount (minimum R5).');
          if (customInput) customInput.focus();
          return;
        }
      } else {
        amount = parseFloat(activeAmtBtn.dataset.amount);
      }

      var freq = activeFreqBtn ? activeFreqBtn.dataset.value : 'one-time';
      var freqLabel = freq === 'monthly' ? 'monthly' : 'one-time';

      // Placeholder — replace the alert below with your payment link (e.g. PayFast):
      // window.location.href = 'https://your-payment-link.com?amount=' + amount + '&freq=' + freq;
      alert(
        'Thank you for your generosity!\n\n' +
        'Donation: R' + amount.toFixed(2) + ' (' + freqLabel + ')\n\n' +
        'Please connect a payment provider (PayFast, Stripe, PayPal, etc.) to process this donation.'
      );
    });
  }

  function showGiveError(msg) {
    if (giveError) {
      giveError.textContent = msg;
      giveError.style.display = 'block';
    }
  }

  function clearGiveError() {
    if (giveError) {
      giveError.textContent = '';
      giveError.style.display = 'none';
    }
  }

  /* ----------------------------------------------------------
     4. FORM VALIDATION — contact & prayer request forms
  ---------------------------------------------------------- */
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validateForm(formEl) {
    var valid = true;
    formEl.querySelectorAll('[data-required]').forEach(function (field) {
      var errorEl = formEl.querySelector('[data-error-for="' + field.id + '"]');
      var isEmpty = !field.value.trim();
      var isBadEmail = field.type === 'email' && field.value.trim() && !validateEmail(field.value.trim());

      if (isEmpty) {
        valid = false;
        field.classList.add('input--error');
        if (errorEl) errorEl.textContent = 'This field is required.';
      } else if (isBadEmail) {
        valid = false;
        field.classList.add('input--error');
        if (errorEl) errorEl.textContent = 'Please enter a valid email address.';
      } else {
        field.classList.remove('input--error');
        if (errorEl) errorEl.textContent = '';
      }
    });
    return valid;
  }

  function showSuccessMessage(form, msg) {
    var existing = form.querySelector('.form-success');
    if (existing) existing.remove();

    var div = document.createElement('div');
    div.className = 'form-success';
    div.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">' +
      '<polyline points="20 6 9 17 4 12"></polyline></svg>' +
      '<span>' + msg + '</span>';
    form.appendChild(div);

    form.reset();
    form.querySelectorAll('.input--error').forEach(function (f) { f.classList.remove('input--error'); });
    form.querySelectorAll('[data-error-for]').forEach(function (e) { e.textContent = ''; });

    setTimeout(function () {
      if (div.parentNode) div.remove();
    }, 6000);
  }

  ['contactForm', 'prayerForm'].forEach(function (id) {
    var form = document.getElementById(id);
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (validateForm(form)) {
        var msg = id === 'prayerForm'
          ? 'Your prayer request has been submitted. Our team will pray for you.'
          : 'Your message has been sent. We\'ll get back to you soon!';
        showSuccessMessage(form, msg);
      }
    });

    form.querySelectorAll('input, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.classList.contains('input--error')) {
          field.classList.remove('input--error');
          var errorEl = form.querySelector('[data-error-for="' + field.id + '"]');
          if (errorEl) errorEl.textContent = '';
        }
      });
    });
  });

  /* ----------------------------------------------------------
     5. SCROLL REVEAL — fade-in and stagger animations
  ---------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    });

    document.querySelectorAll('.fade-in, .stagger-children').forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: make everything visible immediately
    document.querySelectorAll('.fade-in, .stagger-children').forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ----------------------------------------------------------
     6. SERMON PLAY BUTTON — open video in new tab (placeholder)
  ---------------------------------------------------------- */
  document.querySelectorAll('.sermon-card__play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card  = btn.closest('.sermon-card');
      var title = card ? (card.querySelector('.sermon-card__title') || {}).textContent : 'Sermon';
      // Replace with actual YouTube/Vimeo embed or link
      alert('Now playing: ' + (title || 'Sermon') + '\n\nConnect your video hosting service to enable playback.');
    });
  });

  /* ----------------------------------------------------------
     7. CURRENT YEAR in footer copyright
  ---------------------------------------------------------- */
  var yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
