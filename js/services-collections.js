/** Блок услуг в формате ind-collections */
var SERVICES_ARROW_SVG =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
  '<path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>' +
  '</svg>';

function buildServicesCollections(services) {
  var cards = services.map(function (s, i) {
    var tagsLine = s.tags.join(', ');
    return (
      '<div role="button" tabindex="0" class="ind-collection-card' +
      (i === 0 ? ' ind-collection-card--active' : '') +
      '" data-index="' +
      i +
      '">' +
      '<picture class="ind-collection-card__picture">' +
      '<img src="' +
      s.image +
      '" alt="' +
      s.title +
      '" class="ind-collection-card__image" loading="lazy">' +
      '</picture>' +
      '<div class="cards__info">' +
      '<div class="cards__text">' +
      '<h4 class="ind-collection-card__name">' +
      s.title +
      '</h4>' +
      '<p class="ind-collection-card__count">' +
      tagsLine +
      '</p>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }).join('');

  return (
    '<div class="ind-collections-block">' +
    '<div class="ind-collections__info">' +
    '<div class="ind-collections__image-wrap">' +
    '<picture class="ind-collections__picture">' +
    '<img id="services-featured-img" class="ind-collections__image" src="" alt="" loading="eager">' +
    '</picture>' +
    '</div>' +
    '</div>' +
    '<div class="ind-collections__controller">' +
    '<div class="controller__info">' +
    '<div class="controller__info-content">' +
    '<h3 class="controller__name" id="services-featured-title"></h3>' +
    '<p class="controller__text" id="services-featured-text"></p>' +
    '<div class="controller__tags" id="services-featured-tags"></div>' +
    '</div>' +
    '</div>' +
    '<div class="controller__buttons">' +
    '<button type="button" class="buttons__back" id="services-prev" aria-label="Предыдущая услуга">' +
    SERVICES_ARROW_SVG +
    '</button>' +
    '<button type="button" class="buttons__next" id="services-next" aria-label="Следующая услуга">' +
    SERVICES_ARROW_SVG +
    '</button>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '<div class="ind-collections__cards" id="services-cards">' +
    cards +
    '</div>'
  );
}

function initServicesCollections(services) {
  var root = document.getElementById('main-services');
  if (!root || !services.length) return;

  var activeIndex = 0;
  var imgEl = document.getElementById('services-featured-img');
  var titleEl = document.getElementById('services-featured-title');
  var textEl = document.getElementById('services-featured-text');
  var tagsEl = document.getElementById('services-featured-tags');
  var cards = root.querySelectorAll('.ind-collection-card');
  var prevBtn = document.getElementById('services-prev');
  var nextBtn = document.getElementById('services-next');

  function renderTags(tags) {
    return tags
      .map(function (t) {
        return '<span class="tag">' + t + '</span>';
      })
      .join('');
  }

  function setActive(index) {
    activeIndex = (index + services.length) % services.length;
    var service = services[activeIndex];

    imgEl.src = service.image;
    imgEl.alt = service.title;
    titleEl.textContent = service.title;
    textEl.textContent = service.text;
    tagsEl.innerHTML = renderTags(service.tags);

    cards.forEach(function (card, i) {
      card.classList.toggle('ind-collection-card--active', i === activeIndex);
    });
  }

  function step(delta) {
    setActive(activeIndex + delta);
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      setActive(Number(card.dataset.index));
    });
    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setActive(Number(card.dataset.index));
      }
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

  setActive(0);
}
