/** Дизайн-система :3000 — шапка, hero-лента, reveal */
(function () {
  'use strict';

  var header = document.getElementById('header');
  var hero = document.getElementById('hero');
  if (!header || !hero) return;

  function updateHeader() {
    var heroBottom = hero.offsetHeight;
    var scrolled = window.scrollY > 60;
    var pastHero = window.scrollY > heroBottom - 100;
    header.classList.toggle('header--scrolled', scrolled);
    header.classList.toggle('header--dark', !pastHero);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('nav--open');
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('nav--open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  if ('IntersectionObserver' in window) {
    var revealEls = document.querySelectorAll('.reveal');
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('reveal--visible');
    });
  }

  function animateCounter(el, target) {
    var duration = 2000;
    var start = performance.now();
    function step(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            animateCounter(el, parseInt(el.dataset.count, 10));
            counterObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );
    document.querySelectorAll('[data-count]').forEach(function (el) {
      counterObserver.observe(el);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 16;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (y < hero.offsetHeight) {
      var stats = document.querySelector('.hero__stats');
      if (stats) stats.style.transform = 'translateY(' + (y * 0.15) + 'px)';
    }
  }, { passive: true });
})();
