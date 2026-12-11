// Баннер cookie: «Принять» или «Отклонить».
// Выбор хранится в браузере посетителя (localStorage, ключ tlk_cookie_consent).
// Необязательные сервисы (карта Яндекса, а в будущем аналитика) включаются только после «Принять».
(function () {
  var KEY = 'tlk_cookie_consent';
  var VERSION = 1; // если изменится состав сервисов, увеличьте число: баннер спросит согласие заново
  var banner = null;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      return v && v.v === VERSION ? v : null;
    } catch (e) { return null; }
  }

  function write(optional) {
    var rec = { v: VERSION, optional: optional, ts: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
    return rec;
  }

  // Карта на странице «Контакты»: загружается по кнопке или после «Принять»
  function showMap() {
    var box = document.getElementById('mapBox');
    if (!box || box.querySelector('iframe')) return;
    var frame = document.createElement('iframe');
    frame.src = box.dataset.src;
    frame.title = box.dataset.title || 'Карта';
    frame.width = '100%';
    frame.height = '340';
    frame.loading = 'lazy';
    box.replaceChildren(frame);
  }

  // Сюда добавляйте сервисы, которым нужно согласие (например, Яндекс Метрику).
  // Код внутри выполнится только если посетитель нажал «Принять».
  function loadOptional() {
    showMap();
    // Пример для Яндекс Метрики (вставьте свой счётчик, когда он появится):
    // (function(m,e,t,r,i,k,a){ ... })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
  }

  function close() {
    if (banner) banner.hidden = true;
  }

  function choose(optional) {
    var before = read();
    write(optional);
    close();
    if (optional) {
      loadOptional();
    } else if (before && before.optional) {
      location.reload(); // отозвали согласие: перезагружаем страницу, чтобы выгрузить сервисы
    }
  }

  function build() {
    banner = document.createElement('section');
    banner.className = 'cookie';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'cookieTitle');
    banner.innerHTML =
      '<div class="cookie__text">' +
        '<p class="cookie__title" id="cookieTitle">Мы используем cookie</p>' +
        '<p>Необходимые файлы нужны, чтобы сайт работал и помнил ваш выбор. Необязательные (карта, а в будущем аналитика) ' +
        'включаются только с вашего согласия. Подробнее в <a href="privacy.html#cookies">Политике конфиденциальности</a>.</p>' +
      '</div>' +
      '<div class="cookie__btns">' +
        '<button type="button" class="btn btn--ghost" data-choice="reject">Отклонить</button>' +
        '<button type="button" class="btn btn--accent" data-choice="accept">Принять</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-choice]');
      if (btn) choose(btn.dataset.choice === 'accept');
    });
    banner.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && read()) close(); // закрыть без изменений можно, только если выбор уже сделан
    });
    document.body.appendChild(banner);
  }

  function open(focus) {
    if (!banner) build();
    banner.hidden = false;
    if (focus) banner.querySelector('[data-choice]').focus();
  }

  // Ссылка «Настройки cookie» в подвале
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-cookie-settings]')) open(true);
  });

  // Кнопка «Показать карту»: посетитель сам решил загрузить карту
  var mapBtn = document.getElementById('mapLoad');
  if (mapBtn) mapBtn.addEventListener('click', showMap);

  var saved = read();
  if (!saved) {
    open(false);
  } else if (saved.optional) {
    loadOptional();
  }
})();
