window.INF03_QUIZZES = [
  // ================= HTML (9 pytań) =================
  {
    id: 1,
    cat: "HTML",
    difficulty: "łatwe",
    q: "Który atrybut znacznika <a> sprawia, że link otwiera się w nowej karcie lub oknie przeglądarki?",
    code: '<a href="https://cke.gov.pl" ???="???">CKE</a>',
    opts: [
      'target="_blank"',
      'target="_new"',
      'rel="blank"',
      'open="_blank"'
    ],
    ans: 0,
    exp: 'Wartość "_blank" atrybutu target otwiera odnośnik w nowej karcie. Pułapka CKE: "_new" nie jest standardową wartością HTML5.'
  },
  {
    id: 2,
    cat: "HTML",
    difficulty: "łatwe",
    q: "Który element HTML5 służy do oznaczenia głównej, unikalnej treści strony (niepowtarzającej się w nagłówku ani stopce)?",
    code: "",
    opts: [
      "<section>",
      "<main>",
      "<article>",
      "<div id=\"main\">"
    ],
    ans: 1,
    exp: "Znacznik <main> reprezentuje dominującą treść <body> i powinien wystąpić na stronie tylko raz jako widoczny element. <div id=\"main\"> nie jest semantycznym znacznikiem HTML5."
  },
  {
    id: 3,
    cat: "HTML",
    difficulty: "łatwe",
    q: "Który atrybut znacznika <img> jest wymagany przez walidator W3C jako tekst alternatywny dla obrazka?",
    code: '<img src="logo.png" ???="Logo firmy">',
    opts: [
      "title",
      "desc",
      "alt",
      "caption"
    ],
    ans: 2,
    exp: "Atrybut alt jest obowiązkowy dla poprawności HTML5 i dostępności (czytniki ekranu). Atrybut title daje jedynie dymek po najechaniu myszką."
  },
  {
    id: 4,
    cat: "HTML",
    difficulty: "średnie",
    q: "Jak poprawnie połączyć dwie sąsiednie komórki w tym samym wierszu tabeli (scalenie w poziomie)?",
    code: "<table>\n  <tr>\n    <td>A</td>\n    <td>B</td>\n  </tr>\n</table>",
    opts: [
      'Użyć atrybutu colspan="2" w pierwszej komórce i usunąć drugą',
      'Użyć atrybutu rowspan="2" w pierwszej komórce i usunąć drugą',
      'Użyć atrybutu merge="2" w znaczniku <tr>',
      'Dodać colspan="2" do znacznika <table>'
    ],
    ans: 0,
    exp: "colspan scala kolumny (w poziomie), a rowspan scala wiersze (w pionie). Pułapka CKE: zawsze pamiętaj o usunięciu nadmiarowej komórki <td>, inaczej tabela się rozjedzie."
  },
  {
    id: 5,
    cat: "HTML",
    difficulty: "łatwe",
    q: "Który typ pola <input> umożliwia użytkownikowi wybranie tylko jednej opcji z grupy powiązanych wyborów?",
    code: '<input type="???" name="plec" value="K">',
    opts: [
      "checkbox",
      "radio",
      "select",
      "option"
    ],
    ans: 1,
    exp: 'Przyciski type="radio" z tą samą wartością atrybutu name działają jak grupa wykluczająca. checkbox pozwala na wielokrotny wybór.'
  },
  {
    id: 6,
    cat: "HTML",
    difficulty: "średnie",
    q: "Który atrybut formularza <form> jest niezbędny, aby dane zostały przesłane w tablicy superglobalnej $_POST w PHP?",
    code: '<form action="skrypt.php" ???="???">',
    opts: [
      'type="POST"',
      'method="POST"',
      'send="POST"',
      'enctype="POST"'
    ],
    ans: 1,
    exp: 'Domyślną metodą formularza jest GET. Aby użyć $_POST w PHP, należy jawnie ustawić method="POST" (lub "post").'
  },
  {
    id: 7,
    cat: "HTML",
    difficulty: "łatwe",
    q: "Który znacznik w sekcji <head> poprawnie dołącza zewnętrzny arkusz stylów CSS?",
    code: "",
    opts: [
      '<style src="styl.css">',
      '<script href="styl.css">',
      '<link rel="stylesheet" href="styl.css">',
      '<css link="styl.css">'
    ],
    ans: 2,
    exp: 'Zewnętrzny CSS dołącza się wyłącznie samozamykającym znacznikiem <link rel="stylesheet" href="...">. <style> służy do stylów osadzonych.'
  },
  {
    id: 8,
    cat: "HTML",
    difficulty: "średnie",
    q: "Która deklaracja w sekcji <head> ustawia poprawne kodowanie polskich znaków w HTML5?",
    code: "",
    opts: [
      '<meta charset="utf-8">',
      '<meta encoding="UTF-8">',
      '<meta http-equiv="utf8_polish_ci">',
      '<charset type="UTF-8">'
    ],
    ans: 0,
    exp: 'Poprawna składnia HTML5 to <meta charset="utf-8">. Pułapka CKE: utf8_polish_ci to system porównań znaków (collation) w bazie MySQL, nie kodowanie HTML.'
  },
  {
    id: 9,
    cat: "HTML",
    difficulty: "trudne",
    q: "W jaki sposób powiązać etykietę <label> z polem formularza, aby kliknięcie w tekst etykiety aktywowało to pole?",
    code: '<label ???="imie">Imię:</label>\n<input type="text" id="imie" name="imie_u">',
    opts: [
      'Atrybut for="imie" musi odpowiadać atrybutowi id pola',
      'Atrybut name="imie_u" musi być identyczny w obu znacznikach',
      'Atrybut target="imie" wskazuje na id pola',
      'Atrybut for="imie_u" musi odpowiadać atrybutowi name pola'
    ],
    ans: 0,
    exp: "Atrybut for w <label> łączy się z atrybutem id (nie name!) kontrolki formularza. To częsta pułapka na egzaminie INF.03."
  },

  // ================= CSS (9 pytań) =================
  {
    id: 10,
    cat: "CSS",
    difficulty: "łatwe",
    q: "Która właściwość CSS sprawia, że sąsiadujące obramowania komórek tabeli scalają się w jedną pojedynczą linię?",
    code: "table {\n  border: 1px solid black;\n  ???: ???;\n}",
    opts: [
      "border-collapse: collapse;",
      "border-spacing: merge;",
      "table-border: single;",
      "border-merge: true;"
    ],
    ans: 0,
    exp: "Właściwość border-collapse: collapse; usuwa podwójne ramki między komórkami <td> i <th>. Ustawienie samego border-spacing: 0; zostawia podwójną grubość linii."
  },
  {
    id: 11,
    cat: "CSS",
    difficulty: "średnie",
    q: "Która pseudoklasa CSS odpowiada za wygląd elementu dokładnie w momencie jego kliknięcia (gdy przycisk myszy jest wciśnięty)?",
    code: "button:??? {\n  background-color: #222;\n}",
    opts: [
      ":hover",
      ":active",
      ":focus",
      ":visited"
    ],
    ans: 1,
    exp: ":active działa w trakcie wciskania elementu myszą. :hover to najechanie kursorem, :focus to aktywne pole formularza, a :visited to odwiedzony link."
  },
  {
    id: 12,
    cat: "CSS",
    difficulty: "średnie",
    q: "Jaka jest poprawna kolejność wartości w skróconej właściwości box-shadow?",
    code: ".karta {\n  box-shadow: 5px 10px 15px gray;\n}",
    opts: [
      "przesunięcie X, przesunięcie Y, rozmycie (blur), kolor",
      "przesunięcie Y, przesunięcie X, kolor, rozmycie",
      "rozmycie, przesunięcie X, przesunięcie Y, kolor",
      "grubość ramki, przesunięcie X, przesunięcie Y, kolor"
    ],
    ans: 0,
    exp: "Składnia box-shadow to: offset-x offset-y blur-radius [spread-radius] color. Wartość ujemna offset-x przesuwa cień w lewo, a ujemna offset-y w górę."
  },
  {
    id: 13,
    cat: "CSS",
    difficulty: "łatwe",
    q: "Jak wyśrodkować blokowy element o stałej szerokości 800px w poziomie wewnątrz rodzica?",
    code: "#kontener {\n  width: 800px;\n  ???\n}",
    opts: [
      "text-align: center;",
      "margin: 0 auto;",
      "float: center;",
      "align: middle;"
    ],
    ans: 1,
    exp: "margin: 0 auto; ustawia równe lewe i prawe marginesy automatyczne. Pułapka CKE: text-align: center wyśrodkowuje tekst w środku, a nie sam kontener; float: center nie istnieje."
  },
  {
    id: 14,
    cat: "CSS",
    difficulty: "średnie",
    q: "Co oznacza zapis selektora CSS `nav a` w porównaniu do `nav > a`?",
    code: "",
    opts: [
      "`nav a` wybiera wszystkie linki wewnątrz <nav> na dowolnym poziomie zagnieżdżenia",
      "`nav a` wybiera tylko bezpośrednie dzieci <nav>",
      "`nav > a` wybiera linki następujące po znaczniku <nav>",
      "Oba selektory działają identycznie"
    ],
    ans: 0,
    exp: "Spacja to selektor potomka (wszystkie poziomy), natomiast `>` to selektor dziecka (tylko pierwszy poziom zagnieżdżenia)."
  },
  {
    id: 15,
    cat: "CSS",
    difficulty: "łatwe",
    q: "Która właściwość CSS usuwa podkreślenie z linków (<a>)?",
    code: "a {\n  ???: ???;\n}",
    opts: [
      "text-decoration: none;",
      "font-style: normal;",
      "text-underline: off;",
      "border-bottom: none;"
    ],
    ans: 0,
    exp: "Domyślne podkreślenie hiperłączy kontroluje właściwość text-decoration. Ustawienie wartości none usuwa je."
  },
  {
    id: 16,
    cat: "CSS",
    difficulty: "średnie",
    q: "W układzie Flexbox, która właściwość na kontenerze rozmieści elementy w jednym wierszu i przeniesie nadmiarowe do kolejnego wiersza?",
    code: ".galeria {\n  display: flex;\n  ???\n}",
    opts: [
      "flex-wrap: wrap;",
      "flex-direction: row-wrap;",
      "align-items: wrap;",
      "overflow: wrap;"
    ],
    ans: 0,
    exp: "Domyślnie Flexbox ma flex-wrap: nowrap i ściska elementy w jednym wierszu. flex-wrap: wrap pozwala na zawijanie wierszy."
  },
  {
    id: 17,
    cat: "CSS",
    difficulty: "trudne",
    q: "Jak ustawić styl tylko dla co drugiego wiersza (parzystych) w tabeli lub liście?",
    code: "tr:??? {\n  background-color: #f0f0f0;\n}",
    opts: [
      ":nth-child(even)",
      ":every(2)",
      ":second-child",
      ":row-even"
    ],
    ans: 0,
    exp: "Pseudoklasa :nth-child(even) wybiera elementy parzyste (2, 4, 6...), a :nth-child(odd) nieparzyste. To częsty wymóg w arkuszach tabelarycznych INF.03."
  },
  {
    id: 18,
    cat: "CSS",
    difficulty: "średnie",
    q: "Która wartość właściwości padding ustawi: 10px u góry i na dole oraz 20px po lewej i prawej stronie?",
    code: "",
    opts: [
      "padding: 10px 20px;",
      "padding: 20px 10px;",
      "padding: 10px 20px 10px 10px;",
      "padding-x: 10px 20px;"
    ],
    ans: 0,
    exp: "W zapisie dwuwartościowym pierwsza liczba to góra/dół (vertical), a druga to lewo/prawo (horizontal)."
  },

  // ================= SQL (9 pytań) =================
  {
    id: 19,
    cat: "SQL",
    difficulty: "trudne",
    q: "Które zapytanie poprawnie zwróci nazwę gry o najdłuższym czasie rozgrywki (z użyciem podzapytania)?",
    code: "Tabela: gry(id, nazwa, czasRozgrywki)",
    opts: [
      "SELECT nazwa FROM gry WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry);",
      "SELECT nazwa FROM gry WHERE czasRozgrywki = MAX(czasRozgrywki);",
      "SELECT nazwa, MAX(czasRozgrywki) FROM gry WHERE czasRozgrywki;",
      "SELECT nazwa FROM gry HAVING MAX(czasRozgrywki);"
    ],
    ans: 0,
    exp: "Funkcji agregującej MAX() nie wolno użyć bezpośrednio w klauzuli WHERE — trzeba użyć podzapytania w nawiasach: WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry). To dokładnie wzorzec z arkusza INF.03-07-26.06-SG."
  },
  {
    id: 20,
    cat: "SQL",
    difficulty: "łatwe",
    q: "Które zapytanie wyszuka wszystkie rekordy, których kolumna opis zawiera słowo \"karty\" w dowolnym miejscu tekstu?",
    code: "SELECT nazwa FROM gry WHERE opis ???;",
    opts: [
      "LIKE '%karty%'",
      "LIKE 'karty*'",
      "= '%karty%'",
      "CONTAINS 'karty'"
    ],
    ans: 0,
    exp: "W SQL znakiem wieloznacznym dla dowolnego ciągu znaków w operatorze LIKE jest %. Zapis '%karty%' znajdzie słowo na początku, w środku i na końcu."
  },
  {
    id: 21,
    cat: "SQL",
    difficulty: "średnie",
    q: "Które porównanie znaków (collation) w MySQL/MariaDB zapewnia poprawne sortowanie polskich liter (ą, ć, ę, ł, ń, ó, ś, ź, ż) przy kodowaniu UTF-8?",
    code: "",
    opts: [
      "utf8_polish_ci",
      "utf8_general_ci",
      "latin1_swedish_ci",
      "ascii_bin"
    ],
    ans: 0,
    exp: "utf8_polish_ci (lub utf8mb4_polish_ci) uwzględnia reguły polskiego alfabetu i końcówka _ci oznacza brak rozróżniania wielkości liter (case-insensitive)."
  },
  {
    id: 22,
    cat: "SQL",
    difficulty: "średnie",
    q: "Które zapytanie SQL poprawnie złączy tabelę `gry` z tabelą `kategorie` po kluczu obcym `id_kategorii`?",
    code: "",
    opts: [
      "SELECT gry.nazwa, kategorie.nazwa FROM gry JOIN kategorie ON gry.id_kategorii = kategorie.id;",
      "SELECT gry.nazwa, kategorie.nazwa FROM gry, kategorie WHERE id;",
      "SELECT gry.nazwa, kategorie.nazwa FROM gry MERGE kategorie ON id_kategorii;",
      "SELECT * FROM gry JOIN kategorie WHERE gry.id = kategorie.id;"
    ],
    ans: 0,
    exp: "Poprawne złączenie tabel używa słowa kluczowego JOIN (lub INNER JOIN) oraz warunku złączenia po ON. Brak warunku daje iloczyn kartezjański."
  },
  {
    id: 23,
    cat: "SQL",
    difficulty: "łatwe",
    q: "Które polecenie SQL dodaje nowy rekord do tabeli `uzytkownicy`?",
    code: "",
    opts: [
      "INSERT INTO uzytkownicy (imie, wiek) VALUES ('Jan', 20);",
      "ADD INTO uzytkownicy (imie, wiek) VALUES ('Jan', 20);",
      "UPDATE uzytkownicy SET imie='Jan', wiek=20;",
      "CREATE RECORD uzytkownicy ('Jan', 20);"
    ],
    ans: 0,
    exp: "INSERT INTO tabela (kolumny) VALUES (wartości) służy do wstawiania nowych wierszy. UPDATE modyfikuje już istniejące rekordy."
  },
  {
    id: 24,
    cat: "SQL",
    difficulty: "łatwe",
    q: "Która klauzula SQL służy do posortowania wyników zapytania od największej do najmniejszej wartości?",
    code: "SELECT nazwa, cena FROM produkty ???;",
    opts: [
      "ORDER BY cena DESC",
      "SORT BY cena DESC",
      "ORDER BY cena ASC",
      "GROUP BY cena DESC"
    ],
    ans: 0,
    exp: "DESC oznacza sortowanie malejące, a ASC rosnące (domyślne). W SQL nie istnieje klauzula SORT BY."
  },
  {
    id: 25,
    cat: "SQL",
    difficulty: "średnie",
    q: "Jak zliczyć liczbę gier w każdej kategorii za pomocą jednej kwerendy?",
    code: "SELECT id_kategorii, COUNT(*) FROM gry ???;",
    opts: [
      "GROUP BY id_kategorii",
      "ORDER BY id_kategorii",
      "HAVING id_kategorii",
      "COUNT BY id_kategorii"
    ],
    ans: 0,
    exp: "Gdy w SELECT łączymy kolumnę zwykłą z funkcją agregującą (COUNT, SUM, AVG), musimy pogrupować wyniki klauzulą GROUP BY po tej kolumnie."
  },
  {
    id: 26,
    cat: "SQL",
    difficulty: "średnie",
    q: "Co się stanie, jeśli wykonasz polecenie DELETE bez klauzuli WHERE?",
    code: "DELETE FROM zamowienia;",
    opts: [
      "Usunie wszystkie rekordy z tabeli zamowienia (struktura tabeli pozostanie)",
      "Usunie całą tabelę zamowienia wraz ze strukturą",
      "SQL zgłosi błąd składni i nic nie zrobi",
      "Usunie tylko ostatni dodany rekord"
    ],
    ans: 0,
    exp: "DELETE bez WHERE czyści wszystkie wiersze z tabeli, ale nie usuwa samej tabeli (od tego jest DROP TABLE). Na egzaminie zawsze sprawdzaj warunek WHERE!"
  },
  {
    id: 27,
    cat: "SQL",
    difficulty: "łatwe",
    q: "Która klauzula ogranicza wynik zapytania do pierwszych 5 rekordów?",
    code: "SELECT * FROM gry ORDER BY cena DESC ???;",
    opts: [
      "LIMIT 5",
      "TOP 5",
      "FIRST 5",
      "MAX 5"
    ],
    ans: 0,
    exp: "W MySQL/MariaDB (środowisko XAMPP na INF.03) do ograniczania liczby wierszy służy LIMIT n. Składnia TOP n pochodzi z SQL Servera."
  },

  // ================= JS (9 pytań) =================
  {
    id: 28,
    cat: "JS",
    difficulty: "łatwe",
    q: "Jak ukryć w JavaScript element HTML o id=\"panel\" za pomocą właściwości stylu?",
    code: 'const el = document.getElementById("panel");\n???',
    opts: [
      'el.style.display = "none";',
      'el.display = "hidden";',
      'el.style.visible = false;',
      'el.hide();'
    ],
    ans: 0,
    exp: 'Właściwość CSS display zmienia się w JS przez obiekt style: el.style.display = "none";. Aby pokazać ponownie, ustawia się np. "block" lub "flex".'
  },
  {
    id: 29,
    cat: "JS",
    difficulty: "średnie",
    q: "Co zwróci wyrażenie `obrazek.src.includes(\"gwiazdka_on\")`, jeśli atrybut src ma wartość `img/gwiazdka_on.png`?",
    code: 'const obrazek = document.getElementById("g1");\nif (obrazek.src.includes("gwiazdka_on")) { ... }',
    opts: [
      "true",
      "false",
      "Indeks znaku, od którego zaczyna się napis",
      "Błąd — metoda includes działa tylko na tablicach"
    ],
    ans: 0,
    exp: "Metoda String.prototype.includes() zwraca true/false, jeśli podciąg znajduje się w tekście. Pułapka CKE: obrazek.src zwraca pełny adres URL (np. http://localhost/img/...), dlatego includes() jest bezpieczniejsze niż ===."
  },
  {
    id: 30,
    cat: "JS",
    difficulty: "łatwe",
    q: "Która właściwość służy do odczytania tekstu wpisanego przez użytkownika do pola <input type=\"text\" id=\"kwota\">?",
    code: 'const pole = document.getElementById("kwota");',
    opts: [
      "pole.value",
      "pole.innerHTML",
      "pole.textContent",
      "pole.text"
    ],
    ans: 0,
    exp: "Dla elementów formularza (<input>, <textarea>, <select>) wartość odczytujemy i ustawiamy przez .value. innerHTML służy do znaczników typu <p> czy <div>."
  },
  {
    id: 31,
    cat: "JS",
    difficulty: "średnie",
    q: "Dlaczego w zadaniach obliczeniowych INF.03 wynik dodawania `a + b` pobranych z `<input>` czasem daje \"53\" zamiast 8?",
    code: 'let a = document.getElementById("a").value;\nlet b = document.getElementById("b").value;\nconsole.log(a + b); // "53"',
    opts: [
      "Ponieważ .value zawsze zwraca ciąg znaków (string) i operator + skleja napisy",
      "Ponieważ JavaScript zawsze traktuje liczby całkowite jako tekst",
      "Ponieważ trzeba użyć let zamiast const",
      "Ponieważ getElementById nie działa z liczbami"
    ],
    ans: 0,
    exp: "Wartość z inputa to zawsze string. Aby wykonać dodawanie matematyczne, użyj Number(a), parseInt(a) lub parseFloat(a)."
  },
  {
    id: 32,
    cat: "JS",
    difficulty: "łatwe",
    q: "Która metoda na obiekcie document wyszuka wszystkie elementy o klasie CSS \"karta\"?",
    code: "",
    opts: [
      'document.querySelectorAll(".karta")',
      'document.getElementById("karta")',
      'document.querySelector(".karta")',
      'document.getClass("karta")'
    ],
    ans: 0,
    exp: "querySelectorAll zwraca kolekcję (NodeList) wszystkich pasujących elementów. querySelector zwraca tylko PIERWSZY pasujący element."
  },
  {
    id: 33,
    cat: "JS",
    difficulty: "średnie",
    q: "Które zdarzenie w HTML/JS uruchamia funkcję po kliknięciu przycisku?",
    code: 'btn.addEventListener("???", mojaFunkcja);',
    opts: [
      "click",
      "onclick",
      "press",
      "change"
    ],
    ans: 0,
    exp: 'W metodzie addEventListener podajemy nazwę zdarzenia bez prefiksu "on" (np. "click", "input", "submit"). Prefiks "on" (onclick) stosuje się tylko jako atrybut HTML.'
  },
  {
    id: 34,
    cat: "JS",
    difficulty: "średnie",
    q: "Jak bezpiecznie zaokrąglić liczbę zmiennoprzecinkową `wynik` do dwóch miejsc po przecinku na potrzeby wyświetlenia ceny?",
    code: "let wynik = 12.3456;",
    opts: [
      "wynik.toFixed(2)",
      "Math.round(wynik, 2)",
      "wynik.round(2)",
      "Number.fix(wynik, 2)"
    ],
    ans: 0,
    exp: "Metoda toFixed(2) zwraca string sformatowany do 2 miejsc po przecinku (np. \"12.35\"). Pułapka CKE: Math.round() przyjmuje tylko jeden argument i zaokrągla do liczby całkowitej."
  },
  {
    id: 35,
    cat: "JS",
    difficulty: "łatwe",
    q: "Jaka jest różnica między operatorami `==` oraz `===` w JavaScript?",
    code: '5 == "5"   // true\n5 === "5"  // false',
    opts: [
      "`===` porównuje zarówno wartość, jak i typ danych",
      "`==` porównuje tylko typy danych",
      "`===` służy do przypisywania wartości do zmiennej",
      "Nie ma żadnej różnicy"
    ],
    ans: 0,
    exp: "Ścisłe porównanie === sprawdza wartość i typ bez automatycznej konwersji typów."
  },
  {
    id: 36,
    cat: "JS",
    difficulty: "trudne",
    q: "Co zwróci właściwość `element.classList.toggle(\"aktywny\")`?",
    code: "",
    opts: [
      "Doda klasę \"aktywny\" jeśli jej nie ma, lub usunie ją jeśli już jest",
      "Zawsze doda klasę \"aktywny\" i nadpisze pozostałe klasy",
      "Usuwa wszystkie klasy z elementu",
      "Sprawdza tylko, czy klasa istnieje, nie zmieniając jej"
    ],
    ans: 0,
    exp: "classList.toggle() to wygodny przełącznik klasy CSS (często używany w zakladkach i menu mobilnym). Do samego sprawdzenia służy classList.contains()."
  },

  // ================= PHP (9 pytań) =================
  {
    id: 37,
    cat: "PHP",
    difficulty: "łatwe",
    q: "Jaka jest poprawna kolejność argumentów funkcji `mysqli_connect` w PHP?",
    code: "$conn = mysqli_connect(???, ???, ???, ???);",
    opts: [
      "host, użytkownik, hasło, nazwa_bazy",
      "nazwa_bazy, host, użytkownik, hasło",
      "użytkownik, hasło, host, nazwa_bazy",
      "host, nazwa_bazy, użytkownik, hasło"
    ],
    ans: 0,
    exp: 'Standardowa kolejność w XAMPP na egzaminie INF.03 to: mysqli_connect("localhost", "root", "", "nazwa_bazy").'
  },
  {
    id: 38,
    cat: "PHP",
    difficulty: "łatwe",
    q: "Która tablica superglobalna przechowuje dane wysłane formularzem HTML z atrybutem `method=\"POST\"`?",
    code: "",
    opts: [
      "$_POST",
      "$_GET",
      "$_FORM",
      "$POST"
    ],
    ans: 0,
    exp: "Tablica superglobalna $_POST musi być zapisana wielkimi literami z podkreśleniem na początku. Kluczem tablicy jest atrybut name z pola formularza."
  },
  {
    id: 39,
    cat: "PHP",
    difficulty: "średnie",
    q: "Dlaczego przed odczytaniem `$_POST['nazwa']` w skrypcie PHP warto użyć `isset($_POST['nazwa'])`?",
    code: "if (isset($_POST['nazwa'])) {\n  $nazwa = $_POST['nazwa'];\n}",
    opts: [
      "Aby uniknąć ostrzeżenia (Undefined array key), gdy strona jest ładowana przed wysłaniem formularza",
      "Aby zaszyfrować wartość pola w bazie danych",
      "Aby wymusić wysłanie formularza metodą GET",
      "Ponieważ PHP nie pozwala używać $_POST poza instrukcją if"
    ],
    ans: 0,
    exp: "Gdy użytkownik otwiera stronę po raz pierwszy, tablica $_POST jest pusta. Sprawdzenie isset() chroni przed błędami/warningami PHP widocznymi w przeglądarce."
  },
  {
    id: 40,
    cat: "PHP",
    difficulty: "średnie",
    q: "Która funkcja PHP służy do wykonania zapytania SQL na otwartym połączeniu `$conn`?",
    code: '$sql = "SELECT * FROM gry";\n$wynik = ???;',
    opts: [
      "mysqli_query($conn, $sql)",
      "mysqli_query($sql, $conn)",
      "mysqli_exec($sql)",
      "mysql_fetch_row($conn, $sql)"
    ],
    ans: 0,
    exp: "Pułapka CKE: w funkcjach proceduralnych mysqli_* pierwszym argumentem jest zawsze identyfikator połączenia $conn, a drugim treść zapytania $sql."
  },
  {
    id: 41,
    cat: "PHP",
    difficulty: "średnie",
    q: "Która pętla poprawnie przechodzi przez wszystkie wiersze wyniku zapytania SELECT zwróconego przez `mysqli_query`?",
    code: 'while ($wiersz = ???($wynik)) {\n  echo $wiersz["nazwa"];\n}',
    opts: [
      "mysqli_fetch_assoc",
      "mysqli_num_rows",
      "mysqli_close",
      "mysqli_query"
    ],
    ans: 0,
    exp: "mysqli_fetch_assoc($wynik) zwraca kolejny wiersz jako tablicę asocjacyjną (klucze to nazwy kolumn). Możesz też użyć mysqli_fetch_array($wynik)."
  },
  {
    id: 42,
    cat: "PHP",
    difficulty: "łatwe",
    q: "Jakiego operatora w PHP używa się do łączenia (konkatenacji) ciągów tekstowych?",
    code: '$imie = "Jan";\necho "Cześć " ??? $imie;',
    opts: [
      ". (kropka)",
      "+ (plus)",
      "& (ampersand)",
      ", (przecinek w przypisaniu)"
    ],
    ans: 0,
    exp: "W PHP do łączenia napisów służy kropka (.). Operator + wykonuje dodawanie matematyczne — próba użycia go na tekstach kończy się błędem TypeError w PHP 8."
  },
  {
    id: 43,
    cat: "PHP",
    difficulty: "łatwe",
    q: "Która funkcja zamyka połączenie z bazą danych MySQL na końcu skryptu PHP?",
    code: "",
    opts: [
      "mysqli_close($conn);",
      "mysqli_end($conn);",
      "mysqli_stop($conn);",
      "close_db($conn);"
    ],
    ans: 0,
    exp: "Egzaminatorzy CKE sprawdzają obecność mysqli_close($conn); na końcu skryptu PHP — to jedno z najczęściej punktowanych kryteriów w arkuszach INF.03."
  },
  {
    id: 44,
    cat: "PHP",
    difficulty: "trudne",
    q: "Jak ustawić polskie znaki na połączeniu MySQL w PHP przed wykonaniem zapytania?",
    code: "",
    opts: [
      'mysqli_set_charset($conn, "utf8");',
      'mysqli_encoding($conn, "utf8_polish_ci");',
      'set_lang($conn, "pl");',
      'mysqli_header("UTF-8");'
    ],
    ans: 0,
    exp: 'Funkcja mysqli_set_charset($conn, "utf8") (lub "utf8mb4") zapobiega wyświetlaniu krzaczków zamiast polskich liter z bazy danych.'
  },
  {
    id: 45,
    cat: "PHP",
    difficulty: "średnie",
    q: "Która funkcja zwraca liczbę wierszy zwróconych przez zapytanie SELECT w zmiennej `$wynik`?",
    code: "$ile = ???($wynik);",
    opts: [
      "mysqli_num_rows",
      "mysqli_count",
      "mysqli_affected_rows",
      "sizeof"
    ],
    ans: 0,
    exp: "mysqli_num_rows($wynik) zwraca liczbę wierszy dla zapytań SELECT. mysqli_affected_rows($conn) dotyczy INSERT/UPDATE/DELETE."
  }
];
