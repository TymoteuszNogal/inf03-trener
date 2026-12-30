window.INF03_LESSONS = [
  {
    id: 'html',
    title: 'HTML5 i semantyka',
    icon: 'code',
    days: 'Dni 1–2',
    summary: 'Szkielet dokumentu, znaczniki semantyczne, tabele, formularze, odnośniki i obrazki zgodnie z kluczami CKE.',
    lessons: [
      {
        id: 'html-skeleton',
        title: 'Szkielet HTML5 i semantyka strony',
        duration: '20 min',
        lang: 'html',
        theoryHtml: '<p>Każdy arkusz INF.03 zaczyna się od poprawnego szkieletu HTML5. Punkty wpadają za deklarację <code>&lt;!DOCTYPE html&gt;</code>, język <code>lang="pl"</code>, kodowanie <code>UTF-8</code>, tytuł w <code>&lt;title&gt;</code> oraz dokładne podpięcie arkusza stylów przez <code>&lt;link rel="stylesheet" href="styl.css"&gt;</code>.</p>' +
          '<p>Bloki strony buduj ze znaczników semantycznych zamiast samych <code>&lt;div&gt;</code>:</p>' +
          '<ul>' +
          '<li><code>&lt;header&gt;</code> — baner lub nagłówek strony.</li>' +
          '<li><code>&lt;nav&gt;</code> — menu nawigacyjne z odnośnikami.</li>' +
          '<li><code>&lt;main&gt;</code> — główna zawartość strony (raz na dokument).</li>' +
          '<li><code>&lt;section&gt;</code> — wyodrębniony blok tematyczny.</li>' +
          '<li><code>&lt;aside&gt;</code> — panel boczny.</li>' +
          '<li><code>&lt;footer&gt;</code> — stopka (często tekst „Stronę wykonał:” + PESEL).</li>' +
          '</ul>',
        ckeTip: 'Mapuj schemat bloków z arkusza 1:1 na header, nav, main/section, aside i footer. Nazwę pliku CSS (np. styl.css, style.css lub styl1.css) i dokładną treść title zawsze przepisuj z treści zadania.',
        code: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>Gry towarzyskie</title>
  <link rel="stylesheet" href="styl.css">
</head>
<body>
  <header>
    <h1>Klub Gier Towarzyskich</h1>
  </header>
  <nav>
    <a href="index.html">Strona główna</a>
    <a href="gry.html">Lista gier</a>
  </nav>
  <main>
    <section>
      <h2>Polecane tytuły</h2>
    </section>
    <aside>
      <h3>Godziny otwarcia</h3>
    </aside>
  </main>
  <footer>
    <p>Stronę wykonał: 00000000000</p>
  </footer>
</body>
</html>`,
        traps: [
          'Brak atrybutu lang="pl" na znaczniku html.',
          'Literówka w href arkusza stylów (np. style.css zamiast styl.css).',
          'Brak meta charset="UTF-8" — polskie znaki zamieniają się w krzaki.'
        ]
      },
      {
        id: 'html-tables-links-images',
        title: 'Tabele, odnośniki i obrazki',
        duration: '20 min',
        lang: 'html',
        theoryHtml: '<p>Tabele wyświetlają dane statyczne albo wyniki zapytań SQL. Zachowuj hierarchię: <code>&lt;table&gt;</code>, wiersz <code>&lt;tr&gt;</code>, nagłówek <code>&lt;th&gt;</code>, komórka <code>&lt;td&gt;</code>. Komórki łączysz przez <code>colspan</code> (w poziomie) oraz <code>rowspan</code> (w pionie).</p>' +
          '<p>W odnośnikach <code>&lt;a&gt;</code> otwarcie w nowej karcie wymaga <code>target="_blank"</code>. Każdy obrazek <code>&lt;img&gt;</code> musi mieć dwa atrybuty: <code>src</code> (dokładna nazwa pliku z rozszerzeniem) i <code>alt</code> (opis alternatywny).</p>',
        ckeTip: 'W tabelach z danymi z bazy policz kolumny opisane w arkuszu — każdy wiersz tr musi mieć dokładnie tyle samo komórek th/td. Jeśli treść wymaga otwarcia linku w nowej karcie, punkt zależy wprost od target="_blank".',
        code: `<table>
  <tr>
    <th>Nazwa gry</th>
    <th>Czas (min)</th>
  </tr>
  <tr>
    <td>Catan</td>
    <td>75</td>
  </tr>
  <tr>
    <td colspan="2">Łącznie w katalogu: 1 pozycja</td>
  </tr>
</table>

<p>
  <a href="https://cke.gov.pl" target="_blank">Arkusz w nowej karcie</a>
</p>

<img src="plansza.png" alt="Plansza do gry towarzyskiej">`,
        traps: [
          'Brak atrybutu alt w znaczniku img — najczęstsza strata prostego punktu.',
          'Niezgodna wielkość liter lub rozszerzenie w src (np. .jpg zamiast .png).',
          'Mylenie colspan (łączenie kolumn w wierszu) z rowspan (łączenie wierszy w kolumnie).'
        ]
      },
      {
        id: 'html-forms',
        title: 'Formularze: input, select i label',
        duration: '25 min',
        lang: 'html',
        theoryHtml: '<p>Kontrolki dla PHP zamykaj w <code>&lt;form method="post" action="index.php"&gt;</code>. PHP czyta pola po atrybucie <code>name</code> (tablica <code>$_POST</code>), a JavaScript zwykle pobiera je po atrybucie <code>id</code>.</p>' +
          '<ul>' +
          '<li><code>&lt;label for="id_pola"&gt;</code> — etykieta powiązana z kontrolką.</li>' +
          '<li><code>&lt;input&gt;</code> — typy <code>text</code>, <code>number</code>, <code>password</code>, <code>checkbox</code>, <code>radio</code>.</li>' +
          '<li><code>&lt;select&gt;</code> z elementami <code>&lt;option value="..."&gt;</code> — lista rozwijana.</li>' +
          '<li><code>&lt;button type="submit"&gt;</code> dla PHP lub <code>&lt;button type="button" onclick="..."&gt;</code> dla JS.</li>' +
          '</ul>',
        ckeTip: 'W zadaniu JS używaj button type="button", aby kliknięcie nie przeładowywało strony i nie czyściło wyniku. W zadaniu PHP sprawdź, czy każde pole ma dokładnie taki sam atrybut name, jaki później wpisujesz w $_POST[\'...\'].',
        code: `<form action="rezerwacja.php" method="post">
  <label for="imie">Imię:</label>
  <input type="text" id="imie" name="imie" required>

  <label for="liczba">Liczba graczy:</label>
  <input type="number" id="liczba" name="liczba" min="2" max="8">

  <label for="gra">Wybierz grę:</label>
  <select id="gra" name="gra">
    <option value="catan">Catan</option>
    <option value="uno">UNO</option>
  </select>

  <button type="submit">Zarezerwuj stolik</button>
</form>`,
        traps: [
          'Brak atrybutu name w input lub select — wtedy $_POST w PHP jest pusty.',
          'Zwykły button bez type="button" w formularzu JS — strona przeładowuje się i kasuje wynik.',
          'Niezgodność wartości for w label z id odpowiedniego pola.'
        ]
      }
    ]
  },
  {
    id: 'css',
    title: 'CSS3 i układ bloków',
    icon: 'palette',
    days: 'Dzień 3',
    summary: 'Selektory znaczników, klas i #id, Flexbox i float, model pudełkowy oraz właściwości sprawdzane w kluczach CKE.',
    lessons: [
      {
        id: 'css-selectors',
        title: 'Selektory: znacznik vs klasa vs #id',
        duration: '15 min',
        lang: 'css',
        theoryHtml: '<p>CKE ocenia nie tylko wygląd w przeglądarce, ale często też użycie właściwego selektora:</p>' +
          '<ul>' +
          '<li><strong>Selektor znacznika</strong> (<code>table</code>, <code>p</code>, <code>header</code>) — obejmuje wszystkie elementy danego typu.</li>' +
          '<li><strong>Selektor klasy</strong> (<code>.karta</code>) — zaczyna się od kropki, wielokrotnego użytku.</li>' +
          '<li><strong>Selektor identyfikatora</strong> (<code>#panel</code>) — zaczyna się od <code>#</code>, unikalny dla jednego elementu.</li>' +
          '<li><strong>Selektor potomka</strong> (<code>nav a</code>, <code>table td</code>) — stylowanie elementów zagnieżdżonych.</li>' +
          '</ul>',
        ckeTip: 'Gdy arkusz mówi „Dla znacznika tabeli” albo „Dla obrazów”, pisz selektor znacznika (table, img), a nie własną klasę (.tabela). Reguły wspólne dla dwóch bloków (np. header, footer) łącz przecinkiem.',
        code: `body {
  font-family: Arial, sans-serif;
  margin: 0;
  background-color: #f4f4f5;
}

header, footer {
  background-color: #1f2937;
  color: #ffffff;
  text-align: center;
  padding: 16px;
}

#panel-boczny {
  width: 25%;
  background-color: #e4e4e7;
}

.karta {
  background-color: #ffffff;
  padding: 12px;
}`,
        traps: [
          'Zastępowanie selektora znacznika (np. table, p) wymyśloną klasą.',
          'Mylenie kropki (.) dla klasy z hashem (#) dla identyfikatora.',
          'Brak średnika na końcu linii — przeglądarka ignoruje kolejną deklarację.'
        ]
      },
      {
        id: 'css-layout',
        title: 'Układ bloków: Flexbox, float i model pudełkowy',
        duration: '25 min',
        lang: 'css',
        theoryHtml: '<p>Model pudełkowy składa się z treści, odstępu wewnętrznego (<code>padding</code>), obramowania (<code>border</code>) i marginesu zewnętrznego (<code>margin</code>). Dodaj na początku pliku <code>* { box-sizing: border-box; }</code>, aby <code>padding</code> i <code>border</code> nie powiększały szerokości kolumn ponad 100%.</p>' +
          '<ul>' +
          '<li><strong>Flexbox</strong> (najbezpieczniejszy): ustaw <code>display: flex;</code> na rodzicu (np. <code>main</code>), a dzieciom podaj szerokości procentowe.</li>' +
          '<li><strong>Float</strong> (starszy styl CKE): daj <code>float: left;</code> na kolumnach, a na stopce obowiązkowo <code>clear: both;</code>.</li>' +
          '</ul>',
        ckeTip: 'Jeśli dwa lub trzy bloki mają stać obok siebie, a stopka pod nimi, Flexbox na rodzicu eliminuje problem nachodzącej stopki. Zawsze sprawdzaj na końcu, czy suma szerokości kolumn wynosi dokładnie 100%.',
        code: `* {
  box-sizing: border-box;
}

main {
  display: flex;
  flex-direction: row;
}

aside {
  width: 30%;
  padding: 16px;
}

section {
  width: 70%;
  padding: 16px;
}

/* Klasyczna alternatywa z float: */
.lewy { float: left; width: 30%; }
.prawy { float: left; width: 70%; }
footer { clear: both; }`,
        traps: [
          'Brak clear: both na stopce przy układzie na float.',
          'Kolumny 30% + 70% + padding bez box-sizing: border-box spadają pod siebie.',
          'Wpisanie display: flex na kolumnach zamiast na ich kontenerze rodzicu.'
        ]
      },
      {
        id: 'css-details',
        title: 'Tabele, box-shadow, zaokrąglenia i :hover / :active',
        duration: '20 min',
        lang: 'css',
        theoryHtml: '<p>Najczęściej sprawdzane detale CSS3 w kluczach INF.03 (w tym INF.03-07-26.06-SG):</p>' +
          '<ul>' +
          '<li><code>border-collapse: collapse;</code> — łączy podwójne linie obramowania tabeli w pojedynczą ramkę.</li>' +
          '<li><code>box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);</code> — cień pod blokiem, kartą lub przyciskiem.</li>' +
          '<li><code>border-radius: 8px;</code> — zaokrąglone rogi.</li>' +
          '<li><code>cursor: pointer;</code> — kursor łapki na elementach klikalnych.</li>' +
          '<li><code>:hover</code> — stan po najechaniu myszą; <code>:active</code> — stan w momencie przytrzymania kliknięcia.</li>' +
          '</ul>',
        ckeTip: 'Sformułowanie „obramowanie pojedynczą linią” oznacza border-collapse: collapse na znaczniku table oraz border na th, td. Z kolei „efekt w chwili kliknięcia” lub „gdy przycisk jest wciśnięty” to pseudoklasa :active (nie :hover!).',
        code: `table {
  border-collapse: collapse;
  width: 80%;
  margin: 20px auto;
}

th, td {
  border: 1px solid #3f3f46;
  padding: 8px 12px;
}

button {
  background-color: #1d4ed8;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}

button:hover {
  background-color: #1e40af;
}

button:active {
  transform: scale(0.97);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
}`,
        traps: [
          'Wpisanie border-collapse: collapse na td lub tr zamiast na table.',
          'Spacja przed dwukropkiem w button :active zamiast button:active.',
          'Pomylenie pseudoklasy :hover (najechanie) z :active (kliknięcie).'
        ]
      }
    ]
  },
  {
    id: 'sql',
    title: 'XAMPP, phpMyAdmin i SQL',
    icon: 'database',
    days: 'Dni 4–6',
    summary: 'Uruchamianie XAMPP, baza utf8_polish_ci, poprawne zrzuty ekranu oraz kluczowe wzorce SQL z INF.03-07-26.06-SG.',
    lessons: [
      {
        id: 'sql-xampp',
        title: 'XAMPP, phpMyAdmin, import i zrzuty ekranu',
        duration: '20 min',
        lang: 'sql',
        theoryHtml: '<p>W panelu XAMPP uruchom <strong>Apache</strong> (obsługa PHP) oraz <strong>MySQL</strong> (baza danych). Pliki strony umieść w <code>C:\\xampp\\htdocs\\PESEL</code> i testuj wyłącznie pod adresem <code>http://localhost/PESEL</code>.</p>' +
          '<p>W <code>http://localhost/phpmyadmin</code> utwórz nową bazę danych o dokładnej nazwie z arkusza i ustaw metodę porównywania napisów <strong>utf8_polish_ci</strong> (polskie znaki i sortowanie). Następnie w zakładce <strong>Import</strong> wgraj dostarczony plik <code>.sql</code>.</p>' +
          '<p>Zrzuty ekranu (<code>import.png</code>, <code>kw1.png</code>–<code>kw4.png</code>) wykonuj dla <strong>całego ekranu z widocznym paskiem zadań</strong> systemu.</p>',
        ckeTip: 'Każde przetestowane zapytanie wklejaj od razu do pliku kwerendy.txt z numeracją kw1, kw2, kw3, kw4. Zrzut bez paska zadań albo sam wycinek tabeli potrafi wyzerować punkt za całą kwerendę.',
        code: `-- Struktura pliku kwerendy.txt (baza gryTowarzyskie)
-- Utworzenie bazy w phpMyAdmin: kodowanie utf8_polish_ci

-- kw1:
SELECT nazwa, maxGraczy FROM gry WHERE maxGraczy > 4;

-- kw2:
SELECT COUNT(*) AS \`Liczba gier\` FROM gry;`,
        traps: [
          'Utworzenie bazy z domyślnym kodowaniem zamiast utf8_polish_ci.',
          'Otwieranie pliku .php przez file:// zamiast przez http://localhost/...',
          'Wycięcie okna przeglądarki na zrzucie kw1.png bez paska zadań.'
        ]
      },
      {
        id: 'sql-select-agg',
        title: 'SELECT, WHERE, agregacje, aliasy i LIKE',
        duration: '25 min',
        lang: 'sql',
        theoryHtml: '<p>Praktyczne klocki, z których złożysz większość zapytań INF.03:</p>' +
          '<ul>' +
          '<li><code>SELECT kol1, kol2 FROM tabela WHERE warunek;</code> — wybór kolumn i filtr wierszy.</li>' +
          '<li>Agregacje: <code>AVG(kol)</code> (średnia), <code>COUNT(*)</code> (liczba), <code>MAX(kol)</code> (maksimum), <code>MIN(kol)</code> (minimum), <code>SUM(kol)</code> (suma).</li>' +
          '<li>Alias kolumny: gdy zawiera spacje lub polskie znaki, zapisuj go w backtickach: <code>AS `Średni czas`</code>.</li>' +
          '<li><code>LIKE \'%karty%\'</code> — wyszukuje wiersze zawierające słowo „karty” w dowolnym miejscu tekstu.</li>' +
          '</ul>',
        ckeTip: 'Tłumacz polecenia dosłownie: „ile gier” = COUNT(*), „średni czas” = AVG(czasRozgrywki), „potrzebne są karty” = LIKE \'%karty%\'. Zawsze sprawdzaj w tabeli w phpMyAdmin, czy nazwa kolumny jest pisana camelCase (np. czasRozgrywki) czy z podkreśleniem.',
        code: `-- Prosty SELECT z warunkiem (baza gryTowarzyskie)
SELECT nazwa, maxGraczy FROM gry WHERE maxGraczy > 4;

-- Agregacja i alias z backtickami (INF.03-07-26.06-SG)
SELECT AVG(czasRozgrywki) AS \`Średni czas\`
FROM gry
WHERE minGraczy = 2 AND maxGraczy = 2;

-- Wyszukiwanie fragmentu tekstu LIKE (INF.03-07-26.06-SG)
SELECT nazwa, czasRozgrywki, potrzebne
FROM gry
WHERE potrzebne LIKE '%karty%' AND maxGraczy < 4;`,
        traps: [
          'Zapis LIKE \'karty\' bez znaków % — nie znajdzie tekstu typu „talia, karty”.',
          'Brak backticków przy aliasie ze spacją lub polskim znakiem.',
          'Użycie WHERE zamiast HAVING do filtrowania wyniku agregacji po GROUP BY.'
        ]
      },
      {
        id: 'sql-join-subquery-dml',
        title: 'Podzapytania, INNER JOIN oraz INSERT / UPDATE / DELETE',
        duration: '25 min',
        lang: 'sql',
        theoryHtml: '<p>Gdy trzeba znaleźć rekord równy maksimum lub średniej z całej tabeli (klasyk INF.03-07-26.06-SG), użyj <strong>podzapytania zagnieżdżonego</strong> w nawiasach — nie mieszaj zwykłej kolumny z <code>MAX()</code> bez podzapytania lub <code>GROUP BY</code>.</p>' +
          '<p>Dane z dwóch powiązanych tabel łączysz przez <code>INNER JOIN ... ON</code>. Do modyfikacji służą <code>INSERT</code>, <code>UPDATE</code> i <code>DELETE</code>.</p>',
        ckeTip: 'Gdy arkusz pyta o „nazwę gry o najdłuższym czasie rozgrywki” bez limitu ORDER BY ... LIMIT 1, najbezpieczniejszy wzorzec CKE to podzapytanie: WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry) — zwróci też wszystkie gry z remisem!',
        code: `-- Podzapytanie zagnieżdżone (INF.03-07-26.06-SG)
SELECT nazwa, czasRozgrywki
FROM gry
WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry);

-- INNER JOIN dwóch tabel
SELECT k.imie, k.nazwisko, z.data_zamowienia
FROM klienci k
INNER JOIN zamowienia z ON k.id = z.klient_id;

-- Modyfikacja danych (zawsze sprawdzaj WHERE!)
INSERT INTO gry (nazwa, minGraczy, maxGraczy, czasRozgrywki, potrzebne)
VALUES ('Dobble', 2, 8, 15, 'karty');

UPDATE gry SET czasRozgrywki = 20 WHERE nazwa = 'Dobble';
DELETE FROM gry WHERE nazwa = 'Dobble';`,
        traps: [
          'Pisanie WHERE czasRozgrywki = MAX(czasRozgrywki) bez podzapytania (błąd SQL).',
          'Brak klauzuli WHERE w UPDATE lub DELETE — zmienia lub usuwa całą tabelę.',
          'Brak warunku ON w INNER JOIN — powstaje iloczyn kartezjański.'
        ]
      }
    ]
  },
  {
    id: 'js',
    title: 'JavaScript DOM',
    icon: 'braces',
    days: 'Dni 7–8',
    summary: 'Pobieranie elementów DOM, zdarzenia onclick, .value i .innerHTML, podmiana obrazów z src.includes, style.display oraz if/else i pętle.',
    lessons: [
      {
        id: 'js-dom-events',
        title: 'DOM: getElementById, onclick, .value i .innerHTML',
        duration: '25 min',
        lang: 'js',
        theoryHtml: '<p>Typowy skrypt JS na egzaminie działa w trzech krokach: pobiera wartości z pól przez <code>document.getElementById(\'id\').value</code> (lub <code>document.querySelector(\'#id\')</code>), wykonuje logikę i zapisuje wynik przez <code>.innerHTML</code>.</p>' +
          '<p>Właściwość <code>.value</code> zawsze zwraca napis (string). Przed dodawaniem lub porównywaniem liczb używaj <code>Number(...)</code> albo <code>parseFloat(...)</code>.</p>',
        ckeTip: 'Sprawdź dokładną nazwę funkcji i identyfikatorów z arkusza. Jeśli po kliknięciu nic się nie dzieje, naciśnij F12 i otwórz Konsolę — pierwsza czerwona linia wskazuje numer wiersza i literówkę.',
        code: `function obliczSume() {
  const a = Number(document.getElementById('liczbaA').value);
  const b = Number(document.getElementById('liczbaB').value);
  const wynik = document.querySelector('#wynik');

  if (isNaN(a) || isNaN(b)) {
    wynik.innerHTML = 'Wpisz poprawne liczby.';
    return;
  }

  wynik.innerHTML = 'Suma wynosi: ' + (a + b);
}`,
        traps: [
          'Łączenie tekstów zamiast dodawania liczb ("2" + "3" === "23") bez Number().',
          'Mylenie .value (dla input, select) z .innerHTML (dla p, div, span).',
          'Zła wielkość liter w getElementById lub w nazwie id z HTML.'
        ]
      },
      {
        id: 'js-src-display',
        title: 'Obrazki (src.includes) i sekcje (style.display)',
        duration: '20 min',
        lang: 'js',
        theoryHtml: '<p>Dwa kluczowe wzorce w zadaniach takich jak INF.03-07-26.06-SG:</p>' +
          '<ul>' +
          '<li><strong>Sprawdzanie obrazka przez <code>src.includes(...)</code></strong>: przeglądarka zapisuje w <code>img.src</code> pełny adres URL (np. <code>http://localhost/kolko.png</code>). Dlatego porównanie <code>img.src === \'kolko.png\'</code> często zawodzi — używaj <code>img.src.includes(\'kolko.png\')</code>.</li>' +
          '<li><strong>Przełączanie sekcji przez <code>style.display</code></strong>: <code>\'none\'</code> ukrywa blok, <code>\'block\'</code> (lub <code>\'flex\'</code>) pokazuje go ponownie.</li>' +
          '</ul>',
        ckeTip: 'Gdy masz zamieniać obrazek po kliknięciu albo sprawdzać, czy na polu stoi puste.png, zawsze sięgaj po element.src.includes(\'puste.png\'). To działa lokalnie z dysku i na localhost.',
        code: `function przelaczObraz(idObrazu) {
  const obraz = document.getElementById(idObrazu);

  if (obraz.src.includes('puste.png')) {
    obraz.src = 'kolko.png';
  } else if (obraz.src.includes('kolko.png')) {
    obraz.src = 'krzyzyk.png';
  } else {
    obraz.src = 'puste.png';
  }
}

function pokazSekcje(idSekcji) {
  document.getElementById('graczO').style.display = 'none';
  document.getElementById('graczX').style.display = 'none';
  document.getElementById(idSekcji).style.display = 'block';
}`,
        traps: [
          'Porównywanie obraz.src === "kolko.png" zamiast obraz.src.includes("kolko.png").',
          'Próba zmiany obrazka przez .innerHTML zamiast przez .src.',
          'Brak apostrofów wokół wartości \'none\' lub \'block\' w style.display.'
        ]
      },
      {
        id: 'js-if-loops-board',
        title: 'Instrukcje if/else, pętle i plansza kółko i krzyżyk',
        duration: '25 min',
        lang: 'js',
        theoryHtml: '<p>Zmienna stanu (np. <code>let gracz = \'O\'</code>) połączona z <code>if / else</code> pozwala obsługiwać tury graczy i przełączać widoczny panel przez <code>style.display</code>. Pętla <code>for</code> z <code>document.querySelectorAll(\'.pole\')</code> ułatwia reset całej planszy jednym kliknięciem.</p>' +
          '<p>W wariancie obrazkowym (INF.03-07-26.06-SG) sprawdzasz <code>obraz.src.includes(\'puste.png\')</code>, aby nie nadpisać zajętego pola, wstawiasz odpowiedni plik graficzny i zmieniasz turę.</p>',
        ckeTip: 'W zadaniu z planszą najpierw upewnij się, że kliknięcie pustego pola wstawia obrazek/znak i zmienia turę. Dopiero potem dodaj blokadę nadpisywania i przycisk resetu — zyskujesz pewne punkty za każdą działającą część.',
        code: `let aktualnyGracz = 'O';

function ruchNaPlanszy(obraz) {
  if (!obraz.src.includes('puste.png')) {
    return;
  }

  if (aktualnyGracz === 'O') {
    obraz.src = 'kolko.png';
    aktualnyGracz = 'X';
    document.getElementById('sekcjaO').style.display = 'none';
    document.getElementById('sekcjaX').style.display = 'block';
  } else {
    obraz.src = 'krzyzyk.png';
    aktualnyGracz = 'O';
    document.getElementById('sekcjaX').style.display = 'none';
    document.getElementById('sekcjaO').style.display = 'block';
  }
}

function wyczyscPlansze() {
  const pola = document.querySelectorAll('.pole');
  for (let i = 0; i < pola.length; i++) {
    pola[i].src = 'puste.png';
  }
  aktualnyGracz = 'O';
}`,
        traps: [
          'Pojedyncze = (przypisanie) zamiast === (porównanie) w warunku if.',
          'Brak return po wykryciu zajętego pola — kolejny gracz może je nadpisać.',
          'Nieprzełączenie zmiennej aktualnyGracz lub sekcji display przy resecie.'
        ]
      }
    ]
  },
  {
    id: 'php',
    title: 'PHP + MySQLi',
    icon: 'server',
    days: 'Dni 9–10',
    summary: 'Żelazny szablon mysqli_connect, pętla while z mysqli_fetch_array, kodowanie polskich znaków i obsługa $_POST.',
    lessons: [
      {
        id: 'php-mysqli-template',
        title: 'Żelazny szablon MySQLi: połącz, zapytaj, wypisz, zamknij',
        duration: '25 min',
        lang: 'php',
        theoryHtml: '<p>Praktycznie każdy skrypt PHP w arkuszu INF.03 wykonuje tę samą sekwencję pięciu kroków:</p>' +
          '<ul>' +
          '<li>1. <code>mysqli_connect(\'localhost\', \'root\', \'\', \'baza\')</code> — otwarcie połączenia.</li>' +
          '<li>2. <code>mysqli_set_charset($conn, \'utf8\')</code> — poprawne polskie znaki.</li>' +
          '<li>3. <code>mysqli_query($conn, $sql)</code> — wysłanie zapytania z pliku <code>kwerendy.txt</code>.</li>' +
          '<li>4. <code>while ($row = mysqli_fetch_array($res))</code> — iteracja po wynikach i <code>echo</code>.</li>' +
          '<li>5. <code>mysqli_close($conn)</code> — zamknięcie połączenia.</li>' +
          '</ul>',
        ckeTip: 'Naucz się tych pięciu linii na pamięć. Na egzaminie podmieniasz tylko nazwę bazy, treść $sql oraz nazwy kolumn (lub aliasów AS) w $row[\'...\']. Pamiętaj, że skrypt testujesz przez http://localhost/...!',
        code: `<?php
$conn = mysqli_connect('localhost', 'root', '', 'gryTowarzyskie');
mysqli_set_charset($conn, 'utf8');

$sql = "SELECT nazwa, czasRozgrywki FROM gry WHERE maxGraczy > 4";
$res = mysqli_query($conn, $sql);

while ($row = mysqli_fetch_array($res)) {
  echo "<tr>";
  echo "<td>" . $row['nazwa'] . "</td>";
  echo "<td>" . $row['czasRozgrywki'] . " min</td>";
  echo "</tr>";
}

mysqli_close($conn);
?>`,
        traps: [
          'Brak mysqli_set_charset($conn, \'utf8\') — polskie litery psują się w HTML.',
          'Zapomnienie o mysqli_close($conn) — często osobny punkt w kluczu CKE.',
          'Niezgodna wielkość liter w nazwie kolumny wewnątrz $row[\'...\'].'
        ]
      },
      {
        id: 'php-post-insert',
        title: 'Obsługa formularza $_POST i zapis INSERT',
        duration: '25 min',
        lang: 'php',
        theoryHtml: '<p>Po wysłaniu formularza <code>method="post"</code> wartości trafiają do <code>$_POST[\'name\']</code>. Zawsze owijaj logikę zapisu warunkiem <code>if (!empty($_POST[\'...\']))</code> lub <code>if (isset($_POST[\'wyslij\']))</code>, aby skrypt nie wykonywał pustego zapytania przy pierwszym otwarciu strony.</p>' +
          '<p>W zapytaniu <code>INSERT INTO</code> napisy ujmuj w apostrofy, a liczby możesz wstawiać po rzutowaniu np. <code>(int)$_POST[\'czas\']</code>. Po zakończonej operacji zamknij połączenie przez <code>mysqli_close($conn)</code>.</p>',
        ckeTip: 'W razie błędu Undefined array key porównaj atrybut name w formularzu HTML z kluczem w $_POST. Jeśli INSERT nie dodaje wiersza, wyświetl tymczasowo $sql przez echo i wklej go do zakładki SQL w phpMyAdmin.',
        code: `<?php
$conn = mysqli_connect('localhost', 'root', '', 'gryTowarzyskie');
mysqli_set_charset($conn, 'utf8');

if (!empty($_POST['nazwa']) && !empty($_POST['czas'])) {
  $nazwa = $_POST['nazwa'];
  $czas = (int)$_POST['czas'];
  $potrzebne = $_POST['potrzebne'];

  $sql = "INSERT INTO gry (nazwa, czasRozgrywki, potrzebne) VALUES ('$nazwa', $czas, '$potrzebne')";
  mysqli_query($conn, $sql);
  echo "<p>Dodano grę: $nazwa</p>";
}

mysqli_close($conn);
?>`,
        traps: [
          'Brak sprawdzenia isset() lub !empty() — próba INSERT przy pierwszym ładowaniu strony.',
          'Różna nazwa pola w HTML name="..." i w PHP $_POST[\'...\'].',
          'Brak apostrofów wokół wartości tekstowych w VALUES (\'$nazwa\', ...).'
        ]
      }
    ]
  }
];
