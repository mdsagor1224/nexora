/*!
 * NEXORA AI — main.js
 * Vanilla JavaScript — no dependencies
 */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* 1. Sticky navbar state                                              */
  /* ------------------------------------------------------------------ */
  var navbar = document.querySelector('.navbar-nexora');
  function handleNavScroll() {
    if (!navbar) return;
    if (window.scrollY > 24) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  }
  document.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  /* ------------------------------------------------------------------ */
  /* 2. Mobile menu toggle                                               */
  /* ------------------------------------------------------------------ */
  var navToggle = document.querySelector('.navbar-nexora__toggle');
  var mobileMenu = document.querySelector('.mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var isOpen = mobileMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Reveal on scroll (IntersectionObserver)                          */
  /* ------------------------------------------------------------------ */
  var revealEls = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 90 + 'ms';
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Safety net: guarantee every reveal element becomes visible even if the
  // observer misses an element (e.g. zero-height container at observe time).
  window.setTimeout(function () {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }, 2500);

  /* ------------------------------------------------------------------ */
  /* 4. Animated number counters                                         */
  /* ------------------------------------------------------------------ */
  var counters = document.querySelectorAll('[data-counter]');
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-counter'));
    var decimals = (el.getAttribute('data-counter').split('.')[1] || '').length;
    var duration = 1800;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = value.toFixed(decimals);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    }
    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals);
    } else {
      requestAnimationFrame(step);
    }
  }

  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ------------------------------------------------------------------ */
  /* 5. FAQ accordion                                                     */
  /* ------------------------------------------------------------------ */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq-item__question');
    var answer = item.querySelector('.faq-item__answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');

      faqItems.forEach(function (other) {
        other.classList.remove('is-open');
        other.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-item__answer').style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* 6. Pricing monthly / yearly toggle                                   */
  /* ------------------------------------------------------------------ */
  var pricingSwitch = document.querySelector('.switch-nexora');
  var priceEls = document.querySelectorAll('[data-monthly][data-yearly]');
  var labelMonthly = document.querySelector('[data-label="monthly"]');
  var labelYearly = document.querySelector('[data-label="yearly"]');

  function setPricing(isYearly) {
    priceEls.forEach(function (el) {
      el.textContent = isYearly ? el.getAttribute('data-yearly') : el.getAttribute('data-monthly');
    });
    if (labelMonthly && labelYearly) {
      labelMonthly.classList.toggle('active', !isYearly);
      labelYearly.classList.toggle('active', isYearly);
    }
  }

  if (pricingSwitch) {
    pricingSwitch.addEventListener('click', function () {
      var isOn = pricingSwitch.classList.toggle('is-on');
      pricingSwitch.setAttribute('aria-checked', String(isOn));
      setPricing(isOn);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 7. Back to top button                                                */
  /* ------------------------------------------------------------------ */
  var backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    document.addEventListener('scroll', function () {
      backToTop.classList.toggle('is-visible', window.scrollY > 500);
    }, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 8. Smooth scroll for in-page anchor links                            */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId.length < 2) return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var offset = 90;
        var top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* 9. Neural network canvas — signature hero animation                  */
  /* ------------------------------------------------------------------ */
  function initNeuralCanvas(canvas) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var nodes = [];
    var w, h, dpr;
    var NODE_COUNT = window.innerWidth < 768 ? 22 : 40;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeNodes() {
      nodes = [];
      for (var i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 1.6 + 0.8
        });
      }
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i], b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          var maxDist = 140;
          if (dist < maxDist) {
            ctx.strokeStyle = 'rgba(0,255,102,' + (0.16 * (1 - dist / maxDist)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,255,102,0.55)';
        ctx.fill();
      }
      if (!prefersReducedMotion) requestAnimationFrame(tick);
    }

    resize();
    makeNodes();
    tick();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resize();
        makeNodes();
      }, 200);
    });
  }

  initNeuralCanvas(document.querySelector('.neural-canvas'));

  /* ------------------------------------------------------------------ */
  /* 10. Set current year in footer                                       */
  /* ------------------------------------------------------------------ */
  var yearEl = document.querySelector('[data-current-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------ */
  /* 11. Newsletter form (demo — no backend)                              */
  /* ------------------------------------------------------------------ */
  var newsletterForm = document.querySelector('.footer-nexora__newsletter');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = newsletterForm.querySelector('input');
      var btn = newsletterForm.querySelector('button');
      if (input && input.value.trim()) {
        btn.textContent = 'Subscribed';
        input.value = '';
        setTimeout(function () { btn.textContent = 'Subscribe'; }, 2400);
      }
    });
  }
})();
