/** AI-ассистент — T-06 */
const FasadChat = (function () {
  var IDLE_MS = 5 * 60 * 1000;
  var responses = FASAD_DATA.CHAT_RESPONSES;

  function reply(text) {
    var t = text.toLowerCase();
    if (/калькулятор|расч|стоим|цен/.test(t)) return responses.calculator;
    if (/скид/.test(t)) return responses.discount;
    if (/срок|время|когда|sla|час/.test(t)) return responses.timing;
    if (/материал|кирпич|фасад|плитк/.test(t)) return responses.materials;
    if (/миним|площад|квадрат/.test(t)) return responses.minArea;
    if (/привет|здрав/.test(t)) return responses.greeting;
    return responses.default;
  }

  function appendMessage(text, role) {
    var el = document.createElement('div');
    el.className = 'chat__msg chat__msg--' + role;
    el.textContent = text;
    var container = document.getElementById('chat-messages');
    container.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function init() {
    var toggle = document.getElementById('chat-toggle');
    var panel = document.getElementById('chat-panel');
    var closeBtn = document.getElementById('chat-close');
    var messages = document.getElementById('chat-messages');
    var form = document.getElementById('chat-form');
    var input = document.getElementById('chat-text');
    var badge = document.getElementById('chat-badge');
    var opened = false;

    function open() {
      panel.hidden = false;
      opened = true;
      badge.hidden = true;
      if (!messages.childElementCount) appendMessage(responses.greeting, 'bot');
    }

    toggle.addEventListener('click', function () { panel.hidden ? open() : (panel.hidden = true); });
    closeBtn.addEventListener('click', function () { panel.hidden = true; });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      appendMessage(text, 'user');
      input.value = '';
      setTimeout(function () { appendMessage(reply(text), 'bot'); }, 400);
    });

    setTimeout(function () {
      if (FasadForm.wasApplicationSubmitted()) return;
      badge.hidden = false;
      if (!opened) {
        appendMessage('Вы давно на сайте. Нужна помощь с калькулятором или заявкой?', 'bot');
      }
    }, IDLE_MS);

    if (new URLSearchParams(location.search).get('demo') === '1') {
      setTimeout(function () {
        if (FasadForm.wasApplicationSubmitted()) return;
        badge.hidden = false;
        appendMessage('[DEMO T-06] 5 минут без заявки — инициирован диалог.', 'bot');
      }, 8000);
    }
  }

  return { init: init };
})();
