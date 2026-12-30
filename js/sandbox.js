(function () {
  'use strict';

  var HTML_EXERCISES = [
    {
      id: 'layout',
      label: 'Układ 3 kolumn + stopka (HTML/CSS)',
      instructions:
        'Utwórz semantyczny układ strony z nagłówkiem (<header>), blokiem głównym (<main>) zawierającym 3 kolumny (<section>) ustawione obok siebie za pomocą Flexbox oraz stopką (<footer>). Uzupełnij styl dla .kolumny i .kolumna.',
      starter: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; color: #1f2937; }
    header { background: #1e3a8a; color: #fff; padding: 16px; text-align: center; }
    .kolumny {
      /* TODO: ustaw układ Flexbox dla 3 kolumn */
      padding: 16px;
      gap: 12px;
    }
    .kolumna {
      background: #e0e7ff;
      border: 1px solid #93c5fd;
      padding: 16px;
      border-radius: 6px;
    }
    footer { background: #0f172a; color: #e2e8f0; text-align: center; padding: 12px; }
  </style>
</head>
<body>
  <header>
    <h1>Portal INF.03 — Układ Flexbox</h1>
  </header>
  <main class="kolumny">
    <section class="kolumna"><h2>Lewa</h2><p>Menu i nawigacja</p></section>
    <section class="kolumna"><h2>Środkowa</h2><p>Główna treść strony</p></section>
    <section class="kolumna"><h2>Prawa</h2><p>Aktualności i widgety</p></section>
  </main>
  <footer>
    <p>Autor: Zdający INF.03</p>
  </footer>
</body>
</html>`,
      solution: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; color: #1f2937; min-height: 100vh; display: flex; flex-direction: column; }
    header { background: #1e3a8a; color: #fff; padding: 16px; text-align: center; }
    .kolumny {
      display: flex;
      flex: 1;
      padding: 16px;
      gap: 12px;
      background: #f8fafc;
    }
    .kolumna {
      flex: 1;
      background: #e0e7ff;
      border: 1px solid #93c5fd;
      padding: 16px;
      border-radius: 6px;
    }
    footer { background: #0f172a; color: #e2e8f0; text-align: center; padding: 12px; }
  </style>
</head>
<body>
  <header>
    <h1>Portal INF.03 — Układ Flexbox</h1>
  </header>
  <main class="kolumny">
    <section class="kolumna"><h2>Lewa</h2><p>Menu i nawigacja</p></section>
    <section class="kolumna"><h2>Środkowa</h2><p>Główna treść strony</p></section>
    <section class="kolumna"><h2>Prawa</h2><p>Aktualności i widgety</p></section>
  </main>
  <footer>
    <p>Autor: Zdający INF.03</p>
  </footer>
</body>
</html>`
    },
    {
      id: 'bmi',
      label: 'Kalkulator BMI / prosty formularz (JS DOM)',
      instructions:
        'Pobierz wartości pól masa (kg) i wzrost (cm) za pomocą document.getElementById(...).value, oblicz BMI = masa / (wzrostM * wzrostM) i wyświetl wynik oraz kategorię (if/else) w elemencie #wynik poprzez .innerHTML.',
      starter: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 16px; background: #f8fafc; color: #1e293b; }
    .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; max-width: 340px; }
    label { display: block; margin-top: 10px; font-weight: bold; font-size: 14px; }
    input { width: 100%; padding: 8px; margin-top: 4px; border: 1px solid #94a3b8; border-radius: 4px; }
    button { margin-top: 14px; padding: 8px 16px; background: #2563eb; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    #wynik { margin-top: 12px; padding: 10px; background: #eff6ff; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Kalkulator BMI</h2>
    <label for="masa">Masa (kg):</label>
    <input type="number" id="masa" value="70">
    <label for="wzrost">Wzrost (cm):</label>
    <input type="number" id="wzrost" value="175">
    <button type="button" onclick="oblicz()">Oblicz BMI</button>
    <div id="wynik">Kliknij przycisk, aby obliczyć.</div>
  </div>
  <script>
    function oblicz() {
      var masa = Number(document.getElementById('masa').value);
      var wzrostCm = Number(document.getElementById('wzrost').value);
      var wynik = document.getElementById('wynik');
      // TODO: sprawdź poprawne wartości, oblicz BMI i wypisz kategorię (if / else)
      wynik.innerHTML = 'Wpisz logikę obliczania BMI.';
    }
  </script>
</body>
</html>`,
      solution: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 16px; background: #f8fafc; color: #1e293b; }
    .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; max-width: 340px; }
    label { display: block; margin-top: 10px; font-weight: bold; font-size: 14px; }
    input { width: 100%; padding: 8px; margin-top: 4px; border: 1px solid #94a3b8; border-radius: 4px; }
    button { margin-top: 14px; padding: 8px 16px; background: #2563eb; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    #wynik { margin-top: 12px; padding: 10px; background: #eff6ff; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Kalkulator BMI</h2>
    <label for="masa">Masa (kg):</label>
    <input type="number" id="masa" value="70">
    <label for="wzrost">Wzrost (cm):</label>
    <input type="number" id="wzrost" value="175">
    <button type="button" onclick="oblicz()">Oblicz BMI</button>
    <div id="wynik">Kliknij przycisk, aby obliczyć.</div>
  </div>
  <script>
    function oblicz() {
      var masa = Number(document.getElementById('masa').value);
      var wzrostCm = Number(document.getElementById('wzrost').value);
      var wynik = document.getElementById('wynik');
      if (masa <= 0 || wzrostCm <= 0) {
        wynik.innerHTML = 'Podaj dodatnie wartości.';
        return;
      }
      var wzrostM = wzrostCm / 100;
      var bmi = masa / (wzrostM * wzrostM);
      var kategoria = '';
      if (bmi < 18.5) {
        kategoria = 'niedowaga';
      } else if (bmi < 25) {
        kategoria = 'waga prawidłowa';
      } else {
        kategoria = 'nadwaga';
      }
      wynik.innerHTML = 'Twoje BMI: <strong>' + bmi.toFixed(2) + '</strong> (' + kategoria + ')';
    }
  </script>
</body>
</html>`
    },
    {
      id: 'tictactoe',
      label: 'Plansza kółko i krzyżyk (INF.03-07)',
      instructions:
        'Uzupełnij funkcję klik(pole) tak, aby po kliknięciu pustego pola wpisywała symbol aktywnego gracza (O lub X), przełączała aktywnego gracza oraz aktualizowała widoczność sekcji #graczO / #graczX.',
      starter: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 16px; background: #f8fafc; text-align: center; }
    .gracze { display: flex; justify-content: center; gap: 12px; margin-bottom: 12px; }
    .panel { padding: 8px 16px; border: 2px solid #cbd5e1; border-radius: 6px; background: #fff; opacity: 0.45; }
    .aktywny { border-color: #2563eb; background: #dbeafe; opacity: 1; font-weight: bold; }
    .plansza { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; justify-content: center; }
    .pole { width: 64px; height: 64px; font-size: 28px; font-weight: bold; cursor: pointer; background: #fff; border: 2px solid #64748b; border-radius: 6px; }
    .reset { margin-top: 12px; padding: 6px 14px; cursor: pointer; }
  </style>
</head>
<body>
  <div class="gracze">
    <section id="graczO" class="panel aktywny">Ruch: O</section>
    <section id="graczX" class="panel">Ruch: X</section>
  </div>
  <div class="plansza">
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
  </div>
  <button class="reset" onclick="resetuj()">Wyczyść planszę</button>
  <script>
    var aktualny = 'O';
    function klik(pole) {
      // TODO: zablokuj nadpisanie zajętego pola, wstaw symbol i zamień gracza
      pole.innerHTML = aktualny;
    }
    function resetuj() {
      var pola = document.querySelectorAll('.pole');
      for (var i = 0; i < pola.length; i++) pola[i].innerHTML = '';
      aktualny = 'O';
      document.getElementById('graczO').className = 'panel aktywny';
      document.getElementById('graczX').className = 'panel';
    }
  </script>
</body>
</html>`,
      solution: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 16px; background: #f8fafc; text-align: center; }
    .gracze { display: flex; justify-content: center; gap: 12px; margin-bottom: 12px; }
    .panel { padding: 8px 16px; border: 2px solid #cbd5e1; border-radius: 6px; background: #fff; opacity: 0.45; }
    .aktywny { border-color: #2563eb; background: #dbeafe; opacity: 1; font-weight: bold; }
    .plansza { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; justify-content: center; }
    .pole { width: 64px; height: 64px; font-size: 28px; font-weight: bold; cursor: pointer; background: #fff; border: 2px solid #64748b; border-radius: 6px; }
    .reset { margin-top: 12px; padding: 6px 14px; cursor: pointer; }
  </style>
</head>
<body>
  <div class="gracze">
    <section id="graczO" class="panel aktywny">Ruch: O</section>
    <section id="graczX" class="panel">Ruch: X</section>
  </div>
  <div class="plansza">
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
    <button class="pole" onclick="klik(this)"></button>
  </div>
  <button class="reset" onclick="resetuj()">Wyczyść planszę</button>
  <script>
    var aktualny = 'O';
    function klik(pole) {
      if (pole.innerHTML !== '') return;
      pole.innerHTML = aktualny;
      if (aktualny === 'O') {
        aktualny = 'X';
        document.getElementById('graczO').className = 'panel';
        document.getElementById('graczX').className = 'panel aktywny';
      } else {
        aktualny = 'O';
        document.getElementById('graczO').className = 'panel aktywny';
        document.getElementById('graczX').className = 'panel';
      }
    }
    function resetuj() {
      var pola = document.querySelectorAll('.pole');
      for (var i = 0; i < pola.length; i++) pola[i].innerHTML = '';
      aktualny = 'O';
      document.getElementById('graczO').className = 'panel aktywny';
      document.getElementById('graczX').className = 'panel';
    }
  </script>
</body>
</html>`
    }
  ];

  var GRY_DATA = [
    { id: 1, nazwa: 'Catan', minGraczy: 3, maxGraczy: 4, czasRozgrywki: 75, potrzebne: 'plansza, karty, kostki' },
    { id: 2, nazwa: 'Dobble', minGraczy: 2, maxGraczy: 8, czasRozgrywki: 15, potrzebne: 'karty okrągłe' },
    { id: 3, nazwa: 'Szachy', minGraczy: 2, maxGraczy: 2, czasRozgrywki: 45, potrzebne: 'szachownica, figury' },
    { id: 4, nazwa: 'Uno', minGraczy: 2, maxGraczy: 10, czasRozgrywki: 25, potrzebne: 'karty specjalne' },
    { id: 5, nazwa: 'Wsiąść do Pociągu', minGraczy: 2, maxGraczy: 5, czasRozgrywki: 60, potrzebne: 'plansza, wagoniki, karty' },
    { id: 6, nazwa: 'Remik', minGraczy: 2, maxGraczy: 3, czasRozgrywki: 35, potrzebne: '2 talie kart' },
    { id: 7, nazwa: 'Makao', minGraczy: 2, maxGraczy: 3, czasRozgrywki: 20, potrzebne: 'karty klasyczne' },
    { id: 8, nazwa: 'Carcassonne', minGraczy: 2, maxGraczy: 5, czasRozgrywki: 40, potrzebne: 'kafelki, meeple' },
    { id: 9, nazwa: 'Warcaby', minGraczy: 2, maxGraczy: 2, czasRozgrywki: 25, potrzebne: 'plansza, pionki' },
    { id: 10, nazwa: 'Terraforming Mars', minGraczy: 1, maxGraczy: 5, czasRozgrywki: 120, potrzebne: 'plansza, karty, znaczniki' }
  ];

  var SQL_EXERCISES = [
    {
      id: 'kw1',
      label: 'kw1: > 4 graczy',
      description: 'Wybierz nazwy i maksymalną liczbę graczy dla gier przeznaczonych dla więcej niż 4 graczy (maxGraczy > 4).',
      hint: 'Użyj SELECT nazwa, maxGraczy FROM gry WHERE maxGraczy > 4;',
      solution: 'SELECT nazwa, maxGraczy FROM gry WHERE maxGraczy > 4;',
      validate: function (norm) {
        return (
          /select\s+.*from\s+gry/.test(norm) &&
          /where\s+.*maxgraczy\s*>\s*4\b/.test(norm) &&
          (norm.indexOf('nazwa') !== -1 || norm.indexOf('*') !== -1)
        );
      },
      run: function () {
        return GRY_DATA.filter(function (g) {
          return g.maxGraczy > 4;
        }).map(function (g) {
          return { nazwa: g.nazwa, maxGraczy: g.maxGraczy };
        });
      }
    },
    {
      id: 'kw2',
      label: 'kw2: średnia dla 2 graczy',
      description: 'Oblicz średni czas rozgrywki (AVG) dla gier przeznaczonych dla dokładnie 2 graczy (minGraczy = 2 AND maxGraczy = 2) z aliasem AS.',
      hint: 'Użyj SELECT AVG(czasRozgrywki) AS sredniCzas FROM gry WHERE minGraczy = 2 AND maxGraczy = 2;',
      solution: 'SELECT AVG(czasRozgrywki) AS sredniCzas FROM gry WHERE minGraczy = 2 AND maxGraczy = 2;',
      validate: function (norm) {
        return (
          /select\s+.*avg\s*\(\s*czasrozgrywki\s*\)/.test(norm) &&
          /\bas\s+[a-z_][a-z0-9_]*/.test(norm) &&
          /from\s+gry/.test(norm) &&
          /mingraczy\s*=\s*2/.test(norm) &&
          /maxgraczy\s*=\s*2/.test(norm)
        );
      },
      run: function () {
        var rows = GRY_DATA.filter(function (g) {
          return g.minGraczy === 2 && g.maxGraczy === 2;
        });
        var sum = rows.reduce(function (acc, g) {
          return acc + g.czasRozgrywki;
        }, 0);
        return [{ sredniCzas: rows.length ? (sum / rows.length).toFixed(2) : '0.00' }];
      }
    },
    {
      id: 'kw3',
      label: 'kw3: najdłuższy czas (podzapytanie)',
      description: 'Znajdź grę o najdłuższym czasie rozgrywki za pomocą podzapytania (SELECT MAX(czasRozgrywki) FROM gry).',
      hint: 'Użyj WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry);',
      solution: 'SELECT nazwa, czasRozgrywki FROM gry WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry);',
      validate: function (norm) {
        return (
          /select\s+.*from\s+gry/.test(norm) &&
          /where\s+.*czasrozgrywki\s*=\s*\(\s*select\s+max\s*\(\s*czasrozgrywki\s*\)\s+from\s+gry\s*\)/.test(norm)
        );
      },
      run: function () {
        var max = GRY_DATA.reduce(function (m, g) {
          return g.czasRozgrywki > m ? g.czasRozgrywki : m;
        }, 0);
        return GRY_DATA.filter(function (g) {
          return g.czasRozgrywki === max;
        }).map(function (g) {
          return { nazwa: g.nazwa, czasRozgrywki: g.czasRozgrywki };
        });
      }
    },
    {
      id: 'kw4',
      label: 'kw4: karciane dla < 4 graczy',
      description: "Wybierz gry karciane (potrzebne LIKE '%karty%') przeznaczone dla mniej niż 4 graczy (maxGraczy < 4).",
      hint: "Połącz dwa warunki operatorem AND: potrzebne LIKE '%karty%' AND maxGraczy < 4.",
      solution: "SELECT nazwa, maxGraczy, potrzebne FROM gry WHERE potrzebne LIKE '%karty%' AND maxGraczy < 4;",
      validate: function (norm) {
        return (
          /select\s+.*from\s+gry/.test(norm) &&
          /potrzebne\s+like\s+['"]%karty%['"]/.test(norm) &&
          /maxgraczy\s*<\s*4\b/.test(norm)
        );
      },
      run: function () {
        return GRY_DATA.filter(function (g) {
          return g.potrzebne.toLowerCase().indexOf('karty') !== -1 && g.maxGraczy < 4;
        }).map(function (g) {
          return { nazwa: g.nazwa, maxGraczy: g.maxGraczy, potrzebne: g.potrzebne };
        });
      }
    }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderTableHtml(rows, emptyText) {
    if (!rows || rows.length === 0) {
      return '<p class="sb-muted">' + escapeHtml(emptyText || 'Brak wyników.') + '</p>';
    }
    var cols = Object.keys(rows[0]);
    var html = '<div class="sb-table-wrap"><table class="sb-table"><thead><tr>';
    cols.forEach(function (c) {
      html += '<th>' + escapeHtml(c) + '</th>';
    });
    html += '</tr></thead><tbody>';
    rows.forEach(function (row) {
      html += '<tr>';
      cols.forEach(function (c) {
        html += '<td>' + escapeHtml(row[c]) + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    return html;
  }

  function injectStyles() {
    if (document.getElementById('sandbox-styles')) return;
    var style = document.createElement('style');
    style.id = 'sandbox-styles';
    style.textContent = [
      '.sb-root { color: var(--text); display: flex; flex-direction: column; gap: 14px; }',
      '.sb-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; }',
      '.sb-tabs, .sb-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }',
      '.sb-btn { background: var(--surface-2); color: var(--text); border: 1px solid var(--border); border-radius: var(--radius); padding: 8px 14px; cursor: pointer; font-size: 14px; font-weight: 600; transition: background 0.15s, border-color 0.15s; }',
      '.sb-btn:hover { border-color: var(--accent); }',
      '.sb-btn-primary { background: var(--accent); color: #fff; border-color: var(--accent); }',
      '.sb-btn-primary:hover { background: var(--accent-dark); border-color: var(--accent-dark); }',
      '.sb-btn-active { background: var(--accent); color: #fff; border-color: var(--accent); }',
      '.sb-muted { color: var(--muted); font-size: 14px; margin: 4px 0 0; }',
      '.sb-split { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }',
      '@media (max-width: 820px) { .sb-split { grid-template-columns: 1fr; } }',
      '.sb-editor { width: 100%; min-height: 360px; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px; font-family: Consolas, Monaco, monospace; font-size: 13px; line-height: 1.45; resize: vertical; }',
      '.sb-sql-input { width: 100%; min-height: 96px; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px; font-family: Consolas, Monaco, monospace; font-size: 14px; line-height: 1.45; resize: vertical; }',
      '.sb-preview { width: 100%; min-height: 360px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius); }',
      '.sb-table-wrap { overflow-x: auto; margin-top: 8px; }',
      '.sb-table { width: 100%; border-collapse: collapse; font-size: 13px; }',
      '.sb-table th, .sb-table td { border: 1px solid var(--border); padding: 7px 10px; text-align: left; }',
      '.sb-table th { background: var(--surface-2); color: var(--text); font-weight: 700; }',
      '.sb-feedback { margin-top: 10px; padding: 10px 12px; border-radius: var(--radius); border: 1px solid var(--border); background: var(--surface-2); font-size: 14px; }',
      '.sb-ok { border-color: var(--green); color: var(--green); }',
      '.sb-err { border-color: var(--red); color: var(--red); }',
      '.sb-hint { margin-top: 8px; padding: 10px 12px; border-radius: var(--radius); border: 1px dashed var(--border); background: var(--bg); font-family: Consolas, Monaco, monospace; font-size: 13px; white-space: pre-wrap; }',
      '.sb-title { margin: 0 0 6px; font-size: 16px; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  window.initSandbox = function (container) {
    if (!container) return;
    injectStyles();

    var state = {
      mode: 'html',
      htmlIndex: 0,
      sqlIndex: 0,
      showHint: false,
      showSolution: false
    };

    function render() {
      container.innerHTML = '';

      var root = document.createElement('div');
      root.className = 'sb-root';

      var headerCard = document.createElement('div');
      headerCard.className = 'sb-card';
      headerCard.innerHTML =
        '<div class="sb-tabs">' +
        '<button type="button" class="sb-btn ' + (state.mode === 'html' ? 'sb-btn-active' : '') + '" data-mode="html">Edytor HTML / CSS / JS (Live Preview)</button>' +
        '<button type="button" class="sb-btn ' + (state.mode === 'sql' ? 'sb-btn-active' : '') + '" data-mode="sql">Trener SQL (baza gryTowarzyskie)</button>' +
        '</div>';
      root.appendChild(headerCard);

      headerCard.querySelectorAll('[data-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.mode = btn.getAttribute('data-mode');
          render();
        });
      });

      if (state.mode === 'html') {
        renderHtmlMode(root);
      } else {
        renderSqlMode(root);
      }

      container.appendChild(root);
    }

    function renderHtmlMode(root) {
      var ex = HTML_EXERCISES[state.htmlIndex];
      var card = document.createElement('div');
      card.className = 'sb-card';

      var exButtons = HTML_EXERCISES.map(function (item, idx) {
        return (
          '<button type="button" class="sb-btn ' +
          (idx === state.htmlIndex ? 'sb-btn-active' : '') +
          '" data-ex="' + idx + '">' + escapeHtml(item.label) + '</button>'
        );
      }).join('');

      card.innerHTML =
        '<div class="sb-row">' + exButtons + '</div>' +
        '<p class="sb-muted" style="margin-top:10px;"><strong>Zadanie:</strong> ' + escapeHtml(ex.instructions) + '</p>' +
        '<div class="sb-row" style="margin-top:12px;">' +
        '<button type="button" class="sb-btn sb-btn-primary" data-action="run">Uruchom</button>' +
        '<button type="button" class="sb-btn" data-action="reset">Resetuj</button>' +
        '<button type="button" class="sb-btn" data-action="solve">Pokaż rozwiązanie</button>' +
        '</div>' +
        '<div class="sb-split">' +
        '<div><label class="sb-muted" style="display:block;margin-bottom:4px;">Kod HTML / CSS / JS</label><textarea class="sb-editor" spellcheck="false"></textarea></div>' +
        '<div><label class="sb-muted" style="display:block;margin-bottom:4px;">Podgląd na żywo</label><iframe class="sb-preview" title="Podgląd na żywo" sandbox="allow-scripts allow-forms allow-modals"></iframe></div>' +
        '</div>';

      root.appendChild(card);

      var textarea = card.querySelector('.sb-editor');
      var iframe = card.querySelector('.sb-preview');
      textarea.value = ex.starter;
      iframe.srcdoc = ex.starter;

      card.querySelectorAll('[data-ex]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.htmlIndex = Number(btn.getAttribute('data-ex'));
          render();
        });
      });

      card.querySelector('[data-action="run"]').addEventListener('click', function () {
        iframe.srcdoc = textarea.value;
      });

      card.querySelector('[data-action="reset"]').addEventListener('click', function () {
        textarea.value = ex.starter;
        iframe.srcdoc = ex.starter;
      });

      card.querySelector('[data-action="solve"]').addEventListener('click', function () {
        textarea.value = ex.solution;
        iframe.srcdoc = ex.solution;
      });
    }

    function renderSqlMode(root) {
      var ex = SQL_EXERCISES[state.sqlIndex];

      var dataCard = document.createElement('div');
      dataCard.className = 'sb-card';
      dataCard.innerHTML =
        '<h3 class="sb-title">Tabela: <code>gry</code> (baza <code>gryTowarzyskie</code>)</h3>' +
        renderTableHtml(GRY_DATA, 'Brak rekordów.');
      root.appendChild(dataCard);

      var exCard = document.createElement('div');
      exCard.className = 'sb-card';

      var exButtons = SQL_EXERCISES.map(function (item, idx) {
        return (
          '<button type="button" class="sb-btn ' +
          (idx === state.sqlIndex ? 'sb-btn-active' : '') +
          '" data-sql-ex="' + idx + '">' + escapeHtml(item.label) + '</button>'
        );
      }).join('');

      exCard.innerHTML =
        '<div class="sb-row">' + exButtons + '</div>' +
        '<p class="sb-muted" style="margin-top:10px;"><strong>Polecenie (' + escapeHtml(ex.id) + '):</strong> ' + escapeHtml(ex.description) + '</p>' +
        '<textarea class="sb-sql-input" style="margin-top:10px;" spellcheck="false" placeholder="Wpisz zapytanie SQL, np. SELECT ... FROM gry WHERE ...;"></textarea>' +
        '<div class="sb-row" style="margin-top:10px;">' +
        '<button type="button" class="sb-btn sb-btn-primary" data-sql-action="check">Sprawdź zapytanie</button>' +
        '<button type="button" class="sb-btn" data-sql-action="hint">Podpowiedź</button>' +
        '<button type="button" class="sb-btn" data-sql-action="solution">Pokaż rozwiązanie</button>' +
        '</div>' +
        '<div data-slot="hint"></div>' +
        '<div data-slot="feedback"></div>' +
        '<div data-slot="result"></div>';

      root.appendChild(exCard);

      var input = exCard.querySelector('.sb-sql-input');
      var hintSlot = exCard.querySelector('[data-slot="hint"]');
      var feedbackSlot = exCard.querySelector('[data-slot="feedback"]');
      var resultSlot = exCard.querySelector('[data-slot="result"]');

      function updateHints() {
        var html = '';
        if (state.showHint) {
          html += '<div class="sb-hint"><strong>Podpowiedź:</strong> ' + escapeHtml(ex.hint) + '</div>';
        }
        if (state.showSolution) {
          html += '<div class="sb-hint"><strong>Rozwiązanie:</strong> ' + escapeHtml(ex.solution) + '</div>';
        }
        hintSlot.innerHTML = html;
      }

      updateHints();

      exCard.querySelectorAll('[data-sql-ex]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.sqlIndex = Number(btn.getAttribute('data-sql-ex'));
          state.showHint = false;
          state.showSolution = false;
          render();
        });
      });

      exCard.querySelector('[data-sql-action="hint"]').addEventListener('click', function () {
        state.showHint = !state.showHint;
        updateHints();
      });

      exCard.querySelector('[data-sql-action="solution"]').addEventListener('click', function () {
        state.showSolution = !state.showSolution;
        if (state.showSolution && !input.value.trim()) {
          input.value = ex.solution;
        }
        updateHints();
      });

      exCard.querySelector('[data-sql-action="check"]').addEventListener('click', function () {
        var raw = input.value.trim();
        if (!raw) {
          feedbackSlot.innerHTML = '<div class="sb-feedback sb-err">Wpisz najpierw zapytanie SQL.</div>';
          resultSlot.innerHTML = '';
          return;
        }
        var norm = raw.toLowerCase().replace(/\s+/g, ' ').replace(/;+$/, '').trim();
        if (ex.validate(norm)) {
          feedbackSlot.innerHTML = '<div class="sb-feedback sb-ok">Poprawna logika zapytania (' + escapeHtml(ex.id) + '). Symulowany wynik poniżej:</div>';
          resultSlot.innerHTML = renderTableHtml(ex.run(), 'Brak pasujących rekordów.');
        } else {
          feedbackSlot.innerHTML = '<div class="sb-feedback sb-err">Zapytanie wymaga poprawy. Sprawdź nazwy kolumn, klauzulę WHERE/warunek lub użyj podpowiedzi.</div>';
          resultSlot.innerHTML = '';
        }
      });
    }

    render();
  };
})();
