/* ==========================================================================
   КИНОЛОГ — Анимации, параллакс и интерактивные модули
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initScrollEffects(prefersReduced);
  initMobileNav();
  initCounters(prefersReduced);
  initRevealObservers(prefersReduced);
  initSpotlightCards();
  initSpecializations();
  initSalaryCalculator(prefersReduced);
  initUniversities();
  initQuiz();
});

/* ---------- 1. Scroll Progress, Navbar State & Hero Parallax ---------- */
function initScrollEffects(prefersReduced) {
  const progressBar = document.getElementById('readProgress');
  const navbar = document.getElementById('navbar');
  const heroBg = document.getElementById('heroParallax');
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a'));
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  let ticking = false;

  function onFrame() {
    ticking = false;
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (navbar) {
      navbar.classList.toggle('scrolled', y > 40);
    }
    if (heroBg && !prefersReduced && y < window.innerHeight * 1.3) {
      const shift = Math.min(90, y * 0.14);
      heroBg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }

    let activeId = '';
    const probe = y + 170;
    for (const sec of sections) {
      if (sec.offsetTop <= probe) activeId = sec.id;
    }
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onFrame);
      }
    },
    { passive: true }
  );

  onFrame();
}

/* ---------- 2. Mobile Navigation ---------- */
function initMobileNav() {
  const btn = document.getElementById('burgerBtn');
  const menu = document.getElementById('navMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => menu.classList.toggle('open'));
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => menu.classList.remove('open'));
  });
}

/* ---------- 3. Animated Hero Counters ---------- */
function initCounters(prefersReduced) {
  const els = document.querySelectorAll('.count-num');
  els.forEach(el => {
    const target = Number(el.dataset.target || 0);
    if (prefersReduced) {
      el.textContent = target;
      return;
    }
    const start = performance.now();
    const duration = 1200;

    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* ---------- 4. Curtain Media, Stagger Reveals & Animated Data Bars ---------- */
function initRevealObservers(prefersReduced) {
  const revealTargets = document.querySelectorAll('.stagger-up, .curtain-media');
  const sensePanel = document.getElementById('sensePanel');
  const salaryPanel = document.getElementById('salaryBarsPanel');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach(el => el.classList.add('in-view'));
    document.querySelectorAll('.sense-fill, .sbar-fill').forEach(bar => {
      bar.style.width = bar.dataset.width || '0%';
    });
    return;
  }

  const revealIO = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealIO.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealTargets.forEach((el, idx) => {
    if (el.classList.contains('story-shot')) {
      el.style.transitionDelay = `${(idx % 4) * 90}ms`;
    }
    revealIO.observe(el);
  });

  const barIO = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.sense-fill, .sbar-fill').forEach((bar, i) => {
            setTimeout(() => {
              bar.style.width = bar.dataset.width || '0%';
            }, i * 110);
          });
          barIO.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  if (sensePanel) barIO.observe(sensePanel);
  if (salaryPanel) barIO.observe(salaryPanel);
}

/* ---------- 5. Mouse-Following Spotlight on Biology Cards ---------- */
function initSpotlightCards() {
  document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

/* ---------- 6. Interactive 5-Specialization Stage ---------- */
const SPECIALIZATIONS = [
  {
    name: 'Инструктор-дрессировщик',
    short: 'Послушание, спорт и работа с владельцами',
    tag: 'Самое популярное направление',
    title: 'Инструктор по дрессировке и кинологическому спорту',
    desc: 'Обучает собак базовому послушанию и спортивным дисциплинам, помогая владельцам выстроить понятный контакт через положительное подкрепление и знание физиологии ВНД.',
    tasks: [
      'Курсы ОКД (общий курс дрессировки), УГС (управляемая городская собака) и ЗКС',
      'Подготовка к соревнованиям: аджилити, обидиенс, ноузворк и фристайл',
      'Социализация щенков и адаптация собак из приютов к жизни в городе',
      'Индивидуальное обучение владельцев языку тела и мотивации питомца'
    ],
    img: 'images/agility.jpg',
    caption: 'Спортивная кинология: преодоление барьера в аджилити'
  },
  {
    name: 'Служебный кинолог',
    short: 'МВД, ФСБ, ФТС, Росгвардия и транспорт',
    tag: 'Безопасность и госслужба',
    title: 'Кинолог служебного и розыскного профиля',
    desc: 'Несёт службу в паре со специально обученной собакой в силовых структурах, аэропортах, метро и на границе. Сочетает физическую выносливость с точным пониманием поведения.',
    tasks: [
      'Поиск взрывчатых, наркотических и запрещённых веществ в багаже и зданиях',
      'Следовая работа: поиск людей и вещественных доказательств по запаху',
      'Патрулирование, охрана стратегических объектов и задержание нарушителей',
      'Ежедневные тренировки и поддержание идеальной рабочей формы собаки'
    ],
    img: 'images/service_k9.jpg',
    caption: 'Служебный кинолог и экипированная бельгийская овчарка малинуа'
  },
  {
    name: 'Спасатель-кинолог (ПСС)',
    short: 'МЧС, завалы, горные и лесные поиски',
    tag: 'Спасение человеческих жизней',
    title: 'Специалист поисково-спасательной службы',
    desc: 'Готовит и применяет собак-спасателей для поиска живых людей в экстремальных ситуациях — в лесах, горах, снежных лавинах и под завалами разрушенных зданий.',
    tasks: [
      'Ежегодная аттестация расчётов (кинолог + собака) по нормативам МЧС',
      'Поиск пропавших людей в природной среде и техногенных завалах',
      'Адаптация собаки к шуму техники, вертолётам, дыму и сложным поверхностям',
      'Навыки первой помощи пострадавшим и собственному четвероногому напарнику'
    ],
    img: 'images/rescue_handler.jpg',
    caption: 'Поисково-спасательный расчёт после успешной тренировки'
  },
  {
    name: 'Селекционер и эксперт',
    short: 'Генетика, разведение и выставки РКФ',
    tag: 'Наука и племенное дело',
    title: 'Селекционер, заводчик и судья-эксперт',
    desc: 'Направление, где знания школьной и вузовской биологии применяются напрямую каждый день: законы генетики, анатомия, оценка экстерьера и сохранение здоровья пород.',
    tasks: [
      'Подбор родительских пар с учётом родословных и генетических тестов',
      'Оценка экстерьера, движений и устойчивости психики на выставках и племсмотрах',
      'Сопровождение беременности, выращивание и ранняя социализация щенков',
      'Племенная документация, актирование помётов и работа в клубах РКФ'
    ],
    img: 'images/malinois_epic.jpg',
    caption: 'Хендлинг и экспертная оценка породного экстерьера на выставке'
  },
  {
    name: 'Зоопсихолог и канистерапевт',
    short: 'Коррекция поведения и реабилитация людей',
    tag: 'Поведенческая медицина',
    title: 'Специалист по коррекции поведения и канистерапии',
    desc: 'Помогает собакам преодолеть страхи, тревогу разлуки и агрессию гуманными методами, а также готовит собак-терапевтов для реабилитации детей с ОВЗ и пожилых людей.',
    tasks: [
      'Глубокий анализ причин нежелательного поведения вместе с ветеринаром',
      'Составление бережного плана коррекции без болевых воздействий',
      'Отбор и тестирование собак со спокойной психикой для канистерапии и роли поводырей',
      'Участие в реабилитационных занятиях в клиниках и специализированных центрах'
    ],
    img: 'images/vet_care.jpg',
    caption: 'Здоровье организма и психики собаки всегда рассматриваются вместе'
  }
];

function initSpecializations() {
  const navEl = document.getElementById('specNav');
  const stageEl = document.getElementById('specStage');
  if (!navEl || !stageEl) return;

  const checkSvg =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  function renderStage(spec, animate) {
    const html = `
      <div class="spec-stage-media ${animate ? 'swapping' : ''}" id="specMedia">
        <img src="${spec.img}" alt="${spec.caption}" />
        <div class="spec-photo-note">${spec.caption}</div>
      </div>
      <div class="spec-stage-body">
        <span class="spec-stage-tag">${spec.tag}</span>
        <h3>${spec.title}</h3>
        <p>${spec.desc}</p>
        <ul class="task-list">
          ${spec.tasks
            .map(t => `<li><span class="task-check" aria-hidden="true">${checkSvg}</span><span>${t}</span></li>`)
            .join('')}
        </ul>
      </div>
    `;
    stageEl.innerHTML = html;

    if (animate) {
      requestAnimationFrame(() => {
        const media = document.getElementById('specMedia');
        if (media) media.classList.remove('swapping');
      });
    }
  }

  SPECIALIZATIONS.forEach((spec, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spec-nav-btn' + (idx === 0 ? ' active' : '');
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.innerHTML = `<strong>${spec.name}</strong><span>${spec.short}</span>`;

    btn.addEventListener('click', () => {
      navEl.querySelectorAll('.spec-nav-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderStage(spec, true);
    });

    navEl.appendChild(btn);
  });

  renderStage(SPECIALIZATIONS[0], false);
}

/* ---------- 7. Interactive Rolling Salary Calculator ---------- */
function initSalaryCalculator(prefersReduced) {
  const state = { region: 'regions', sector: 'gov', exp: 'mid' };
  const valEl = document.getElementById('calcVal');
  const descEl = document.getElementById('calcDesc');
  if (!valEl || !descEl) return;

  const base = {
    gov: { junior: [38, 48], mid: [48, 70], senior: [68, 95] },
    commercial: { junior: [35, 50], mid: [52, 80], senior: [75, 115] },
    private: { junior: [30, 55], mid: [65, 110], senior: [105, 180] }
  };

  const mult = { regions: 1.0, million: 1.25, capitals: 1.65 };

  const notes = {
    gov: 'Стабильный оклад, форменное обмундирование, доплаты за выслугу лет и звание, служебная собака и право на льготную пенсию.',
    commercial: 'Работа в кинологическом центре, питомнике или зоогостинице: фиксированный оклад плюс процент с тренировок и передержки.',
    private: 'Свободный график (самозанятый или ИП). Индивидуальное занятие стоит 1 500–5 000 ₽, также востребованы онлайн-консультации.'
  };

  let curMin = 50000;
  let curMax = 70000;
  let rafId = null;

  function round5(n) {
    return Math.round(n / 5) * 5;
  }

  function animateNumbers(targetMin, targetMax) {
    const fmt = v => v.toLocaleString('ru-RU');
    if (prefersReduced) {
      curMin = targetMin;
      curMax = targetMax;
      valEl.textContent = `${fmt(curMin)} – ${fmt(curMax)} ₽`;
      return;
    }
    if (rafId) cancelAnimationFrame(rafId);
    const startMin = curMin;
    const startMax = curMax;
    const t0 = performance.now();
    const dur = 380;

    function frame(now) {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      const a = Math.round((startMin + (targetMin - startMin) * ease) / 1000) * 1000;
      const b = Math.round((startMax + (targetMax - startMax) * ease) / 1000) * 1000;
      valEl.textContent = `${fmt(a)} – ${fmt(b)} ₽`;
      if (p < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        curMin = targetMin;
        curMax = targetMax;
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  function recalc() {
    const [lo, hi] = base[state.sector][state.exp];
    const m = mult[state.region];
    animateNumbers(round5(lo * m) * 1000, round5(hi * m) * 1000);
    descEl.textContent = notes[state.sector];
  }

  document.querySelectorAll('.seg-row').forEach(row => {
    const key = row.dataset.calc;
    row.querySelectorAll('.seg-option').forEach(btn => {
      btn.addEventListener('click', () => {
        row.querySelectorAll('.seg-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state[key] = btn.dataset.val;
        recalc();
      });
    });
  });

  recalc();
}

/* ---------- 8. Universities & Colleges Directory (Postupi Online) ---------- */
const INSTITUTIONS = [
  {
    name: 'МГАВМиБ — МВА им. К. И. Скрябина',
    city: 'Москва',
    region: 'capitals',
    type: 'vuz',
    badge: 'ВУЗ · Бакалавриат',
    program: '36.03.02 Зоотехния (профиль «Кинология»)',
    entry: 'Биология, Рус., Мат./Хим.',
    score: '180–210 б.',
    years: '4 года'
  },
  {
    name: 'РГАУ-МСХА им. К. А. Тимирязева',
    city: 'Москва',
    region: 'capitals',
    type: 'vuz',
    badge: 'ВУЗ · Бакалавриат',
    program: '36.03.02 Зоотехния (непродуктивное животноводство и кинология)',
    entry: 'Биология, Рус., Мат./Хим.',
    score: '175–225 б.',
    years: '4 года'
  },
  {
    name: 'Санкт-Петербургский ГАУ (СПбГАУ)',
    city: 'Санкт-Петербург',
    region: 'capitals',
    type: 'vuz',
    badge: 'ВУЗ · Бакалавриат',
    program: '36.03.02 Зоотехния (разведение и дрессировка собак)',
    entry: 'Биология, Рус., Мат./Хим.',
    score: '165–220 б.',
    years: '4 года'
  },
  {
    name: 'Пермский институт ФСИН России',
    city: 'Пермь',
    region: 'regions',
    type: 'vuz',
    badge: 'ВУЗ · Ведомственный',
    program: '36.03.02 Зоотехния (профиль «Кинология», служебная подготовка)',
    entry: 'Биология, Рус. + ДВИ',
    score: 'Целевой отбор',
    years: '4 года'
  },
  {
    name: 'КубГАУ им. И. Т. Трубилина',
    city: 'Краснодар',
    region: 'regions',
    type: 'vuz',
    badge: 'ВУЗ · Бакалавриат',
    program: '36.03.02 Зоотехния / 36.05.01 Ветеринария',
    entry: 'Биология, Рус., Мат./Хим.',
    score: '155–195 б.',
    years: '4–5 лет'
  },
  {
    name: 'Уральский ГАУ (УрГАУ)',
    city: 'Екатеринбург',
    region: 'regions',
    type: 'vuz',
    badge: 'ВУЗ · Бакалавриат',
    program: '36.03.02 Зоотехния (профильная подготовка по кинологии)',
    entry: 'Биология, Рус., Мат./Хим.',
    score: '150–185 б.',
    years: '4 года'
  },
  {
    name: 'Кинологический колледж МГАВМиБ им. Скрябина',
    city: 'Москва',
    region: 'capitals',
    type: 'spo',
    badge: 'Колледж · СПО',
    program: '35.02.15 Кинология (квалификация «Кинолог»)',
    entry: 'Аттестат (без ЕГЭ)',
    score: '4.4–4.8 ср. балл',
    years: '2 г. 6 м. – 3 г. 6 м.'
  },
  {
    name: 'Коломенский аграрный колледж им. Н. Т. Козлова',
    city: 'Московская обл.',
    region: 'regions',
    type: 'spo',
    badge: 'Колледж · СПО',
    program: '35.02.15 Кинология (содержание, разведение и дрессировка)',
    entry: 'Аттестат (без ЕГЭ)',
    score: '4.0–4.5 ср. балл',
    years: '2 г. 6 м. – 3 г. 6 м.'
  }
];

function initUniversities() {
  const listEl = document.getElementById('uniList');
  const filterWrap = document.getElementById('uniFilters');
  if (!listEl || !filterWrap) return;

  function render(filter) {
    const items = INSTITUTIONS.filter(u => {
      if (filter === 'all') return true;
      if (filter === 'vuz' || filter === 'spo') return u.type === filter;
      return u.region === filter;
    });

    listEl.innerHTML = items
      .map(
        u => `
        <article class="uni-item">
          <div class="uni-head">
            <div>
              <span class="uni-city">${u.city}</span>
              <h4>${u.name}</h4>
            </div>
            <span class="uni-kind ${u.type === 'spo' ? 'spo' : ''}">${u.badge}</span>
          </div>
          <div class="uni-prog">${u.program}</div>
          <div class="uni-meta-grid">
            <div class="uni-meta-cell"><small>Поступление</small><strong>${u.entry}</strong></div>
            <div class="uni-meta-cell"><small>Ориентир</small><strong>${u.score}</strong></div>
            <div class="uni-meta-cell"><small>Срок</small><strong>${u.years}</strong></div>
          </div>
        </article>
      `
      )
      .join('');
  }

  filterWrap.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filterWrap.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render(btn.dataset.filter);
    });
  });

  render('all');
}

/* ---------- 9. Interactive Biology & Cynology Quiz ---------- */
const QUIZ = [
  {
    q: 'На учении какого русского учёного-физиолога основана научная методика дрессировки собак?',
    opts: ['Чарльза Дарвина', 'Ивана Петровича Павлова', 'Грегора Менделя', 'Карла Линнея'],
    ok: 1,
    info: 'Именно И. П. Павлов описал закономерности высшей нервной деятельности и выработки условных рефлексов на базе безусловных.'
  },
  {
    q: 'Какой профильный экзамен ЕГЭ требуется для поступления в вуз на 36.03.02 «Зоотехния» (профиль «Кинология»)?',
    opts: ['Обществознание', 'История', 'Биология', 'Литература'],
    ok: 2,
    info: 'Биология — главный профильный ЕГЭ для поступления в вузы на зоотехнию, кинологию и ветеринарию (вместе с русским языком и математикой или химией).'
  },
  {
    q: 'Сколько обонятельных рецепторов насчитывается у служебной собаки (против ~5 млн у человека)?',
    opts: ['Около 10 миллионов', 'До 220–300 миллионов', 'Около 1 миллиона', 'Столько же, сколько у человека'],
    ok: 1,
    info: '220–300 миллионов рецепторов позволяют собакам распознавать микроскопические концентрации запахов — это основа работы в МЧС, МВД и на таможне.'
  },
  {
    q: 'Как называется реабилитация детей и взрослых с помощью специально обученных собак?',
    opts: ['Аджилити', 'Канистерапия', 'Хендлинг', 'Ноузворк'],
    ok: 1,
    info: 'Канистерапия (от лат. canis — собака) помогает в физической и эмоциональной реабилитации людей с ОВЗ.'
  },
  {
    q: 'Под каким кодом специальность «Кинология» преподаётся в российских колледжах (СПО)?',
    opts: ['35.02.15 «Кинология»', '09.02.07 «Информационные системы»', '40.02.01 «Право»', '31.05.01 «Лечебное дело»'],
    ok: 0,
    info: 'Код 35.02.15 закреплён за специальностью СПО «Кинология» — туда можно поступить после 9 или 11 класса по среднему баллу аттестата.'
  }
];

function initQuiz() {
  const shell = document.getElementById('quizShell');
  if (!shell) return;

  let step = 0;
  let score = 0;

  function draw() {
    if (step >= QUIZ.length) {
      const msg =
        score === 5
          ? 'Блестящий результат! Ты уверенно ориентируешься в биологии и устройстве профессии кинолога.'
          : score >= 3
          ? 'Отличная база! Осталось закрепить пару деталей — и можно смело сдавать ЕГЭ по биологии.'
          : 'Хороший старт: пролистай разделы выше, чтобы запомнить коды специальностей и биологические факты.';

      shell.innerHTML = `
        <div style="text-align: center; padding: 12px 0;">
          <div style="font-size: 0.9rem; font-weight: 700; color: var(--amber-hover); margin-bottom: 8px;">Результат теста</div>
          <h3 style="margin: 0 0 12px; font-family: var(--font-display); font-size: clamp(1.5rem, 3vw, 2.2rem); color: var(--ink);">
            ${score} из ${QUIZ.length} правильных ответов
          </h3>
          <p style="margin: 0 auto 26px; max-width: 540px; color: var(--ink-muted);">${msg}</p>
          <button type="button" class="btn btn-dark" id="quizReset">Пройти ещё раз</button>
        </div>
      `;
      document.getElementById('quizReset').addEventListener('click', () => {
        step = 0;
        score = 0;
        draw();
      });
      return;
    }

    const item = QUIZ[step];
    let locked = false;

    shell.innerHTML = `
      <div class="quiz-top">
        <span>Вопрос ${step + 1} из ${QUIZ.length}</span>
        <span>Набрано баллов: ${score}</span>
      </div>
      <div class="quiz-meter"><div class="quiz-meter-fill" style="width: ${(step / QUIZ.length) * 100}%"></div></div>
      <h3 class="quiz-q">${item.q}</h3>
      <div class="quiz-opts">
        ${item.opts.map((txt, i) => `<button type="button" class="quiz-choice" data-i="${i}">${txt}</button>`).join('')}
      </div>
      <div class="quiz-explain" id="quizExplain"></div>
      <div class="quiz-foot">
        <button type="button" class="btn btn-primary" id="quizNextBtn" style="display: none;">
          ${step === QUIZ.length - 1 ? 'Показать результат' : 'Следующий вопрос'}
        </button>
      </div>
    `;

    const choices = shell.querySelectorAll('.quiz-choice');
    const explain = document.getElementById('quizExplain');
    const nextBtn = document.getElementById('quizNextBtn');

    choices.forEach(btn => {
      btn.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const picked = Number(btn.dataset.i);
        choices.forEach(b => (b.disabled = true));

        if (picked === item.ok) {
          score++;
          btn.classList.add('ok');
          explain.style.borderLeftColor = '#1c8551';
        } else {
          btn.classList.add('bad');
          choices[item.ok].classList.add('ok');
          explain.style.borderLeftColor = '#cf3d28';
        }

        explain.textContent = item.info;
        explain.classList.add('show');
        nextBtn.style.display = 'inline-flex';
      });
    });

    nextBtn.addEventListener('click', () => {
      step++;
      draw();
    });
  }

  draw();
}
