window.INF03_LESSONS = [
  {
    id: 'html',
    title: 'HTML5 i semantyka',
    icon: 'fa-code',
    color: '#e34f26',
    days: 'Dni 1–2',
    summary: 'Szkielet dokumentu, znaczniki semantyczne, tabele, formularze, odnośniki i obrazki zgodnie z kluczami CKE.',
    lessons: [
      {
        id: 'html-skeleton',
        title: 'Szkielet HTML5 i semantyka strony',
        duration: '20 min',
        theoryHtml: '<p>Każdy arkusz INF.03 zaczyna się od poprawnego szkieletu HTML5. Egzaminator sprawdza, czy strona ma deklarację <code>&lt;!DOCTYPE html&gt;</code>, język ustawiony na polski <code>lang="pl"</code>, kodowanie <code>UTF-8</code>, tytuł w <code>&lt;title&gt;</code> oraz podpięty arkusz stylów <code>&lt;link rel="stylesheet" href="styl.css"&gt;</code>.</p>' +
          '<p>Układ strony buduje się ze znaczników semantycznych zamiast samych <code>&lt;div&gt;</code>:</p>' +
          '<ul>' +
          '<li><code>&lt;header&gt;</code> — baner, nagłówek strony lub sekcji.</li>' +
          '<li><code>&lt;nav&gt;</code> — menu nawigacyjne z linkami.</li>' +
          '<li><code>&lt;main&gt;</code> — główna zawartość strony (tylko raz na stronie).</li>' +
          '<li><code>&lt;section&gt;</code> — tematyczny blok wewnątrz strony.</li>' +
          '<li><code>&lt;aside&gt;</code> — panel boczny, dodatkowe informacje.</li>' +
          '<li><code>&lt;footer&gt;</code> — stopka (np. numer PESEL lub tekst "Stronę wykonał...").</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: gdy arkusz mówi „Podział strony na bloki: nagłówek, menu, blok główny, panel boczny, stopka”, od razu mapuj to 1:1 na header, nav, main/section, aside i footer. Pamiętaj, że dokładną nazwę pliku CSS (np. styl.css vs style.css) zawsze bierzesz z treści zadania.',
        code: `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>Moja strona INF.03</title>
  <link rel="stylesheet" href="styl.css">
</head>
<body>
  <header>
    <h1>Nagłówek strony</h1>
  </header>
  <nav>
    <a href="index.html">Strona główna</a>
    <a href="galeria.html">Galeria</a>
  </nav>
  <main>
    <section>
      <h2>Treść główna</h2>
    </section>
    <aside>
      <h3>Panel boczny</h3>
    </aside>
  </main>
  <footer>
    <p>Stronę wykonał: 00000000000</p>
  </footer>
</body>
</html>`,
        traps: [
          'Brak atrybutu lang="pl" na znaczniku html.',
          'Literówka w href arkusza stylów (styl.css zamiast styl1.css lub odwrotnie).',
          'Zapomnienie o meta charset="UTF-8", przez co polskie znaki zmieniają się w krzaki.'
        ]
      },
      {
        id: 'html-tables-links-images',
        title: 'Tabele, odnośniki i obrazki',
        duration: '20 min',
        theoryHtml: '<p>Tabele w INF.03 służą do wyświetlania danych (często prosto z bazy MySQL). Zawsze stosuj poprawną strukturę: <code>&lt;table&gt;</code>, wiersz <code>&lt;tr&gt;</code>, komórka nagłówkowa <code>&lt;th&gt;</code> oraz zwykła komórka danych <code>&lt;td&gt;</code>. Do łączenia komórek służą atrybuty <code>colspan</code> (w poziomie) i <code>rowspan</code> (w pionie).</p>' +
          '<p>Przy odnośnikach <code>&lt;a&gt;</code> sprawdź, czy polecenie wymaga otwarcia w nowej karcie — wtedy dodajesz <code>target="_blank"</code>. Dla obrazków <code>&lt;img&gt;</code> obowiązkowe są dwa atrybuty: <code>src</code> (dokładna nazwa pliku z rozszerzeniem) i <code>alt</code> (tekst alternatywny opisujący obraz).</p>',
        ckeTip: 'Jak rozkminić polecenie: w tabelach z wynikiem zapytania SQL policz kolumny w sekcji „Zawartość kolumn” — tyle samo th i td musi mieć każdy wiersz. Jeśli w treści jest „odnośnik otwiera się w nowej karcie”, to punkt dostajesz wyłącznie za target="_blank".',
        code: `<table>
  <tr>
    <th>Nazwa</th>
    <th>Cena</th>
  </tr>
  <tr>
    <td>Chleb</td>
    <td>5,50 zł</td>
  </tr>
</table>

<p>
  <a href="https://cke.gov.pl" target="_blank">Otwórz stronę CKE w nowej karcie</a>
</p>

<img src="obraz.jpg" alt="Opis obrazka zgodny z poleceniem">`,
        traps: [
          'Brak atrybutu alt w znaczniku img — to częsta strata łatwego punktu.',
          'Zła wielkość liter w nazwie pliku w src (na serwerze Linux ma to znaczenie).',
          'Mylenie colspan (łączenie kolumn w jednym wierszu) z rowspan (łączenie wierszy w jednej kolumnie).'
        ]
      },
      {
        id: 'html-forms',
        title: 'Formularze: input, select i label',
        duration: '25 min',
        theoryHtml: '<p>Formularz w PHP lub JS zawsze opakowujesz w znacznik <code>&lt;form&gt;</code>. Gdy dane idą do PHP, ustaw <code>method="post"</code> oraz <code>action="index.php"</code> (lub inny plik wskazany w arkuszu). Każde pole formularza wysyłane do PHP musi mieć atrybut <code>name</code>, a jeśli odczytuje je JavaScript — <code>id</code>.</p>' +
          '<ul>' +
          '<li><code>&lt;label for="id_pola"&gt;</code> — etykieta powiązana z polem (poprawia dostępność i bywa w kluczu).</li>' +
          '<li><code>&lt;input type="text"&gt;</code>, <code>type="number"</code>, <code>type="password"</code>, <code>type="checkbox"</code>, <code>type="radio"</code>.</li>' +
          '<li><code>&lt;select&gt;</code> z elementami <code>&lt;option value="..."&gt;</code> — lista rozwijana.</li>' +
          '<li><code>&lt;button type="submit"&gt;</code> lub <code>&lt;input type="submit" value="Wyślij"&gt;</code>.</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: przeczytaj, czy przycisk ma wywołać skrypt PHP (wtedy form method="post" i button type="submit") czy skrypt JS (wtedy button type="button" onclick="funkcja()"). W JS unikniesz wtedy przypadkowego przeładowania strony!',
        code: `<form action="rezerwacja.php" method="post">
  <label for="imie">Imię:</label>
  <input type="text" id="imie" name="imie" required>

  <label for="liczba">Liczba osób:</label>
  <input type="number" id="liczba" name="liczba" min="1" max="10">

  <label for="pokoj">Typ pokoju:</label>
  <select id="pokoj" name="pokoj">
    <option value="standard">Standard</option>
    <option value="premium">Premium</option>
  </select>

  <button type="submit">Zarezerwuj</button>
</form>`,
        traps: [
          'Brak atrybutu name w input/select — wtedy $_POST w PHP jest pusty.',
          'Użycie button bez type="button" w zadaniu JS, przez co kliknięcie przeładowuje stronę i kasuje wynik.',
          'Różne wartości atrybutu for w label i id w input.'
        ]
      }
    ]
  },
  {
    id: 'css',
    title: 'CSS3 i układ bloków',
    icon: 'fa-palette',
    color: '#2965f1',
    days: 'Dzień 3',
    summary: 'Selektory znaczników, klas i id, Flexbox i float, model pudełkowy oraz efekty wizualne wymagane w kluczach CKE.',
    lessons: [
      {
        id: 'css-selectors',
        title: 'Selektory: znacznik vs klasa vs #id',
        duration: '15 min',
        theoryHtml: '<p>W arkuszach INF.03 CKE bardzo dokładnie opisuje, dla jakiego selektora masz zapisać regułę CSS. Wyróżniamy trzy główne typy:</p>' +
          '<ul>' +
          '<li><strong>Selektor znacznika</strong> (np. <code>header</code>, <code>table</code>, <code>h1</code>) — działa na wszystkie elementy danego typu.</li>' +
          '<li><strong>Selektor klasy</strong> (np. <code>.karta</code>) — zaczyna się od kropki, można użyć wielokrotnie na stronie.</li>' +
          '<li><strong>Selektor identyfikatora</strong> (np. <code>#lewy</code>) — zaczyna się od #, unikalny dla jednego elementu.</li>' +
          '</ul>' +
          '<p>Możesz też łączyć selektory potomka, np. <code>nav a</code> (wszystkie linki wewnątrz nav) albo <code>table td</code>.</p>',
        ckeTip: 'Jak rozkminić polecenie: uwaga CKE na selektory znaczników! Jeśli zadanie pisze „Dla znacznika akapitu ustaw kolor biały”, to masz napisać p { color: white; }, a nie wymyślać własną klasę .tekst. Egzaminator może sprawdzać kod CSS bezpośrednio pod kątem selektorów.',
        code: `body {
  font-family: Arial, sans-serif;
  margin: 0;
  background-color: #f4f4f4;
}

header, footer {
  background-color: #2c3e50;
  color: white;
  text-align: center;
  padding: 15px;
}

#panel-boczny {
  width: 25%;
  background-color: #e9ecef;
}

.karta {
  background-color: white;
  padding: 12px;
}`,
        traps: [
          'Pisanie klasy .tabela zamiast selektora znacznika table, gdy polecenie mówi „dla tabeli”.',
          'Mylenie kropki (.) z hashem (#) przy klasach i identyfikatorach.',
          'Zapomnienie średnika na końcu właściwości CSS, co psuje następną linię.'
        ]
      },
      {
        id: 'css-layout',
        title: 'Układ bloków: Flexbox, float i model pudełkowy',
        duration: '25 min',
        theoryHtml: '<p>Model pudełkowy (box model) składa się z treści, odstępu wewnętrznego <code>padding</code>, ramki <code>border</code> i marginesu zewnętrznego <code>margin</code>. Warto dodać <code>box-sizing: border-box;</code>, żeby padding nie rozpychał szerokości bloku poza 100%.</p>' +
          '<p>Do układania bloków obok siebie na egzaminie masz dwie pewne metody:</p>' +
          '<ul>' +
          '<li><strong>Flexbox</strong> (zalecany): ustawiasz <code>display: flex;</code> na kontenerze rodzicu (np. <code>main</code>), a dzieciom dajesz <code>width</code> (np. 30% i 70%).</li>' +
          '<li><strong>Float</strong> (starsza metoda CKE): dajesz <code>float: left;</code> na blokach bocznych, a na stopce obowiązkowo <code>clear: both;</code>.</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: gdy bloki „lewy” i „prawy” mają stać obok siebie, a stopka pod nimi, Flexbox na kontenerze głównym (display: flex) rozwiązuje problem bez ryzyka, że stopka wjedzie pod kolumnę.',
        code: `* {
  box-sizing: border-box;
}

main {
  display: flex;
  flex-direction: row;
}

aside {
  width: 30%;
  padding: 15px;
}

section {
  width: 70%;
  padding: 15px;
}

/* Alternatywa klasyczna z float: */
.lewy { float: left; width: 30%; }
.prawy { float: left; width: 70%; }
footer { clear: both; }`,
        traps: [
          'Brak clear: both na stopce przy użyciu float — stopka wtedy wchodzi na kolumny.',
          'Suma szerokości kolumn przekraczająca 100% przez dodany padding bez box-sizing: border-box.',
          'Ustawienie display: flex na elemencie dziecku zamiast na rodzicu.'
        ]
      },
      {
        id: 'css-details',
        title: 'Tabele, cienie, zaokrąglenia i pseudoklasy',
        duration: '20 min',
        theoryHtml: '<p>CKE lubi konkretne, łatwe do sprawdzenia właściwości CSS3:</p>' +
          '<ul>' +
          '<li><code>border-collapse: collapse;</code> — łączy podwójne ramki komórek tabeli w jedną linię.</li>' +
          '<li><code>box-shadow: 2px 2px 8px gray;</code> — cień pod blokiem lub obrazkiem.</li>' +
          '<li><code>border-radius: 10px;</code> — zaokrąglenie rogów.</li>' +
          '<li><code>cursor: pointer;</code> — zmiana kursora na łapkę po najechaniu na element klikalny.</li>' +
          '<li><code>:hover</code> i <code>:active</code> — pseudoklasy odpowiednio po najechaniu myszą i w trakcie kliknięcia.</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: w zadaniach z tabelami niemal zawsze występuje „obramowanie pojedynczą linią” — to dokładnie border-collapse: collapse na znaczniku table. Z kolei „zmiana wyglądu przycisku po najechaniu kursorem” to selektor :hover.',
        code: `table {
  border-collapse: collapse;
  width: 80%;
  margin: 20px auto;
}

th, td {
  border: 1px solid #333;
  padding: 8px;
}

button {
  background-color: #2965f1;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

button:hover {
  background-color: #1a4bb8;
}

button:active {
  transform: scale(0.98);
}`,
        traps: [
          'Pisanie border-collapse na td zamiast na table (nie zadziała).',
          'Wstawienie spacji przed dwukropkiem w button :hover zamiast button:hover.',
          'Zapomnienie o cursor: pointer na klikalnym elemencie innym niż link a.'
        ]
      }
    ]
  },
  {
    id: 'sql',
    title: 'XAMPP, phpMyAdmin i SQL',
    icon: 'fa-database',
    color: '#00758f',
    days: 'Dni 4–6',
    summary: 'Konfiguracja XAMPP, import bazy utf8_polish_ci, poprawne zrzuty ekranu oraz 5 żelaznych wzorców zapytań SQL.',
    lessons: [
      {
        id: 'sql-xampp',
        title: 'XAMPP, phpMyAdmin, import i zrzuty ekranu',
        duration: '20 min',
        theoryHtml: '<p>Środowisko egzaminacyjne opiera się na XAMPP. W panelu sterowania uruchamiasz dwa moduły: <strong>Apache</strong> (serwer WWW dla PHP) oraz <strong>MySQL</strong> (baza danych). Swoje pliki strony zapisujesz w folderze <code>C:\\xampp\\htdocs\\nazwa_folderu</code> i otwierasz w przeglądarce przez <code>http://localhost/nazwa_folderu</code>.</p>' +
          '<p>W phpMyAdmin (<code>http://localhost/phpmyadmin</code>) tworzysz nową bazę danych o dokładnej nazwie z arkusza i koniecznie wybierasz kodowanie <strong>utf8_polish_ci</strong> (lub utf8mb4_polish_ci, jeśli tak wskazano). Następnie w zakładce <strong>Import</strong> wgrywasz plik <code>.sql</code> z folderu arkusza.</p>' +
          '<p>Zrzuty ekranu (np. <code>kw1.png</code>, <code>kw2.png</code>) muszą obejmować <strong>cały ekran wraz z paskiem zadań</strong> systemu oraz pokazywać wynik zapytania (i samo zapytanie, jeśli arkusz o to prosi).</p>',
        ckeTip: 'Jak rozkminić polecenie: zapisuj wszystkie sprawdzone zapytania w pliku kwerendy.txt dokładnie z oznaczeniami (kw1:, kw2:, ...). Pamiętaj: zrzut bez paska zadań lub wycięty fragment okna w kluczu CKE potrafi wyzerować punkt!',
        code: `-- Przykładowa struktura pliku kwerendy.txt
kw1:
SELECT imie, nazwisko FROM pracownicy WHERE dzial = 'IT';

kw2:
SELECT COUNT(*) AS 'Liczba' FROM pracownicy;`,
        traps: [
          'Otwieranie pliku PHP dwuklikiem z dysku (file://) zamiast przez http://localhost/... — PHP się wtedy nie wykona.',
          'Utworzenie bazy z domyślnym latin1 zamiast utf8_polish_ci (psują się polskie znaki).',
          'Robienie zrzutu ekranu samego okna przeglądarki bez paska zadań systemu.'
        ]
      },
      {
        id: 'sql-select-agg',
        title: 'Wzorce SQL: SELECT, WHERE, agregacje i aliasy',
        duration: '25 min',
        theoryHtml: '<p>Większość kwerend w INF.03 da się ułożyć z prostych klocków:</p>' +
          '<ul>' +
          '<li><code>SELECT kol1, kol2 FROM tabela WHERE warunek;</code> — podstawowy wybór wierszy.</li>' +
          '<li>Funkcje agregujące: <code>AVG(kol)</code> (średnia), <code>COUNT(*)</code> (liczba wierszy), <code>MAX(kol)</code> (maksimum), <code>MIN(kol)</code> (minimum), <code>SUM(kol)</code> (suma).</li>' +
          '<li>Alias z <code>AS</code>: gdy nazwa aliasu ma spacje lub polskie znaki, ujmuj ją w backticki <code>`Średnia cena`</code>.</li>' +
          '<li>Wyszukiwanie fragmentu tekstu: <code>LIKE \'%tekst%\'</code> (procent oznacza dowolny ciąg znaków).</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: słowo „policz ile” = COUNT(*), „średnia” = AVG(), „najdroższy/największy” = MAX(), „zawiera słowo...” = LIKE \'%słowo%\'. Jeśli arkusz wymaga dokładnego nagłówka kolumny wynikowej, zawsze dodaj AS z backtickami.',
        code: `-- 1. Prosty SELECT z warunkiem
SELECT nazwa, cena FROM produkty WHERE cena > 20;

-- 2. Funkcje agregujące i alias z backtickami
SELECT AVG(cena) AS \`Średnia cena\`, COUNT(*) AS \`Liczba\` FROM produkty;

-- 3. Wyszukiwanie fragmentu tekstu (LIKE)
SELECT tytul FROM ksiazki WHERE tytul LIKE '%SQL%';`,
        traps: [
          'Pisanie LIKE \'tekst\' bez znaków % — wtedy działa prawie jak = i nie znajdzie fragmentu.',
          'Zapomnienie o backtickach przy aliasie ze spacją lub polskim znakiem.',
          'Użycie WHERE zamiast HAVING przy filtrowaniu wyniku funkcji agregującej po GROUP BY.'
        ]
      },
      {
        id: 'sql-join-subquery-dml',
        title: 'Podzapytania, INNER JOIN i modyfikacja danych',
        duration: '25 min',
        theoryHtml: '<p>Gdy dane są rozdzielone na dwie tabele, używasz <code>INNER JOIN ... ON</code>, łącząc klucz obcy z kluczem głównym. Gdy trzeba porównać wynik do wartości wyliczonej z tabeli (np. cena większa od średniej lub najwyższa ocena jak w INF.03-07-26.06-SG), stosujesz <strong>podzapytanie zagnieżdżone</strong> w nawiasach.</p>' +
          '<p>Do modyfikacji tabeli służą trzy polecenia DML:</p>' +
          '<ul>' +
          '<li><code>INSERT INTO tabela (kol1, kol2) VALUES (\'a\', \'b\');</code> — dodanie rekordu.</li>' +
          '<li><code>UPDATE tabela SET kol1 = \'nowa\' WHERE id = 5;</code> — zmiana rekordu (zawsze z WHERE!).</li>' +
          '<li><code>DELETE FROM tabela WHERE id = 5;</code> — usunięcie rekordu (zawsze z WHERE!).</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: przed uruchomieniem UPDATE lub DELETE zrób najpierw kopię bazy albo przetestuj sam warunek WHERE w zapytaniu SELECT. Jeden brak WHERE potrafi zmienić lub skasować całą tabelę.',
        code: `-- 4. Podzapytanie zagnieżdżone (jak w INF.03-07-26.06-SG)
SELECT nazwa, ocena FROM firmy
WHERE ocena = (SELECT MAX(ocena) FROM firmy);

-- 5. INNER JOIN dwóch tabel
SELECT k.imie, k.nazwisko, z.data_zamowienia
FROM klienci k
INNER JOIN zamowienia z ON k.id = z.klient_id;

-- 6. INSERT, UPDATE, DELETE
INSERT INTO klienci (imie, nazwisko) VALUES ('Jan', 'Kowalski');
UPDATE klienci SET imie = 'Anna' WHERE id = 3;
DELETE FROM klienci WHERE id = 4;`,
        traps: [
          'Brak warunku ON w INNER JOIN — powstaje iloczyn kartezjański (wszystko z wszystkim).',
          'Brak WHERE w UPDATE lub DELETE, co modyfikuje/usuwa wszystkie wiersze w tabeli.',
          'Podanie w INSERT VALUES innej liczby wartości niż kolumn w nawiasie.'
        ]
      }
    ]
  },
  {
    id: 'js',
    title: 'JavaScript DOM',
    icon: 'fa-js',
    color: '#f7df1e',
    days: 'Dni 7–8',
    summary: 'Pobieranie elementów DOM, zdarzenia onclick, odczyt .value, zapis .innerHTML, podmiana .src, style.display, if/else i pętle.',
    lessons: [
      {
        id: 'js-dom-events',
        title: 'DOM: pobieranie elementów, onclick, .value i .innerHTML',
        duration: '25 min',
        theoryHtml: '<p>W zadaniach JS na INF.03 prawie zawsze wykonujesz ten sam schemat: użytkownik klika przycisk (zdarzenie <code>onclick</code>), funkcja pobiera dane z pola formularza przez <code>document.getElementById(\'id\').value</code> (lub <code>document.querySelector(\'#id\')</code>), wykonuje obliczenie i wpisuje wynik do elementu na stronie przez <code>.innerHTML</code>.</p>' +
          '<p>Wartości z inputów są zawsze tekstem! Jeśli robisz dodawanie matematyczne, zamień tekst na liczbę funkcją <code>Number(...)</code> lub <code>parseFloat(...)</code>.</p>',
        ckeTip: 'Jak rozkminić polecenie: w treści sprawdź, jak ma się nazywać funkcja, jakie id mają inputy i gdzie dokładnie wypisać wynik (np. akapit o id="wynik"). Jeśli skrypt się nie uruchamia, otwórz DevTools (F12 -> Konsola) i przeczytaj pierwszą czerwoną linię.',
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
          'Dodawanie tekstów zamiast liczb ("2" + "3" daje "23" zamiast 5) bez Number().',
          'Mylenie .value (dla input, select) z .innerHTML (dla p, div, span).',
          'Literówka w wielkości liter w getElementById (JS rozróżnia wielkość liter).'
        ]
      },
      {
        id: 'js-src-display',
        title: 'Podmiana obrazków (.src) i ukrywanie sekcji (style.display)',
        duration: '20 min',
        theoryHtml: '<p>Dwa bardzo częste polecenia praktyczne to:</p>' +
          '<ul>' +
          '<li><strong>Galeria / zmiana zdjęcia</strong>: pobierasz znacznik <code>img</code> i podmieniasz jego atrybut <code>obraz.src = \'nowe_zdjecie.jpg\';</code>.</li>' +
          '<li><strong>Pokazywanie i ukrywanie sekcji</strong> (np. zakładki lub kroki formularza): zmieniasz styl <code>sekcja.style.display = \'none\';</code> (ukryj) albo <code>sekcja.style.display = \'block\';</code> (pokaż).</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: gdy arkusz prosi o przełączanie widoków bez przeładowania strony, najprostsze i najbardziej niezawodne rozwiązanie to ukryć wszystkie sekcje (display = \'none\') i pokazać tylko jedną wybraną (display = \'block\').',
        code: `function zmienZdjecie(nazwaPliku) {
  const duze = document.getElementById('duze-zdjecie');
  duze.src = nazwaPliku;
}

function pokazSekcje(idSekcji) {
  document.getElementById('krok1').style.display = 'none';
  document.getElementById('krok2').style.display = 'none';
  document.getElementById(idSekcji).style.display = 'block';
}`,
        traps: [
          'Użycie .innerHTML zamiast .src przy próbie podmiany obrazka img.',
          'Zapomnienie o cudzysłowach wokół wartości stylu: \'none\' i \'block\'.',
          'Zła ścieżka do pliku graficznego w .src (brak rozszerzenia .jpg/.png).'
        ]
      },
      {
        id: 'js-if-loops-board',
        title: 'Instrukcje if/else, pętle i przykład planszy (kółko i krzyżyk)',
        duration: '25 min',
        theoryHtml: '<p>Instrukcja <code>if / else</code> pozwala reagować na wybór użytkownika (np. zmiana tury gracza X/O, sprawdzenie warunku rabatu). Pętla <code>for</code> przydaje się do przejścia po wszystkich polach tablicy lub kolekcji elementów zwróconej przez <code>document.querySelectorAll(\'.pole\')</code>.</p>' +
          '<p>W prostym zadaniu planszy (np. kółko i krzyżyk bez sprawdzania wygranej) przechowujesz aktualnego gracza w zmiennej, ignorujesz kliknięcie na zajęte pole i po ruchu zmieniasz gracza z X na O (i odwrotnie).</p>',
        ckeTip: 'Jak rozkminić polecenie: jeśli nie wiesz, od czego zacząć zadanie z kilkoma przyciskami, zapisz jedną zmienną stanu (np. let gracz = \'X\') i jedną funkcję obsługującą kliknięcie pola. To najczystszy i najłatwiejszy do debugowania kod.',
        code: `let aktualnyGracz = 'X';

function ruchNaPlanszy(pole) {
  if (pole.innerHTML !== '') {
    return;
  }
  pole.innerHTML = aktualnyGracz;

  if (aktualnyGracz === 'X') {
    aktualnyGracz = 'O';
  } else {
    aktualnyGracz = 'X';
  }
  document.getElementById('tura').innerHTML = 'Tura: ' + aktualnyGracz;
}

function wyczyscPlansze() {
  const pola = document.querySelectorAll('.pole');
  for (let i = 0; i < pola.length; i++) {
    pola[i].innerHTML = '';
  }
  aktualnyGracz = 'X';
}`,
        traps: [
          'Użycie pojedynczego = (przypisanie) zamiast === (porównanie) wewnątrz if.',
          'Brak sprawdzenia, czy pole jest puste — wtedy gracz może nadpisać zajęte pole.',
          'Zapomnienie o zresetowaniu zmiennej aktualnyGracz przy czyszczeniu planszy.'
        ]
      }
    ]
  },
  {
    id: 'php',
    title: 'PHP + MySQLi',
    icon: 'fa-server',
    color: '#777bb4',
    days: 'Dni 9–10',
    summary: 'Żelazny szablon połączenia MySQLi, pętla while z mysqli_fetch_array, obsługa $_POST oraz polskie znaki przez mysqli_set_charset.',
    lessons: [
      {
        id: 'php-mysqli-template',
        title: 'Żelazny szablon MySQLi: połącz, zapytaj, wypisz, zamknij',
        duration: '25 min',
        theoryHtml: '<p>Prawie każdy skrypt PHP na INF.03 powtarza identyczne 5 kroków:</p>' +
          '<ul>' +
          '<li>1. <code>mysqli_connect(\'localhost\', \'root\', \'\', \'nazwa_bazy\')</code> — otwarcie połączenia.</li>' +
          '<li>2. <code>mysqli_set_charset($conn, \'utf8\')</code> — poprawne polskie znaki w wynikach z bazy.</li>' +
          '<li>3. <code>mysqli_query($conn, $sql)</code> — wykonanie zapytania SQL.</li>' +
          '<li>4. <code>while ($row = mysqli_fetch_array($res))</code> — przejście po wierszach i <code>echo</code>.</li>' +
          '<li>5. <code>mysqli_close($conn)</code> — zamknięcie połączenia na końcu skryptu.</li>' +
          '</ul>',
        ckeTip: 'Jak rozkminić polecenie: naucz się tego szablonu na pamięć. Na egzaminie zmienia się tylko nazwa bazy, treść zmiennej $sql (którą przeklejasz ze sprawdzonego kwerendy.txt!) oraz nazwy kolumn w $row[\'kolumna\'].',
        code: `<?php
$conn = mysqli_connect('localhost', 'root', '', 'sklep');
mysqli_set_charset($conn, 'utf8');

$sql = "SELECT nazwa, cena FROM produkty";
$res = mysqli_query($conn, $sql);

while ($row = mysqli_fetch_array($res)) {
  echo "<tr>";
  echo "<td>" . $row['nazwa'] . "</td>";
  echo "<td>" . $row['cena'] . " zł</td>";
  echo "</tr>";
}

mysqli_close($conn);
?>`,
        traps: [
          'Brak mysqli_set_charset($conn, \'utf8\') — polskie litery zamieniają się w znaki zapytania.',
          'Zapomnienie o mysqli_close($conn) — w wielu kluczach CKE jest za to osobny punkt.',
          'Literówka w nazwie kolumny w $row[\'...\'] (musi być identyczna jak w bazie lub aliasie AS).'
        ]
      },
      {
        id: 'php-post-insert',
        title: 'Obsługa formularza $_POST i zapis do bazy',
        duration: '25 min',
        theoryHtml: '<p>Gdy użytkownik wysyła formularz metodą <code>POST</code>, dane trafiają do tablicy superglobalnej <code>$_POST[\'nazwa_pola\']</code>. Przed wykonaniem kodu sprawdź przez <code>if (isset($_POST[\'wyslij\']))</code> lub <code>!empty($_POST[\'imie\'])</code>, czy formularz został rzeczywiście wysłany.</p>' +
          '<p>W bezpiecznym nawyku zawsze najpierw sprawdzaj, czy wszystkie wymagane pola są wypełnione, a dopiero potem buduj zapytanie <code>INSERT INTO</code> i wywołuj <code>mysqli_query($conn, $sql)</code>.</p>',
        ckeTip: 'Jak rozkminić polecenie: jeśli po wysłaniu formularza wyskakuje błąd Undefined index, sprawdź, czy atrybut name w HTML dokładnie zgadza się z kluczem w $_POST[\'...\'] w PHP. Przy testowaniu zapytania INSERT wypisz tymczasowo $sql przez echo, żeby zobaczyć, co trafiło do MySQL.',
        code: `<?php
$conn = mysqli_connect('localhost', 'root', '', 'rezerwacje');
mysqli_set_charset($conn, 'utf8');

if (!empty($_POST['imie']) && !empty($_POST['liczba'])) {
  $imie = $_POST['imie'];
  $liczba = $_POST['liczba'];

  $sql = "INSERT INTO goscie (imie, liczba_osob) VALUES ('$imie', '$liczba')";
  mysqli_query($conn, $sql);
  echo "<p>Zapisano rezerwację dla: $imie</p>";
}

mysqli_close($conn);
?>`,
        traps: [
          'Brak sprawdzenia isset() lub !empty() — przy pierwszym wejściu na stronę PHP próbuje wstawić puste dane.',
          'Niezgodność atrybutu name w HTML z kluczem w $_POST w PHP.',
          'Brak apostrofów wokół wartości tekstowych w zapytaniu SQL VALUES (\'$imie\', ...).'
        ]
      }
    ]
  }
];
