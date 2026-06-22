/** Форма заявки */
const FasadForm = (function () {
  var PHONE_RE = /^\+7\s\(\d{3}\)\s\d{3}-\d{2}-\d{2}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var applicationSubmitted = false;

  function wasApplicationSubmitted() {
    return applicationSubmitted;
  }

  function formatPhone(input) {
    var digits = input.value.replace(/\D/g, '');
    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.charAt(0) !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);
    var formatted = '+7';
    if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
    if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
    if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);
    input.value = formatted;
  }

  function showToast(message) {
    var toast = document.getElementById('toast');
    toast.textContent = message;
    toast.hidden = false;
    setTimeout(function () { toast.hidden = true; }, 4000);
  }

  function submitToCrm(data) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        var id = crypto.randomUUID();
        var payload = {
          id: id,
          phone: data.phone,
          email: data.email,
          name: data.name,
          telegram: data.telegram,
          comment: data.comment,
          area: data.area,
          material: data.material,
          materials_breakdown: data.materials_breakdown || null,
          estimated_cost: data.estimated_cost,
          newsletter: data.newsletter,
          status: 'new',
          created_at: new Date().toISOString(),
        };
        console.info('[CRM Mock] POST /v1/leads', payload);
        var leads = JSON.parse(localStorage.getItem('fasad_leads') || '[]');
        leads.push(payload);
        localStorage.setItem('fasad_leads', JSON.stringify(leads));
        resolve({ id: id });
      }, 600);
    });
  }

  function init(getLastCalculation) {
    var form = document.getElementById('lead-form');
    var formMaterial = document.getElementById('form-material');
    var phoneInput = document.getElementById('phone');
    var statusEl = document.getElementById('form-status');

    formMaterial.innerHTML = FASAD_DATA.MATERIALS.map(function (m) {
      return '<option value="' + m.id + '">' + m.name + '</option>';
    }).join('');

    phoneInput.addEventListener('input', function () { formatPhone(phoneInput); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusEl.textContent = '';
      statusEl.className = 'form-status';

      var calc = getLastCalculation ? getLastCalculation() : null;
      var calcArea = calc ? (calc.totalArea != null ? calc.totalArea : calc.area) : 0;
      var data = {
        name: form.name.value.trim(),
        phone: form.phone.value.trim(),
        email: form.email.value.trim(),
        telegram: form.telegram.value.trim(),
        comment: form.comment.value.trim(),
        area: Number(form.area.value) || calcArea,
        material: form.material.value || (calc && calc.material ? calc.material.id : ''),
        materials_breakdown: calc && calc.lines ? calc.lines.map(function (line) {
          return {
            materialId: line.materialId,
            name: line.material.name,
            area: line.area,
            subtotal: line.subtotal,
          };
        }) : null,
        estimated_cost: calc && calc.isValid !== false ? calc.total : 0,
        consent: form.consent.checked,
        newsletter: form.newsletter.checked,
      };

      var errors = [];
      if (!data.name) errors.push('Укажите имя.');
      if (!PHONE_RE.test(data.phone)) errors.push('Телефон: формат +7 (XXX) XXX-XX-XX.');
      if (!EMAIL_RE.test(data.email)) errors.push('Некорректный email.');
      if (!data.consent) errors.push('Нужно согласие на обработку персональных данных.');

      if (errors.length) {
        statusEl.textContent = errors.join(' ');
        statusEl.classList.add('form-status--error');
        return;
      }

      submitToCrm(data).then(function () {
        applicationSubmitted = true;
        statusEl.textContent = 'Заявка принята! Наш специалист свяжется с вами.';
        statusEl.classList.add('form-status--success');
        form.reset();
        document.getElementById('newsletter').checked = true;
        showToast('Спасибо! Ваша заявка отправлена.');
      });
    });
  }

  function prefillFromCalculator(calc) {
    if (!calc || calc.isValid === false) return;

    var totalArea = calc.totalArea != null ? calc.totalArea : calc.area;
    document.getElementById('form-area').value = totalArea;
    document.getElementById('form-material').value = calc.material.id;

    var comment = document.getElementById('comment');
    if (!comment.value.trim() && FasadCalculator.getBreakdownText) {
      comment.value = FasadCalculator.getBreakdownText(calc);
    }
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  }

  return { init: init, prefillFromCalculator: prefillFromCalculator, wasApplicationSubmitted: wasApplicationSubmitted };
})();
