/* ==========================================================================
   INF.03 — Pracownia egzaminacyjna (app.js)
   Clean Studio controller with full localStorage persistence (inf03_studio_v2).
   Zero emojis, zero external dependencies.
   Icons via window.renderIcon(), code highlight via window.highlightCode().
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_KEY = "inf03_studio_v2";
  var EXAM_DATE_ISO = "2027-01-12T08:00:00";
  var EXAM_DURATION_SEC = 150 * 60; // 150 minut = 9000 s
  var TARGET_READINESS = 75;

  // Safe accessors for data globals
  function getLessonsData() {
    return Array.isArray(window.INF03_LESSONS) ? window.INF03_LESSONS : [];
  }

  function getQuizzesData() {
    return Array.isArray(window.INF03_QUIZZES) ? window.INF03_QUIZZES : [];
  }

  function getWebTasks() {
    return Array.isArray(window.INF03_TASKS_WEB) ? window.INF03_TASKS_WEB : [];
  }

  function getBackendData() {
    var b = window.INF03_TASKS_BACKEND;
    if (b && typeof b === "object") {
      return {
        databases: b.databases || {},
        sqlTasks: Array.isArray(b.sqlTasks) ? b.sqlTasks : [],
        phpTasks: Array.isArray(b.phpTasks) ? b.phpTasks : []
      };
    }
    return { databases: {}, sqlTasks: [], phpTasks: [] };
  }

  function getAllTasks() {
    var web = getWebTasks().map(function (t) {
      return Object.assign({ kind: "web", category: String(t.module || "html").toUpperCase() }, t);
    });
    var backend = getBackendData();
    var sql = backend.sqlTasks.map(function (t) {
      return Object.assign({ kind: "sql", module: "sql", category: "SQL" }, t);
    });
    var php = backend.phpTasks.map(function (t) {
      return Object.assign({ kind: "php", module: "php", category: "PHP" }, t);
    });
    return web.concat(sql, php);
  }

  function getAllLessonsFlat() {
    var list = [];
    getLessonsData().forEach(function (mod) {
      (mod.lessons || []).forEach(function (lesson) {
        list.push({ module: mod, lesson: lesson });
      });
    });
    return list;
  }

  // Safe UI helpers
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name, size, className) {
    if (typeof window.renderIcon === "function") {
      return window.renderIcon(name, size || 16, className || "");
    }
    return "";
  }

  function highlight(code, lang) {
    if (typeof window.highlightCode === "function") {
      return window.highlightCode(String(code == null ? "" : code), lang || "html");
    }
    return escapeHtml(code);
  }

  function todayLocalKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function formatDateKey(dateObj) {
    var y = dateObj.getFullYear();
    var m = String(dateObj.getMonth() + 1).padStart(2, "0");
    var day = String(dateObj.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function formatTimer(totalSec) {
    var s = Math.max(0, Math.floor(totalSec));
    var hh = Math.floor(s / 3600);
    var mm = Math.floor((s % 3600) / 60);
    var ss = s % 60;
    return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0");
  }

  function pluralizePolish(n, one, few, many) {
    var abs = Math.abs(n);
    var mod10 = abs % 10;
    var mod100 = abs % 100;
    if (abs === 1) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function copyToClipboard(text, btnEl) {
    var str = String(text == null ? "" : text);
    var onSuccess = function () {
      if (btnEl) {
        var orig = btnEl.getAttribute("data-orig-html") || btnEl.innerHTML;
        btnEl.setAttribute("data-orig-html", orig);
        btnEl.classList.add("copied");
        btnEl.innerHTML = icon("check", 13) + "<span>Skopiowano</span>";
        window.setTimeout(function () {
          btnEl.classList.remove("copied");
          btnEl.innerHTML = orig;
        }, 1600);
      }
      showToast("Skopiowano do schowka", "success");
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(str).then(onSuccess).catch(function () {
        fallbackCopy(str, onSuccess);
      });
    } else {
      fallbackCopy(str, onSuccess);
    }
  }

  function fallbackCopy(str, cb) {
    var ta = document.createElement("textarea");
    ta.value = str;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (e) {
      showToast("Nie udało się skopiować automatycznie", "error");
    }
    document.body.removeChild(ta);
  }

  // ==========================================================================
  // Static Curriculum Metadata (Plan 12 dni, Checklist CKE, Cheatsheet, Notes)
  // ==========================================================================
  var NAV_ITEMS = [
    { id: "dashboard", label: "Przegląd", icon: "home" },
    { id: "plan", label: "Plan 12 dni", icon: "calendar" },
    { id: "lessons", label: "Lekcje", icon: "book" },
    { id: "tasks", label: "Zadania", icon: "code" },
    { id: "quizzes", label: "Quizy", icon: "layers" },
    { id: "exam", label: "Egzamin próbny", icon: "clock" },
    { id: "cheatsheet", label: "Ściąga", icon: "bookmark" },
    { id: "notes", label: "Notatki i kopia", icon: "clipboard" }
  ];

  var PLAN_DAYS = [
    {
      day: 1,
      date: "31.12",
      dateIso: "2026-12-31",
      title: "Szkielet HTML5 i semantyka",
      module: "html",
      goal: "Poprawny dokument HTML5 z układem header / main / section / footer.",
      items: [
        { type: "lesson", id: "html-skeleton", label: "Lekcja: Szkielet HTML5 i semantyka strony" },
        { type: "task", id: "web-01", label: "Zadanie: Szkielet dokumentu HTML5" },
        { type: "task", id: "web-02", label: "Zadanie: Semantyczny układ strony" }
      ]
    },
    {
      day: 2,
      date: "01.01",
      dateIso: "2027-01-01",
      title: "Tabele, obrazki i formularze HTML",
      module: "html",
      goal: "Pewne tworzenie tabel, odnośników target=\"_blank\" oraz formularzy CKE.",
      items: [
        { type: "lesson", id: "html-tables-links-images", label: "Lekcja: Tabele, odnośniki i obrazki" },
        { type: "lesson", id: "html-forms", label: "Lekcja: Formularze: input, select i label" },
        { type: "task", id: "web-03", label: "Zadanie: Tabela 3x3 z obrazkami" },
        { type: "task", id: "web-04", label: "Zadanie: Formularz rejestracji CKE" }
      ]
    },
    {
      day: 3,
      date: "02.01",
      dateIso: "2027-01-02",
      title: "CSS3: selektory, Flexbox i detale",
      module: "css",
      goal: "Układ 3 kolumn, border-collapse, box-shadow oraz pseudoklasa :active.",
      items: [
        { type: "lesson", id: "css-selectors", label: "Lekcja: Selektory: znacznik vs klasa vs #id" },
        { type: "lesson", id: "css-layout", label: "Lekcja: Układ bloków: Flexbox, float i model pudełkowy" },
        { type: "lesson", id: "css-details", label: "Lekcja: Tabele, box-shadow, zaokrąglenia i :hover / :active" },
        { type: "task", id: "web-05", label: "Zadanie: Styl globalny i tło" },
        { type: "task", id: "web-06", label: "Zadanie: Układ 3 kolumn obok siebie" },
        { type: "task", id: "web-07", label: "Zadanie: Tabela i komórki" },
        { type: "task", id: "web-08", label: "Zadanie: Stan kliknięcia :active i ukrywanie bloku" }
      ]
    },
    {
      day: 4,
      date: "03.01",
      dateIso: "2027-01-03",
      title: "XAMPP, phpMyAdmin i podstawy SQL",
      module: "sql",
      goal: "Import bazy utf8_polish_ci oraz pewne pisanie SELECT, WHERE, AVG i aliasów.",
      items: [
        { type: "lesson", id: "sql-xampp", label: "Lekcja: XAMPP, phpMyAdmin, import i zrzuty ekranu" },
        { type: "lesson", id: "sql-select-agg", label: "Lekcja: SELECT, WHERE, agregacje, aliasy i LIKE" },
        { type: "task", id: "sql-01", label: "SQL kw1: Gry dla więcej niż 4 graczy" },
        { type: "task", id: "sql-02", label: "SQL kw2: Średni czas gier dla 2 graczy z aliasem" }
      ]
    },
    {
      day: 5,
      date: "04.01",
      dateIso: "2027-01-04",
      title: "Podzapytania zagnieżdżone i LIKE",
      module: "sql",
      goal: "Opanowanie podzapytania MAX (kw3), wzorca LIKE (kw4) oraz ORDER BY.",
      items: [
        { type: "task", id: "sql-03", label: "SQL kw3: Najdłuższe gry — podzapytanie zagnieżdżone" },
        { type: "task", id: "sql-04", label: "SQL kw4: Gry karciane dla mniej niż 4 graczy" },
        { type: "task", id: "sql-05", label: "SQL: Produkty tańsze niż 100 zł malejąco" }
      ]
    },
    {
      day: 6,
      date: "05.01",
      dateIso: "2027-01-05",
      title: "INNER JOIN, GROUP BY i DML",
      module: "sql",
      goal: "Łączenie tabel po kluczu obcym, zliczanie kategorii oraz bezpieczne UPDATE.",
      items: [
        { type: "lesson", id: "sql-join-subquery-dml", label: "Lekcja: Podzapytania, INNER JOIN oraz INSERT / UPDATE / DELETE" },
        { type: "task", id: "sql-06", label: "SQL: INNER JOIN produktów z kategoriami" },
        { type: "task", id: "sql-07", label: "SQL: Zliczanie produktów (GROUP BY + COUNT)" },
        { type: "task", id: "sql-08", label: "SQL: Aktualizacja czasu rozgrywki (UPDATE)" }
      ]
    },
    {
      day: 7,
      date: "06.01",
      dateIso: "2027-01-06",
      title: "JavaScript DOM i instrukcje warunkowe",
      module: "js",
      goal: "Odczyt .value, walidacja liczb, if/else if/else oraz zapis .innerHTML.",
      items: [
        { type: "lesson", id: "js-dom-events", label: "Lekcja: DOM: getElementById, onclick, .value i .innerHTML" },
        { type: "task", id: "web-09", label: "Zadanie: Odczyt z pola i wyświetlenie wyniku" },
        { type: "task", id: "web-10", label: "Zadanie: Kalkulator BMI z warunkami" }
      ]
    },
    {
      day: 8,
      date: "07.01",
      dateIso: "2027-01-07",
      title: "Podmiana obrazów, widoczność i plansza",
      module: "js",
      goal: "Dynamiczne src.includes, style.display i logika planszy z INF.03-07.",
      items: [
        { type: "lesson", id: "js-src-display", label: "Lekcja: Obrazki (src.includes) i sekcje (style.display)" },
        { type: "lesson", id: "js-if-loops-board", label: "Lekcja: Instrukcje if/else, pętle i plansza kółko i krzyżyk" },
        { type: "task", id: "web-11", label: "Zadanie: Przełącznik widoczności sekcji i stylu" },
        { type: "task", id: "web-12", label: "Zadanie: Plansza kółko i krzyżyk z INF.03-07" }
      ]
    },
    {
      day: 9,
      date: "08.01",
      dateIso: "2027-01-08",
      title: "PHP + MySQLi: połączenie i odczyt",
      module: "php",
      goal: "Żelazny szablon połączenia, UTF-8, pętla while oraz zamykanie bazy.",
      items: [
        { type: "lesson", id: "php-mysqli-template", label: "Lekcja: Żelazny szablon MySQLi" },
        { type: "task", id: "php-01", label: "PHP: Połączenie z bazą MySQLi, UTF-8 i obsługa błędu" },
        { type: "task", id: "php-02", label: "PHP: Pobranie i wyświetlenie rekordów pętlą while" }
      ]
    },
    {
      day: 10,
      date: "09.01",
      dateIso: "2027-01-09",
      title: "PHP: formularz $_POST i zapis INSERT",
      module: "php",
      goal: "Walidacja pól !empty(), bezpieczne wypisanie i zapis do bazy danych.",
      items: [
        { type: "lesson", id: "php-post-insert", label: "Lekcja: Obsługa formularza $_POST i zapis INSERT" },
        { type: "task", id: "php-03", label: "PHP: Obsługa formularza $_POST z walidacją !empty" },
        { type: "task", id: "php-04", label: "PHP: Pełny skrypt INF.03: $_POST + INSERT INTO + MySQLi" }
      ]
    },
    {
      day: 11,
      date: "10.01",
      dateIso: "2027-01-10",
      title: "Symulacja egzaminu 150 min",
      module: "exam",
      goal: "Przerobienie arkusza w warunkach egzaminowych ze stoperem i powtórka błędów.",
      items: [
        { type: "view", id: "exam", label: "Uruchom stoper 150 minut w sekcji Egzamin próbny" },
        { type: "quiz-wrong", id: "quizzes", label: "Powtórz wszystkie błędne pytania w Quizach" }
      ]
    },
    {
      day: 12,
      date: "11.01",
      dateIso: "2027-01-11",
      title: "Finałowa powtórka i Checklista CKE",
      module: "exam",
      goal: "Spokojny przegląd ściągi, domknięcie błędów z quizów i pełna checklista.",
      items: [
        { type: "view", id: "cheatsheet", label: "Przejrzyj ściągę (SQL, PHP, JS, CSS, HTML)" },
        { type: "view", id: "exam", label: "Przejdź Checklistę CKE: ostatnie 10 minut" },
        { type: "quiz-all", id: "quizzes", label: "Szybki test pewności z Quizów (cel: > 75%)" }
      ]
    }
  ];

  var CHECKLIST_ITEMS = [
    {
      id: "cke-pesel",
      title: "Folder roboczy nazwany numerem PESEL",
      desc: "Wszystkie pliki projektu znajdują się bezpośrednio w folderze PESEL bez zbędnych podfolderów."
    },
    {
      id: "cke-utf8",
      title: "Baza danych z kodowaniem utf8_polish_ci",
      desc: "Przed importem pliku .sql utwórz bazę dokładnie pod nazwą z arkusza i wybierz metodę porównywania napisów utf8_polish_ci."
    },
    {
      id: "cke-import-png",
      title: "Zrzut ekranu import.png (cały ekran z paskiem zadań)",
      desc: "Widoczna zaimportowana baza, lista tabel oraz pasek zadań systemu z datą i godziną."
    },
    {
      id: "cke-kw-png",
      title: "Zrzuty kw1.png – kw4.png (cały ekran z paskiem zadań)",
      desc: "Każdy zrzut pokazuje zarówno treść wykonanego zapytania SQL, tabelę wyników, jak i pasek zadań."
    },
    {
      id: "cke-kwerendy",
      title: "Plik kwerendy.txt zawiera sprawdzone zapytania",
      desc: "Ponumerowane zapytania SQL dokładnie takie, jakie przeszły w phpMyAdmin (kodowanie UTF-8)."
    },
    {
      id: "cke-browser",
      title: "Plik przeglądarka.txt zapisany w folderze egzaminacyjnym",
      desc: "Wpisz dokładną nazwę przeglądarki użytej do testów (np. Google Chrome lub Mozilla Firefox)."
    },
    {
      id: "cke-paths",
      title: "Poprawne ścieżki i wielkości liter w plikach",
      desc: "Sprawdź atrybuty href oraz src — bez ścieżek bezwzględnych C:\\..., bez literówek w styl.css, skrypt.js i obrazkach."
    },
    {
      id: "cke-console",
      title: "F12 → Console: zero czerwonych błędów",
      desc: "Otwórz stronę w przeglądarce i sprawdź konsolę deweloperską — brak błędów JavaScript i brak brakujących plików 404."
    },
    {
      id: "cke-polish",
      title: "Sprawdzone polskie znaki i działanie formularzy",
      desc: "Przetestuj formularz, przyciski i wyświetlanie znaków ą, ć, ę, ł, ń, ó, ś, ź, ż w widoku strony."
    },
    {
      id: "cke-names",
      title: "Ostateczna weryfikacja nazw plików końcowych",
      desc: "Porównaj każdy zapisany plik w folderze PESEL z listą rezultatów w arkuszu (np. index.html / index.php, styl.css, kw1–kw4.png)."
    }
  ];

  var XAMPP_STEPS = [
    "Uruchom XAMPP Control Panel i kliknij Start przy modułach Apache oraz MySQL (oba powinny podświetlić się na zielono).",
    "Folder z projektem PHP umieść w katalogu C:\\xampp\\htdocs\\<nazwa_folderu>\\ — uruchamiaj go w przeglądarce przez http://localhost/<nazwa_folderu>/, nigdy przez kliknięcie pliku.",
    "Otwórz http://localhost/phpmyadmin, kliknij Nowa, wpisz dokładną nazwę bazy z arkusza i wybierz metodę porównywania napisów utf8_polish_ci.",
    "Przejdź do zakładki Import, wybierz plik .sql z arkusza egzaminacyjnego i zatwierdź przyciskiem Wykonaj. Zrób pełnoekranowy zrzut import.png z paskiem zadań.",
    "Każdą kwerendę testuj w zakładce SQL — dopiero po sprawdzeniu wyniku zapisz treść do kwerendy.txt i wykonaj pełnoekranowy zrzut kw1.png – kw4.png."
  ];

  var CHEATSHEET_CARDS = [
    {
      id: "cs-html",
      title: "HTML5 — szkielet i semantyka",
      lang: "html",
      icon: "code",
      note: "Zawsze ustaw lang=\"pl\", UTF-8, podpięcie styl.css i link w stopce z target=\"_blank\".",
      code:
        '<!DOCTYPE html>\n' +
        '<html lang="pl">\n' +
        '<head>\n' +
        '  <meta charset="UTF-8">\n' +
        '  <title>Tytuł z arkusza</title>\n' +
        '  <link rel="stylesheet" href="styl.css">\n' +
        '</head>\n' +
        '<body>\n' +
        '  <header><h1>Nagłówek</h1></header>\n' +
        '  <main>\n' +
        '    <section id="lewy"></section>\n' +
        '    <section id="srodkowy"></section>\n' +
        '    <section id="prawy"></section>\n' +
        '  </main>\n' +
        '  <footer><a href="https://cke.gov.pl" target="_blank">CKE</a></footer>\n' +
        '  <script src="skrypt.js"></script>\n' +
        '</body>\n' +
        '</html>'
    },
    {
      id: "cs-css",
      title: "CSS3 — układ 3 kolumn, tabela i :active",
      lang: "css",
      icon: "palette",
      note: "CKE sprawdza czy stosujesz selektor znacznika zgodnie z poleceniem. box-shadow bez przesunięcia: 0 0 10px.",
      code:
        '* { font-family: Georgia, serif; }\n' +
        'body { background: #f4f4f5; text-align: center; }\n' +
        'main { display: flex; }\n' +
        '#lewy, #prawy { width: 20%; border-radius: 10px; }\n' +
        '#srodkowy { width: 60%; box-shadow: 0 0 12px #888; }\n' +
        'table { border-collapse: collapse; margin: auto; }\n' +
        'td { border: 3px solid #333; }\n' +
        'td:active { background: #fde68a; }\n' +
        'img { cursor: pointer; }\n' +
        '#prawy { display: none; }'
    },
    {
      id: "cs-sql",
      title: "SQL — 5 żelaznych wzorców INF.03",
      lang: "sql",
      icon: "database",
      note: "Polskie znaki w aliasie ujmuj w backticki. Największa wartość z remisami wymaga podzapytania!",
      code:
        '-- 1. Filtrowanie z operatorem ścisłym\n' +
        'SELECT nazwa, potrzebne FROM gry WHERE maxGraczy > 4;\n\n' +
        '-- 2. Agregacja i alias z polskim znakiem\n' +
        'SELECT AVG(czasRozgrywki) AS `średnia w minutach`\n' +
        'FROM gry WHERE minGraczy = 2 AND maxGraczy = 2;\n\n' +
        '-- 3. Podzapytanie zagnieżdżone (obsługuje remisy)\n' +
        'SELECT nazwa FROM gry\n' +
        'WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry);\n\n' +
        '-- 4. Wzorzec LIKE\n' +
        "SELECT nazwa FROM gry WHERE potrzebne LIKE '%karty%' AND maxGraczy < 4;\n\n" +
        '-- 5. INNER JOIN oraz GROUP BY\n' +
        'SELECT p.nazwa, k.nazwa_kategorii FROM produkty p\n' +
        'INNER JOIN kategorie k ON p.id_kategorii = k.id;\n' +
        'SELECT k.nazwa_kategorii, COUNT(*) AS liczba FROM produkty p\n' +
        'INNER JOIN kategorie k ON p.id_kategorii = k.id\n' +
        'GROUP BY k.nazwa_kategorii;'
    },
    {
      id: "cs-js",
      title: "JavaScript — DOM, src.includes i style.display",
      lang: "js",
      icon: "braces",
      note: "Pamiętaj o Number()/parseFloat() przy obliczeniach i o sprawdzaniu pustego pola przed if/else.",
      code:
        'let tura = "o";\n' +
        'function wykonajRuch(img) {\n' +
        '  if (img.src.includes("o.png") || img.src.includes("x.png")) return;\n' +
        '  img.src = tura + ".png";\n' +
        '  const lewy = document.getElementById("lewy");\n' +
        '  const prawy = document.getElementById("prawy");\n' +
        '  if (tura === "o") {\n' +
        '    tura = "x";\n' +
        '    lewy.style.display = "none";\n' +
        '    prawy.style.display = "block";\n' +
        '  } else {\n' +
        '    tura = "o";\n' +
        '    lewy.style.display = "block";\n' +
        '    prawy.style.display = "none";\n' +
        '  }\n' +
        '}\n' +
        'const wynik = document.getElementById("wynik");\n' +
        'const liczba = Number(document.getElementById("pole").value);\n' +
        'wynik.innerHTML = "Wynik: " + liczba;'
    },
    {
      id: "cs-php",
      title: "PHP + MySQLi — szablon egzaminacyjny",
      lang: "php",
      icon: "server",
      note: "Stały schemat: connect -> set_charset('utf8') -> obsługa $_POST -> query -> while -> close.",
      code:
        '<?php\n' +
        '$conn = mysqli_connect("localhost", "root", "", "baza");\n' +
        'if (!$conn) {\n' +
        '    die("Błąd połączenia: " . mysqli_connect_error());\n' +
        '}\n' +
        'mysqli_set_charset($conn, "utf8");\n\n' +
        'if (!empty($_POST["nazwa"])) {\n' +
        '    $nazwa = mysqli_real_escape_string($conn, $_POST["nazwa"]);\n' +
        '    mysqli_query($conn, "INSERT INTO tabela (nazwa) VALUES (\'$nazwa\')");\n' +
        '}\n\n' +
        '$res = mysqli_query($conn, "SELECT nazwa FROM tabela");\n' +
        'while ($row = mysqli_fetch_assoc($res)) {\n' +
        '    echo "<li>" . htmlspecialchars($row["nazwa"]) . "</li>";\n' +
        '}\n' +
        'mysqli_close($conn);\n' +
        '?>'
    },
    {
      id: "cs-forms",
      title: "HTML5 — formularz i tabela",
      lang: "html",
      icon: "listChecks",
      note: "Każdy input powinien mieć powiązany <label for=\"...\"> oraz atrybut name do odbioru w PHP ($_POST).",
      code:
        '<form method="post" action="index.php">\n' +
        '  <label for="imie">Imię:</label>\n' +
        '  <input type="text" id="imie" name="imie" required>\n' +
        '  <label for="kat">Kategoria:</label>\n' +
        '  <select id="kat" name="kat">\n' +
        '    <option value="1">Opcja 1</option>\n' +
        '    <option value="2">Opcja 2</option>\n' +
        '  </select>\n' +
        '  <label><input type="checkbox" name="zgoda"> Akceptuję</label>\n' +
        '  <button type="submit">Wyślij</button>\n' +
        '</form>'
    }
  ];

  var NOTE_MODULES = [
    { id: "HTML", label: "HTML5", icon: "code" },
    { id: "CSS", label: "CSS3", icon: "palette" },
    { id: "SQL", label: "SQL i baza danych", icon: "database" },
    { id: "JS", label: "JavaScript DOM", icon: "braces" },
    { id: "PHP", label: "PHP + MySQLi", icon: "server" },
    { id: "Ogólne", label: "Notatki ogólne", icon: "clipboard" }
  ];

  // ==========================================================================
  // Persistent State (localStorage key: inf03_studio_v2)
  // ==========================================================================
  function createDefaultState() {
    return {
      theme: "light",
      completedLessons: {},
      completedDays: {},
      solvedTasks: {},
      taskDrafts: {},
      quizHistory: {},
      checklist: {},
      notes: {},
      studyDays: [],
      examTimer: {
        remainingSec: EXAM_DURATION_SEC,
        running: false,
        startedAt: null
      }
    };
  }

  function normalizeState(raw) {
    var def = createDefaultState();
    if (!raw || typeof raw !== "object") return def;

    def.theme = raw.theme === "dark" ? "dark" : "light";
    def.completedLessons = raw.completedLessons && typeof raw.completedLessons === "object" ? Object.assign({}, raw.completedLessons) : {};
    def.completedDays = raw.completedDays && typeof raw.completedDays === "object" ? Object.assign({}, raw.completedDays) : {};
    def.solvedTasks = raw.solvedTasks && typeof raw.solvedTasks === "object" ? Object.assign({}, raw.solvedTasks) : {};
    def.taskDrafts = raw.taskDrafts && typeof raw.taskDrafts === "object" ? Object.assign({}, raw.taskDrafts) : {};
    def.quizHistory = raw.quizHistory && typeof raw.quizHistory === "object" ? Object.assign({}, raw.quizHistory) : {};
    def.checklist = raw.checklist && typeof raw.checklist === "object" ? Object.assign({}, raw.checklist) : {};
    def.notes = raw.notes && typeof raw.notes === "object" ? Object.assign({}, raw.notes) : {};
    def.studyDays = Array.isArray(raw.studyDays) ? raw.studyDays.filter(function (s) { return typeof s === "string"; }) : [];

    if (raw.examTimer && typeof raw.examTimer === "object") {
      var rem = Number(raw.examTimer.remainingSec);
      def.examTimer.remainingSec = isFinite(rem) && rem >= 0 ? Math.min(EXAM_DURATION_SEC, Math.floor(rem)) : EXAM_DURATION_SEC;
      def.examTimer.running = Boolean(raw.examTimer.running);
      def.examTimer.startedAt = def.examTimer.running && isFinite(Number(raw.examTimer.startedAt)) ? Number(raw.examTimer.startedAt) : null;
      if (def.examTimer.running && !def.examTimer.startedAt) {
        def.examTimer.running = false;
      }
    }
    return def;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (e) {
      return createDefaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast("Nie można zapisać danych w przeglądarce", "warning");
    }
  }

  function touchStudyDay() {
    var today = todayLocalKey();
    if (state.studyDays.indexOf(today) === -1) {
      state.studyDays.push(today);
      state.studyDays.sort();
    }
  }

  function getStreak() {
    if (!state.studyDays.length) return 0;
    var daySet = {};
    state.studyDays.forEach(function (d) { daySet[d] = true; });

    var cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    if (!daySet[formatDateKey(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
      if (!daySet[formatDateKey(cursor)]) return 0;
    }

    var streak = 0;
    while (daySet[formatDateKey(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  // Runtime UI state (ephemeral)
  var ui = {
    view: "dashboard",
    selectedLessonId: null,
    taskFilterCat: "Wszystkie",
    taskFilterStatus: "Wszystkie",
    selectedTaskId: null,
    taskFeedback: {}, // { [taskId]: { pass, earned, total, checks, feedback, resultColumns, resultRows, hintLevel, showSolution } }
    quizFilterCat: "Wszystkie",
    quizFilterDiff: "Wszystkie",
    quizMode: "all", // "all" | "wrong"
    quizQueue: [],
    quizIndex: 0,
    quizSelectedOpt: null,
    quizSessionScore: { answered: 0, correct: 0 },
    focusPlanDay: null
  };

  var draftSaveTimers = {};
  var noteSaveTimers = {};
  var examIntervalId = null;
  var toastTimerId = null;

  // ==========================================================================
  // Readiness & Metrics
  // ==========================================================================
  function computeReadiness() {
    var allLessons = getAllLessonsFlat();
    var totalLessons = allLessons.length;
    var doneLessons = allLessons.filter(function (x) { return Boolean(state.completedLessons[x.lesson.id]); }).length;
    var lessonRatio = totalLessons ? doneLessons / totalLessons : 0;

    var allTasks = getAllTasks();
    var totalTasks = allTasks.length;
    var doneTasks = allTasks.filter(function (t) { return Boolean(state.solvedTasks[t.id]); }).length;
    var taskRatio = totalTasks ? doneTasks / totalTasks : 0;

    var allQuizzes = getQuizzesData();
    var totalQuizzes = allQuizzes.length;
    var masteredQuizzes = 0;
    var attemptedQuizzes = 0;
    var wrongQuizzes = 0;
    allQuizzes.forEach(function (q) {
      var h = state.quizHistory[q.id];
      if (h && h.attempts > 0) {
        attemptedQuizzes += 1;
        if (h.lastWrong) {
          wrongQuizzes += 1;
        } else {
          masteredQuizzes += 1;
        }
      }
    });
    var quizRatio = totalQuizzes ? masteredQuizzes / totalQuizzes : 0;

    var totalChecks = CHECKLIST_ITEMS.length;
    var doneChecks = CHECKLIST_ITEMS.filter(function (c) { return Boolean(state.checklist[c.id]); }).length;
    var checkRatio = totalChecks ? doneChecks / totalChecks : 0;

    var score = Math.round(
      lessonRatio * 30 +
      taskRatio * 40 +
      quizRatio * 20 +
      checkRatio * 10
    );

    return {
      score: score,
      lessons: { done: doneLessons, total: totalLessons, pct: Math.round(lessonRatio * 100), weight: 30 },
      tasks: { done: doneTasks, total: totalTasks, pct: Math.round(taskRatio * 100), weight: 40 },
      quizzes: { mastered: masteredQuizzes, attempted: attemptedQuizzes, wrong: wrongQuizzes, total: totalQuizzes, pct: Math.round(quizRatio * 100), weight: 20 },
      checklist: { done: doneChecks, total: totalChecks, pct: Math.round(checkRatio * 100), weight: 10 }
    };
  }

  function computeModuleStats() {
    var allTasks = getAllTasks();
    var allQuizzes = getQuizzesData();

    return getLessonsData().map(function (mod) {
      var modLessons = mod.lessons || [];
      var doneLessons = modLessons.filter(function (l) { return Boolean(state.completedLessons[l.id]); }).length;

      var modTasks = allTasks.filter(function (t) { return String(t.module).toLowerCase() === String(mod.id).toLowerCase(); });
      var doneTasks = modTasks.filter(function (t) { return Boolean(state.solvedTasks[t.id]); }).length;

      var catUpper = String(mod.id).toUpperCase();
      var modQuizzes = allQuizzes.filter(function (q) { return String(q.cat).toUpperCase() === catUpper; });
      var quizAttempts = 0;
      var quizCorrect = 0;
      var quizMastered = 0;
      modQuizzes.forEach(function (q) {
        var h = state.quizHistory[q.id];
        if (h && h.attempts > 0) {
          quizAttempts += h.attempts;
          quizCorrect += h.correct;
          if (!h.lastWrong) quizMastered += 1;
        }
      });

      var lRatio = modLessons.length ? doneLessons / modLessons.length : 0;
      var tRatio = modTasks.length ? doneTasks / modTasks.length : 0;
      var qRatio = modQuizzes.length ? quizMastered / modQuizzes.length : 0;
      var pct = Math.round((lRatio * 0.4 + tRatio * 0.45 + qRatio * 0.15) * 100);
      var accuracy = quizAttempts ? Math.round((quizCorrect / quizAttempts) * 100) : null;

      return {
        mod: mod,
        doneLessons: doneLessons,
        totalLessons: modLessons.length,
        doneTasks: doneTasks,
        totalTasks: modTasks.length,
        quizMastered: quizMastered,
        totalQuizzes: modQuizzes.length,
        quizAttempts: quizAttempts,
        accuracy: accuracy,
        pct: pct
      };
    });
  }

  function findNextAction() {
    var allLessons = getAllLessonsFlat();
    var allTasks = getAllTasks();

    // First look along the 12-day plan order for the next unfinished lesson/task
    for (var i = 0; i < PLAN_DAYS.length; i += 1) {
      var day = PLAN_DAYS[i];
      if (state.completedDays[day.day]) continue;
      for (var j = 0; j < day.items.length; j += 1) {
        var it = day.items[j];
        if (it.type === "lesson" && !state.completedLessons[it.id]) {
          var foundL = allLessons.find(function (x) { return x.lesson.id === it.id; });
          if (foundL) {
            return {
              kind: "lesson",
              id: it.id,
              day: day.day,
              eyebrow: "Dzień " + day.day + " (" + day.date + ") · Lekcja",
              title: foundL.lesson.title,
              desc: "Moduł: " + foundL.module.title + " · czas: " + (foundL.lesson.duration || "20 min"),
              cta: "Kontynuuj naukę"
            };
          }
        }
        if (it.type === "task" && !state.solvedTasks[it.id]) {
          var foundT = allTasks.find(function (t) { return t.id === it.id; });
          if (foundT) {
            return {
              kind: "task",
              id: it.id,
              day: day.day,
              eyebrow: "Dzień " + day.day + " (" + day.date + ") · Zadanie " + foundT.category,
              title: foundT.title,
              desc: foundT.source + " · " + foundT.points + " pkt do zdobycia w sprawdzarce",
              cta: "Kontynuuj naukę"
            };
          }
        }
      }
    }

    // Fallback: any remaining unfinished lesson or task
    var nextL = allLessons.find(function (x) { return !state.completedLessons[x.lesson.id]; });
    if (nextL) {
      return {
        kind: "lesson",
        id: nextL.lesson.id,
        eyebrow: "Kolejna lekcja",
        title: nextL.lesson.title,
        desc: "Moduł: " + nextL.module.title,
        cta: "Kontynuuj naukę"
      };
    }

    var nextT = allTasks.find(function (t) { return !state.solvedTasks[t.id]; });
    if (nextT) {
      return {
        kind: "task",
        id: nextT.id,
        eyebrow: "Kolejne zadanie · " + nextT.category,
        title: nextT.title,
        desc: nextT.source + " · " + nextT.points + " pkt",
        cta: "Kontynuuj naukę"
      };
    }

    var wrongCount = computeReadiness().quizzes.wrong;
    if (wrongCount > 0) {
      return {
        kind: "quiz-wrong",
        eyebrow: "Powtórka przed egzaminem",
        title: "Popraw " + wrongCount + " " + pluralizePolish(wrongCount, "błędne pytanie", "błędne pytania", "błędnych pytań"),
        desc: "Wszystkie lekcje i zadania masz ukończone — teraz domknij braki z quizów.",
        cta: "Powtórz błędne"
      };
    }

    return {
      kind: "exam",
      eyebrow: "Gotowość do startu",
      title: "Wszystkie materiały ukończone — czas na próbny egzamin",
      desc: "Uruchom stoper 150 minut i przejdź finalną checklistę oddawania plików CKE.",
      cta: "Przejdź do egzaminu"
    };
  }

  function getExamCountdown() {
    var target = new Date(EXAM_DATE_ISO);
    var now = new Date();
    var diffMs = target.getTime() - now.getTime();
    if (diffMs <= 0) {
      return { days: 0, label: "Dzień egzaminu", urgent: true };
    }
    var days = Math.ceil(diffMs / 86400000);
    return {
      days: days,
      label: days + " " + pluralizePolish(days, "dzień", "dni", "dni"),
      urgent: days <= 3
    };
  }

  function getCurrentExamRemainingSec() {
    if (!state.examTimer.running || !state.examTimer.startedAt) {
      return Math.max(0, Math.floor(state.examTimer.remainingSec));
    }
    var elapsed = Math.floor((Date.now() - state.examTimer.startedAt) / 1000);
    return Math.max(0, Math.floor(state.examTimer.remainingSec - elapsed));
  }

  // ==========================================================================
  // Theme, Toast, Confirm Modal, Mobile Drawer
  // ==========================================================================
  function applyTheme() {
    var theme = state.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);

    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.innerHTML = theme === "dark"
        ? icon("sun", 15) + "<span>Jasny</span>"
        : icon("moon", 15) + "<span>Ciemny</span>";
      toggle.setAttribute("aria-label", theme === "dark" ? "Przełącz na motyw jasny" : "Przełącz na motyw ciemny");
    }

    var toggleMobile = document.getElementById("theme-toggle-mobile");
    if (toggleMobile) {
      toggleMobile.innerHTML = theme === "dark" ? icon("sun", 17) : icon("moon", 17);
      toggleMobile.setAttribute("aria-label", theme === "dark" ? "Przełącz na motyw jasny" : "Przełącz na motyw ciemny");
    }
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  }

  function showToast(message, variant) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.className = "toast show" + (variant ? " is-" + variant : "");
    var iconName = variant === "success" ? "check" : variant === "error" || variant === "danger" ? "alert" : variant === "warning" ? "alert" : "info";
    el.innerHTML = icon(iconName, 15) + "<span>" + escapeHtml(message) + "</span>";
    if (toastTimerId) window.clearTimeout(toastTimerId);
    toastTimerId = window.setTimeout(function () {
      el.classList.remove("show");
    }, 2800);
  }

  function openConfirmModal(title, message, confirmLabel, onConfirm) {
    var existing = document.getElementById("app-confirm-modal");
    if (existing) existing.remove();

    var overlay = document.createElement("div");
    overlay.id = "app-confirm-modal";
    overlay.className = "modal-overlay";
    overlay.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
        '<div class="modal-header">' +
          '<h3 id="modal-title">' + escapeHtml(title) + '</h3>' +
          '<button type="button" class="icon-btn" data-modal-close aria-label="Zamknij">' + icon("x", 16) + '</button>' +
        '</div>' +
        '<div class="modal-body">' + escapeHtml(message) + '</div>' +
        '<div class="modal-footer">' +
          '<button type="button" class="btn btn-secondary" data-modal-close>Anuluj</button>' +
          '<button type="button" class="btn btn-danger" data-modal-confirm>' + escapeHtml(confirmLabel) + '</button>' +
        '</div>' +
      '</div>';

    var close = function () { overlay.remove(); };
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay || e.target.closest("[data-modal-close]")) close();
      if (e.target.closest("[data-modal-confirm]")) {
        close();
        onConfirm();
      }
    });
    document.body.appendChild(overlay);
  }

  function setSidebarOpen(open) {
    var sidebar = document.getElementById("sidebar");
    var backdrop = document.getElementById("sidebar-backdrop");
    var btn = document.getElementById("menu-toggle");
    if (sidebar) sidebar.classList.toggle("open", open);
    if (backdrop) backdrop.classList.toggle("open", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  // ==========================================================================
  // Export / Import / Reset Progress
  // ==========================================================================
  function exportProgressJson() {
    // Freeze live remaining seconds cleanly in exported payload
    var snapshot = Object.assign({}, state, {
      examTimer: {
        remainingSec: getCurrentExamRemainingSec(),
        running: false,
        startedAt: null
      },
      exportedAt: new Date().toISOString()
    });
    var blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "inf03-postep-" + todayLocalKey() + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Wyeksportowano kopię postępów (JSON)", "success");
  }

  function triggerImportJson() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("invalid");
          }
          state = normalizeState(parsed);
          saveState();
          applyTheme();
          syncExamInterval();
          rebuildQuizQueue();
          renderSidebar();
          renderCurrentView();
          showToast("Zaimportowano postępy z pliku JSON", "success");
        } catch (e) {
          showToast("Nieprawidłowy plik kopii JSON", "error");
        }
      };
      reader.onerror = function () {
        showToast("Nie udało się odczytać pliku", "error");
      };
      reader.readAsText(file, "utf-8");
    });
    input.click();
  }

  function confirmResetProgress() {
    openConfirmModal(
      "Zresetować wszystkie dane?",
      "Spowoduje to usunięcie ukończonych lekcji, zaliczonych zadań, szkiców kodu, historii quizów, notatek i stanu stopera z tej przeglądarki. Warto wcześniej wyeksportować kopię JSON.",
      "Resetuj wszystko",
      function () {
        var keepTheme = state.theme;
        state = createDefaultState();
        state.theme = keepTheme;
        saveState();
        ui.taskFeedback = {};
        ui.quizSelectedOpt = null;
        ui.quizSessionScore = { answered: 0, correct: 0 };
        syncExamInterval();
        rebuildQuizQueue();
        renderSidebar();
        renderCurrentView();
        showToast("Wyczyszczono wszystkie postępy", "success");
      }
    );
  }

  // ==========================================================================
  // Sidebar & Navigation
  // ==========================================================================
  function renderSidebar() {
    var navList = document.getElementById("nav-list");
    var readiness = computeReadiness();

    if (navList) {
      navList.innerHTML = NAV_ITEMS.map(function (item) {
        var active = ui.view === item.id;
        var badge = "";
        if (item.id === "quizzes" && readiness.quizzes.wrong > 0) {
          badge = '<span class="nav-badge" title="Pytania do powtórki">' + readiness.quizzes.wrong + '</span>';
        } else if (item.id === "tasks") {
          badge = '<span class="nav-badge">' + readiness.tasks.done + '/' + readiness.tasks.total + '</span>';
        }
        return (
          '<button type="button" class="nav-item' + (active ? " active" : "") + '" data-nav-view="' + item.id + '"' + (active ? ' aria-current="page"' : "") + '>' +
            '<span class="nav-icon">' + icon(item.icon, 16) + '</span>' +
            '<span class="nav-label">' + escapeHtml(item.label) + '</span>' +
            badge +
          '</button>'
        );
      }).join("");
    }

    var countdownEl = document.getElementById("sidebar-countdown");
    if (countdownEl) {
      var cd = getExamCountdown();
      countdownEl.innerHTML =
        '<div class="countdown-pill' + (cd.urgent ? " is-urgent" : "") + '">' +
          '<span class="countdown-pill-left">' + icon("calendar", 13) + '<span>12.01.2027</span></span>' +
          '<span class="countdown-pill-value">' + escapeHtml(cd.label) + '</span>' +
        '</div>';
    }

    var progressEl = document.getElementById("sidebar-progress");
    if (progressEl) {
      var fillClass = readiness.score >= TARGET_READINESS ? "progress-fill-success" : "";
      progressEl.innerHTML =
        '<div class="sidebar-progress-head">' +
          '<span>Gotowość (cel ' + TARGET_READINESS + '%)</span>' +
          '<strong>' + readiness.score + '%</strong>' +
        '</div>' +
        '<div class="progress-track">' +
          '<div class="progress-fill ' + fillClass + '" style="width:' + Math.min(100, readiness.score) + '%"></div>' +
        '</div>';
    }

    var backupEl = document.getElementById("sidebar-backup");
    if (backupEl) {
      backupEl.innerHTML =
        '<button type="button" class="icon-btn" id="btn-sidebar-export" title="Eksportuj postęp (JSON)" aria-label="Eksportuj postęp (JSON)">' + icon("download", 14) + '</button>' +
        '<button type="button" class="icon-btn" id="btn-sidebar-import" title="Importuj postęp (JSON)" aria-label="Importuj postęp (JSON)">' + icon("upload", 14) + '</button>';
    }
  }

  function navigateTo(viewId, opts) {
    var exists = NAV_ITEMS.some(function (n) { return n.id === viewId; });
    if (!exists) viewId = "dashboard";
    opts = opts || {};

    if (viewId === "lessons" && opts.lessonId) {
      ui.selectedLessonId = opts.lessonId;
    }
    if (viewId === "lessons" && opts.moduleId) {
      var mod = getLessonsData().find(function (m) { return m.id === opts.moduleId; });
      if (mod && mod.lessons && mod.lessons.length) {
        var firstUndone = mod.lessons.find(function (l) { return !state.completedLessons[l.id]; });
        ui.selectedLessonId = (firstUndone || mod.lessons[0]).id;
      }
    }
    if (viewId === "tasks") {
      if (opts.filterCat) ui.taskFilterCat = opts.filterCat;
      if (opts.filterStatus) ui.taskFilterStatus = opts.filterStatus;
      if (opts.taskId) {
        ui.selectedTaskId = opts.taskId;
        ui.taskFilterCat = "Wszystkie";
        ui.taskFilterStatus = "Wszystkie";
      }
    }
    if (viewId === "quizzes") {
      if (opts.mode) ui.quizMode = opts.mode;
      if (opts.cat) ui.quizFilterCat = opts.cat;
      rebuildQuizQueue();
    }
    if (viewId === "plan" && opts.day) {
      ui.focusPlanDay = opts.day;
    }

    ui.view = viewId;
    setSidebarOpen(false);

    document.querySelectorAll(".view").forEach(function (v) {
      v.classList.toggle("active", v.id === "view-" + viewId);
    });

    renderSidebar();
    renderCurrentView();

    if (viewId === "plan" && ui.focusPlanDay) {
      var dayCard = document.getElementById("plan-day-" + ui.focusPlanDay);
      if (dayCard) {
        window.setTimeout(function () {
          dayCard.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 40);
      }
      ui.focusPlanDay = null;
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function renderCurrentView() {
    switch (ui.view) {
      case "dashboard": renderDashboard(); break;
      case "plan": renderPlan(); break;
      case "lessons": renderLessons(); break;
      case "tasks": renderTasks(); break;
      case "quizzes": renderQuizzes(); break;
      case "exam": renderExam(); break;
      case "cheatsheet": renderCheatsheet(); break;
      case "notes": renderNotes(); break;
    }
  }

  // ==========================================================================
  // View 1: Dashboard ("Przegląd")
  // ==========================================================================
  function renderDashboard() {
    var root = document.getElementById("view-dashboard");
    if (!root) return;

    var readiness = computeReadiness();
    var nextAction = findNextAction();
    var modStats = computeModuleStats();
    var streak = getStreak();
    var cd = getExamCountdown();

    // Weakest module: lowest pct among modules that aren't 100%
    var weakest = null;
    modStats.forEach(function (ms) {
      if (ms.pct < 100 && (!weakest || ms.pct < weakest.pct)) {
        weakest = ms;
      }
    });

    var todayIso = todayLocalKey();
    var firstUndoneDay = PLAN_DAYS.find(function (d) { return !state.completedDays[d.day]; });

    var daysHtml = PLAN_DAYS.map(function (d) {
      var isDone = Boolean(state.completedDays[d.day]);
      var isToday = d.dateIso === todayIso || (!isDone && firstUndoneDay && firstUndoneDay.day === d.day && PLAN_DAYS.every(function (x) { return x.dateIso !== todayIso; }));
      var cls = "day-pill" + (isDone ? " is-done" : isToday ? " is-current" : "");
      return (
        '<button type="button" class="' + cls + '" data-jump-day="' + d.day + '" title="Dzień ' + d.day + ': ' + escapeHtml(d.title) + '">' +
          '<span class="day-pill-num">D' + d.day + '</span>' +
          '<span class="day-pill-date">' + escapeHtml(d.date) + '</span>' +
        '</button>'
      );
    }).join("");

    var modulesHtml = modStats.map(function (ms) {
      var isWeak = weakest && weakest.mod.id === ms.mod.id;
      var accuracyText = ms.accuracy !== null ? "Quizy: " + ms.accuracy + "%" : "Quizy: brak prób";
      var barClass = ms.pct >= 75 ? "progress-fill-success" : isWeak ? "progress-fill-warning" : "";
      return (
        '<div class="module-row' + (isWeak ? " is-weakest" : "") + '">' +
          '<div class="module-icon-box">' + icon(ms.mod.icon || "book", 18) + '</div>' +
          '<div class="module-row-info">' +
            '<div class="module-row-head">' +
              '<span class="module-row-title">' + escapeHtml(ms.mod.title) + '</span>' +
              '<span class="badge">' + escapeHtml(ms.mod.days || "") + '</span>' +
              (isWeak ? '<span class="badge badge-warning">Priorytet</span>' : "") +
            '</div>' +
            '<div class="module-row-meta">' +
              '<span>Lekcje: ' + ms.doneLessons + '/' + ms.totalLessons + '</span>' +
              '<span>Zadania: ' + ms.doneTasks + '/' + ms.totalTasks + '</span>' +
              '<span>' + escapeHtml(accuracyText) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="module-row-progress">' +
            '<div class="module-row-pct"><span>Postęp</span><strong>' + ms.pct + '%</strong></div>' +
            '<div class="progress-track"><div class="progress-fill ' + barClass + '" style="width:' + ms.pct + '%"></div></div>' +
          '</div>' +
          '<div class="module-row-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-open-module-lessons="' + escapeHtml(ms.mod.id) + '">Lekcje</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-open-module-tasks="' + escapeHtml(String(ms.mod.id).toUpperCase()) + '">Zadania</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    var readinessBarClass = readiness.score >= TARGET_READINESS ? "progress-fill-success" : readiness.score >= 45 ? "" : "progress-fill-warning";

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Egzamin praktyczny INF.03 · 12 stycznia 2027</div>' +
          '<h1>Przegląd nauki</h1>' +
          '<p class="view-subtitle">Do egzaminu zostało <strong>' + escapeHtml(cd.label) + '</strong>. Skup się na praktyce: lekcjach, sprawdzarce zadań oraz powtórce błędnych odpowiedzi.</p>' +
        '</div>' +
        '<div class="view-header-actions">' +
          '<button type="button" class="btn btn-secondary" data-nav-view="exam">' + icon("clock", 15) + '<span>Stoper 150 min</span></button>' +
        '</div>' +
      '</div>' +

      '<div class="dash-top-grid">' +
        '<div class="card focus-card">' +
          '<div>' +
            '<div class="focus-card-label">' + icon("target", 14) + '<span>Co robisz dzisiaj</span></div>' +
            '<h2 class="focus-card-title">' + escapeHtml(nextAction.title) + '</h2>' +
            '<p class="focus-card-desc">' + escapeHtml(nextAction.eyebrow) + ' — ' + escapeHtml(nextAction.desc) + '</p>' +
          '</div>' +
          '<div class="focus-card-actions">' +
            '<button type="button" class="btn btn-primary" id="btn-continue-next">' +
              icon("arrowRight", 15) + '<span>' + escapeHtml(nextAction.cta) + '</span>' +
            '</button>' +
            '<button type="button" class="btn btn-secondary" data-nav-view="plan">Zobacz plan 12 dni</button>' +
          '</div>' +
        '</div>' +

        '<div class="card readiness-card">' +
          '<div class="readiness-head">' +
            '<div>' +
              '<div class="card-title">Gotowość do egzaminu</div>' +
              '<div class="readiness-target">Próg zdawalności CKE: ' + TARGET_READINESS + '%</div>' +
            '</div>' +
            '<div class="readiness-score">' + readiness.score + '%</div>' +
          '</div>' +
          '<div class="readiness-bar-wrap">' +
            '<div class="progress-track progress-track-lg">' +
              '<div class="progress-fill ' + readinessBarClass + '" style="width:' + Math.min(100, readiness.score) + '%"></div>' +
            '</div>' +
            '<div class="readiness-target-marker" style="left:' + TARGET_READINESS + '%" title="Próg CKE: 75%"></div>' +
          '</div>' +
          '<div class="readiness-breakdown">' +
            '<div class="breakdown-item">' +
              '<div class="breakdown-row"><span>Lekcje (30%)</span><strong>' + readiness.lessons.done + '/' + readiness.lessons.total + '</strong></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + readiness.lessons.pct + '%"></div></div>' +
            '</div>' +
            '<div class="breakdown-item">' +
              '<div class="breakdown-row"><span>Zadania (40%)</span><strong>' + readiness.tasks.done + '/' + readiness.tasks.total + '</strong></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + readiness.tasks.pct + '%"></div></div>' +
            '</div>' +
            '<div class="breakdown-item">' +
              '<div class="breakdown-row"><span>Quizy (20%)</span><strong>' + readiness.quizzes.mastered + '/' + readiness.quizzes.total + '</strong></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + readiness.quizzes.pct + '%"></div></div>' +
            '</div>' +
            '<div class="breakdown-item">' +
              '<div class="breakdown-row"><span>Checklista (10%)</span><strong>' + readiness.checklist.done + '/' + readiness.checklist.total + '</strong></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + readiness.checklist.pct + '%"></div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="section-block">' +
        '<div class="section-head">' +
          '<h3 class="section-title">' + icon("calendar", 15) + '<span>12-dniowa ścieżka (31.12 – 11.01)</span></h3>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-nav-view="plan">Otwórz cały plan' + icon("chevronRight", 14) + '</button>' +
        '</div>' +
        '<div class="days-strip">' + daysHtml + '</div>' +
      '</div>' +

      '<div class="dash-bottom-grid">' +
        '<div>' +
          '<div class="section-head">' +
            '<h3 class="section-title">' + icon("book", 15) + '<span>5 modułów kursu</span></h3>' +
            '<span class="text-xs text-muted">Postęp liczony na żywo</span>' +
          '</div>' +
          '<div class="modules-list">' + modulesHtml + '</div>' +
        '</div>' +

        '<div class="card review-card">' +
          '<div class="card-title" style="display:flex;align-items:center;gap:7px;">' + icon("refresh", 15) + '<span>Do powtórki</span></div>' +
          '<div class="review-stat">' +
            '<span class="review-stat-num">' + readiness.quizzes.wrong + '</span>' +
            '<span class="review-stat-label">' + pluralizePolish(readiness.quizzes.wrong, "błędne pytanie w quizach", "błędne pytania w quizach", "błędnych pytań w quizach") + '</span>' +
          '</div>' +
          '<p class="card-desc">' +
            (readiness.quizzes.wrong > 0
              ? "Wróć tylko do pytań, w których ostatnio popełniłeś błąd, aby skutecznie utrwalić materiał."
              : "Brak zaległych błędów. Rozwiązuj kolejne pytania z quizów, aby podnosić wynik gotowości.") +
          '</p>' +
          '<button type="button" class="btn ' + (readiness.quizzes.wrong > 0 ? "btn-primary" : "btn-secondary") + '" id="btn-review-wrong">' +
            icon("layers", 15) + '<span>' + (readiness.quizzes.wrong > 0 ? "Powtórz błędne" : "Otwórz quizy") + '</span>' +
          '</button>' +
          '<div class="stat-mini-grid mt-2">' +
            '<div class="stat-mini">' +
              '<div class="stat-mini-value">' + streak + ' ' + pluralizePolish(streak, "dzień", "dni", "dni") + '</div>' +
              '<div class="stat-mini-label">Seria nauki</div>' +
            '</div>' +
            '<div class="stat-mini">' +
              '<div class="stat-mini-value">' + readiness.tasks.done + '/' + readiness.tasks.total + '</div>' +
              '<div class="stat-mini-label">Zaliczone zadania</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var btnContinue = document.getElementById("btn-continue-next");
    if (btnContinue) {
      btnContinue.addEventListener("click", function () {
        if (nextAction.kind === "lesson") navigateTo("lessons", { lessonId: nextAction.id });
        else if (nextAction.kind === "task") navigateTo("tasks", { taskId: nextAction.id });
        else if (nextAction.kind === "quiz-wrong") navigateTo("quizzes", { mode: "wrong" });
        else navigateTo("exam");
      });
    }

    var btnWrong = document.getElementById("btn-review-wrong");
    if (btnWrong) {
      btnWrong.addEventListener("click", function () {
        navigateTo("quizzes", { mode: readiness.quizzes.wrong > 0 ? "wrong" : "all" });
      });
    }

    root.querySelectorAll("[data-jump-day]").forEach(function (el) {
      el.addEventListener("click", function () {
        navigateTo("plan", { day: Number(el.getAttribute("data-jump-day")) });
      });
    });

    root.querySelectorAll("[data-open-module-lessons]").forEach(function (el) {
      el.addEventListener("click", function () {
        navigateTo("lessons", { moduleId: el.getAttribute("data-open-module-lessons") });
      });
    });

    root.querySelectorAll("[data-open-module-tasks]").forEach(function (el) {
      el.addEventListener("click", function () {
        navigateTo("tasks", { filterCat: el.getAttribute("data-open-module-tasks"), filterStatus: "Wszystkie" });
      });
    });
  }

  // ==========================================================================
  // View 2: Plan 12 dni
  // ==========================================================================
  function renderPlan() {
    var root = document.getElementById("view-plan");
    if (!root) return;

    var doneDaysCount = PLAN_DAYS.filter(function (d) { return Boolean(state.completedDays[d.day]); }).length;
    var firstUndone = PLAN_DAYS.find(function (d) { return !state.completedDays[d.day]; });

    var daysHtml = PLAN_DAYS.map(function (d) {
      var isDone = Boolean(state.completedDays[d.day]);
      var isCurrent = !isDone && firstUndone && firstUndone.day === d.day;

      var itemsHtml = d.items.map(function (it) {
        var itemDone = false;
        var typeBadge = "Akcja";
        if (it.type === "lesson") {
          itemDone = Boolean(state.completedLessons[it.id]);
          typeBadge = "Lekcja";
        } else if (it.type === "task") {
          itemDone = Boolean(state.solvedTasks[it.id]);
          typeBadge = "Zadanie";
        } else if (it.type === "quiz-wrong") {
          typeBadge = "Powtórka";
        } else if (it.type === "quiz-all") {
          typeBadge = "Quiz";
        } else {
          typeBadge = "Egzamin";
        }

        return (
          '<div class="plan-item' + (itemDone ? " is-done" : "") + '">' +
            '<div class="plan-item-left">' +
              '<span style="color:' + (itemDone ? "var(--success)" : "var(--text-muted)") + ';display:inline-flex;">' +
                icon(itemDone ? "checkSquare" : "chevronRight", 15) +
              '</span>' +
              '<span>' + escapeHtml(it.label) + '</span>' +
              '<span class="badge">' + escapeHtml(typeBadge) + '</span>' +
            '</div>' +
            '<div class="plan-item-right">' +
              '<button type="button" class="btn btn-secondary btn-sm" data-plan-go-type="' + escapeHtml(it.type) + '" data-plan-go-id="' + escapeHtml(it.id) + '">' +
                (itemDone ? "Powtórz" : "Otwórz") +
              '</button>' +
            '</div>' +
          '</div>'
        );
      }).join("");

      return (
        '<article id="plan-day-' + d.day + '" class="plan-day' + (isDone ? " is-done" : isCurrent ? " is-current" : "") + '">' +
          '<div class="plan-day-header">' +
            '<div class="plan-day-title-wrap">' +
              '<span class="plan-day-num">D' + d.day + '</span>' +
              '<span class="plan-day-title">' + escapeHtml(d.title) + '</span>' +
              '<span class="plan-day-date">' + escapeHtml(d.date) + '</span>' +
              (isCurrent ? '<span class="badge badge-accent">Następny krok</span>' : "") +
              (isDone ? '<span class="badge badge-success">Ukończono</span>' : "") +
            '</div>' +
            '<label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:500;cursor:pointer;">' +
              '<input type="checkbox" data-toggle-day="' + d.day + '"' + (isDone ? " checked" : "") + ' style="width:15px;height:15px;accent-color:var(--accent);cursor:pointer;">' +
              '<span>Dzień zaliczony</span>' +
            '</label>' +
          '</div>' +
          '<div class="plan-day-body">' +
            '<p class="text-sm text-secondary mb-2">' + escapeHtml(d.goal) + '</p>' +
            itemsHtml +
          '</div>' +
        '</article>'
      );
    }).join("");

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Harmonogram 31.12.2026 – 11.01.2027</div>' +
          '<h1>Plan 12 dni</h1>' +
          '<p class="view-subtitle">Uporządkowana kolejność od HTML/CSS przez SQL i JavaScript po PHP oraz próbną symulację. Każda pozycja prowadzi bezpośrednio do lekcji lub zadania.</p>' +
        '</div>' +
        '<div class="view-header-actions">' +
          '<span class="badge badge-accent">Ukończone dni: ' + doneDaysCount + '/' + PLAN_DAYS.length + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="plan-list">' + daysHtml + '</div>';

    root.querySelectorAll("[data-toggle-day]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var dayNum = Number(cb.getAttribute("data-toggle-day"));
        if (cb.checked) {
          state.completedDays[dayNum] = true;
          touchStudyDay();
          showToast("Oznaczono dzień " + dayNum + " jako zaliczony", "success");
        } else {
          delete state.completedDays[dayNum];
        }
        saveState();
        renderSidebar();
        renderPlan();
      });
    });

    root.querySelectorAll("[data-plan-go-type]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var type = btn.getAttribute("data-plan-go-type");
        var id = btn.getAttribute("data-plan-go-id");
        if (type === "lesson") navigateTo("lessons", { lessonId: id });
        else if (type === "task") navigateTo("tasks", { taskId: id });
        else if (type === "quiz-wrong") navigateTo("quizzes", { mode: "wrong" });
        else if (type === "quiz-all") navigateTo("quizzes", { mode: "all" });
        else if (type === "view") navigateTo(id);
      });
    });
  }

  // ==========================================================================
  // View 3: Lessons ("Lekcje")
  // ==========================================================================
  function renderLessons() {
    var root = document.getElementById("view-lessons");
    if (!root) return;

    var modules = getLessonsData();
    var flat = getAllLessonsFlat();
    if (!flat.length) {
      root.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' + icon("book", 18) + '</div>' +
          '<h3>Brak danych lekcji</h3>' +
          '<p>Nie udało się załadować pliku js/data-lessons.js.</p>' +
        '</div>';
      return;
    }

    var currentIndex = flat.findIndex(function (x) { return x.lesson.id === ui.selectedLessonId; });
    if (currentIndex === -1) {
      currentIndex = flat.findIndex(function (x) { return !state.completedLessons[x.lesson.id]; });
      if (currentIndex === -1) currentIndex = 0;
      ui.selectedLessonId = flat[currentIndex].lesson.id;
    }

    var current = flat[currentIndex];
    var mod = current.module;
    var lesson = current.lesson;
    var isDone = Boolean(state.completedLessons[lesson.id]);
    var prevEntry = currentIndex > 0 ? flat[currentIndex - 1] : null;
    var nextEntry = currentIndex < flat.length - 1 ? flat[currentIndex + 1] : null;

    var outlineHtml = modules.map(function (m) {
      var list = (m.lessons || []).map(function (l) {
        var active = l.id === lesson.id;
        var done = Boolean(state.completedLessons[l.id]);
        return (
          '<button type="button" class="outline-lesson-btn' + (active ? " active" : "") + (done ? " is-done" : "") + '" data-select-lesson="' + escapeHtml(l.id) + '">' +
            '<span class="outline-status">' + icon(done ? "check" : "book", 13) + '</span>' +
            '<span class="outline-lesson-text">' + escapeHtml(l.title) + '</span>' +
          '</button>'
        );
      }).join("");

      return (
        '<div class="outline-module">' +
          '<div class="outline-module-head">' +
            '<span class="outline-module-title">' + icon(m.icon || "book", 13) + '<span>' + escapeHtml(m.title) + '</span></span>' +
          '</div>' +
          list +
        '</div>'
      );
    }).join("");

    var lang = lesson.lang || mod.id || "html";
    var codeHtml = lesson.code
      ? (
        '<div class="code-block">' +
          '<div class="code-block-header">' +
            '<div class="code-block-meta">' +
              '<span class="code-lang">' + escapeHtml(lang) + '</span>' +
              '<span class="code-filename">Przykład egzaminacyjny</span>' +
            '</div>' +
            '<button type="button" class="code-copy-btn" id="btn-copy-lesson-code">' +
              icon("copy", 12) + '<span>Kopiuj</span>' +
            '</button>' +
          '</div>' +
          '<pre><code>' + highlight(lesson.code, lang) + '</code></pre>' +
        '</div>'
      )
      : "";

    var tipHtml = lesson.ckeTip
      ? (
        '<div class="callout callout-info">' +
          '<span class="callout-icon">' + icon("lightbulb", 17) + '</span>' +
          '<div class="callout-body">' +
            '<div class="callout-title">Jak rozkminić polecenie CKE</div>' +
            '<div>' + escapeHtml(lesson.ckeTip) + '</div>' +
          '</div>' +
        '</div>'
      )
      : "";

    var traps = Array.isArray(lesson.traps) ? lesson.traps : [];
    var trapsHtml = traps.length
      ? (
        '<div class="callout callout-warning">' +
          '<span class="callout-icon">' + icon("alert", 17) + '</span>' +
          '<div class="callout-body">' +
            '<div class="callout-title">Częste pułapki CKE</div>' +
            '<ul class="traps-list">' +
              traps.map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join("") +
            '</ul>' +
          '</div>' +
        '</div>'
      )
      : "";

    var modCatUpper = String(mod.id).toUpperCase();

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Teoria egzaminacyjna · ' + (currentIndex + 1) + ' z ' + flat.length + '</div>' +
          '<h1>Lekcje</h1>' +
          '<p class="view-subtitle">Krótkie, konkretne opracowania pod arkusz praktyczny INF.03. Po każdej lekcji przejdź od razu do zadań z tego działu.</p>' +
        '</div>' +
        '<div class="view-header-actions">' +
          '<button type="button" class="btn btn-secondary" id="btn-go-module-tasks">' +
            icon("code", 15) + '<span>Przejdź do zadań: ' + escapeHtml(modCatUpper) + '</span>' +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="lessons-layout">' +
        '<aside class="lessons-outline" aria-label="Spis lekcji">' + outlineHtml + '</aside>' +
        '<article class="lesson-reader">' +
          '<div class="lesson-reader-inner">' +
            '<div class="lesson-meta">' +
              '<span class="badge badge-accent">' + escapeHtml(mod.title) + '</span>' +
              '<span class="badge">' + icon("clock", 11) + ' ' + escapeHtml(lesson.duration || "20 min") + '</span>' +
              '<span class="badge badge-code">' + escapeHtml(lang) + '</span>' +
              (isDone ? '<span class="badge badge-success">' + icon("check", 11) + ' Ukończona</span>' : "") +
            '</div>' +
            '<h2 class="lesson-title">' + escapeHtml(lesson.title) + '</h2>' +
            '<div class="lesson-prose">' + (lesson.theoryHtml || "") + '</div>' +
            codeHtml +
            '<div class="lesson-callouts">' + tipHtml + trapsHtml + '</div>' +
            '<div class="lesson-footer">' +
              '<div class="lesson-nav-group">' +
                '<button type="button" class="btn ' + (isDone ? "btn-success" : "btn-primary") + '" id="btn-toggle-lesson-done">' +
                  icon("check", 15) + '<span>' + (isDone ? "Ukończono — cofnij" : "Oznacz jako ukończoną") + '</span>' +
                '</button>' +
                '<button type="button" class="btn btn-secondary" id="btn-lesson-footer-tasks">' +
                  icon("code", 15) + '<span>Przejdź do zadań z tego działu</span>' +
                '</button>' +
              '</div>' +
              '<div class="lesson-nav-group">' +
                '<button type="button" class="btn btn-outline btn-sm" id="btn-prev-lesson"' + (!prevEntry ? " disabled" : "") + '>' +
                  icon("chevronLeft", 14) + '<span>Poprzednia</span>' +
                '</button>' +
                '<button type="button" class="btn btn-outline btn-sm" id="btn-next-lesson"' + (!nextEntry ? " disabled" : "") + '>' +
                  '<span>Następna</span>' + icon("chevronRight", 14) +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</div>';

    root.querySelectorAll("[data-select-lesson]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.selectedLessonId = btn.getAttribute("data-select-lesson");
        renderLessons();
      });
    });

    var copyBtn = document.getElementById("btn-copy-lesson-code");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyToClipboard(lesson.code, copyBtn);
      });
    }

    var toggleDone = document.getElementById("btn-toggle-lesson-done");
    if (toggleDone) {
      toggleDone.addEventListener("click", function () {
        if (state.completedLessons[lesson.id]) {
          delete state.completedLessons[lesson.id];
          showToast("Cofnięto ukończenie lekcji");
        } else {
          state.completedLessons[lesson.id] = true;
          touchStudyDay();
          showToast("Lekcja oznaczona jako ukończona", "success");
        }
        saveState();
        renderSidebar();
        renderLessons();
      });
    }

    var goTasks = function () {
      navigateTo("tasks", { filterCat: modCatUpper, filterStatus: "Wszystkie" });
    };
    var b1 = document.getElementById("btn-go-module-tasks");
    var b2 = document.getElementById("btn-lesson-footer-tasks");
    if (b1) b1.addEventListener("click", goTasks);
    if (b2) b2.addEventListener("click", goTasks);

    var btnPrev = document.getElementById("btn-prev-lesson");
    if (btnPrev && prevEntry) {
      btnPrev.addEventListener("click", function () {
        ui.selectedLessonId = prevEntry.lesson.id;
        renderLessons();
        window.scrollTo({ top: 0, behavior: "auto" });
      });
    }

    var btnNext = document.getElementById("btn-next-lesson");
    if (btnNext && nextEntry) {
      btnNext.addEventListener("click", function () {
        ui.selectedLessonId = nextEntry.lesson.id;
        renderLessons();
        window.scrollTo({ top: 0, behavior: "auto" });
      });
    }
  }

  // ==========================================================================
  // View 4: Tasks ("Zadania") — Web + SQL + PHP
  // ==========================================================================
  function getTaskStarter(task) {
    if (task.kind === "sql") return String(task.starterSql || "");
    return String(task.starterCode || "");
  }

  function getTaskSolution(task) {
    if (task.kind === "sql") return String(task.solutionSql || "");
    return String(task.solutionCode || "");
  }

  function getTaskDraft(task) {
    if (Object.prototype.hasOwnProperty.call(state.taskDrafts, task.id)) {
      return String(state.taskDrafts[task.id]);
    }
    return getTaskStarter(task);
  }

  function scheduleDraftSave(taskId, value, indicatorEl) {
    if (indicatorEl) indicatorEl.textContent = "Zapisywanie...";
    if (draftSaveTimers[taskId]) window.clearTimeout(draftSaveTimers[taskId]);
    draftSaveTimers[taskId] = window.setTimeout(function () {
      state.taskDrafts[taskId] = value;
      saveState();
      if (indicatorEl) indicatorEl.textContent = "Zapisano szkic";
    }, 280);
  }

  function enableTabIndent(textarea) {
    if (!textarea) return;
    textarea.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        var start = textarea.selectionStart;
        var end = textarea.selectionEnd;
        var val = textarea.value;
        textarea.value = val.substring(0, start) + "  " + val.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        textarea.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
  }

  function renderDataTable(columns, rows) {
    if (!columns || !columns.length) return "";
    var head = "<tr>" + columns.map(function (c) { return "<th>" + escapeHtml(c) + "</th>"; }).join("") + "</tr>";
    var body = (rows || []).map(function (r) {
      var cells = Array.isArray(r)
        ? r
        : columns.map(function (c) { return r && Object.prototype.hasOwnProperty.call(r, c) ? r[c] : ""; });
      return "<tr>" + cells.map(function (v) { return "<td>" + escapeHtml(v) + "</td>"; }).join("") + "</tr>";
    }).join("");
    return '<div class="table-scroll"><table class="data-table"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
  }

  function evaluateWebTask(task, code) {
    var doc = null;
    try {
      if (typeof DOMParser === "function") {
        doc = new DOMParser().parseFromString(code, "text/html");
      }
    } catch (e) {
      doc = null;
    }

    var checks = (task.checks || []).map(function (c) {
      var passed = false;
      try {
        passed = Boolean(c.test(code, doc));
      } catch (e) {
        passed = false;
      }
      return { pass: passed, label: c.label, hint: c.hint };
    });

    var earned = checks.filter(function (c) { return c.pass; }).length;
    var total = checks.length || Number(task.points) || 0;
    var pass = total > 0 && earned === total;
    return {
      pass: pass,
      earned: earned,
      total: total,
      checks: checks,
      feedback: pass
        ? "Wszystkie wymagania egzaminacyjne spełnione!"
        : "Spełniono " + earned + " z " + total + " kryteriów. Popraw zaznaczone punkty poniżej."
    };
  }

  function evaluatePhpTask(task, code) {
    var checks = (task.checks || []).map(function (c) {
      var passed = false;
      try {
        passed = Boolean(c.test(code));
      } catch (e) {
        passed = false;
      }
      return { pass: passed, label: c.label, hint: c.hint };
    });
    var earned = checks.filter(function (c) { return c.pass; }).length;
    var total = checks.length || Number(task.points) || 0;
    var pass = total > 0 && earned === total;
    return {
      pass: pass,
      earned: earned,
      total: total,
      checks: checks,
      feedback: pass
        ? "Kod PHP spełnia wszystkie kryteria sprawdzarki!"
        : "Spełniono " + earned + " z " + total + " kryteriów. Sprawdź wskazówki poniżej."
    };
  }

  function evaluateSqlTask(task, sql) {
    var backend = getBackendData();
    var dbData = backend.databases[task.db] || null;
    var res = null;
    try {
      res = task.evaluate(sql, dbData);
    } catch (e) {
      return {
        pass: false,
        earned: 0,
        total: Number(task.points) || 0,
        checks: [{ pass: false, label: "Wykonanie zapytania", hint: "Sprawdź składnię SQL." }],
        feedback: "Wystąpił błąd podczas analizy zapytania."
      };
    }
    var checks = Array.isArray(res.checks) ? res.checks : [];
    var earned = checks.filter(function (c) { return c.pass; }).length;
    var total = checks.length || Number(task.points) || 0;
    return {
      pass: Boolean(res.pass),
      earned: earned,
      total: total,
      checks: checks,
      feedback: res.feedback || (res.pass ? "Zapytanie poprawne!" : "Zapytanie wymaga poprawy."),
      resultColumns: Array.isArray(res.columns) ? res.columns : [],
      resultRows: Array.isArray(res.rows) ? res.rows : []
    };
  }

  function renderRubricAndExtras(task, fb) {
    var html = "";
    if (!fb) return html;

    if (fb.checks) {
      var badgeCls = fb.pass ? "badge-success" : fb.earned > 0 ? "badge-warning" : "badge-danger";
      var rowsHtml = fb.checks.map(function (c) {
        return (
          '<div class="rubric-item ' + (c.pass ? "is-pass" : "is-fail") + '">' +
            '<span class="rubric-icon">' + icon(c.pass ? "check" : "x", 15) + '</span>' +
            '<div class="rubric-item-body">' +
              '<div class="rubric-item-label">' + escapeHtml(c.label) + '</div>' +
              (!c.pass && c.hint ? '<div class="rubric-item-hint">' + escapeHtml(c.hint) + '</div>' : "") +
            '</div>' +
          '</div>'
        );
      }).join("");

      html +=
        '<div class="rubric-card">' +
          '<div class="rubric-head">' +
            '<div class="rubric-title">' +
              icon(fb.pass ? "checkSquare" : "alert", 15) +
              '<span>Wynik sprawdzarki: ' + escapeHtml(fb.feedback) + '</span>' +
            '</div>' +
            '<span class="badge ' + badgeCls + '">' + fb.earned + '/' + fb.total + ' pkt</span>' +
          '</div>' +
          '<div class="rubric-list">' + rowsHtml + '</div>' +
        '</div>';
    }

    if (fb.resultColumns && fb.resultColumns.length) {
      html +=
        '<div class="sql-db-panel">' +
          '<div class="pane-header">' +
            '<span class="pane-header-title">' + icon("database", 14) + '<span>Symulowany wynik zapytania (' + fb.resultRows.length + ' ' + pluralizePolish(fb.resultRows.length, "wiersz", "wiersze", "wierszy") + ')</span></span>' +
          '</div>' +
          '<div class="sql-tables-wrap">' + renderDataTable(fb.resultColumns, fb.resultRows) + '</div>' +
        '</div>';
    }

    var hints = Array.isArray(task.hints) ? task.hints : [];
    if (fb.hintLevel > 0 && hints.length) {
      var shownHints = hints.slice(0, fb.hintLevel);
      html +=
        '<div class="hint-panel">' +
          '<div class="hint-panel-title">' + icon("lightbulb", 14) + '<span>Podpowiedzi (' + shownHints.length + '/' + hints.length + ')</span></div>' +
          shownHints.map(function (h, idx) {
            return '<div class="text-sm' + (idx > 0 ? " mt-2" : "") + '"><strong>Podpowiedź ' + (idx + 1) + ':</strong> ' + escapeHtml(h) + '</div>';
          }).join("") +
        '</div>';
    }

    if (fb.showSolution) {
      var solCode = getTaskSolution(task);
      var solLang = task.kind === "sql" ? "sql" : task.kind === "php" ? "php" : "html";
      html +=
        '<div class="solution-panel">' +
          '<div class="code-block" style="margin:0;">' +
            '<div class="code-block-header">' +
              '<div class="code-block-meta">' +
                '<span class="code-lang">' + escapeHtml(solLang) + '</span>' +
                '<span class="code-filename">Rozwiązanie wzorcowe</span>' +
              '</div>' +
              '<button type="button" class="code-copy-btn" id="btn-copy-solution">' +
                icon("copy", 12) + '<span>Kopiuj</span>' +
              '</button>' +
            '</div>' +
            '<pre><code>' + highlight(solCode, solLang) + '</code></pre>' +
          '</div>' +
        '</div>';
    }

    return html;
  }

  function renderTasks() {
    var root = document.getElementById("view-tasks");
    if (!root) return;

    var allTasks = getAllTasks();
    if (!allTasks.length) {
      root.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' + icon("code", 18) + '</div>' +
          '<h3>Brak zadań praktycznych</h3>' +
          '<p>Nie udało się załadować plików js/data-tasks-web.js lub js/data-tasks-backend.js.</p>' +
        '</div>';
      return;
    }

    var cats = ["Wszystkie", "HTML", "CSS", "JS", "SQL", "PHP"];
    var statuses = ["Wszystkie", "Niezrobione", "Zaliczone"];

    var filtered = allTasks.filter(function (t) {
      if (ui.taskFilterCat !== "Wszystkie" && t.category !== ui.taskFilterCat) return false;
      var solved = Boolean(state.solvedTasks[t.id]);
      if (ui.taskFilterStatus === "Niezrobione" && solved) return false;
      if (ui.taskFilterStatus === "Zaliczone" && !solved) return false;
      return true;
    });

    var currentTask = filtered.find(function (t) { return t.id === ui.selectedTaskId; }) || filtered[0] || null;
    if (currentTask) ui.selectedTaskId = currentTask.id;

    var catChips = cats.map(function (c) {
      var count = c === "Wszystkie" ? allTasks.length : allTasks.filter(function (t) { return t.category === c; }).length;
      return (
        '<button type="button" class="chip' + (ui.taskFilterCat === c ? " active" : "") + '" data-task-cat="' + c + '">' +
          '<span>' + c + '</span><span class="chip-count">' + count + '</span>' +
        '</button>'
      );
    }).join("");

    var statusChips = statuses.map(function (s) {
      return (
        '<button type="button" class="chip' + (ui.taskFilterStatus === s ? " active" : "") + '" data-task-status="' + s + '">' +
          '<span>' + s + '</span>' +
        '</button>'
      );
    }).join("");

    var listHtml = filtered.length
      ? filtered.map(function (t) {
          var solved = Boolean(state.solvedTasks[t.id]);
          var active = currentTask && currentTask.id === t.id;
          return (
            '<button type="button" class="task-list-item' + (active ? " active" : "") + (solved ? " is-solved" : "") + '" data-select-task="' + escapeHtml(t.id) + '">' +
              '<span class="task-list-status">' + icon(solved ? "checkSquare" : "terminal", 15) + '</span>' +
              '<div class="task-list-copy">' +
                '<div class="task-list-title">' + escapeHtml(t.title) + '</div>' +
                '<div class="task-list-meta">' +
                  '<span class="badge badge-code">' + escapeHtml(t.category) + '</span>' +
                  '<span class="badge">' + escapeHtml(t.points) + ' pkt</span>' +
                  '<span class="badge">' + escapeHtml(t.difficulty || "") + '</span>' +
                '</div>' +
              '</div>' +
            '</button>'
          );
        }).join("")
      : '<div style="padding:18px;text-align:center;" class="text-sm text-muted">Brak zadań dla wybranych filtrów.</div>';

    var workspaceHtml = "";
    if (!currentTask) {
      workspaceHtml =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' + icon("code", 18) + '</div>' +
          '<h3>Zmień filtry</h3>' +
          '<p>Żadne zadanie nie pasuje do wybranego połączenia kategorii i statusu.</p>' +
        '</div>';
    } else {
      var draft = getTaskDraft(currentTask);
      var solved = Boolean(state.solvedTasks[currentTask.id]);
      var fb = ui.taskFeedback[currentTask.id] || { hintLevel: 0, showSolution: false };
      var totalHints = Array.isArray(currentTask.hints) ? currentTask.hints.length : 0;
      var nextHintLabel = fb.hintLevel >= totalHints
        ? "Ukryj podpowiedzi"
        : "Podpowiedź " + (fb.hintLevel + 1) + "/" + totalHints;

      var reqs = Array.isArray(currentTask.requirements) && currentTask.requirements.length
        ? '<ul class="req-list">' + currentTask.requirements.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join("") + '</ul>'
        : "";

      var editorAreaHtml = "";
      if (currentTask.kind === "web") {
        editorAreaHtml =
          '<div class="task-split-pane">' +
            '<div class="editor-pane">' +
              '<div class="pane-header">' +
                '<span class="pane-header-title">' + icon("code", 13) + '<span>Edytor HTML / CSS / JS (Tab = 2 spacje)</span></span>' +
                '<span class="draft-indicator" id="draft-indicator">' + (Object.prototype.hasOwnProperty.call(state.taskDrafts, currentTask.id) ? "Zapisano szkic" : "Szkic startowy") + '</span>' +
              '</div>' +
              '<textarea id="task-editor" class="code-editor" spellcheck="false" aria-label="Edytor kodu zadania">' + escapeHtml(draft) + '</textarea>' +
            '</div>' +
            '<div class="preview-pane">' +
              '<div class="pane-header">' +
                '<span class="pane-header-title">' + icon("eye", 13) + '<span>Podgląd na żywo (piaskownica)</span></span>' +
                '<button type="button" class="btn btn-ghost btn-sm" id="btn-run-preview-mini">' + icon("play", 12) + '<span>Odśwież</span></button>' +
              '</div>' +
              '<iframe id="task-preview-frame" class="preview-frame" sandbox="allow-scripts" title="Podgląd rozwiązania"></iframe>' +
            '</div>' +
          '</div>';
      } else if (currentTask.kind === "sql") {
        var backend = getBackendData();
        var dbObj = backend.databases[currentTask.db];
        var tablesHtml = "";
        if (dbObj && dbObj.tables) {
          tablesHtml = Object.keys(dbObj.tables).map(function (tName) {
            var tbl = dbObj.tables[tName];
            return (
              '<div class="sql-table-card">' +
                '<div class="sql-table-name">' + icon("database", 12) + '<span>Tabela: ' + escapeHtml(tName) + '</span></div>' +
                renderDataTable(tbl.columns, tbl.rows) +
              '</div>'
            );
          }).join("");
        }

        editorAreaHtml =
          '<div class="sql-db-panel">' +
            '<div class="pane-header">' +
              '<span class="pane-header-title">' + icon("database", 14) + '<span>Baza: ' + escapeHtml(dbObj ? dbObj.label : currentTask.db) + '</span></span>' +
              '<span class="text-xs text-muted">' + escapeHtml(dbObj ? dbObj.description : "") + '</span>' +
            '</div>' +
            '<div class="sql-tables-wrap">' + tablesHtml + '</div>' +
          '</div>' +
          '<div class="editor-pane">' +
            '<div class="pane-header">' +
              '<span class="pane-header-title">' + icon("terminal", 13) + '<span>Zapytanie SQL</span></span>' +
              '<span class="draft-indicator" id="draft-indicator">' + (Object.prototype.hasOwnProperty.call(state.taskDrafts, currentTask.id) ? "Zapisano szkic" : "Gotowe") + '</span>' +
            '</div>' +
            '<textarea id="task-editor" class="code-editor code-editor-sql" spellcheck="false" placeholder="SELECT ...;" aria-label="Edytor zapytania SQL">' + escapeHtml(draft) + '</textarea>' +
          '</div>';
      } else {
        editorAreaHtml =
          '<div class="editor-pane">' +
            '<div class="pane-header">' +
              '<span class="pane-header-title">' + icon("server", 13) + '<span>Edytor PHP / MySQLi (Tab = 2 spacje)</span></span>' +
              '<span class="draft-indicator" id="draft-indicator">' + (Object.prototype.hasOwnProperty.call(state.taskDrafts, currentTask.id) ? "Zapisano szkic" : "Szkic startowy") + '</span>' +
            '</div>' +
            '<textarea id="task-editor" class="code-editor code-editor-php" spellcheck="false" aria-label="Edytor kodu PHP">' + escapeHtml(draft) + '</textarea>' +
          '</div>';
      }

      var checkLabel = currentTask.kind === "sql" ? "Sprawdź zapytanie" : currentTask.kind === "php" ? "Sprawdź kod" : "Sprawdź rozwiązanie";

      workspaceHtml =
        '<div class="task-prompt-card">' +
          '<div class="task-prompt-head">' +
            '<div>' +
              '<div class="flex items-center gap-2 flex-wrap mb-2">' +
                '<span class="badge badge-code badge-accent">' + escapeHtml(currentTask.category) + '</span>' +
                '<span class="badge">' + escapeHtml(currentTask.difficulty || "") + '</span>' +
                '<span class="badge">' + escapeHtml(currentTask.source || "Trening CKE") + '</span>' +
                '<span class="badge">' + escapeHtml(currentTask.points) + ' pkt</span>' +
                '<span class="badge">Dzień ' + escapeHtml(currentTask.day) + '</span>' +
                (solved ? '<span class="badge badge-success">' + icon("check", 11) + ' Zaliczone</span>' : "") +
              '</div>' +
              '<h2 class="task-prompt-title">' + escapeHtml(currentTask.title) + '</h2>' +
            '</div>' +
          '</div>' +
          '<p class="task-prompt-text">' + escapeHtml(currentTask.prompt) + '</p>' +
          reqs +
        '</div>' +

        '<div class="task-toolbar">' +
          '<div class="task-toolbar-group">' +
            '<button type="button" class="btn btn-primary" id="btn-check-task">' + icon("check", 15) + '<span>' + checkLabel + '</span></button>' +
            (currentTask.kind === "web"
              ? '<button type="button" class="btn btn-secondary" id="btn-run-preview">' + icon("play", 14) + '<span>Uruchom podgląd</span></button>'
              : "") +
          '</div>' +
          '<div class="task-toolbar-group">' +
            (totalHints > 0
              ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-task-hint">' + icon("lightbulb", 14) + '<span>' + escapeHtml(nextHintLabel) + '</span></button>'
              : "") +
            '<button type="button" class="btn btn-secondary btn-sm" id="btn-task-solution">' +
              icon("eye", 14) + '<span>' + (fb.showSolution ? "Ukryj rozwiązanie" : "Pokaż rozwiązanie") + '</span>' +
            '</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btn-task-reset">' +
              icon("rotate", 14) + '<span>Resetuj</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        editorAreaHtml +
        '<div id="task-feedback-slot" class="flex-col gap-3">' + renderRubricAndExtras(currentTask, fb) + '</div>';
    }

    var solvedTotal = allTasks.filter(function (t) { return Boolean(state.solvedTasks[t.id]); }).length;

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Praktyka z automatyczną sprawdzarką</div>' +
          '<h1>Zadania praktyczne</h1>' +
          '<p class="view-subtitle">Pisz prawdziwy kod HTML/CSS/JS, zapytania SQL oraz skrypty PHP. Wszystkie szkice zapisują się automatycznie w przeglądarce.</p>' +
        '</div>' +
        '<div class="view-header-actions">' +
          '<span class="badge badge-success">Zaliczone: ' + solvedTotal + '/' + allTasks.length + '</span>' +
        '</div>' +
      '</div>' +

      '<div class="filter-bar">' +
        '<div class="chip-group">' + catChips + '</div>' +
        '<div class="chip-group">' + statusChips + '</div>' +
      '</div>' +

      '<div class="tasks-layout">' +
        '<aside class="task-list-panel" aria-label="Lista zadań"><div class="task-list-scroll">' + listHtml + '</div></aside>' +
        '<div class="task-workspace">' + workspaceHtml + '</div>' +
      '</div>';

    // Filter listeners
    root.querySelectorAll("[data-task-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.taskFilterCat = btn.getAttribute("data-task-cat");
        renderTasks();
      });
    });

    root.querySelectorAll("[data-task-status]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.taskFilterStatus = btn.getAttribute("data-task-status");
        renderTasks();
      });
    });

    root.querySelectorAll("[data-select-task]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.selectedTaskId = btn.getAttribute("data-select-task");
        renderTasks();
      });
    });

    if (!currentTask) return;

    var editor = document.getElementById("task-editor");
    var indicator = document.getElementById("draft-indicator");
    var frame = document.getElementById("task-preview-frame");

    var updatePreview = function () {
      if (frame && editor) {
        frame.srcdoc = editor.value;
      }
    };

    if (editor) {
      enableTabIndent(editor);
      editor.addEventListener("input", function () {
        scheduleDraftSave(currentTask.id, editor.value, indicator);
      });
      editor.addEventListener("blur", function () {
        if (draftSaveTimers[currentTask.id]) {
          window.clearTimeout(draftSaveTimers[currentTask.id]);
          delete draftSaveTimers[currentTask.id];
        }
        state.taskDrafts[currentTask.id] = editor.value;
        saveState();
        if (indicator) indicator.textContent = "Zapisano szkic";
      });
    }

    if (frame) updatePreview();

    var wireCopySolution = function () {
      var btnCopySol = document.getElementById("btn-copy-solution");
      if (btnCopySol) {
        btnCopySol.addEventListener("click", function () {
          copyToClipboard(getTaskSolution(currentTask), btnCopySol);
        });
      }
    };
    wireCopySolution();

    var updateFeedbackSlot = function () {
      var slot = document.getElementById("task-feedback-slot");
      if (slot) {
        slot.innerHTML = renderRubricAndExtras(currentTask, ui.taskFeedback[currentTask.id]);
        wireCopySolution();
      }
    };

    var btnRun = document.getElementById("btn-run-preview");
    var btnRunMini = document.getElementById("btn-run-preview-mini");
    if (btnRun) btnRun.addEventListener("click", updatePreview);
    if (btnRunMini) btnRunMini.addEventListener("click", updatePreview);

    var btnCheck = document.getElementById("btn-check-task");
    if (btnCheck && editor) {
      btnCheck.addEventListener("click", function () {
        var val = editor.value;
        state.taskDrafts[currentTask.id] = val;
        if (currentTask.kind === "web") updatePreview();

        var evalResult = currentTask.kind === "web"
          ? evaluateWebTask(currentTask, val)
          : currentTask.kind === "sql"
            ? evaluateSqlTask(currentTask, val)
            : evaluatePhpTask(currentTask, val);

        var prev = ui.taskFeedback[currentTask.id] || { hintLevel: 0, showSolution: false };
        ui.taskFeedback[currentTask.id] = Object.assign({}, prev, evalResult);

        if (evalResult.pass) {
          state.solvedTasks[currentTask.id] = true;
          touchStudyDay();
          showToast("Zadanie zaliczone (" + evalResult.earned + "/" + evalResult.total + " pkt)", "success");
        } else {
          showToast("Wynik: " + evalResult.earned + "/" + evalResult.total + " pkt — popraw zaznaczone kryteria", "warning");
        }
        saveState();
        renderSidebar();
        updateFeedbackSlot();

        // Update solved badges/counters in place so rubric & iframe stay visible
        var activeItem = root.querySelector('.task-list-item[data-select-task="' + currentTask.id + '"]');
        if (activeItem && evalResult.pass) {
          activeItem.classList.add("is-solved");
          var st = activeItem.querySelector(".task-list-status");
          if (st) st.innerHTML = icon("checkSquare", 15);
        }
        var solvedCounter = root.querySelector(".view-header-actions .badge-success");
        if (solvedCounter) {
          var freshTotal = getAllTasks().filter(function (t) { return Boolean(state.solvedTasks[t.id]); }).length;
          solvedCounter.textContent = "Zaliczone: " + freshTotal + "/" + getAllTasks().length;
        }
        var promptBadgeRow = root.querySelector(".task-prompt-head .flex");
        if (promptBadgeRow && evalResult.pass && !promptBadgeRow.querySelector(".badge-success")) {
          var solvedPill = document.createElement("span");
          solvedPill.className = "badge badge-success";
          solvedPill.innerHTML = icon("check", 11) + " Zaliczone";
          promptBadgeRow.appendChild(solvedPill);
        }
      });
    }

    var btnHint = document.getElementById("btn-task-hint");
    if (btnHint) {
      btnHint.addEventListener("click", function () {
        var hints = Array.isArray(currentTask.hints) ? currentTask.hints : [];
        var prev = ui.taskFeedback[currentTask.id] || { hintLevel: 0, showSolution: false };
        prev.hintLevel = prev.hintLevel >= hints.length ? 0 : prev.hintLevel + 1;
        ui.taskFeedback[currentTask.id] = prev;
        var nextLabel = prev.hintLevel >= hints.length
          ? "Ukryj podpowiedzi"
          : "Podpowiedź " + (prev.hintLevel + 1) + "/" + hints.length;
        btnHint.innerHTML = icon("lightbulb", 14) + "<span>" + escapeHtml(nextLabel) + "</span>";
        updateFeedbackSlot();
      });
    }

    var btnSol = document.getElementById("btn-task-solution");
    if (btnSol) {
      btnSol.addEventListener("click", function () {
        var prev = ui.taskFeedback[currentTask.id] || { hintLevel: 0, showSolution: false };
        prev.showSolution = !prev.showSolution;
        ui.taskFeedback[currentTask.id] = prev;
        btnSol.innerHTML = icon("eye", 14) + "<span>" + (prev.showSolution ? "Ukryj rozwiązanie" : "Pokaż rozwiązanie") + "</span>";
        updateFeedbackSlot();
      });
    }

    var btnReset = document.getElementById("btn-task-reset");
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        openConfirmModal(
          "Zresetować edytor?",
          "Przywróci to kod startowy dla tego zadania i usunie zapisany szkic.",
          "Resetuj",
          function () {
            delete state.taskDrafts[currentTask.id];
            delete ui.taskFeedback[currentTask.id];
            saveState();
            renderTasks();
            showToast("Przywrócono kod startowy");
          }
        );
      });
    }
  }

  // ==========================================================================
  // View 5: Quizzes ("Quizy") — spaced repetition ("Tylko błędne")
  // ==========================================================================
  function rebuildQuizQueue() {
    var all = getQuizzesData();
    ui.quizQueue = all.filter(function (q) {
      if (ui.quizFilterCat !== "Wszystkie" && q.cat !== ui.quizFilterCat) return false;
      if (ui.quizFilterDiff !== "Wszystkie" && q.difficulty !== ui.quizFilterDiff) return false;
      if (ui.quizMode === "wrong") {
        var h = state.quizHistory[q.id];
        return Boolean(h && h.lastWrong);
      }
      return true;
    });
    ui.quizIndex = 0;
    ui.quizSelectedOpt = null;
    ui.quizSessionScore = { answered: 0, correct: 0 };
  }

  function selectQuizOption(optIdx) {
    if (ui.quizSelectedOpt !== null) return;
    var q = ui.quizQueue[ui.quizIndex];
    if (!q) return;

    ui.quizSelectedOpt = optIdx;
    var isRight = optIdx === q.ans;
    ui.quizSessionScore.answered += 1;
    if (isRight) ui.quizSessionScore.correct += 1;

    var prev = state.quizHistory[q.id] || { attempts: 0, correct: 0, lastWrong: false };
    state.quizHistory[q.id] = {
      attempts: prev.attempts + 1,
      correct: prev.correct + (isRight ? 1 : 0),
      lastWrong: !isRight
    };
    touchStudyDay();
    saveState();
    renderSidebar();
    renderQuizzes();
  }

  function nextQuizQuestion() {
    if (ui.quizSelectedOpt === null) return;
    ui.quizIndex += 1;
    ui.quizSelectedOpt = null;
    renderQuizzes();
  }

  function renderQuizzes() {
    var root = document.getElementById("view-quizzes");
    if (!root) return;

    var all = getQuizzesData();
    if (!all.length) {
      root.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' + icon("layers", 18) + '</div>' +
          '<h3>Brak pytań quizowych</h3>' +
          '<p>Nie udało się załadować pliku js/data-quizzes.js.</p>' +
        '</div>';
      return;
    }

    var wrongTotal = all.filter(function (q) {
      return Boolean(state.quizHistory[q.id] && state.quizHistory[q.id].lastWrong);
    }).length;

    var cats = ["Wszystkie", "HTML", "CSS", "SQL", "JS", "PHP"];
    var diffs = ["Wszystkie", "łatwe", "średnie", "trudne"];

    var modeChips =
      '<button type="button" class="chip' + (ui.quizMode === "all" ? " active" : "") + '" data-quiz-mode="all">' +
        '<span>Wszystkie pytania</span><span class="chip-count">' + all.length + '</span>' +
      '</button>' +
      '<button type="button" class="chip' + (ui.quizMode === "wrong" ? " active" : "") + '" data-quiz-mode="wrong">' +
        '<span>Tylko błędne</span><span class="chip-count">' + wrongTotal + '</span>' +
      '</button>';

    var catChips = cats.map(function (c) {
      return '<button type="button" class="chip' + (ui.quizFilterCat === c ? " active" : "") + '" data-quiz-cat="' + c + '">' + c + '</button>';
    }).join("");

    var diffChips = diffs.map(function (d) {
      return '<button type="button" class="chip' + (ui.quizFilterDiff === d ? " active" : "") + '" data-quiz-diff="' + d + '">' + d + '</button>';
    }).join("");

    var contentHtml = "";
    if (!ui.quizQueue.length) {
      contentHtml =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' + icon(ui.quizMode === "wrong" ? "check" : "layers", 18) + '</div>' +
          '<h3>' + (ui.quizMode === "wrong" ? "Brak błędnych pytań do powtórki" : "Brak pytań dla wybranych filtrów") + '</h3>' +
          '<p>' + (ui.quizMode === "wrong" ? "Świetna robota! Nie masz teraz żadnych niepoprawnie rozwiązanych pytań w tym zestawie." : "Zmień kategorię lub poziom trudności.") + '</p>' +
          '<button type="button" class="btn btn-primary" id="btn-quiz-show-all">Pokaż wszystkie pytania</button>' +
        '</div>';
    } else if (ui.quizIndex >= ui.quizQueue.length) {
      var ans = ui.quizSessionScore.answered;
      var cor = ui.quizSessionScore.correct;
      var pct = ans ? Math.round((cor / ans) * 100) : 0;
      contentHtml =
        '<div class="quiz-card" style="text-align:center;">' +
          '<div class="empty-state-icon" style="margin:0 auto 12px;">' + icon(pct >= TARGET_READINESS ? "award" : "refresh", 20) + '</div>' +
          '<h2>Zestaw ukończony: ' + pct + '%</h2>' +
          '<p class="subtitle" style="margin:8px auto 18px;">Poprawne odpowiedzi: <strong>' + cor + ' z ' + ans + '</strong>. ' +
            (pct >= TARGET_READINESS ? "Wynik powyżej progu zdawalności 75%." : "Włącz tryb Tylko błędne, aby utrwalić pomylone pytania.") +
          '</p>' +
          '<div class="flex items-center gap-2 justify-between flex-wrap" style="justify-content:center;">' +
            '<button type="button" class="btn btn-primary" id="btn-quiz-restart">' + icon("rotate", 14) + '<span>Powtórz ten zestaw</span></button>' +
            (wrongTotal > 0 ? '<button type="button" class="btn btn-secondary" id="btn-quiz-only-wrong">' + icon("refresh", 14) + '<span>Tylko błędne (' + wrongTotal + ')</span></button>' : "") +
          '</div>' +
        '</div>';
    } else {
      var q = ui.quizQueue[ui.quizIndex];
      var codeLang = String(q.cat || "html").toLowerCase();
      var codeBlock = q.code
        ? '<div class="code-block"><div class="code-block-header"><span class="code-lang">' + escapeHtml(codeLang) + '</span></div><pre><code>' + highlight(q.code, codeLang) + '</code></pre></div>'
        : "";

      var answered = ui.quizSelectedOpt !== null;
      var optionsHtml = (q.opts || []).map(function (opt, idx) {
        var cls = "quiz-option";
        if (answered) {
          if (idx === q.ans) cls += " is-correct";
          else if (idx === ui.quizSelectedOpt) cls += " is-wrong";
          else cls += " is-dimmed";
        }
        return (
          '<button type="button" class="' + cls + '" data-quiz-opt="' + idx + '"' + (answered ? " disabled" : "") + '>' +
            '<span class="quiz-option-key">' + (idx + 1) + '</span>' +
            '<span class="quiz-option-text">' + escapeHtml(opt) + '</span>' +
          '</button>'
        );
      }).join("");

      var expHtml = answered
        ? (
          '<div class="callout quiz-explanation ' + (ui.quizSelectedOpt === q.ans ? "callout-success" : "callout-danger") + '">' +
            '<span class="callout-icon">' + icon(ui.quizSelectedOpt === q.ans ? "check" : "alert", 17) + '</span>' +
            '<div class="callout-body">' +
              '<div class="callout-title">' + (ui.quizSelectedOpt === q.ans ? "Poprawna odpowiedź" : "Niepoprawna odpowiedź") + '</div>' +
              '<div>' + escapeHtml(q.exp || "") + '</div>' +
            '</div>' +
          '</div>'
        )
        : "";

      var progressPct = Math.round(((ui.quizIndex + (answered ? 1 : 0)) / ui.quizQueue.length) * 100);
      var qHistory = state.quizHistory[q.id];

      contentHtml =
        '<div class="quiz-progress-row">' +
          '<span>Pytanie ' + (ui.quizIndex + 1) + ' z ' + ui.quizQueue.length + '</span>' +
          '<span>Wynik sesji: ' + ui.quizSessionScore.correct + '/' + ui.quizSessionScore.answered + '</span>' +
        '</div>' +
        '<div class="progress-track mb-4"><div class="progress-fill" style="width:' + progressPct + '%"></div></div>' +
        '<div class="quiz-card">' +
          '<div class="quiz-meta">' +
            '<div class="quiz-meta-left">' +
              '<span class="badge badge-code badge-accent">' + escapeHtml(q.cat) + '</span>' +
              '<span class="badge">' + escapeHtml(q.difficulty) + '</span>' +
              (qHistory && qHistory.lastWrong ? '<span class="badge badge-warning">Do poprawy</span>' : "") +
            '</div>' +
            '<span class="text-xs text-muted">ID #' + escapeHtml(q.id) + '</span>' +
          '</div>' +
          '<div class="quiz-question">' + escapeHtml(q.q) + '</div>' +
          codeBlock +
          '<div class="quiz-options">' + optionsHtml + '</div>' +
          expHtml +
          '<div class="quiz-footer">' +
            '<span class="kbd-hint">Skróty: <kbd>1</kbd>–<kbd>4</kbd> wybór, <kbd>Enter</kbd> dalej</span>' +
            '<button type="button" class="btn btn-primary" id="btn-quiz-next"' + (!answered ? " disabled" : "") + '>' +
              '<span>' + (ui.quizIndex === ui.quizQueue.length - 1 ? "Pokaż wynik" : "Następne pytanie") + '</span>' +
              icon("arrowRight", 14) +
            '</button>' +
          '</div>' +
        '</div>';
    }

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Aktywne przypominanie</div>' +
          '<h1>Quizy powtórkowe</h1>' +
          '<p class="view-subtitle">Każda odpowiedź zapisuje się w historii. Tryb „Tylko błędne” automatycznie buduje kolejkę pytań do powtórki.</p>' +
        '</div>' +
      '</div>' +
      '<div class="quiz-shell">' +
        '<div class="filter-bar">' +
          '<div class="chip-group">' + modeChips + '</div>' +
          '<div class="chip-group">' + diffChips + '</div>' +
        '</div>' +
        '<div class="chip-group mb-4">' + catChips + '</div>' +
        contentHtml +
      '</div>';

    root.querySelectorAll("[data-quiz-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.quizMode = btn.getAttribute("data-quiz-mode");
        rebuildQuizQueue();
        renderQuizzes();
      });
    });

    root.querySelectorAll("[data-quiz-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.quizFilterCat = btn.getAttribute("data-quiz-cat");
        rebuildQuizQueue();
        renderQuizzes();
      });
    });

    root.querySelectorAll("[data-quiz-diff]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.quizFilterDiff = btn.getAttribute("data-quiz-diff");
        rebuildQuizQueue();
        renderQuizzes();
      });
    });

    root.querySelectorAll("[data-quiz-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectQuizOption(Number(btn.getAttribute("data-quiz-opt")));
      });
    });

    var btnNext = document.getElementById("btn-quiz-next");
    if (btnNext) btnNext.addEventListener("click", nextQuizQuestion);

    var btnShowAll = document.getElementById("btn-quiz-show-all");
    if (btnShowAll) {
      btnShowAll.addEventListener("click", function () {
        ui.quizMode = "all";
        ui.quizFilterCat = "Wszystkie";
        ui.quizFilterDiff = "Wszystkie";
        rebuildQuizQueue();
        renderQuizzes();
      });
    }

    var btnRestart = document.getElementById("btn-quiz-restart");
    if (btnRestart) {
      btnRestart.addEventListener("click", function () {
        rebuildQuizQueue();
        renderQuizzes();
      });
    }

    var btnOnlyWrong = document.getElementById("btn-quiz-only-wrong");
    if (btnOnlyWrong) {
      btnOnlyWrong.addEventListener("click", function () {
        ui.quizMode = "wrong";
        ui.quizFilterCat = "Wszystkie";
        ui.quizFilterDiff = "Wszystkie";
        rebuildQuizQueue();
        renderQuizzes();
      });
    }
  }

  // ==========================================================================
  // View 6: Exam ("Egzamin próbny") — 150-min Timer + CKE Checklist + XAMPP
  // ==========================================================================
  function updateTimerDisplayDom() {
    var display = document.getElementById("exam-timer-display");
    if (!display) return;
    var rem = getCurrentExamRemainingSec();
    display.textContent = formatTimer(rem);
    display.classList.toggle("is-warning", rem <= 1800 && rem > 600);
    display.classList.toggle("is-danger", rem <= 600);

    var bar = document.getElementById("exam-timer-bar");
    if (bar) {
      var elapsedPct = Math.min(100, Math.round(((EXAM_DURATION_SEC - rem) / EXAM_DURATION_SEC) * 100));
      bar.style.width = elapsedPct + "%";
    }

    if (rem <= 0 && state.examTimer.running) {
      state.examTimer.running = false;
      state.examTimer.remainingSec = 0;
      state.examTimer.startedAt = null;
      saveState();
      syncExamInterval();
      showToast("Czas egzaminu (150 minut) dobiegł końca!", "warning");
      if (ui.view === "exam") renderExam();
    }
  }

  function syncExamInterval() {
    if (examIntervalId) {
      window.clearInterval(examIntervalId);
      examIntervalId = null;
    }
    if (state.examTimer.running) {
      examIntervalId = window.setInterval(updateTimerDisplayDom, 1000);
    }
  }

  function renderExam() {
    var root = document.getElementById("view-exam");
    if (!root) return;

    var rem = getCurrentExamRemainingSec();
    var elapsedPct = Math.min(100, Math.round(((EXAM_DURATION_SEC - rem) / EXAM_DURATION_SEC) * 100));
    var timerCls = rem <= 600 ? "is-danger" : rem <= 1800 ? "is-warning" : "";

    var doneCount = CHECKLIST_ITEMS.filter(function (c) { return Boolean(state.checklist[c.id]); }).length;
    var checkRows = CHECKLIST_ITEMS.map(function (c) {
      var checked = Boolean(state.checklist[c.id]);
      return (
        '<label class="check-row' + (checked ? " is-checked" : "") + '">' +
          '<input type="checkbox" data-check-item="' + escapeHtml(c.id) + '"' + (checked ? " checked" : "") + '>' +
          '<div class="check-row-body">' +
            '<div class="check-row-title">' + escapeHtml(c.title) + '</div>' +
            '<div class="check-row-desc">' + escapeHtml(c.desc) + '</div>' +
          '</div>' +
        '</label>'
      );
    }).join("");

    var stepsHtml = XAMPP_STEPS.map(function (s, idx) {
      return (
        '<div class="exam-step">' +
          '<span class="exam-step-num">' + (idx + 1) + '</span>' +
          '<div>' + escapeHtml(s) + '</div>' +
        '</div>'
      );
    }).join("");

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Warunki arkusza CKE · 150 minut</div>' +
          '<h1>Egzamin próbny</h1>' +
          '<p class="view-subtitle">Stoper zapisuje stan w przeglądarce — możesz bezpiecznie odświeżyć stronę. Poniżej checklista oddawania plików oraz szybki poradnik XAMPP.</p>' +
        '</div>' +
      '</div>' +

      '<div class="exam-grid">' +
        '<div class="flex-col gap-4">' +
          '<div class="card timer-card">' +
            '<div class="card-header" style="margin-bottom:0;">' +
              '<div>' +
                '<div class="card-title">Stoper egzaminacyjny</div>' +
                '<div class="card-desc">150 minut czasu rzeczywistego (przetrwa odświeżenie karty)</div>' +
              '</div>' +
              '<span class="badge ' + (state.examTimer.running ? "badge-accent" : "") + '">' +
                (state.examTimer.running ? "W toku" : rem === 0 ? "Koniec" : "Wstrzymany") +
              '</span>' +
            '</div>' +
            '<div id="exam-timer-display" class="timer-display ' + timerCls + '">' + formatTimer(rem) + '</div>' +
            '<div class="progress-track"><div id="exam-timer-bar" class="progress-fill" style="width:' + elapsedPct + '%"></div></div>' +
            '<div class="timer-controls">' +
              '<button type="button" class="btn btn-primary" id="btn-timer-toggle">' +
                icon(state.examTimer.running ? "clock" : "play", 15) +
                '<span>' + (state.examTimer.running ? "Pauza" : rem === 0 ? "Zakończono" : "Start") + '</span>' +
              '</button>' +
              '<button type="button" class="btn btn-secondary" id="btn-timer-reset">' +
                icon("rotate", 15) + '<span>Resetuj do 150:00</span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header">' +
              '<div>' +
                '<div class="card-title" style="display:flex;align-items:center;gap:7px;">' + icon("server", 15) + '<span>XAMPP krok po kroku</span></div>' +
                '<div class="card-desc">Uruchomienie środowiska i bazy przed częścią PHP/SQL</div>' +
              '</div>' +
            '</div>' +
            '<div class="exam-steps">' + stepsHtml + '</div>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<div>' +
              '<div class="card-title" style="display:flex;align-items:center;gap:7px;">' + icon("checkSquare", 15) + '<span>Ostatnie 10 minut — Checklista CKE</span></div>' +
              '<div class="card-desc">Odhacz przed oddaniem stanowiska egzaminatorowi</div>' +
            '</div>' +
            '<span class="badge ' + (doneCount === CHECKLIST_ITEMS.length ? "badge-success" : "badge-accent") + '">' + doneCount + '/' + CHECKLIST_ITEMS.length + '</span>' +
          '</div>' +
          '<div class="checklist-group">' + checkRows + '</div>' +
          '<div class="mt-4 flex justify-between items-center flex-wrap gap-2">' +
            '<span class="text-xs text-muted">Checklista odpowiada za 10% gotowości.</span>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btn-clear-checklist">Odznacz wszystkie</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var btnToggle = document.getElementById("btn-timer-toggle");
    if (btnToggle) {
      btnToggle.addEventListener("click", function () {
        if (state.examTimer.running) {
          state.examTimer.remainingSec = getCurrentExamRemainingSec();
          state.examTimer.running = false;
          state.examTimer.startedAt = null;
        } else {
          var currentRem = getCurrentExamRemainingSec();
          if (currentRem <= 0) {
            currentRem = EXAM_DURATION_SEC;
          }
          state.examTimer.remainingSec = currentRem;
          state.examTimer.running = true;
          state.examTimer.startedAt = Date.now();
          touchStudyDay();
        }
        saveState();
        syncExamInterval();
        renderExam();
      });
    }

    var btnReset = document.getElementById("btn-timer-reset");
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        state.examTimer = { remainingSec: EXAM_DURATION_SEC, running: false, startedAt: null };
        saveState();
        syncExamInterval();
        renderExam();
        showToast("Zresetowano stoper do 150 minut");
      });
    }

    root.querySelectorAll("[data-check-item]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var id = cb.getAttribute("data-check-item");
        if (cb.checked) {
          state.checklist[id] = true;
          touchStudyDay();
        } else {
          delete state.checklist[id];
        }
        saveState();
        renderSidebar();
        renderExam();
      });
    });

    var btnClear = document.getElementById("btn-clear-checklist");
    if (btnClear) {
      btnClear.addEventListener("click", function () {
        state.checklist = {};
        saveState();
        renderSidebar();
        renderExam();
      });
    }
  }

  // ==========================================================================
  // View 7: Cheatsheet ("Ściąga")
  // ==========================================================================
  function renderCheatsheet() {
    var root = document.getElementById("view-cheatsheet");
    if (!root) return;

    var cardsHtml = CHEATSHEET_CARDS.map(function (c) {
      return (
        '<article class="cheatsheet-card">' +
          '<div class="cheatsheet-card-head">' +
            '<div class="cheatsheet-card-title">' + icon(c.icon, 15) + '<span>' + escapeHtml(c.title) + '</span></div>' +
            '<button type="button" class="code-copy-btn" data-copy-cs="' + escapeHtml(c.id) + '">' +
              icon("copy", 12) + '<span>Kopiuj</span>' +
            '</button>' +
          '</div>' +
          '<div class="cheatsheet-card-body">' +
            '<p class="cheatsheet-note">' + escapeHtml(c.note) + '</p>' +
            '<div class="code-block">' +
              '<pre><code>' + highlight(c.code, c.lang) + '</code></pre>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Szybki dostęp przed egzaminem</div>' +
          '<h1>Ściąga referencyjna</h1>' +
          '<p class="view-subtitle">Najważniejsze szablony HTML5, CSS3, 5 wzorców SQL, JavaScript DOM oraz PHP + MySQLi gotowe do skopiowania jednym kliknięciem.</p>' +
        '</div>' +
      '</div>' +
      '<div class="cheatsheet-grid">' + cardsHtml + '</div>';

    root.querySelectorAll("[data-copy-cs]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-copy-cs");
        var found = CHEATSHEET_CARDS.find(function (c) { return c.id === id; });
        if (found) copyToClipboard(found.code, btn);
      });
    });
  }

  // ==========================================================================
  // View 8: Notes & Backup ("Notatki i kopia")
  // ==========================================================================
  function renderNotes() {
    var root = document.getElementById("view-notes");
    if (!root) return;

    var cardsHtml = NOTE_MODULES.map(function (m) {
      var val = state.notes[m.id] || "";
      return (
        '<div class="note-card">' +
          '<div class="note-card-head">' +
            '<div class="note-card-title">' + icon(m.icon, 15) + '<span>' + escapeHtml(m.label) + '</span></div>' +
            '<span class="note-saved" id="note-status-' + escapeHtml(m.id) + '">' + (val ? "Zapisano" : "Brak notatek") + '</span>' +
          '</div>' +
          '<textarea class="note-textarea" data-note-module="' + escapeHtml(m.id) + '" placeholder="Zapisz własne wnioski, pułapki lub fragmenty do zapamiętania...">' + escapeHtml(val) + '</textarea>' +
        '</div>'
      );
    }).join("");

    var readiness = computeReadiness();

    root.innerHTML =
      '<div class="view-header">' +
        '<div class="view-header-copy">' +
          '<div class="view-eyebrow">Pamięć lokalna · inf03_studio_v2</div>' +
          '<h1>Notatki i kopia zapasowa</h1>' +
          '<p class="view-subtitle">Notatki zapisują się automatycznie podczas pisania. Regularnie eksportuj kopię JSON, aby nigdy nie stracić postępów.</p>' +
        '</div>' +
      '</div>' +

      '<div class="notes-grid">' + cardsHtml + '</div>' +

      '<div class="card backup-panel">' +
        '<div>' +
          '<div class="card-title">Zarządzanie postępami</div>' +
          '<div class="card-desc">Gotowość: <strong>' + readiness.score + '%</strong> · Lekcje: ' + readiness.lessons.done + '/' + readiness.lessons.total + ' · Zadania: ' + readiness.tasks.done + '/' + readiness.tasks.total + ' · Szkice kodu: ' + Object.keys(state.taskDrafts).length + '</div>' +
        '</div>' +
        '<div class="backup-actions">' +
          '<button type="button" class="btn btn-primary" id="btn-export-json">' + icon("download", 14) + '<span>Eksportuj postęp (JSON)</span></button>' +
          '<button type="button" class="btn btn-secondary" id="btn-import-json">' + icon("upload", 14) + '<span>Importuj postęp (JSON)</span></button>' +
          '<button type="button" class="btn btn-danger" id="btn-reset-all">' + icon("trash", 14) + '<span>Resetuj wszystkie dane</span></button>' +
        '</div>' +
      '</div>';

    root.querySelectorAll("[data-note-module]").forEach(function (ta) {
      ta.addEventListener("input", function () {
        var modId = ta.getAttribute("data-note-module");
        var statusEl = document.getElementById("note-status-" + modId);
        if (statusEl) statusEl.textContent = "Zapisywanie...";
        if (noteSaveTimers[modId]) window.clearTimeout(noteSaveTimers[modId]);
        noteSaveTimers[modId] = window.setTimeout(function () {
          state.notes[modId] = ta.value;
          if (ta.value.trim()) touchStudyDay();
          saveState();
          if (statusEl) statusEl.textContent = ta.value.trim() ? "Zapisano" : "Brak notatek";
        }, 280);
      });
      ta.addEventListener("blur", function () {
        var modId = ta.getAttribute("data-note-module");
        var statusEl = document.getElementById("note-status-" + modId);
        if (noteSaveTimers[modId]) {
          window.clearTimeout(noteSaveTimers[modId]);
          delete noteSaveTimers[modId];
        }
        state.notes[modId] = ta.value;
        if (ta.value.trim()) touchStudyDay();
        saveState();
        if (statusEl) statusEl.textContent = ta.value.trim() ? "Zapisano" : "Brak notatek";
      });
    });

    var bExp = document.getElementById("btn-export-json");
    var bImp = document.getElementById("btn-import-json");
    var bRes = document.getElementById("btn-reset-all");
    if (bExp) bExp.addEventListener("click", exportProgressJson);
    if (bImp) bImp.addEventListener("click", triggerImportJson);
    if (bRes) bRes.addEventListener("click", confirmResetProgress);
  }

  // ==========================================================================
  // Global Event Wiring & Initialization
  // ==========================================================================
  function bindGlobalEvents() {
    document.addEventListener("click", function (e) {
      var navBtn = e.target.closest("[data-nav-view]");
      if (navBtn) {
        navigateTo(navBtn.getAttribute("data-nav-view"));
        return;
      }
      if (e.target.closest("#btn-sidebar-export")) {
        exportProgressJson();
        return;
      }
      if (e.target.closest("#btn-sidebar-import")) {
        triggerImportJson();
        return;
      }
    });

    var themeBtn = document.getElementById("theme-toggle");
    var themeBtnMobile = document.getElementById("theme-toggle-mobile");
    if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
    if (themeBtnMobile) themeBtnMobile.addEventListener("click", toggleTheme);

    var menuToggle = document.getElementById("menu-toggle");
    var backdrop = document.getElementById("sidebar-backdrop");
    if (menuToggle) {
      menuToggle.addEventListener("click", function () {
        var sidebar = document.getElementById("sidebar");
        setSidebarOpen(!(sidebar && sidebar.classList.contains("open")));
      });
    }
    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setSidebarOpen(false);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        var modal = document.getElementById("app-confirm-modal");
        if (modal) modal.remove();
        return;
      }

      if (ui.view !== "quizzes") return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (e.key >= "1" && e.key <= "4" && ui.quizSelectedOpt === null) {
        var idx = Number(e.key) - 1;
        var currentQ = ui.quizQueue[ui.quizIndex];
        if (currentQ && currentQ.opts && idx < currentQ.opts.length) {
          e.preventDefault();
          selectQuizOption(idx);
        }
      } else if (e.key === "Enter" && ui.quizSelectedOpt !== null && ui.quizIndex < ui.quizQueue.length) {
        e.preventDefault();
        nextQuizQuestion();
      }
    });
  }

  function init() {
    applyTheme();
    bindGlobalEvents();
    rebuildQuizQueue();
    renderSidebar();
    renderCurrentView();
    syncExamInterval();
    if (state.examTimer.running) {
      updateTimerDisplayDom();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
