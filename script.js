// Мобильное меню
const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});

// Отправка заявок через Formspree (заявки приходят на почту)
const FORM_ENDPOINT = 'https://formspree.io/f/meakjwbl';

// Редакция Политики и текста согласия. Меняйте дату, когда меняете эти страницы.
const POLICY_VERSION = '11.12.2026';

// Телефон: достаточно 10 цифр (например, 9131234567 или +7 913 123-45-67)
function validPhone(value) {
  return String(value).replace(/\D/g, '').length >= 10;
}

async function sendLead(fields, source) {
  const res = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: 'Заявка с сайта ТЛК: ' + source,
      'Откуда заявка': source,
      ...fields,
      // Фиксируем факт согласия: когда оно дано и на какую редакцию Политики
      'Согласие на обработку ПДн': 'дано ' + new Date().toISOString() + ', редакция ' + POLICY_VERSION,
    }),
  });
  if (!res.ok) throw new Error('Ошибка отправки: ' + res.status);
}

// Простые формы (главная, контакты)
function handleForm(form, okText) {
  if (!form) return;
  const msg = form.querySelector('.form-msg');
  const btn = form.querySelector('button[type="submit"]');
  const source = document.title.split(' — ')[0];

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const empty = [...form.querySelectorAll('[required]')].find((f) =>
      f.type === 'checkbox' ? !f.checked : !f.value.trim()
    );
    msg.classList.toggle('err', Boolean(empty));
    if (empty) {
      msg.textContent = empty.type === 'checkbox'
        ? 'Подтвердите согласие на обработку данных.'
        : 'Заполните все обязательные поля.';
      empty.focus();
      return;
    }

    const phoneField = form.querySelector('[name="phone"]');
    if (phoneField && !validPhone(phoneField.value)) {
      msg.classList.add('err');
      msg.textContent = 'Укажите телефон полностью, например +7 913 123-45-67.';
      phoneField.focus();
      return;
    }

    const labels = { from: 'Откуда', to: 'Куда', phone: 'Телефон', name: 'Имя', cargo: 'Груз / сообщение' };
    const fields = {};
    for (const [key, value] of new FormData(form)) {
      if (labels[key] && String(value).trim()) fields[labels[key]] = value;
    }

    btn.disabled = true;
    msg.textContent = 'Отправляем…';
    try {
      await sendLead(fields, source);
      msg.textContent = okText;
      form.reset();
    } catch (err) {
      msg.classList.add('err');
      msg.textContent = 'Не удалось отправить. Позвоните нам: +7 (383) 280-80-54.';
    } finally {
      btn.disabled = false;
    }
  });
}

handleForm(document.getElementById('routeForm'), 'Спасибо! Перезвоним в течение рабочего дня.');
handleForm(document.getElementById('requestForm'), 'Заявка отправлена. Менеджер свяжется с вами.');
