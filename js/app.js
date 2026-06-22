/** Сборка страницы */
(function () {
  var lastCalculation = null;

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('advantages-grid').innerHTML = FASAD_DATA.ADVANTAGES.map(function (a) {
      return '<article class="advantage">' +
        '<span class="advantage__num">' + a.num + '</span>' +
        '<h3>' + a.title + '</h3>' +
        '<p>' + a.text + '</p></article>';
    }).join('');

    document.getElementById('main-services').innerHTML = buildServicesCollections(FASAD_DATA.MAIN_SERVICES);
    initServicesCollections(FASAD_DATA.MAIN_SERVICES);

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
        '<h3>' + a.title + '</h3>' +
        '<p>' + a.text + '</p></article>';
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
