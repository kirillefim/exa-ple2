/** Калькулятор — правила B-01, B-02, B-03, B-04, B-07 */
const FasadCalculator = (function () {
  const { MATERIALS } = FASAD_DATA;
  const STORAGE_KEY = 'fasad_calculator_state';
  const AREA_MIN = 10;
  const AREA_MAX = 10000;

  var materialInput;
  var materialList;
  var formMaterial;
  var recalc;
  var areaRange;
  var areaInput;
  var rangeFill;
  var areaPresets;
  var previewRoot;
  var totalEl;
  var totalAnimFrame;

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

  function normalizeArea(value) {
    var n = parseArea(value);
    if (n === null) return AREA_MIN;
    return clamp(Math.round(n), AREA_MIN, AREA_MAX);
  }

  function calculate({ area, materialId }) {
    const material = MATERIALS.find((m) => m.id === materialId) || MATERIALS[0];
    const validArea = normalizeArea(area);
    const base = validArea * material.pricePerM2;

    let discountPercent = 0;
    if (base > 1000000) discountPercent = 5;

    const discountAmount = base * (discountPercent / 100);
    const total = base - discountAmount;

    return {
      area: validArea,
      material,
      base,
      discountPercent,
      discountAmount,
      total,
      isVip: total > 500000,
      isWholesale: validArea > 1000,
    };
  }

  function updateRangeFill(value) {
    if (!rangeFill) return;
    var percent = ((Number(value) - AREA_MIN) / (AREA_MAX - AREA_MIN)) * 100;
    rangeFill.style.width = clamp(percent, 0, 100) + '%';
  }

  function updateAreaPresets(area) {
    if (!areaPresets) return;
    var normalized = normalizeArea(area);
    areaPresets.querySelectorAll('.area-preset').forEach(function (btn) {
      btn.classList.toggle('area-preset--active', Number(btn.dataset.area) === normalized);
    });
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

  function updateFormula(result) {
    var formula = document.getElementById('result-formula');
    if (!formula) return;
    formula.textContent =
      formatNumber(result.area) + ' м² × ' + formatMoney(result.material.pricePerM2) + '/м²';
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

  function renderResult(result) {
    document.getElementById('result-base').textContent = formatMoney(result.base);
    animateTotal(result.total);
    updateFormula(result);
    updateMaterialPreview(result.material);
    updateRangeFill(result.area);
    updateAreaPresets(result.area);

    const discountRow = document.getElementById('discount-row');
    if (result.discountPercent > 0) {
      discountRow.hidden = false;
      document.getElementById('result-discount').textContent =
        '-' + result.discountPercent + '% (' + formatMoney(result.discountAmount) + ')';
    } else {
      discountRow.hidden = true;
    }

    document.getElementById('vip-alert').hidden = !result.isVip;
    document.getElementById('wholesale-alert').hidden = !result.isWholesale;
  }

  function renderPending(message) {
    document.getElementById('result-base').textContent = '—';
    animateTotal(NaN);
    document.getElementById('result-formula').textContent = '—';
    document.getElementById('discount-row').hidden = true;
    document.getElementById('vip-alert').hidden = true;
    document.getElementById('wholesale-alert').hidden = true;
    var warn = document.getElementById('area-warn');
    if (message) {
      warn.textContent = message;
      warn.hidden = false;
    } else {
      warn.hidden = true;
    }
  }

  function highlightMaterial(materialId) {
    if (!materialList) return;
    materialList.querySelectorAll('.material-card').forEach(function (card) {
      var active = card.dataset.id === materialId;
      card.classList.toggle('material-card--active', active);
      card.setAttribute('aria-checked', active ? 'true' : 'false');
    });
  }

  function setMaterialId(materialId, shouldRecalc) {
    var material = MATERIALS.find(function (m) { return m.id === materialId; }) || MATERIALS[0];
    materialInput.value = material.id;
    highlightMaterial(material.id);
    updateMaterialPreview(material);
    if (formMaterial) formMaterial.value = material.id;
    if (shouldRecalc !== false && recalc) recalc();
    return material.id;
  }

  function renderMaterialList() {
    materialList.innerHTML = MATERIALS.map(function (m) {
      return '<button type="button" class="material-card" role="radio" data-id="' + m.id + '" aria-checked="false">' +
        '<span class="material-card__photo"><img src="' + m.image + '" alt="' + m.name + '" loading="lazy"></span>' +
        '<span class="material-card__body">' +
        '<span class="material-card__name">' + m.name + '</span>' +
        '<span class="material-card__price">' + formatMoney(m.pricePerM2) + '/м²</span>' +
        '</span></button>';
    }).join('');

    materialList.querySelectorAll('.material-card').forEach(function (card) {
      card.addEventListener('click', function () {
        setMaterialId(card.dataset.id);
      });
    });
  }

  function setAreaValue(value) {
    var normalized = normalizeArea(value);
    areaInput.value = String(normalized);
    areaRange.value = normalized;
    updateRangeFill(normalized);
    updateAreaPresets(normalized);
  }

  function init(onCalcChange) {
    areaRange = document.getElementById('area-range');
    areaInput = document.getElementById('area');
    materialInput = document.getElementById('material');
    materialList = document.getElementById('material-list');
    formMaterial = document.getElementById('form-material');
    rangeFill = document.getElementById('range-fill');
    areaPresets = document.getElementById('area-presets');
    previewRoot = document.querySelector('.calculator__preview');
    totalEl = document.getElementById('result-total');

    renderMaterialList();
    setMaterialId(MATERIALS[0].id, false);
    updateRangeFill(areaRange.value);

    try {
      var state = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (state) {
        if (state.area) setAreaValue(state.area);
        if (state.materialId) setMaterialId(state.materialId, false);
      }
    } catch (e) { /* ignore */ }

    function getState() {
      return {
        area: areaInput.value,
        materialId: materialInput.value,
      };
    }

    function commitResult(result) {
      document.getElementById('area-warn').hidden = true;
      renderResult(result);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(getState()));
      if (onCalcChange) onCalcChange(result);
      return result;
    }

    function recalcFromSlider() {
      setAreaValue(areaRange.value);
      return commitResult(calculate(getState()));
    }

    function recalcFromText() {
      var raw = areaInput.value;
      var parsed = parseArea(raw);

      if (raw.trim() === '') {
        renderPending('Введите площадь — расчёт появится после ввода числа.');
        return null;
      }

      if (parsed === null) {
        renderPending('Допустимы только цифры.');
        return null;
      }

      if (parsed < AREA_MIN) {
        renderPending('Меньше 10 м² — допишите число или кликните вне поля.');
        updateRangeFill(parsed);
        return null;
      }

      if (parsed > AREA_MAX) {
        renderPending('Максимум 10 000 м² — значение скорректируется при выходе из поля.');
        setAreaValue(AREA_MAX);
        return commitResult(calculate({ area: AREA_MAX, materialId: materialInput.value }));
      }

      setAreaValue(parsed);
      return commitResult(calculate(getState()));
    }

    function finalizeTextInput() {
      setAreaValue(areaInput.value);
      return commitResult(calculate(getState()));
    }

    recalc = function () {
      if (parseArea(areaInput.value) !== null && parseArea(areaInput.value) >= AREA_MIN) recalcFromText();
      else recalcFromSlider();
    };

    if (areaPresets) {
      areaPresets.querySelectorAll('.area-preset').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setAreaValue(btn.dataset.area);
          commitResult(calculate(getState()));
        });
      });
    }

    areaRange.addEventListener('input', recalcFromSlider);
    areaInput.addEventListener('input', recalcFromText);
    areaInput.addEventListener('blur', finalizeTextInput);
    areaInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); areaInput.blur(); }
    });

    return recalcFromText() || recalcFromSlider();
  }

  return { init: init, calculate: calculate, formatMoney: formatMoney, setMaterialId: setMaterialId, MATERIALS: MATERIALS };
})();
