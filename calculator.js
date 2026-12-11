// Расчёт стоимости: форма в 3 шага
const form = document.getElementById('calcForm');
const panes = [...form.querySelectorAll('.pane')];
const dots = [...form.querySelectorAll('.stepper li')];
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const msg = form.querySelector('.form-msg');
let step = 1;

function mode() { return form.mode.value; }

function showStep(n) {
  step = n;
  panes.forEach((p, i) => (p.hidden = i + 1 !== n));
  dots.forEach((d, i) => d.classList.toggle('on', i + 1 <= n));
  prev.hidden = n === 1;
  next.textContent = n === 3 ? 'Получить расчёт' : 'Далее';
  msg.textContent = '';
  if (n === 2) updateFields();
  form.querySelector('.stepper').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Показываем только нужные поля: контейнер или автомобиль
function updateFields() {
  form.querySelectorAll('[data-for]').forEach((el) => {
    el.hidden = !el.dataset.for.split(' ').includes(mode());
  });
}

function validStep() {
  const pane = panes[step - 1];
  const bad = [...pane.querySelectorAll('[required]')].find((f) =>
    f.type === 'checkbox' ? !f.checked : !f.value.trim()
  );
  if (bad) {
    msg.classList.add('err');
    msg.textContent = bad.type === 'checkbox' ? 'Подтвердите согласие на обработку данных.' : 'Заполните обязательные поля.';
    bad.focus();
    return false;
  }
  const phone = pane.querySelector('[name="phone"]');
  if (phone && !validPhone(phone.value)) {
    msg.classList.add('err');
    msg.textContent = 'Укажите телефон полностью, например +7 913 123-45-67.';
    phone.focus();
    return false;
  }
  msg.classList.remove('err');
  return true;
}

const MODES = { container: 'Контейнерная', auto: 'Автомобильная', multi: 'Мультимодальная', unknown: 'Пока не знаю' };

next.addEventListener('click', async () => {
  if (!validStep()) return;
  if (step < 3) return showStep(step + 1);

  const f = new FormData(form);
  const fields = {
    'Вид перевозки': MODES[f.get('mode')] || '',
    'Откуда': f.get('from'),
    'Куда': f.get('to'),
    'Груз': f.get('cargo'),
    'Вес, кг': f.get('weight'),
    'Тип контейнера': f.get('container'),
    'Тип автомобиля': f.get('truck'),
    'Схема отправки': f.get('scheme'),
    'Допуслуги': f.getAll('extra').join(', '),
    'Имя': f.get('name'),
    'Телефон': f.get('phone'),
    email: f.get('email'),
    'Удобное время для звонка': f.get('time'),
  };
  // не отправляем пустые поля
  Object.keys(fields).forEach((k) => { if (!String(fields[k] || '').trim()) delete fields[k]; });

  next.disabled = true;
  msg.classList.remove('err');
  msg.textContent = 'Отправляем…';
  try {
    await sendLead(fields, 'Расчёт стоимости');
    // Собираем сообщение через textContent: имя от посетителя не попадёт в разметку как код
    const done = document.createElement('div');
    done.className = 'done';
    const title = document.createElement('h2');
    title.textContent = 'Заявка отправлена';
    const text = document.createElement('p');
    text.textContent = 'Спасибо, ' + (f.get('name') || '') + '! Менеджер свяжется с вами по телефону ' +
      (f.get('phone') || '') + ' в течение рабочего дня.';
    done.append(title, text);
    form.replaceChildren(done);
  } catch (err) {
    next.disabled = false;
    msg.classList.add('err');
    msg.textContent = 'Не удалось отправить. Позвоните нам: +7 (383) 280-80-54.';
  }
});
prev.addEventListener('click', () => showStep(step - 1));
