// ---- Уведомление о cookie и Яндекс.Метрике ----
(function () {
  if (localStorage.getItem('hlCookieConsent')) return;

  const banner = document.createElement('div');
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Уведомление об использовании cookie');
  banner.innerHTML =
    '<p>Мы используем файлы cookie и Яндекс.Метрику для аналитики и улучшения работы сайта — подробнее в ' +
      '<a href="politika-konfidencialnosti.html">Политике конфиденциальности</a>. Нажимая «Хорошо, понятно», вы соглашаетесь с этим.</p>' +
    '<div class="cookie-banner-actions">' +
      '<button type="button" class="btn btn-solid" id="cookieAccept">Хорошо, понятно</button>' +
    '</div>';
  document.body.appendChild(banner);
  requestAnimationFrame(() => banner.classList.add('show'));

  banner.querySelector('#cookieAccept').addEventListener('click', () => {
    localStorage.setItem('hlCookieConsent', '1');
    if (window.hlInitMetrika) window.hlInitMetrika();
    banner.classList.remove('show');
    setTimeout(() => banner.remove(), 400);
  });
})();

// ---- Service worker (кэширование статики на повторных визитах) ----
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// ---- Header shrink on scroll ----
const header = document.getElementById('siteHeader');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ---- Mobile menu ----
const burger = document.getElementById('burger');
const nav = document.getElementById('mainNav');
burger.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => nav.classList.remove('open'))
);

// ---- Плавающие кнопки связи (появляются при прокрутке) ----
const fabStack = document.querySelector('.fab-stack');
if (fabStack) {
  const toggleFab = () => fabStack.classList.toggle('show', window.scrollY > 400);
  toggleFab();
  window.addEventListener('scroll', toggleFab, { passive: true });
}

// ---- Закреплённая кнопка «Записаться» на смартфонах ----
(function () {
  const bar = document.createElement('div');
  bar.className = 'sticky-book';
  if (document.getElementById('trialDialog')) {
    bar.innerHTML = '<button type="button" class="btn btn-solid" data-open-trial>Записаться на пробную <span class="arrow" aria-hidden="true">→</span></button>';
    document.body.appendChild(bar);
    return;
  }
  bar.innerHTML = '<a href="https://n1938413.yclients.com" target="_blank" rel="noopener" class="btn btn-solid">Записаться <span class="arrow">→</span></a>';
  bar.querySelector('a').addEventListener('click', () => {
    if (window.ym) { ym(111681952, 'reachGoal', 'click_zapisatsya'); ym(609504827, 'reachGoal', 'click_zapisatsya'); }
  });
  document.body.appendChild(bar);
})();

// ---- Reveal on scroll ----
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 100}ms`;
  io.observe(el);
});

// ---- Ленивая загрузка фоновых изображений ----
const bgObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      const el = e.target;
      if (el.dataset.bg) el.style.backgroundImage = `url('${el.dataset.bg}')`;
      el.classList.remove('lazy-bg');
      bgObserver.unobserve(el);
    }
  });
}, { rootMargin: '200px 0px' });

document.querySelectorAll('.lazy-bg[data-bg]').forEach((el) => bgObserver.observe(el));

// ---- Расписание по дням (слайды) ----
(function () {
  const tabs = document.getElementById('ttTabs');
  const panels = document.getElementById('ttPanels');
  if (!tabs || !panels) return;

  const tabEls = tabs.querySelectorAll('.tt-tab');
  const panelEls = panels.querySelectorAll('.tt-panel');

  function showDay(day) {
    tabEls.forEach((t) => t.classList.toggle('active', t.dataset.day === day));
    panelEls.forEach((p) => p.classList.toggle('active', p.dataset.day === day));
  }

  tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tt-tab');
    if (!btn) return;
    showDay(btn.dataset.day);
  });

  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  showDay(days[new Date().getDay()]);
})();

// ---- Заявки → воркер Cloudflare → Telegram (токен бота хранится только в воркере) ----
const LEAD_URL = 'https://hotlab-leads.hotlab-leads.workers.dev/lead';

async function sendLead(payload) {
  const r = await fetch(LEAD_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const d = await r.json();
  if (!r.ok || !d.ok) throw new Error('lead');
}

// ---- Contact form ----
const form = document.getElementById('ctaForm');
const statusEl = document.getElementById('ctaStatus');

if (form) {
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = form.elements['name'].value.trim();
  const phone = form.elements['phone'].value.trim();
  const marketing = form.elements['marketing'] && form.elements['marketing'].checked;
  const btn = form.querySelector('button[type="submit"]');

  statusEl.textContent = 'Отправляем…';
  btn.disabled = true;

  try {
    await sendLead({ name: name, phone: phone, marketing: !!marketing, source: 'form' });
    if (document.getElementById('firstVisitForm')) trackFirstVisitGoal('first_visit_lead_success');
    statusEl.textContent = 'Спасибо, мы перезвоним!';
    form.reset();
  } catch (err) {
    statusEl.textContent = 'Не удалось отправить. Позвоните нам: 8 (993) 925-49-23';
  } finally {
    btn.disabled = false;
  }
});
}

// ---- Форма заявки «Корпоративным клиентам» ----
const corpForm = document.getElementById('corpForm');
const corpStatusEl = document.getElementById('corpFormStatus');

if (corpForm) {
corpForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const company = corpForm.elements['company'].value.trim();
  const name = corpForm.elements['name'].value.trim();
  const phone = corpForm.elements['phone'].value.trim();
  const interest = corpForm.elements['interest'].value;
  const btn = corpForm.querySelector('button[type="submit"]');

  corpStatusEl.textContent = 'Отправляем…';
  btn.disabled = true;

  try {
    await sendLead({ name: name, phone: phone, company: company, interest: interest, source: 'corporate_form' });
    corpStatusEl.textContent = 'Спасибо, ' + (name || 'друг') + '! Мы свяжемся с вами в ближайшее время.';
    corpForm.reset();
  } catch (err) {
    corpStatusEl.textContent = 'Не удалось отправить. Позвоните нам: 8 (993) 925-49-23';
  } finally {
    btn.disabled = false;
  }
});
}

function trackFirstVisitGoal(goal) {
  if (!window.ym || !localStorage.getItem('hlCookieConsent')) return;
  ym(111681952, 'reachGoal', goal);
  ym(609504827, 'reachGoal', goal);
}

// ---- Первый визит на главной ----
(function () {
  const trial = document.getElementById('trialDialog');
  if (!trial) return;

  const feedback = document.getElementById('feedbackDialog');
  const choice = document.getElementById('trialChoice');
  const leadForm = document.getElementById('firstVisitForm');
  const hint = document.getElementById('trialHint');
  const status = document.getElementById('firstVisitStatus');
  const telegram = document.getElementById('firstVisitTelegram');
  const submit = leadForm.querySelector('button[type="submit"]');
  const bookingUrl = 'https://n1938413.yclients.ru/company/1708021/activity/select';
  const instructions = {
    'Холодная тренировка': 'В расписании групповых занятий откройте фильтр «Услуги» и выберите холодное направление, например «Пилатес Мат».',
    'Горячая тренировка': 'В расписании групповых занятий откройте фильтр «Услуги» и выберите занятие с отметкой 36°.',
    'Реформер': 'В расписании групповых занятий откройте фильтр «Услуги» и выберите «Pilates Reformer групповая тренировка».'
  };

  const trackBooking = () => {
    trackFirstVisitGoal('first_visit_booking_click');
    trackFirstVisitGoal('click_zapisatsya');
  };

  const openFeedback = () => {
    feedback.showModal();
    sessionStorage.setItem('hlPopupShown', '1');
    trackFirstVisitGoal('first_visit_feedback_open');
  };

  setTimeout(() => {
    if (!sessionStorage.getItem('hlPopupShown') && !trial.open && !feedback.open) openFeedback();
  }, 10000);

  document.querySelectorAll('[data-open-trial]').forEach(button => {
    button.addEventListener('click', () => trial.showModal());
  });
  document.querySelectorAll('[data-open-feedback]').forEach(button => {
    button.addEventListener('click', () => {
      if (trial.open) {
        leadForm.elements.format.value = choice.elements.format.value;
        trial.close();
      }
      openFeedback();
    });
  });
  document.querySelectorAll('[data-yclients-click]').forEach(link => link.addEventListener('click', trackBooking));
  [trial, feedback].forEach(dialog => {
    dialog.querySelector('[data-close-dialog]').addEventListener('click', () => dialog.close());
  });

  choice.addEventListener('change', () => {
    hint.textContent = instructions[choice.elements.format.value];
  });
  choice.addEventListener('submit', event => {
    event.preventDefault();
    trackBooking();
    window.location.assign(bookingUrl);
  });

  leadForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const name = leadForm.elements.name.value.trim();
    const phone = leadForm.elements.phone.value.trim();
    if (!name || phone.replace(/\D/g, '').length < 10) {
      status.textContent = 'Укажите имя и телефон, чтобы мы смогли связаться с вами.';
      return;
    }

    submit.disabled = true;
    telegram.hidden = true;
    status.textContent = 'Отправляем…';
    try {
      await sendLead({
        name,
        phone,
        marketing: leadForm.elements.marketing.checked,
        source: 'Главная — первый визит',
        interest: leadForm.elements.format.value || 'Пока не знаю'
      });
      status.textContent = 'Спасибо! Администратор HOT LAB свяжется с вами и поможет выбрать тренировку.';
      leadForm.reset();
      trackFirstVisitGoal('first_visit_lead_success');
    } catch (error) {
      status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в Telegram.';
      telegram.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });
})();

// ---- Всплывающая форма на остальных страницах ----
(function () {
  if (document.getElementById('feedbackDialog')) return;
  if (sessionStorage.getItem('hlPopupShown')) return;

  setTimeout(() => {
    if (sessionStorage.getItem('hlPopupShown')) return;
    sessionStorage.setItem('hlPopupShown', '1');
    showHlPopup();
  }, 10000);

  function showHlPopup() {
    const overlay = document.createElement('div');
    overlay.className = 'popup-overlay';
    overlay.innerHTML =
      '<div class="popup-modal" role="dialog" aria-modal="true" aria-label="Записаться на пробное занятие">' +
        '<button type="button" class="popup-close" aria-label="Закрыть">&times;</button>' +
        '<span class="eyebrow">HOT LAB</span>' +
        '<h3 class="popup-title">Записаться на пробное занятие</h3>' +
        '<p class="popup-text">Оставьте контакт — пришлём актуальные цены, расписание и подберём удобное время.</p>' +
        '<form id="popupForm" class="popup-form">' +
          '<input type="text" name="name" placeholder="Ваше имя" required />' +
          '<input type="tel" name="phone" placeholder="Телефон" required />' +
          '<label class="cta-consent">' +
            '<input type="checkbox" name="consent" required />' +
            '<span>Я согласен(на) на <a href="soglasie-na-obrabotku-pdn.html" target="_blank" rel="noopener">обработку персональных данных</a></span>' +
          '</label>' +
          '<label class="cta-consent">' +
            '<input type="checkbox" name="marketing" />' +
            '<span>Хочу получать новости и акции HOT LAB (<a href="soglasie-na-rassylku.html" target="_blank" rel="noopener">согласие на рассылку</a>)</span>' +
          '</label>' +
          '<button type="submit" class="btn btn-solid" onclick="ym(111681952, \'reachGoal\', \'click_zapisatsya\'); ym(609504827, \'reachGoal\', \'click_zapisatsya\')">Записаться <span class="arrow">→</span></button>' +
        '</form>' +
        '<p class="popup-status" id="popupStatus"></p>' +
        '<div class="popup-links">' +
          '<a href="index.html#pricing">Смотреть цены</a>' +
          '<a href="index.html#schedule">Расписание</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    document.body.classList.add('popup-lock');
    requestAnimationFrame(() => overlay.classList.add('show'));

    const closePopup = () => {
      overlay.classList.remove('show');
      document.body.classList.remove('popup-lock');
      document.removeEventListener('keydown', onKeydown);
      setTimeout(() => overlay.remove(), 400);
    };
    const onKeydown = (e) => { if (e.key === 'Escape') closePopup(); };

    overlay.querySelector('.popup-close').addEventListener('click', closePopup);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closePopup(); });
    document.addEventListener('keydown', onKeydown);

    const popupForm = overlay.querySelector('#popupForm');
    const popupStatus = overlay.querySelector('#popupStatus');

    popupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = popupForm.elements['name'].value.trim();
      const phone = popupForm.elements['phone'].value.trim();
      const marketing = popupForm.elements['marketing'] && popupForm.elements['marketing'].checked;
      const btn = popupForm.querySelector('button[type="submit"]');

      popupStatus.textContent = 'Отправляем…';
      btn.disabled = true;

      try {
        await sendLead({ name: name, phone: phone, marketing: !!marketing, source: 'popup' });
        popupStatus.textContent = 'Спасибо, ' + (name || 'друг') + '! Мы свяжемся с вами в ближайшее время.';
        popupForm.reset();
        setTimeout(closePopup, 2500);
      } catch (err) {
        popupStatus.textContent = 'Не удалось отправить. Позвоните нам: 8 (993) 925-49-23';
      } finally {
        btn.disabled = false;
      }
    });
  }
})();
