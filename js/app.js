/** Сборка страницы */
(function () {
  var lastCalculation = null;

  document.addEventListener('DOMContentLoaded', function () {
    var ribbonEl = document.getElementById('hero-ribbon');
    if (ribbonEl && FASAD_DATA.HERO_RIBBON && FASAD_DATA.HERO_RIBBON.length) {
      var imgs = FASAD_DATA.HERO_RIBBON;
      function ribbonGroup() {
        return imgs.map(function (src, i) {
          return '<figure class="hero__ribbon-item"><img src="' + src + '" alt="" width="420" height="560" loading="' + (i < 4 ? 'eager' : 'lazy') + '" decoding="async"></figure>';
        }).join('');
      }
      ribbonEl.innerHTML =
        '<div class="hero__ribbon-row hero__ribbon-row--top">' +
          '<div class="hero__ribbon-track">' + ribbonGroup() + ribbonGroup() + '</div>' +
        '</div>' +
        '<div class="hero__ribbon-row hero__ribbon-row--bottom">' +
          '<div class="hero__ribbon-track hero__ribbon-track--reverse">' + ribbonGroup() + ribbonGroup() + '</div>' +
        '</div>';
    }

    document.getElementById('advantages-grid').innerHTML = FASAD_DATA.ADVANTAGES.map(function (a) {
      var shellClass = a.iconShell ? ' advantage__icon-shell--' + a.iconShell : '';
      var iconHtml = a.iconShell
        ? '<span class="advantage__icon-shell' + shellClass + '"><img class="advantage__icon" src="' + a.icon + '" alt="" width="80" height="80" loading="lazy"></span>'
        : '<img class="advantage__icon" src="' + a.icon + '" alt="" width="80" height="80" loading="lazy">';
      return '<article class="advantage">' +
        '<div class="advantage__head">' +
        iconHtml +
        '<span class="advantage__num">' + a.num + '</span>' +
        '</div>' +
        '<h3>' + a.title + '</h3><p>' + a.text + '</p></article>';
    }).join('');

    document.getElementById('main-services').innerHTML = FASAD_DATA.MAIN_SERVICES.map(function (s, i) {
      var tags = s.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('');
      var visualOrder = i % 2 === 1 ? ' service-card--reverse' : '';
      return '<article class="service-card' + visualOrder + '">' +
        '<div class="service-card__text"><h3>' + s.title + '</h3><p>' + s.text + '</p><div class="service-card__tags">' + tags + '</div></div>' +
        '<div class="service-card__visual"><img src="' + s.image + '" alt="' + s.title + '" loading="lazy"></div></article>';
    }).join('');

    document.getElementById('extra-services-list').innerHTML = FASAD_DATA.EXTRA_SERVICES.map(function (s) {
      return '<li>' + s + '</li>';
    }).join('');

    document.getElementById('portfolio-grid').innerHTML = FASAD_DATA.PORTFOLIO.map(function (p) {
      return '<a class="portfolio-item" href="#contact">' +
        '<div class="portfolio-item__media">' + portfolioThumb(p) + '</div>' +
        '<div class="portfolio-item__caption">' +
        '<h3>' + p.title + '</h3>' +
        (p.subtitle ? '<span>' + p.subtitle + '</span>' : '') +
        '</div></a>';
    }).join('');

    document.getElementById('about-grid').innerHTML = FASAD_DATA.ABOUT.map(function (a) {
      return '<article class="about-card">' +
        '<div class="about-card__media"><img src="' + a.image + '" alt="' + (a.imageAlt || a.title) + '" loading="lazy"></div>' +
        '<div class="about-card__body"><h3>' + a.title + '</h3><p>' + a.text + '</p></div>' +
        '</article>';
    }).join('');

    document.getElementById('steps-grid').innerHTML = FASAD_DATA.STEPS.map(function (s) {
      return '<article class="step"><span class="step__num">' + s.num + '</span><h3>' + s.title + '</h3><p>' + s.text + '</p></article>';
    }).join('');

    document.getElementById('faq-list').innerHTML = FASAD_DATA.FAQ.map(function (f) {
      return '<details class="faq-item"><summary>' + f.q + '</summary><p>' + f.a + '</p></details>';
    }).join('');

    lastCalculation = FasadCalculator.init(function (result) { lastCalculation = result; });
    FasadForm.init(function () { return lastCalculation; });

    document.getElementById('to-application').addEventListener('click', function () {
      if (lastCalculation) FasadForm.prefillFromCalculator(lastCalculation);
    });
  });
})();
