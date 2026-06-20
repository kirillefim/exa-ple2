/** Миниатюры портфолио */
function portfolioThumb(item) {
  var src = typeof item === 'object' ? item.image : null;
  if (!src && FASAD_DATA.PORTFOLIO) {
    var found = FASAD_DATA.PORTFOLIO.find(function (p) { return p.id === item; });
    src = found ? found.image : '';
  }
  if (!src) return '';
  return '<img src="' + src + '" alt="' + (item.title || 'Пример фасадных работ') + '" loading="lazy">';
}
