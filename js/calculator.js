/** Калькулятор — правила B-01, B-02, B-03, B-04, B-07; мультиматериальный MVP */
const FasadCalculator = (function () {
  const { MATERIALS } = FASAD_DATA;
  const STORAGE_KEY = 'fasad_calculator_state';
  const AREA_MIN = 10;
  const AREA_MAX = 10000;
  const LINE_AREA_MIN = 1;
  const MAX_LINES = 6;

  var calcLinesEl;
  var addLineBtn;
  var previewRoot;
  var totalEl;
  var totalAreaEl;
  var totalAnimFrame;
  var recalc;
  var lineCounter = 0;
  var activeLineId = null;
  var items = [];

  function formatMoney(n) {
    return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n);
  }

  function formatNumber(n) {
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(n);
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function parseArea(value) {
    var trimmed = String(value).trim();
    if (trimmed === '') return null;
    var n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }

  function normalizeLineArea(value) {
    var n = parseArea(value);
    if (n === null) return null;
    return clamp(Math.round(n), LINE_AREA_MIN, AREA_MAX);
  }

  function getMaterial(materialId) {
    return MATERIALS.find(function (m) { return m.id === materialId; }) || MATERIALS[0];
  }

  function createLine(materialId, area) {
    lineCounter += 1;
    return {
      id: 'line-' + lineCounter,
      materialId: materialId || MATERIALS[0].id,
      area: area != null ? String(area) : '150',
    };
  }

  function normalizeState(rawItems) {
    if (!rawItems || !rawItems.length) {
      return [createLine(MATERIALS[0].id, 150)];
    }
    return rawItems.slice(0, MAX_LINES).map(function (item) {
      var line = createLine(item.materialId, item.area);
      return line;
    });
  }

  function migrateStoredState(state) {
    if (!state) return null;
    if (state.items && state.items.length) {
      return { items: state.items, activeLineId: state.activeLineId || null };
    }
    if (state.materialId || state.area) {
      return {
        items: [{ materialId: state.materialId || MATERIALS[0].id, area: state.area || 150 }],
      };
    }
    return null;
  }

  function calculate(state) {
    var rawItems = state.items;
    if (!rawItems && state.area && state.materialId) {
      rawItems = [{ materialId: state.materialId, area: state.area }];
    }
    if (!rawItems || !rawItems.length) {
      rawItems = [{ materialId: MATERIALS[0].id, area: 150 }];
    }

    var lines = [];
    var hasInvalid = false;
    var hasEmpty = false;

    rawItems.forEach(function (item) {
      var material = getMaterial(item.materialId);
      var parsed = parseArea(item.area);
      if (parsed === null && String(item.area).trim() === '') {
        hasEmpty = true;
        return;
      }
      if (parsed === null) {
        hasInvalid = true;
        return;
      }
      if (parsed < LINE_AREA_MIN) {
        hasInvalid = true;
        return;
      }
      var area = clamp(Math.round(parsed), LINE_AREA_MIN, AREA_MAX);
      lines.push({
        id: item.id,
        materialId: material.id,
        material: material,
        area: area,
        subtotal: area * material.pricePerM2,
      });
    });

    var totalArea = lines.reduce(function (sum, line) { return sum + line.area; }, 0);
    var base = lines.reduce(function (sum, line) { return sum + line.subtotal; }, 0);

    var discountPercent = 0;
    if (base > 1000000) discountPercent = 5;

    var discountAmount = base * (discountPercent / 100);
    var total = base - discountAmount;

    return {
      lines: lines,
      totalArea: totalArea,
      base: base,
      discountPercent: discountPercent,
      discountAmount: discountAmount,
      total: total,
      isVip: total > 500000,
      isWholesale: totalArea > 1000,
      isValid: !hasInvalid && !hasEmpty && lines.length > 0 && totalArea >= AREA_MIN && totalArea <= AREA_MAX,
      hasEmpty: hasEmpty,
      hasInvalid: hasInvalid,
      material: lines[0] ? lines[0].material : MATERIALS[0],
      area: totalArea,
    };
  }

  function getBreakdownText(result) {
    if (!result || !result.lines || !result.lines.length) return '';

    if (result.lines.length === 1) {
      var line = result.lines[0];
      return 'Расчёт с сайта: ' + line.area + ' м², ' + line.material.name + ', ~' +
        Math.round(result.total).toLocaleString('ru-RU') + ' ₽';
    }

    var parts = result.lines.map(function (line) {
      return '• ' + line.material.name + ' — ' + line.area + ' м² × ' +
        formatMoney(line.material.pricePerM2) + '/м² = ' + formatMoney(line.subtotal);
    });

    return 'Расчёт с сайта (комбинированный фасад):\n' +
      parts.join('\n') +
      '\nОбщая площадь: ' + result.totalArea + ' м²' +
      '\nИтого: ~' + Math.round(result.total).toLocaleString('ru-RU') + ' ₽';
  }

  function updateMaterialPreview(material) {
    var previewImg = document.getElementById('material-preview');
    var previewName = document.getElementById('material-preview-name');
    var previewPrice = document.getElementById('material-preview-price');
    var stock = document.getElementById('material-stock');

    if (previewRoot) previewRoot.classList.add('is-updating');
    if (previewImg) {
      previewImg.src = material.image;
      previewImg.alt = material.name;
    }
    if (previewName) previewName.textContent = material.name;
    if (previewPrice) previewPrice.textContent = formatMoney(material.pricePerM2) + '/м²';
    if (stock) stock.textContent = 'В наличии: ' + formatNumber(material.stock) + ' м²';

    window.setTimeout(function () {
      if (previewRoot) previewRoot.classList.remove('is-updating');
    }, 280);
  }

  function updateBreakdown(result) {
    var breakdown = document.getElementById('result-breakdown');
    if (!breakdown) return;

    if (!result.isValid) {
      breakdown.innerHTML = '<li class="result-breakdown__empty">—</li>';
      return;
    }

    breakdown.innerHTML = result.lines.map(function (line) {
      return '<li><span class="result-breakdown__label">' + line.area + ' м² × ' +
        formatMoney(line.material.pricePerM2) + '/м²</span>' +
        '<span class="result-breakdown__value">' + formatMoney(line.subtotal) + '</span></li>';
    }).join('');
  }

  function animateTotal(targetValue) {
    if (!totalEl) return;

    if (totalAnimFrame) cancelAnimationFrame(totalAnimFrame);

    var startValue = Number(totalEl.dataset.value) || 0;
    if (!Number.isFinite(targetValue)) {
      totalEl.textContent = '—';
      totalEl.dataset.value = '0';
      return;
    }

    if (startValue === targetValue) {
      totalEl.textContent = formatMoney(targetValue);
      totalEl.dataset.value = String(targetValue);
      return;
    }

    totalEl.classList.add('is-animating');
    var startTime = null;
    var duration = 420;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = clamp((timestamp - startTime) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(startValue + (targetValue - startValue) * eased);
      totalEl.textContent = formatMoney(current);

      if (progress < 1) {
        totalAnimFrame = requestAnimationFrame(step);
      } else {
        totalEl.textContent = formatMoney(targetValue);
        totalEl.dataset.value = String(targetValue);
        totalEl.classList.remove('is-animating');
        totalAnimFrame = null;
      }
    }

    totalAnimFrame = requestAnimationFrame(step);
  }

  function setActiveLine(lineId) {
    activeLineId = lineId;
    if (!calcLinesEl) return;
    calcLinesEl.querySelectorAll('.calc-line').forEach(function (row) {
      row.classList.toggle('calc-line--active', row.dataset.id === lineId);
    });
    var line = items.find(function (item) { return item.id === lineId; });
    if (line) updateMaterialPreview(getMaterial(line.materialId));
  }

  function readItemsFromDom() {
    if (!calcLinesEl) return items;
    return Array.prototype.map.call(calcLinesEl.querySelectorAll('.calc-line'), function (row) {
      return {
        id: row.dataset.id,
        materialId: row.querySelector('.calc-line__material').value,
        area: row.querySelector('.calc-line__area-input').value,
      };
    });
  }

  function syncItemsFromDom() {
    items = readItemsFromDom();
    return items;
  }

  function renderMaterialOptions(selectedId) {
    return MATERIALS.map(function (m) {
      return '<option value="' + m.id + '"' + (m.id === selectedId ? ' selected' : '') + '>' +
        m.name + '</option>';
    }).join('');
  }

  function renderCalcLines() {
    if (!calcLinesEl) return;

    calcLinesEl.innerHTML = items.map(function (item, index) {
      var canRemove = items.length > 1;
      return '<div class="calc-line' + (item.id === activeLineId ? ' calc-line--active' : '') +
        '" role="listitem" data-id="' + item.id + '">' +
        '<span class="calc-line__num">' + (index + 1) + '</span>' +
        '<select class="calc-line__material" aria-label="Материал позиции ' + (index + 1) + '">' +
        renderMaterialOptions(item.materialId) +
        '</select>' +
        '<div class="calc-line__area">' +
        '<input type="text" class="calc-line__area-input" inputmode="numeric" value="' + item.area +
        '" aria-label="Площадь позиции ' + (index + 1) + '">' +
        '<span class="calc-line__unit">м²</span>' +
        '</div>' +
        (canRemove
          ? '<button type="button" class="calc-line__remove" aria-label="Удалить позицию ' + (index + 1) + '">×</button>'
          : '<span class="calc-line__remove calc-line__remove--placeholder" aria-hidden="true"></span>') +
        '</div>';
    }).join('');

    calcLinesEl.querySelectorAll('.calc-line').forEach(function (row) {
      row.addEventListener('mousedown', function () { setActiveLine(row.dataset.id); });
      row.addEventListener('focusin', function () { setActiveLine(row.dataset.id); });

      row.querySelector('.calc-line__material').addEventListener('change', function () {
        syncItemsFromDom();
        setActiveLine(row.dataset.id);
        recalc();
      });

      var areaInput = row.querySelector('.calc-line__area-input');
      areaInput.addEventListener('input', recalc);
      areaInput.addEventListener('blur', function () {
        var normalized = normalizeLineArea(areaInput.value);
        if (normalized !== null) areaInput.value = String(normalized);
        syncItemsFromDom();
        recalc();
      });
      areaInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); areaInput.blur(); }
      });

      var removeBtn = row.querySelector('.calc-line__remove:not(.calc-line__remove--placeholder)');
      if (removeBtn) {
        removeBtn.addEventListener('click', function () {
          syncItemsFromDom();
          items = items.filter(function (item) { return item.id !== row.dataset.id; });
          if (activeLineId === row.dataset.id) activeLineId = items[0] ? items[0].id : null;
          renderCalcLines();
          recalc();
        });
      }
    });

    if (addLineBtn) addLineBtn.disabled = items.length >= MAX_LINES;
    if (!activeLineId && items[0]) setActiveLine(items[0].id);
  }

  function updateTotalAreaDisplay(result) {
    if (!totalAreaEl) return;
    if (!result.isValid && result.hasEmpty) {
      totalAreaEl.textContent = '—';
      return;
    }
    if (result.lines.length) {
      totalAreaEl.textContent = formatNumber(result.totalArea) + ' м²';
    } else {
      totalAreaEl.textContent = '—';
    }
  }

  function renderResult(result) {
    document.getElementById('result-base').textContent = result.isValid ? formatMoney(result.base) : '—';
    animateTotal(result.isValid ? result.total : NaN);
    updateBreakdown(result);
    updateTotalAreaDisplay(result);

    if (result.isValid && activeLineId) {
      var activeLine = result.lines.find(function (line) { return line.id === activeLineId; });
      updateMaterialPreview(activeLine ? activeLine.material : result.material);
    }

    var discountRow = document.getElementById('discount-row');
    var discountValue = document.getElementById('result-discount');
    if (result.isValid && result.discountPercent > 0) {
      discountRow.hidden = false;
      discountValue.textContent =
        '-' + result.discountPercent + '% (' + formatMoney(result.discountAmount) + ')';
    } else {
      discountRow.hidden = true;
      discountValue.textContent = '—';
    }

    document.getElementById('vip-alert').hidden = !(result.isValid && result.isVip);
    document.getElementById('wholesale-alert').hidden = !(result.isValid && result.isWholesale);
  }

  function renderPending(message) {
    document.getElementById('result-base').textContent = '—';
    animateTotal(NaN);
    updateBreakdown({ isValid: false, lines: [] });
    document.getElementById('discount-row').hidden = true;
    document.getElementById('result-discount').textContent = '—';
    document.getElementById('vip-alert').hidden = true;
    document.getElementById('wholesale-alert').hidden = true;
    if (totalAreaEl) totalAreaEl.textContent = '—';

    var warn = document.getElementById('area-warn');
    if (message) {
      warn.textContent = message;
      warn.hidden = false;
    } else {
      warn.hidden = true;
    }
  }

  function getValidationMessage(result) {
    if (result.hasInvalid) return 'Допустимы только цифры. Минимум ' + LINE_AREA_MIN + ' м² на позицию.';
    if (result.hasEmpty) return 'Заполните площадь во всех позициях.';
    if (result.totalArea > AREA_MAX) return 'Суммарная площадь не более ' + formatNumber(AREA_MAX) + ' м².';
    if (result.lines.length && result.totalArea < AREA_MIN) {
      return 'Общая площадь от ' + AREA_MIN + ' м² — добавьте метры или ещё одну позицию.';
    }
    return null;
  }

  function init(onCalcChange) {
    calcLinesEl = document.getElementById('calc-lines');
    addLineBtn = document.getElementById('calc-lines-add');
    previewRoot = document.querySelector('.calculator__preview');
    totalEl = document.getElementById('result-total');
    totalAreaEl = document.getElementById('calc-total-area');

    items = [createLine(MATERIALS[0].id, 150)];
    activeLineId = items[0].id;

    try {
      var stored = migrateStoredState(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
      if (stored && stored.items) {
        items = normalizeState(stored.items);
        activeLineId = stored.activeLineId || items[0].id;
      }
    } catch (e) { /* ignore */ }

    renderCalcLines();
    setActiveLine(activeLineId);

    function getState() {
      return { items: syncItemsFromDom(), activeLineId: activeLineId };
    }

    function commitResult(result) {
      if (!result.isValid) {
        renderPending(getValidationMessage(result));
        return null;
      }
      document.getElementById('area-warn').hidden = true;
      renderResult(result);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(getState()));
      if (onCalcChange) onCalcChange(result);
      return result;
    }

    recalc = function () {
      syncItemsFromDom();
      return commitResult(calculate({ items: items }));
    };

    if (addLineBtn) {
      addLineBtn.addEventListener('click', function () {
        if (items.length >= MAX_LINES) return;
        syncItemsFromDom();
        var nextMaterial = MATERIALS[Math.min(items.length, MATERIALS.length - 1)];
        var newLine = createLine(nextMaterial.id, '');
        items.push(newLine);
        activeLineId = newLine.id;
        renderCalcLines();
        var newRow = calcLinesEl.querySelector('[data-id="' + newLine.id + '"] .calc-line__area-input');
        if (newRow) newRow.focus();
        recalc();
      });
    }

    return recalc();
  }

  return {
    init: init,
    calculate: calculate,
    formatMoney: formatMoney,
    getBreakdownText: getBreakdownText,
    MATERIALS: MATERIALS,
  };
})();
