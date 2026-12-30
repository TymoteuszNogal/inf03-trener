(() => {
  'use strict';

  const STORAGE_KEY = 'inf03_trener_state_v1';
  const EXAM_DATE = new Date('2027-01-12T08:00:00+01:00');

  const PLAN_DAYS = [
    { id: 'd1', date: '31.12', tag: 'HTML + CSS', title: 'Szkielet HTML5 i semantyka', desc: 'Semantyczne tagi (header, nav, main, section, aside, footer), poprawne formularze, tabele oraz walidacja W3C.' },
    { id: 'd2', date: '01.01', tag: 'HTML + CSS', title: 'Układy Flexbox, Grid i float', desc: 'Budowanie dwu- i trzykolumnowych layoutów z arkuszy CKE, stylizacja menu, tabel i formularzy.' },
    { id: 'd3', date: '02.01', tag: 'XAMPP + SQL', title: 'XAMPP, phpMyAdmin i import bazy', desc: 'Konfiguracja Apache/MySQL, kodowanie utf8_polish_ci, tworzenie bazy i import pliku .sql, zrzut import.png.' },
    { id: 'd4', date: '03.01', tag: 'XAMPP + SQL', title: 'Kwerendy SELECT, JOIN i agregacje', desc: 'INNER JOIN, GROUP BY, ORDER BY, COUNT/SUM/AVG, WHERE oraz INSERT/UPDATE/DELETE do pliku kwerendy.txt.' },
    { id: 'd5', date: '04.01', tag: 'JS DOM', title: 'Selektory, zdarzenia i formularze', desc: 'querySelector, addEventListener, odczyt value/checked, walidacja i dynamiczna modyfikacja innerHTML/textContent.' },
    { id: 'd6', date: '05.01', tag: 'JS DOM', title: 'Obliczenia, style i tablice w JS', desc: 'Zmiana klas/stylów CSS przez JS, pętle, obiekty, formatowanie liczb (toFixed) i liczniki.' },
    { id: 'd7', date: '06.01', tag: 'PHP + MySQLi', title: 'Połączenie mysqli i wyświetlanie danych', desc: 'mysqli_connect, mysqli_set_charset("utf8"), mysqli_query, pętla while z mysqli_fetch_array/assoc, zamykanie połączenia.' },
    { id: 'd8', date: '07.01', tag: 'PHP + MySQLi', title: 'Formularze POST i zapis do bazy', desc: 'Obsługa $_POST, isset(), ochrona przed błędami (brak warningów), INSERT/UPDATE/DELETE oraz komunikaty zwrotne.' },
    { id: 'd9', date: '08.01', tag: 'Symulacje & powtórka', title: 'Pełna symulacja arkusza #1 (150 min)', desc: 'Rozwiąż przykładowy arkusz CKE na czas — od folderu PESEL po zrzuty ekranu kw1–kw4.png.' },
    { id: 'd10', date: '09.01', tag: 'Symulacje & powtórka', title: 'Pełna symulacja arkusza #2 (150 min)', desc: 'Drugi pełny arkusz z naciskiem na PHP + MySQLi i poprawną stylizację CSS.' },
    { id: 'd11', date: '10.01', tag: 'Symulacje & powtórka', title: 'Quizy przekrojowe i łatanie luk', desc: 'Powtórka najtrudniejszych pytań SQL/JS/PHP oraz przegląd pułapek CKE w lekcjach.' },
    { id: 'd12', date: '11.01', tag: 'Symulacje & powtórka', title: 'Spokojna powtórka i Checklista CKE', desc: 'Przejrzyj checklistę egzaminacyjną, odpocznij i wyśpij się przed egzaminem 12.01!' }
  ];

  const CHECKLIST_ITEMS = [
    { id: 'c1', title: 'Folder o nazwie numeru PESEL', desc: 'Wszystkie pliki projektu znajdują się dokładnie w folderze nazwanym Twoim 11-cyfrowym numerem PESEL.' },
    { id: 'c2', title: 'Kodowanie bazy utf8_polish_ci', desc: 'Baza danych utworzona w phpMyAdmin z metodą porównywania napisów utf8_polish_ci i poprawnie zaimportowaną tabelą.' },
    { id: 'c3', title: 'Zrzut ekranu import.png (pełny ekran + pasek zadań)', desc: 'Widoczny cały ekran z phpMyAdmin, zaimportowaną bazą oraz zegarem i paskiem zadań systemu.' },
    { id: 'c4', title: 'Zrzuty kw1.png – kw4.png (pełny ekran + pasek zadań)', desc: 'Każde zapytanie wykonane w phpMyAdmin, widoczny wynik oraz pasek zadań systemu.' },
    { id: 'c5', title: 'Plik kwerendy.txt', desc: 'Dokładnie skopiowane i sprawdzone zapytania SQL opisane jako kw1, kw2, kw3, kw4.' },
    { id: 'c6', title: 'Plik przeglądarka.txt', desc: 'Wpisana nazwa przeglądarki użytej do weryfikacji działania aplikacji (np. Google Chrome / Mozilla Firefox).' },
    { id: 'c7', title: 'Sprawdzenie konsoli F12 (zero błędów JS)', desc: 'Otwórz DevTools → Console i upewnij się, że nie ma żadnych czerwonych błędów ani brakujących plików (404).' },
    { id: 'c8', title: 'Brak warningów i notice w PHP', desc: 'Przetestuj formularze przed i po wysłaniu — strona nie może wyświetlać ostrzeżeń PHP.' },
    { id: 'c9', title: 'Kodowanie UTF-8 i polskie znaki', desc: 'Sprawdź <meta charset="UTF-8"> oraz czy polskie znaki wyświetlają się poprawnie z bazy i w HTML.' },
    { id: 'c10', title: 'Walidacja nazw plików i grafik', desc: 'Upewnij się, że style.css, skrypt.js i obrazy mają dokładnie takie nazwy jak w treści arkusza.' }
  ];

  const defaultState = {
    theme: 'dark',
    xp: 0,
    streak: 1,
    lastVisit: new Date().toISOString().slice(0, 10),
    completedLessons: [],
    completedDays: [],
    checklist: [],
    answeredQuizzes: {},
    lastLessonId: null,
    lastView: 'dashboard'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return { ...defaultState, ...parsed };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
    updateSidebarStats();
  }

  function updateStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastVisit === today) return;
    const prev = new Date(state.lastVisit);
    const now = new Date(today);
    const diffDays = Math.round((now - prev) / 86400000);
    if (diffDays === 1) {
      state.streak = (state.streak || 0) + 1;
    } else if (diffDays > 1) {
      state.streak = 1;
    }
    state.lastVisit = today;
    saveState();
  }

  const state = loadState();
  updateStreak();

  let currentView = 'dashboard';
  let activeModuleId = null;
  let activeLessonId = null;
  let sandboxInitialized = false;
  let countdownTimer = null;

  // Quiz state
  let quizCat = 'Wszystkie';
  let quizDiff = 'Wszystkie';
  let quizIndex = 0;
  let quizAnsweredCurrent = false;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function getModules() {
    return Array.isArray(window.INF03_LESSONS) ? window.INF03_LESSONS : [];
  }

  function getQuizzes() {
    return Array.isArray(window.INF03_QUIZZES) ? window.INF03_QUIZZES : [];
  }

  function getAllLessons() {
    const out = [];
    for (const m of getModules()) {
      for (const l of (m.lessons || [])) {
        out.push({ module: m, lesson: l });
      }
    }
    return out;
  }

  function calcOverallProgress() {
    const lessons = getAllLessons();
    const total = lessons.length + PLAN_DAYS.length + CHECKLIST_ITEMS.length;
    if (total === 0) return 0;
    const done =
      state.completedLessons.filter(id => lessons.some(x => x.lesson.id === id)).length +
      state.completedDays.length +
      state.checklist.length;
    return Math.round((done / total) * 100);
  }

  function updateSidebarStats() {
    const xpEl = $('#sidebar-xp');
    const streakEl = $('#sidebar-streak');
    if (xpEl) xpEl.textContent = `${state.xp} XP`;
    if (streakEl) {
      const s = state.streak || 1;
      streakEl.textContent = `${s} ${s === 1 ? 'dzień' : 'dni'}`;
    }
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const icon = theme === 'dark' ? '☀️' : '🌙';
    const label = theme === 'dark' ? 'Tryb jasny' : 'Tryb ciemny';
    if ($('#theme-icon')) $('#theme-icon').textContent = icon;
    if ($('#theme-label')) $('#theme-label').textContent = label;
    if ($('#theme-toggle-mobile')) $('#theme-toggle-mobile').textContent = icon;
    saveState();
  }

  function switchView(view) {
    currentView = view;
    state.lastView = view;
    saveState();

    $$('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
    $$('.view').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${view}`);
    });

    // Close mobile sidebar
    $('#sidebar').classList.remove('open');
    $('#sidebar-backdrop').classList.remove('open');

    if (view === 'dashboard') renderDashboard();
    else if (view === 'plan') renderPlan();
    else if (view === 'lessons') renderLessons();
    else if (view === 'quizzes') renderQuizzes();
    else if (view === 'sandbox') {
      const root = $('#sandbox-root');
      if (root && typeof window.initSandbox === 'function' && !sandboxInitialized) {
        sandboxInitialized = true;
        window.initSandbox(root);
      } else if (root && !sandboxInitialized) {
        root.innerHTML = `<div class="card"><p class="subtitle">Moduł piaskownicy (<code>js/sandbox.js</code>) nie został jeszcze załadowany.</p></div>`;
      }
    } else if (view === 'checklist') renderChecklist();
  }

  /* ── DASHBOARD ── */
  function getCountdownParts() {
    const diff = Math.max(0, EXAM_DATE.getTime() - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return { days, hours, mins, secs };
  }

  function updateCountdownDOM() {
    const { days, hours, mins, secs } = getCountdownParts();
    const map = { 'cd-days': days, 'cd-hours': hours, 'cd-mins': mins, 'cd-secs': secs };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val).padStart(2, '0');
    });
  }

  function renderDashboard() {
    const container = $('#view-dashboard');
    const modules = getModules();
    const progress = calcOverallProgress();
    const radius = 60;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (progress / 100) * circ;
    const { days, hours, mins, secs } = getCountdownParts();

    const completedLessonsCount = state.completedLessons.length;
    const totalLessonsCount = getAllLessons().length;
    const correctQuizCount = Object.values(state.answeredQuizzes).filter(Boolean).length;

    const moduleCards = modules.map(m => {
      const total = (m.lessons || []).length;
      const done = (m.lessons || []).filter(l => state.completedLessons.includes(l.id)).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      return `
        <div class="card module-card" data-open-module="${escapeHtml(m.id)}">
          <div class="module-top">
            <div class="module-icon">${m.icon || '📘'}</div>
            <span class="badge">${escapeHtml(m.days || '')}</span>
          </div>
          <div>
            <h3>${escapeHtml(m.title)}</h3>
            <p class="subtitle" style="margin:0;font-size:0.84rem">${escapeHtml(m.summary || '')}</p>
          </div>
          <div class="progress-bar"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          <div class="module-meta">${done} / ${total} lekcji (${pct}%)</div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>Powrót do INF.03 — cel: ≥ 75%</h1>
          <p class="subtitle">Poprawka egzaminu praktycznego: <strong>12 stycznia 2027</strong> • Czas trwania: <strong>150 minut</strong></p>
        </div>
        <button class="btn btn-primary" id="btn-quick-resume">▶ Kontynuuj naukę</button>
      </div>

      <div class="grid-hero">
        <div class="hero-card">
          <div>
            <span class="badge">Odliczanie do egzaminu</span>
            <h2 style="margin-top:10px">Do 12 stycznia 2027 zostało:</h2>
          </div>
          <div class="countdown-grid">
            <div class="countdown-box"><span class="countdown-num" id="cd-days">${String(days).padStart(2, '0')}</span><span class="countdown-lbl">Dni</span></div>
            <div class="countdown-box"><span class="countdown-num" id="cd-hours">${String(hours).padStart(2, '0')}</span><span class="countdown-lbl">Godz</span></div>
            <div class="countdown-box"><span class="countdown-num" id="cd-mins">${String(mins).padStart(2, '0')}</span><span class="countdown-lbl">Min</span></div>
            <div class="countdown-box"><span class="countdown-num" id="cd-secs">${String(secs).padStart(2, '0')}</span><span class="countdown-lbl">Sek</span></div>
          </div>
          <div class="grid-3" style="gap:10px">
            <div class="mini-stat"><span class="mini-stat-value">${state.xp} XP</span><span class="mini-stat-label">Łączne XP</span></div>
            <div class="mini-stat"><span class="mini-stat-value">${completedLessonsCount}/${totalLessonsCount}</span><span class="mini-stat-label">Lekcje ukończone</span></div>
            <div class="mini-stat"><span class="mini-stat-value">${correctQuizCount}</span><span class="mini-stat-label">Poprawne quizy</span></div>
          </div>
        </div>

        <div class="card ring-card">
          <div class="progress-ring">
            <svg viewBox="0 0 148 148">
              <circle class="ring-bg" cx="74" cy="74" r="${radius}"/>
              <circle class="ring-fill" cx="74" cy="74" r="${radius}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/>
            </svg>
            <div class="ring-center">
              <span class="ring-percent">${progress}%</span>
              <span class="ring-caption">Postęp</span>
            </div>
          </div>
          <div>
            <h3>Twój ogólny postęp</h3>
            <p class="subtitle" style="margin:0;font-size:0.84rem">Lekcje + Plan 12 dni + Checklista CKE</p>
          </div>
          <div class="mini-stat" style="width:100%">
            <span class="mini-stat-value">🔥 ${state.streak || 1} ${(state.streak || 1) === 1 ? 'dzień' : 'dni'} z rzędu</span>
            <span class="mini-stat-label">Utrzymuj serię każdego dnia!</span>
          </div>
        </div>
      </div>

      <h2>Moduły kursu</h2>
      <div class="grid-3">${moduleCards || '<div class="card"><p class="subtitle">Brak danych lekcji.</p></div>'}</div>
    `;

    $('#btn-quick-resume').addEventListener('click', () => {
      if (state.lastLessonId) {
        const found = getAllLessons().find(x => x.lesson.id === state.lastLessonId);
        if (found) {
          activeModuleId = found.module.id;
          activeLessonId = found.lesson.id;
        }
      }
      switchView('lessons');
    });

    $$('[data-open-module]', container).forEach(card => {
      card.addEventListener('click', () => {
        activeModuleId = card.dataset.openModule;
        const mod = getModules().find(m => m.id === activeModuleId);
        activeLessonId = mod && mod.lessons && mod.lessons[0] ? mod.lessons[0].id : null;
        switchView('lessons');
      });
    });

    clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdownDOM, 1000);
  }

  /* ── PLAN 12 DNI ── */
  function renderPlan() {
    const container = $('#view-plan');
    const doneCount = state.completedDays.length;
    const pct = Math.round((doneCount / PLAN_DAYS.length) * 100);

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>Plan 12 dni (31.12 – 11.01)</h1>
          <p class="subtitle">Kolejność nauki: HTML+CSS → XAMPP+SQL → JS DOM → PHP+MySQLi → Symulacje & powtórka.</p>
        </div>
        <span class="badge badge-success">${doneCount} / ${PLAN_DAYS.length} dni (${pct}%)</span>
      </div>
      <div class="progress-bar" style="margin-bottom:20px"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
      <div class="plan-list">
        ${PLAN_DAYS.map(d => {
          const checked = state.completedDays.includes(d.id);
          return `
            <label class="plan-day ${checked ? 'done' : ''}">
              <input type="checkbox" class="plan-check" data-day="${d.id}" ${checked ? 'checked' : ''}>
              <div class="plan-body">
                <div class="plan-top">
                  <span class="plan-date">${d.date}</span>
                  <span class="badge">${escapeHtml(d.tag)}</span>
                  <span class="plan-title">${escapeHtml(d.title)}</span>
                </div>
                <p class="plan-desc">${escapeHtml(d.desc)}</p>
              </div>
            </label>
          `;
        }).join('')}
      </div>
    `;

    $$('.plan-check', container).forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.day;
        if (cb.checked) {
          if (!state.completedDays.includes(id)) {
            state.completedDays.push(id);
            state.xp += 15;
            showToast('Dzień ukończony! +15 XP');
          }
        } else {
          state.completedDays = state.completedDays.filter(x => x !== id);
        }
        saveState();
        renderPlan();
      });
    });
  }

  /* ── LEKCJE ── */
  function renderLessons() {
    const container = $('#view-lessons');
    const modules = getModules();
    if (modules.length === 0) {
      container.innerHTML = `<div class="card"><h2>Brak lekcji</h2><p class="subtitle">Plik <code>js/data-lessons.js</code> nie został załadowany.</p></div>`;
      return;
    }

    if (!activeModuleId || !modules.some(m => m.id === activeModuleId)) {
      activeModuleId = modules[0].id;
    }
    const activeMod = modules.find(m => m.id === activeModuleId);
    if (!activeLessonId || !(activeMod.lessons || []).some(l => l.id === activeLessonId)) {
      activeLessonId = activeMod.lessons && activeMod.lessons[0] ? activeMod.lessons[0].id : null;
    }
    const activeLesson = (activeMod.lessons || []).find(l => l.id === activeLessonId);

    const sidebarHtml = modules.map(m => {
      const lessonsHtml = (m.lessons || []).map(l => {
        const isActive = l.id === activeLessonId;
        const isDone = state.completedLessons.includes(l.id);
        return `
          <button class="lesson-link ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}" data-mod="${escapeHtml(m.id)}" data-lesson="${escapeHtml(l.id)}">
            <span>${isDone ? '✓ ' : ''}${escapeHtml(l.title)}</span>
            <small>${escapeHtml(l.duration || '')}</small>
          </button>
        `;
      }).join('');
      return `
        <div class="module-group">
          <div class="module-group-header">
            <span>${m.icon || '📘'} ${escapeHtml(m.title)}</span>
            <small style="color:var(--text-dim)">${escapeHtml(m.days || '')}</small>
          </div>
          <div class="lesson-links">${lessonsHtml}</div>
        </div>
      `;
    }).join('');

    let readerHtml = '<div class="lesson-reader"><p class="subtitle">Wybierz lekcję z listy po lewej.</p></div>';
    if (activeLesson) {
      state.lastLessonId = activeLesson.id;
      saveState();
      const isDone = state.completedLessons.includes(activeLesson.id);
      const trapsHtml = Array.isArray(activeLesson.traps) && activeLesson.traps.length
        ? `<div class="callout callout-trap"><strong>⚠️ Najczęstsze pułapki CKE</strong><ul>${activeLesson.traps.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul></div>`
        : '';
      const tipHtml = activeLesson.ckeTip
        ? `<div class="callout callout-tip"><strong>💡 Wskazówka CKE</strong>${escapeHtml(activeLesson.ckeTip)}</div>`
        : '';
      const codeHtml = activeLesson.code
        ? `
          <div class="code-block-wrap">
            <div class="code-block-header">
              <span>Kod źródłowy</span>
              <button class="copy-btn" id="btn-copy-code">Kopiuj</button>
            </div>
            <pre class="code-block"><code>${escapeHtml(activeLesson.code)}</code></pre>
          </div>
        `
        : '';

      readerHtml = `
        <article class="lesson-reader">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px">
            <span class="badge">${escapeHtml(activeMod.title)}</span>
            ${activeLesson.duration ? `<span class="badge badge-warning">⏱ ${escapeHtml(activeLesson.duration)}</span>` : ''}
            ${isDone ? '<span class="badge badge-success">✓ Ukończone</span>' : ''}
          </div>
          <h2>${escapeHtml(activeLesson.title)}</h2>
          <div class="lesson-theory">${activeLesson.theoryHtml || ''}</div>
          ${codeHtml}
          ${tipHtml}
          ${trapsHtml}
          <div class="lesson-actions">
            <button class="btn ${isDone ? 'btn-success' : 'btn-primary'}" id="btn-complete-lesson" ${isDone ? 'disabled' : ''}>
              ${isDone ? '✓ Lekcja ukończona' : 'Oznacz jako ukończone (+25 XP)'}
            </button>
            <button class="btn" id="btn-next-lesson">Następna lekcja →</button>
          </div>
        </article>
      `;
    }

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>Lekcje i teoria</h1>
          <p class="subtitle">Konkretne materiały pod arkusz praktyczny INF.03 — z kodem i pułapkami CKE.</p>
        </div>
      </div>
      <div class="lessons-layout">
        <div class="module-sidebar">${sidebarHtml}</div>
        <div>${readerHtml}</div>
      </div>
    `;

    $$('.lesson-link', container).forEach(btn => {
      btn.addEventListener('click', () => {
        activeModuleId = btn.dataset.mod;
        activeLessonId = btn.dataset.lesson;
        renderLessons();
      });
    });

    const copyBtn = $('#btn-copy-code', container);
    if (copyBtn && activeLesson && activeLesson.code) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(activeLesson.code).then(
          () => showToast('Skopiowano kod do schowka!'),
          () => showToast('Nie udało się skopiować kodu.')
        );
      });
    }

    const completeBtn = $('#btn-complete-lesson', container);
    if (completeBtn && activeLesson) {
      completeBtn.addEventListener('click', () => {
        if (!state.completedLessons.includes(activeLesson.id)) {
          state.completedLessons.push(activeLesson.id);
          state.xp += 25;
          saveState();
          showToast('Świetna robota! +25 XP');
          renderLessons();
        }
      });
    }

    const nextBtn = $('#btn-next-lesson', container);
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const all = getAllLessons();
        const idx = all.findIndex(x => x.lesson.id === activeLessonId);
        if (idx >= 0 && idx + 1 < all.length) {
          activeModuleId = all[idx + 1].module.id;
          activeLessonId = all[idx + 1].lesson.id;
          renderLessons();
        } else {
          showToast('To była ostatnia lekcja w kursie!');
        }
      });
    }
  }

  /* ── QUIZY ── */
  function getFilteredQuizzes() {
    return getQuizzes().filter(q => {
      const okCat = quizCat === 'Wszystkie' || q.cat === quizCat;
      const okDiff = quizDiff === 'Wszystkie' || String(q.difficulty).toLowerCase() === quizDiff.toLowerCase();
      return okCat && okDiff;
    });
  }

  function renderQuizzes() {
    const container = $('#view-quizzes');
    const all = getQuizzes();
    if (all.length === 0) {
      container.innerHTML = `<div class="card"><h2>Brak pytań quizowych</h2><p class="subtitle">Plik <code>js/data-quizzes.js</code> nie został załadowany.</p></div>`;
      return;
    }

    const cats = ['Wszystkie', 'HTML', 'CSS', 'SQL', 'JS', 'PHP'];
    const diffs = ['Wszystkie', 'Łatwy', 'Średni', 'Trudny'];
    const filtered = getFilteredQuizzes();

    if (quizIndex >= filtered.length) quizIndex = 0;
    const q = filtered[quizIndex];

    const pct = filtered.length ? Math.round(((quizIndex + 1) / filtered.length) * 100) : 0;

    let bodyHtml = `<div class="card quiz-card"><p class="subtitle">Brak pytań dla wybranych filtrów.</p></div>`;
    if (q) {
      const optsHtml = (q.opts || []).map((opt, idx) => `
        <button class="quiz-opt" data-idx="${idx}">
          <span class="opt-key">${idx + 1}</span>
          <span>${escapeHtml(opt)}</span>
        </button>
      `).join('');

      bodyHtml = `
        <div class="card quiz-card">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">
            <div style="display:flex;gap:8px">
              <span class="badge">${escapeHtml(q.cat)}</span>
              <span class="badge badge-warning">${escapeHtml(q.difficulty || '')}</span>
            </div>
            <span class="module-meta">Pytanie ${quizIndex + 1} / ${filtered.length}</span>
          </div>
          <div class="progress-bar" style="margin-top:12px"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          <div class="quiz-question">${escapeHtml(q.q)}</div>
          ${q.code ? `<div class="code-block-wrap"><pre class="code-block"><code>${escapeHtml(q.code)}</code></pre></div>` : ''}
          <div class="quiz-options" id="quiz-options">${optsHtml}</div>
          <div id="quiz-explanation"></div>
          <div class="quiz-footer">
            <span class="kbd-hint">Skróty: <kbd>1</kbd>–<kbd>4</kbd> odpowiedź, <kbd>Enter</kbd> następne</span>
            <button class="btn btn-primary" id="btn-next-quiz" disabled>Następne pytanie →</button>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>Quizy (Active Recall)</h1>
          <p class="subtitle">+10 XP za każdą poprawną odpowiedź. Ćwicz do automatyzmu.</p>
        </div>
        <span class="badge badge-success">XP: ${state.xp}</span>
      </div>

      <div class="filter-bar">
        <div class="chip-group">
          ${cats.map(c => `<button class="chip ${quizCat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
        </div>
        <div class="chip-group">
          ${diffs.map(d => `<button class="chip ${quizDiff === d ? 'active' : ''}" data-diff="${d}">${d}</button>`).join('')}
        </div>
      </div>

      ${bodyHtml}
    `;

    $$('[data-cat]', container).forEach(btn => {
      btn.addEventListener('click', () => {
        quizCat = btn.dataset.cat;
        quizIndex = 0;
        quizAnsweredCurrent = false;
        renderQuizzes();
      });
    });

    $$('[data-diff]', container).forEach(btn => {
      btn.addEventListener('click', () => {
        quizDiff = btn.dataset.diff;
        quizIndex = 0;
        quizAnsweredCurrent = false;
        renderQuizzes();
      });
    });

    const opts = $$('.quiz-opt', container);
    opts.forEach(btn => {
      btn.addEventListener('click', () => selectQuizAnswer(Number(btn.dataset.idx), q));
    });

    const nextBtn = $('#btn-next-quiz', container);
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        quizIndex = (quizIndex + 1) % filtered.length;
        quizAnsweredCurrent = false;
        renderQuizzes();
      });
    }
  }

  function selectQuizAnswer(idx, q) {
    if (!q || quizAnsweredCurrent) return;
    quizAnsweredCurrent = true;
    const isCorrect = idx === q.ans;
    const opts = $$('#quiz-options .quiz-opt');
    opts.forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.ans) btn.classList.add('correct');
      else if (i === idx && !isCorrect) btn.classList.add('wrong');
    });

    if (isCorrect) {
      if (!state.answeredQuizzes[q.id]) {
        state.xp += 10;
        showToast('Poprawna odpowiedź! +10 XP');
      } else {
        showToast('Poprawna odpowiedź!');
      }
      state.answeredQuizzes[q.id] = true;
    } else {
      if (!(q.id in state.answeredQuizzes)) state.answeredQuizzes[q.id] = false;
    }
    saveState();

    const expEl = $('#quiz-explanation');
    if (expEl && q.exp) {
      expEl.innerHTML = `<div class="callout ${isCorrect ? 'callout-tip' : 'callout-trap'}" style="margin-top:16px"><strong>${isCorrect ? '✅ Dobrze!' : '❌ Niepoprawnie'}</strong>${escapeHtml(q.exp)}</div>`;
    }
    const nextBtn = $('#btn-next-quiz');
    if (nextBtn) nextBtn.disabled = false;
  }

  /* ── CHECKLISTA CKE ── */
  function renderChecklist() {
    const container = $('#view-checklist');
    const done = state.checklist.length;
    const pct = Math.round((done / CHECKLIST_ITEMS.length) * 100);

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1>Checklista egzaminacyjna CKE</h1>
          <p class="subtitle">Ostatnie 10 minut przed oddaniem pracy — sprawdź każdy punkt!</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="badge badge-success">${done} / ${CHECKLIST_ITEMS.length} (${pct}%)</span>
          <button class="btn btn-sm" id="btn-reset-checklist">Resetuj</button>
        </div>
      </div>
      <div class="progress-bar" style="margin-bottom:20px"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
      <div>
        ${CHECKLIST_ITEMS.map(item => {
          const checked = state.checklist.includes(item.id);
          return `
            <label class="checklist-item ${checked ? 'checked' : ''}">
              <input type="checkbox" data-cl="${item.id}" ${checked ? 'checked' : ''}>
              <div>
                <span class="cl-title">${escapeHtml(item.title)}</span>
                <span class="cl-desc">${escapeHtml(item.desc)}</span>
              </div>
            </label>
          `;
        }).join('')}
      </div>
    `;

    $$('[data-cl]', container).forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.cl;
        if (cb.checked) {
          if (!state.checklist.includes(id)) state.checklist.push(id);
        } else {
          state.checklist = state.checklist.filter(x => x !== id);
        }
        saveState();
        renderChecklist();
      });
    });

    $('#btn-reset-checklist', container).addEventListener('click', () => {
      state.checklist = [];
      saveState();
      showToast('Zresetowano checklistę.');
      renderChecklist();
    });
  }

  /* ── GLOBAL EVENTS ── */
  function init() {
    applyTheme(state.theme || 'dark');
    updateSidebarStats();

    $$('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    const toggleTheme = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    $('#theme-toggle').addEventListener('click', toggleTheme);
    $('#theme-toggle-mobile').addEventListener('click', toggleTheme);

    $('#menu-toggle').addEventListener('click', () => {
      $('#sidebar').classList.toggle('open');
      $('#sidebar-backdrop').classList.toggle('open');
    });
    $('#sidebar-backdrop').addEventListener('click', () => {
      $('#sidebar').classList.remove('open');
      $('#sidebar-backdrop').classList.remove('open');
    });

    // Keyboard shortcuts for quizzes
    document.addEventListener('keydown', e => {
      if (currentView !== 'quizzes') return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const filtered = getFilteredQuizzes();
      const q = filtered[quizIndex];
      if (!q) return;
      if (['1', '2', '3', '4'].includes(e.key) && !quizAnsweredCurrent) {
        const idx = Number(e.key) - 1;
        if (idx < (q.opts || []).length) selectQuizAnswer(idx, q);
      } else if (e.key === 'Enter' && quizAnsweredCurrent) {
        quizIndex = (quizIndex + 1) % filtered.length;
        quizAnsweredCurrent = false;
        renderQuizzes();
      }
    });

    switchView('dashboard');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
