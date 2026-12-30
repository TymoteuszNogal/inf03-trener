(function () {
  "use strict";

  function stripSqlComments(sql) {
    return String(sql || "")
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/--[^\n\r]*/g, " ")
      .replace(/#[^\n\r]*/g, " ");
  }

  function normalizeSql(sql) {
    return stripSqlComments(sql)
      .replace(/\s+/g, " ")
      .trim()
      .replace(/;+$/, "")
      .trim();
  }

  function stripPhpComments(code) {
    var src = String(code || "");
    var out = "";
    var i = 0;
    var inSingle = false;
    var inDouble = false;

    while (i < src.length) {
      var ch = src[i];
      var next = src[i + 1];

      if (inSingle) {
        out += ch;
        if (ch === "\\" && i + 1 < src.length) {
          out += next;
          i += 2;
          continue;
        }
        if (ch === "'") inSingle = false;
        i += 1;
        continue;
      }

      if (inDouble) {
        out += ch;
        if (ch === "\\" && i + 1 < src.length) {
          out += next;
          i += 2;
          continue;
        }
        if (ch === '"') inDouble = false;
        i += 1;
        continue;
      }

      if (ch === "'") {
        inSingle = true;
        out += ch;
        i += 1;
        continue;
      }
      if (ch === '"') {
        inDouble = true;
        out += ch;
        i += 1;
        continue;
      }
      if (ch === "/" && next === "/") {
        while (i < src.length && src[i] !== "\n") i += 1;
        continue;
      }
      if (ch === "#") {
        while (i < src.length && src[i] !== "\n") i += 1;
        continue;
      }
      if (ch === "/" && next === "*") {
        i += 2;
        while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i += 1;
        i += 2;
        out += " ";
        continue;
      }

      out += ch;
      i += 1;
    }

    return out;
  }

  function getTable(dbData, dbKey, tableName) {
    if (dbData && dbData.tables && dbData.tables[tableName]) {
      return dbData.tables[tableName];
    }
    if (dbData && dbData[tableName] && dbData[tableName].columns) {
      return dbData[tableName];
    }
    return databases[dbKey].tables[tableName];
  }

  function tableToObjects(table) {
    return table.rows.map(function (row) {
      var obj = {};
      for (var i = 0; i < table.columns.length; i += 1) {
        obj[table.columns[i]] = row[i];
      }
      return obj;
    });
  }

  function buildEvalResult(columns, rows, checks, customPassMsg, customFailMsg) {
    var passedCount = 0;
    for (var i = 0; i < checks.length; i += 1) {
      if (checks[i].pass) passedCount += 1;
    }
    var allPassed = passedCount === checks.length;
    var feedback = allPassed
      ? customPassMsg || "Zapytanie poprawne. Wszystkie warunki egzaminacyjne spełnione (" + passedCount + "/" + checks.length + ")."
      : customFailMsg || "Spełniono " + passedCount + " z " + checks.length + " kryteriów. Sprawdź wskazówki przy niespełnionych punktach.";

    return {
      pass: allPassed,
      columns: columns,
      rows: rows,
      checks: checks,
      feedback: feedback
    };
  }

  function emptySqlResult(checks, msg) {
    return {
      pass: false,
      columns: [],
      rows: [],
      checks: checks,
      feedback: msg || "Wpisz zapytanie SQL, aby uruchomić sprawdzanie."
    };
  }

  function extractSelectClause(sqlNorm) {
    var match = sqlNorm.match(/^SELECT\s+([\s\S]+?)\s+FROM\b/i);
    return match ? match[1].trim() : "";
  }

  function splitCsvColumns(selectClause) {
    if (!selectClause) return [];
    return selectClause.split(",").map(function (part) {
      return part.trim().replace(/^DISTINCT\s+/i, "");
    });
  }

  function stripTablePrefix(colExpr) {
    return colExpr
      .replace(/\s+AS\s+[\s\S]+$/i, "")
      .replace(/[`"']/g, "")
      .replace(/^[a-zA-Z_][a-zA-Z0-9_]*\./, "")
      .trim()
      .toLowerCase();
  }

  var databases = {
    gryTowarzyskie: {
      label: "gryTowarzyskie",
      description: "Tabela gier towarzyskich inspirowana arkuszem INF.03-07-26.06-SG (w trenerze modelowana jako tabela gry z zakresem minGraczy–maxGraczy).",
      tables: {
        gry: {
          columns: ["id", "nazwa", "minGraczy", "maxGraczy", "czasRozgrywki", "potrzebne"],
          rows: [
            [1, "Monopoly", 2, 6, 120, "plansza, kostki, banknoty, karty szansy"],
            [2, "Szachy", 2, 2, 45, "plansza, figury szachowe"],
            [3, "Uno", 2, 10, 20, "specjalne karty Uno"],
            [4, "Warcaby", 2, 2, 30, "plansza, pionki"],
            [5, "Osadnicy z Catanu", 3, 4, 120, "plansza, kostki, karty surowców"],
            [6, "Makao", 2, 3, 25, "karty klasyczne (52 szt.)"],
            [7, "Dixit", 3, 6, 30, "ilustrowane karty, plansza, znaczniki"],
            [8, "Statki", 2, 2, 15, "kartka w kratkę, długopis"],
            [9, "Piotruś", 2, 3, 15, "karty z parami obrazków"],
            [10, "Kalambury", 4, 12, 40, "karteczki, długopis, stoper"]
          ]
        }
      }
    },
    sklep: {
      label: "sklep (ćwiczenia JOIN i agregacje)",
      description: "Dwie powiązane tabele: produkty oraz kategorie (klasyczny schemat relacyjny INF.03).",
      tables: {
        kategorie: {
          columns: ["id", "nazwa_kategorii"],
          rows: [
            [1, "Peryferia"],
            [2, "Podzespoły"],
            [3, "Akcesoria"],
            [4, "Sieci"]
          ]
        },
        produkty: {
          columns: ["id", "nazwa", "cena", "ilosc", "id_kategorii"],
          rows: [
            [1, "Mysz bezprzewodowa", 79.99, 15, 1],
            [2, "Klawiatura mechaniczna", 249.00, 6, 1],
            [3, "Dysk SSD 1TB", 319.50, 9, 2],
            [4, "Pamięć RAM 16GB", 189.00, 12, 2],
            [5, "Podkładka pod mysz", 34.90, 28, 3],
            [6, "Kabel HDMI 2m", 24.50, 40, 3],
            [7, "Kabel Ethernet Cat6", 19.99, 55, 4],
            [8, "Hub USB-C 4 porty", 89.00, 14, 3]
          ]
        }
      }
    }
  };

  var sqlTasks = [
    {
      id: "sql-01",
      db: "gryTowarzyskie",
      difficulty: "podstawowe",
      day: 4,
      title: "Gry dla więcej niż 4 graczy (kw1)",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt: "Napisz zapytanie SQL dla tabeli gry, które wybierze jedynie nazwy gier oraz potrzebne materiały (nazwa, potrzebne) dla gier przeznaczonych dla więcej niż 4 graczy (maxGraczy > 4).",
      hints: [
        "W klauzuli SELECT wymień dokładnie dwie kolumny: nazwa, potrzebne (nie używaj gwiazdki *).",
        "W klauzuli WHERE zastosuj ścisłą nierówność: maxGraczy > 4."
      ],
      solutionSql: "SELECT nazwa, potrzebne FROM gry WHERE maxGraczy > 4;",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var baseChecks = [
          {
            pass: false,
            label: "Poprawne polecenie SELECT ... FROM gry",
            hint: "Rozpocznij od SELECT ... FROM gry."
          },
          {
            pass: false,
            label: "Wybrane dokładnie kolumny: nazwa i potrzebne",
            hint: "Użyj SELECT nazwa, potrzebne (bez * i bez dodatkowych kolumn)."
          },
          {
            pass: false,
            label: "Obecna klauzula WHERE filtrująca po maxGraczy",
            hint: "Dodaj WHERE maxGraczy > 4."
          },
          {
            pass: false,
            label: "Ścisły warunek maxGraczy > 4",
            hint: "Polecenie wymaga 'więcej niż 4 graczy', więc użyj operatora > (nie >=)."
          }
        ];

        if (!norm) return emptySqlResult(baseChecks);

        var cols = splitCsvColumns(extractSelectClause(norm)).map(stripTablePrefix);
        var hasSelectFrom = /^SELECT\s+[\s\S]+\s+FROM\s+`?gry`?\b/i.test(norm);
        var exactCols = cols.length === 2 && cols.indexOf("nazwa") !== -1 && cols.indexOf("potrzebne") !== -1;
        var hasWhereMax = /\bWHERE\b[\s\S]*\bmaxGraczy\b/i.test(norm);
        var strictGt4 = /\bWHERE\b[\s\S]*\bmaxGraczy\s*>\s*4\b/i.test(norm) && !/\bmaxGraczy\s*>=\s*4\b/i.test(norm);

        baseChecks[0].pass = hasSelectFrom;
        baseChecks[1].pass = exactCols;
        baseChecks[2].pass = hasWhereMax;
        baseChecks[3].pass = strictGt4;

        var rows = [];
        var outCols = ["nazwa", "potrzebne"];
        if (hasSelectFrom) {
          var records = tableToObjects(getTable(dbData, "gryTowarzyskie", "gry"));
          var gte4 = /\bmaxGraczy\s*>=\s*4\b/i.test(norm);
          if (strictGt4) {
            records = records.filter(function (r) { return Number(r.maxGraczy) > 4; });
          } else if (gte4) {
            records = records.filter(function (r) { return Number(r.maxGraczy) >= 4; });
          } else if (/\bmaxGraczy\s*<\s*4\b/i.test(norm)) {
            records = records.filter(function (r) { return Number(r.maxGraczy) < 4; });
          }
          rows = records.map(function (r) { return [r.nazwa, r.potrzebne]; });
        }

        return buildEvalResult(
          outCols,
          rows,
          baseChecks,
          "Poprawnie! Zwrócono 4 gry przeznaczone dla więcej niż 4 graczy (bez Osadników z Catanu z maxGraczy = 4)."
        );
      }
    },
    {
      id: "sql-02",
      db: "gryTowarzyskie",
      difficulty: "średnie",
      day: 4,
      title: "Średni czas gier dla 2 graczy z aliasem (kw2)",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt: "Napisz zapytanie SQL dla tabeli gry, które obliczy średnią arytmetyczną czasu rozgrywki (czasRozgrywki) dla gier przeznaczonych wyłącznie dla dwóch graczy (minGraczy = 2 AND maxGraczy = 2). Nadaj kolumnie wynikowej alias `średnia w minutach`.",
      hints: [
        "Użyj funkcji agregującej AVG(czasRozgrywki) i aliasu AS `średnia w minutach` (backticki dla spacji i polskich znaków).",
        "Wyłącznie dla 2 graczy oznacza jednoczesne spełnienie obu warunków: WHERE minGraczy = 2 AND maxGraczy = 2."
      ],
      solutionSql: "SELECT AVG(czasRozgrywki) AS `średnia w minutach` FROM gry WHERE minGraczy = 2 AND maxGraczy = 2;",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var checks = [
          {
            pass: false,
            label: "Używa funkcji AVG(czasRozgrywki)",
            hint: "W SELECT wpisz AVG(czasRozgrywki)."
          },
          {
            pass: false,
            label: "Poprawny alias: średnia w minutach",
            hint: "Dodaj AS `średnia w minutach` (lub w cudzysłowie)."
          },
          {
            pass: false,
            label: "Pobiera dane z tabeli gry",
            hint: "Upewnij się, że używasz FROM gry."
          },
          {
            pass: false,
            label: "Warunek minGraczy = 2",
            hint: "Dodaj minGraczy = 2 w klauzuli WHERE."
          },
          {
            pass: false,
            label: "Połączenie AND maxGraczy = 2",
            hint: "Aby wybrać gry tylko dla 2 graczy, połącz warunki operatorem AND i dodaj maxGraczy = 2."
          }
        ];

        if (!norm) return emptySqlResult(checks);

        var hasAvg = /\bAVG\s*\(\s*(`?gry`?\.)?`?czasRozgrywki`?\s*\)/i.test(norm);
        var hasAlias = /\bAS\s+[`"']\s*średnia w minutach\s*[`"']/i.test(norm);
        var hasFrom = /\bFROM\s+`?gry`?\b/i.test(norm);
        var hasMin2 = /\bWHERE\b[\s\S]*\bminGraczy\s*=\s*2\b/i.test(norm);
        var hasAndMax2 = /\bWHERE\b[\s\S]*\bAND\b[\s\S]*\bmaxGraczy\s*=\s*2\b/i.test(norm) ||
          /\bWHERE\b[\s\S]*\bmaxGraczy\s*=\s*2\b[\s\S]*\bAND\b[\s\S]*\bminGraczy\s*=\s*2\b/i.test(norm);

        checks[0].pass = hasAvg;
        checks[1].pass = hasAlias;
        checks[2].pass = hasFrom;
        checks[3].pass = hasMin2;
        checks[4].pass = hasAndMax2;

        var outCols = [hasAlias ? "średnia w minutach" : "AVG(czasRozgrywki)"];
        var rows = [];
        if (hasAvg && hasFrom) {
          var records = tableToObjects(getTable(dbData, "gryTowarzyskie", "gry"));
          if (hasMin2 && hasAndMax2) {
            records = records.filter(function (r) {
              return Number(r.minGraczy) === 2 && Number(r.maxGraczy) === 2;
            });
          } else if (hasMin2) {
            records = records.filter(function (r) { return Number(r.minGraczy) === 2; });
          } else if (/\bmaxGraczy\s*=\s*2\b/i.test(norm)) {
            records = records.filter(function (r) { return Number(r.maxGraczy) === 2; });
          }
          if (records.length > 0) {
            var sum = records.reduce(function (acc, r) { return acc + Number(r.czasRozgrywki); }, 0);
            var avg = Math.round((sum / records.length) * 100) / 100;
            rows = [[avg]];
          }
        }

        return buildEvalResult(
          outCols,
          rows,
          checks,
          "Świetnie! Średni czas dla gier wyłącznie 2-osobowych (Szachy 45, Warcaby 30, Statki 15) wynosi 30 minut."
        );
      }
    },
    {
      id: "sql-03",
      db: "gryTowarzyskie",
      difficulty: "egzaminacyjne",
      day: 5,
      title: "Najdłuższe gry — podzapytanie zagnieżdżone (kw3)",
      points: 5,
      source: "INF.03-07-26.06-SG",
      prompt: "Napisz zapytanie SQL dla tabeli gry, które wybierze jedynie nazwy gier o najdłuższym czasie rozgrywki. Jeśli kilka gier ma taki sam najdłuższy czas, zapytanie musi zwrócić wszystkie ich nazwy. Obowiązkowo użyj podzapytania zagnieżdżonego.",
      hints: [
        "W zewnętrznym zapytaniu wybierz jedynie nazwa: SELECT nazwa FROM gry WHERE czasRozgrywki = (...).",
        "W nawiasie umieść podzapytanie: SELECT MAX(czasRozgrywki) FROM gry (nie używaj LIMIT 1!)."
      ],
      solutionSql: "SELECT nazwa FROM gry WHERE czasRozgrywki = (SELECT MAX(czasRozgrywki) FROM gry);",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var checks = [
          {
            pass: false,
            label: "Zewnętrzne zapytanie wybiera wyłącznie kolumnę nazwa z tabeli gry",
            hint: "Użyj SELECT nazwa FROM gry."
          },
          {
            pass: false,
            label: "Warunek WHERE porównuje czasRozgrywki znakiem =",
            hint: "Napisz WHERE czasRozgrywki = (...)."
          },
          {
            pass: false,
            label: "Podzapytanie oblicza MAX(czasRozgrywki) z tabeli gry",
            hint: "Wewnątrz nawiasu wpisz SELECT MAX(czasRozgrywki) FROM gry."
          },
          {
            pass: false,
            label: "Brak obejścia LIMIT 1 (zachowuje wszystkie remisy)",
            hint: "Nie używaj ORDER BY ... LIMIT 1 — gdy dwie gry mają 120 minut, LIMIT 1 zgubi drugą z nich."
          }
        ];

        if (!norm) return emptySqlResult(checks);

        var cols = splitCsvColumns(extractSelectClause(norm)).map(stripTablePrefix);
        var outerOk = /^SELECT\s+[\s\S]+\s+FROM\s+`?gry`?\b/i.test(norm) && cols.length === 1 && cols[0] === "nazwa";
        var whereEqSub = /\bWHERE\s+(`?gry`?\.)?`?czasRozgrywki`?\s*=\s*\(/i.test(norm);
        var hasSubquery = /\(\s*SELECT\s+MAX\s*\(\s*(`?gry`?\.)?`?czasRozgrywki`?\s*\)\s+FROM\s+`?gry`?\s*\)/i.test(norm);
        var noLimit = !/\bLIMIT\s+1\b/i.test(norm);

        checks[0].pass = outerOk;
        checks[1].pass = whereEqSub;
        checks[2].pass = hasSubquery;
        checks[3].pass = noLimit;

        var rows = [];
        var outCols = ["nazwa"];
        if (/^SELECT\s+/i.test(norm) && /\bFROM\s+`?gry`?\b/i.test(norm)) {
          var records = tableToObjects(getTable(dbData, "gryTowarzyskie", "gry"));
          if (hasSubquery && whereEqSub) {
            var maxTime = records.reduce(function (m, r) {
              var t = Number(r.czasRozgrywki);
              return t > m ? t : m;
            }, -Infinity);
            rows = records
              .filter(function (r) { return Number(r.czasRozgrywki) === maxTime; })
              .map(function (r) { return [r.nazwa]; });
          } else if (/\bLIMIT\s+1\b/i.test(norm) && /\bORDER\s+BY\s+czasRozgrywki\s+DESC\b/i.test(norm)) {
            var sorted = records.slice().sort(function (a, b) {
              return Number(b.czasRozgrywki) - Number(a.czasRozgrywki);
            });
            rows = sorted.slice(0, 1).map(function (r) { return [r.nazwa]; });
          }
        }

        return buildEvalResult(
          outCols,
          rows,
          checks,
          "Idealnie! Podzapytanie zwróciło obie gry z najdłuższym czasem (120 min): Monopoly oraz Osadnicy z Catanu.",
          !noLimit
            ? "LIMIT 1 zwraca tylko jeden rekord i pomija remis (druga gra na 120 min przepada). Użyj podzapytania z MAX."
            : undefined
        );
      }
    },
    {
      id: "sql-04",
      db: "gryTowarzyskie",
      difficulty: "podstawowe",
      day: 5,
      title: "Gry karciane dla mniej niż 4 graczy (kw4)",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt: "Napisz zapytanie SQL dla tabeli gry, które wybierze jedynie nazwy gier karcianych (pole potrzebne zawiera cząstkę 'karty') przeznaczonych dla mniej niż 4 graczy (maxGraczy < 4).",
      hints: [
        "Wyszukiwanie fragmentu tekstu w SQL wykonuje się operatorem LIKE z symbolami procentu: potrzebne LIKE '%karty%'.",
        "Połącz oba warunki operatorem AND i pamiętaj o ścisłej nierówności maxGraczy < 4."
      ],
      solutionSql: "SELECT nazwa FROM gry WHERE potrzebne LIKE '%karty%' AND maxGraczy < 4;",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var checks = [
          {
            pass: false,
            label: "Wybiera wyłącznie kolumnę nazwa z tabeli gry",
            hint: "Użyj SELECT nazwa FROM gry."
          },
          {
            pass: false,
            label: "Filtruje pole potrzebne operatorem LIKE '%karty%'",
            hint: "Użyj zapisu potrzebne LIKE '%karty%' (z procentami z obu stron)."
          },
          {
            pass: false,
            label: "Łączy warunki operatorem AND",
            hint: "Połącz oba warunki słowem kluczowym AND."
          },
          {
            pass: false,
            label: "Ścisły warunek maxGraczy < 4",
            hint: "'Mniej niż 4 graczy' to < 4, nie <= 4."
          }
        ];

        if (!norm) return emptySqlResult(checks);

        var cols = splitCsvColumns(extractSelectClause(norm)).map(stripTablePrefix);
        var outerOk = /^SELECT\s+[\s\S]+\s+FROM\s+`?gry`?\b/i.test(norm) && cols.length === 1 && cols[0] === "nazwa";
        var hasLike = /\bpotrzebne\s+LIKE\s+['"]%karty%['"]/i.test(norm);
        var hasAnd = /\bWHERE\b[\s\S]*\bAND\b/i.test(norm);
        var hasLt4 = /\bmaxGraczy\s*<\s*4\b/i.test(norm) && !/\bmaxGraczy\s*<=\s*4\b/i.test(norm);

        checks[0].pass = outerOk;
        checks[1].pass = hasLike;
        checks[2].pass = hasAnd;
        checks[3].pass = hasLt4;

        var rows = [];
        if (/^SELECT\s+/i.test(norm) && /\bFROM\s+`?gry`?\b/i.test(norm)) {
          var records = tableToObjects(getTable(dbData, "gryTowarzyskie", "gry"));
          var lte4 = /\bmaxGraczy\s*<=\s*4\b/i.test(norm);
          if (hasLike) {
            records = records.filter(function (r) {
              return String(r.potrzebne).toLowerCase().indexOf("karty") !== -1;
            });
          }
          if (hasLt4) {
            records = records.filter(function (r) { return Number(r.maxGraczy) < 4; });
          } else if (lte4) {
            records = records.filter(function (r) { return Number(r.maxGraczy) <= 4; });
          }
          rows = records.map(function (r) { return [r.nazwa]; });
        }

        return buildEvalResult(
          ["nazwa"],
          rows,
          checks,
          "Poprawnie! Wybrano gry Makao i Piotruś — odrzucono zarówno gry bez słowa 'karty' (np. Statki), jak i Osadników z Catanu (maxGraczy = 4)."
        );
      }
    },
    {
      id: "sql-05",
      db: "sklep",
      difficulty: "podstawowe",
      day: 5,
      title: "Produkty tańsze niż 100 zł malejąco",
      points: 4,
      source: "Trening CKE",
      prompt: "W bazie sklep napisz zapytanie SQL dla tabeli produkty, które wybierze nazwy i ceny (nazwa, cena) produktów tańszych niż 100 zł (cena < 100), posortowane malejąco według ceny.",
      hints: [
        "W klauzuli WHERE wpisz cena < 100.",
        "Sortowanie malejące realizuje klauzula ORDER BY cena DESC na końcu zapytania."
      ],
      solutionSql: "SELECT nazwa, cena FROM produkty WHERE cena < 100 ORDER BY cena DESC;",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var checks = [
          {
            pass: false,
            label: "Wybiera dokładnie kolumny nazwa i cena z tabeli produkty",
            hint: "Użyj SELECT nazwa, cena FROM produkty."
          },
          {
            pass: false,
            label: "Filtruje produkty warunkiem WHERE cena < 100",
            hint: "Dodaj WHERE cena < 100."
          },
          {
            pass: false,
            label: "Sortuje wynik klauzulą ORDER BY cena",
            hint: "Na końcu zapytania dodaj ORDER BY cena DESC."
          },
          {
            pass: false,
            label: "Używa sortowania malejącego DESC",
            hint: "Domyślne sortowanie w SQL to ASC (rosnące). Aby posortować malejąco, dopisz DESC."
          }
        ];

        if (!norm) return emptySqlResult(checks);

        var cols = splitCsvColumns(extractSelectClause(norm)).map(stripTablePrefix);
        var outerOk = /^SELECT\s+[\s\S]+\s+FROM\s+`?produkty`?\b/i.test(norm) &&
          cols.length === 2 && cols.indexOf("nazwa") !== -1 && cols.indexOf("cena") !== -1;
        var hasLt100 = /\bWHERE\b[\s\S]*\bcena\s*<\s*100(\.0+)?\b/i.test(norm) && !/\bcena\s*<=\s*100\b/i.test(norm);
        var hasOrderBy = /\bORDER\s+BY\s+(`?produkty`?\.)?`?cena`?\b/i.test(norm);
        var hasDesc = /\bORDER\s+BY\s+(`?produkty`?\.)?`?cena`?\s+DESC\b/i.test(norm);

        checks[0].pass = outerOk;
        checks[1].pass = hasLt100;
        checks[2].pass = hasOrderBy;
        checks[3].pass = hasDesc;

        var rows = [];
        if (/^SELECT\s+/i.test(norm) && /\bFROM\s+`?produkty`?\b/i.test(norm)) {
          var records = tableToObjects(getTable(dbData, "sklep", "produkty"));
          if (hasLt100) {
            records = records.filter(function (r) { return Number(r.cena) < 100; });
          } else if (/\bcena\s*<=\s*100\b/i.test(norm)) {
            records = records.filter(function (r) { return Number(r.cena) <= 100; });
          }
          if (hasOrderBy) {
            records = records.slice().sort(function (a, b) {
              return hasDesc ? Number(b.cena) - Number(a.cena) : Number(a.cena) - Number(b.cena);
            });
          }
          rows = records.map(function (r) { return [r.nazwa, Number(r.cena).toFixed(2)]; });
        }

        return buildEvalResult(
          ["nazwa", "cena"],
          rows,
          checks,
          "Dobrze! Wybrano 5 produktów poniżej 100 zł, posortowanych od najdroższego (89.00) do najtańszego (19.99)."
        );
      }
    },
    {
      id: "sql-06",
      db: "sklep",
      difficulty: "średnie",
      day: 6,
      title: "Łączenie tabel — INNER JOIN produktów z kategoriami",
      points: 5,
      source: "Trening CKE",
      prompt: "W bazie sklep napisz zapytanie SQL łączące tabele produkty i kategorie za pomocą INNER JOIN. Wyświetl nazwę produktu (nazwa) oraz nazwę jego kategorii (nazwa_kategorii), łącząc rekordy warunkiem ON produkty.id_kategorii = kategorie.id.",
      hints: [
        "Połącz tabele zapisem: FROM produkty INNER JOIN kategorie ON produkty.id_kategorii = kategorie.id.",
        "W SELECT podaj dokładnie produkty.nazwa, kategorie.nazwa_kategorii."
      ],
      solutionSql: "SELECT produkty.nazwa, kategorie.nazwa_kategorii FROM produkty INNER JOIN kategorie ON produkty.id_kategorii = kategorie.id;",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var checks = [
          {
            pass: false,
            label: "Wybiera kolumny nazwa i nazwa_kategorii",
            hint: "Użyj SELECT produkty.nazwa, kategorie.nazwa_kategorii."
          },
          {
            pass: false,
            label: "Łączy tabele produkty i kategorie operatorem INNER JOIN (lub JOIN)",
            hint: "Użyj FROM produkty INNER JOIN kategorie (lub w odwrotnej kolejności)."
          },
          {
            pass: false,
            label: "Poprawny warunek łączenia ON po id_kategorii = id",
            hint: "Dodaj ON produkty.id_kategorii = kategorie.id."
          },
          {
            pass: false,
            label: "Poprawna kolejność klauzul SELECT ... FROM ... JOIN ... ON ...",
            hint: "Upewnij się, że klauzula ON znajduje się bezpośrednio po JOIN."
          }
        ];

        if (!norm) return emptySqlResult(checks);

        var cols = splitCsvColumns(extractSelectClause(norm)).map(stripTablePrefix);
        var colsOk = cols.length === 2 && cols.indexOf("nazwa") !== -1 && cols.indexOf("nazwa_kategorii") !== -1;
        var joinOk = /\bFROM\s+`?(produkty|kategorie)`?(?:\s+(?:AS\s+)?[a-zA-Z_][a-zA-Z0-9_]*)?\s+(?:INNER\s+)?JOIN\s+`?(kategorie|produkty)`?(?:\s+(?:AS\s+)?[a-zA-Z_][a-zA-Z0-9_]*)?\s+ON\b/i.test(norm);
        var bothTables = /\bprodukty\b/i.test(norm) && /\bkategorie\b/i.test(norm);
        var onOk = /\bON\s+[a-zA-Z0-9_`.]*\bid_kategorii`?\s*=\s*[a-zA-Z0-9_`.]*\bid`?(?:\b|$)/i.test(norm) ||
          /\bON\s+[a-zA-Z0-9_`.]*\bid`?\s*=\s*[a-zA-Z0-9_`.]*\bid_kategorii`?(?:\b|$)/i.test(norm);

        checks[0].pass = colsOk;
        checks[1].pass = joinOk && bothTables;
        checks[2].pass = onOk;
        checks[3].pass = /^SELECT\s+/i.test(norm) && joinOk && onOk;

        var rows = [];
        if (joinOk && bothTables && onOk) {
          var produkty = tableToObjects(getTable(dbData, "sklep", "produkty"));
          var kategorie = tableToObjects(getTable(dbData, "sklep", "kategorie"));
          var catMap = {};
          kategorie.forEach(function (k) { catMap[k.id] = k.nazwa_kategorii; });
          rows = produkty
            .filter(function (p) { return catMap[p.id_kategorii] !== undefined; })
            .map(function (p) { return [p.nazwa, catMap[p.id_kategorii]]; });
        }

        return buildEvalResult(
          ["nazwa", "nazwa_kategorii"],
          rows,
          checks,
          "Poprawnie połączono 8 produktów z ich kategoriami za pomocą INNER JOIN."
        );
      }
    },
    {
      id: "sql-07",
      db: "sklep",
      difficulty: "egzaminacyjne",
      day: 6,
      title: "Zliczanie produktów w kategoriach (GROUP BY + COUNT)",
      points: 5,
      source: "Trening CKE",
      prompt: "W bazie sklep napisz zapytanie SQL, które wyświetli nazwę każdej kategorii (nazwa_kategorii) oraz liczbę produktów w tej kategorii (użyj funkcji COUNT, możesz dodać alias np. liczba_produktow). Połącz tabele przez JOIN i użyj GROUP BY.",
      hints: [
        "W SELECT użyj kategorie.nazwa_kategorii, COUNT(produkty.id) AS liczba_produktow (dozwolone też COUNT(*)).",
        "Na końcu dodaj GROUP BY kategorie.nazwa_kategorii (lub GROUP BY kategorie.id)."
      ],
      solutionSql: "SELECT kategorie.nazwa_kategorii, COUNT(produkty.id) AS liczba_produktow FROM kategorie INNER JOIN produkty ON kategorie.id = produkty.id_kategorii GROUP BY kategorie.nazwa_kategorii;",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var checks = [
          {
            pass: false,
            label: "Wybiera kolumnę nazwa_kategorii",
            hint: "Dodaj kategorie.nazwa_kategorii w klauzuli SELECT."
          },
          {
            pass: false,
            label: "Używa funkcji agregującej COUNT(...)",
            hint: "Dodaj COUNT(produkty.id) lub COUNT(*) w SELECT."
          },
          {
            pass: false,
            label: "Łączy tabele kategorie i produkty (JOIN ... ON)",
            hint: "Połącz tabele warunkiem ON kategorie.id = produkty.id_kategorii."
          },
          {
            pass: false,
            label: "Grupuje wyniki klauzulą GROUP BY po kategorii",
            hint: "Na końcu zapytania dopisz GROUP BY kategorie.nazwa_kategorii."
          },
          {
            pass: false,
            label: "Poprawna kolejność klauzul (GROUP BY po FROM/JOIN)",
            hint: "GROUP BY zawsze występuje po FROM / JOIN / ON / WHERE."
          }
        ];

        if (!norm) return emptySqlResult(checks);

        var selectClause = extractSelectClause(norm);
        var hasCatCol = /\bnazwa_kategorii\b/i.test(selectClause);
        var hasCount = /\bCOUNT\s*\(\s*(?:\*|[a-zA-Z0-9_`.]+)\s*\)/i.test(selectClause);
        var joinOk = /\b(?:INNER\s+|LEFT\s+)?JOIN\s+`?(produkty|kategorie)`?/i.test(norm) &&
          /\bON\s+[a-zA-Z0-9_`.]*\b(?:id|id_kategorii)`?\s*=\s*[a-zA-Z0-9_`.]*\b(?:id_kategorii|id)`?/i.test(norm) &&
          /\bprodukty\b/i.test(norm) && /\bkategorie\b/i.test(norm);
        var hasGroupBy = /\bGROUP\s+BY\s+[a-zA-Z0-9_`.]*\b(?:nazwa_kategorii|id)\b/i.test(norm);
        var orderOk = /^SELECT\b[\s\S]*\bFROM\b[\s\S]*\bJOIN\b[\s\S]*\bON\b[\s\S]*\bGROUP\s+BY\b/i.test(norm);

        checks[0].pass = hasCatCol;
        checks[1].pass = hasCount;
        checks[2].pass = joinOk;
        checks[3].pass = hasGroupBy;
        checks[4].pass = orderOk;

        var aliasMatch = selectClause.match(/COUNT\s*\([^)]*\)\s+AS\s+[`"']?([^`"'\s,]+)[`"']?/i);
        var countLabel = aliasMatch ? aliasMatch[1] : "COUNT(produkty.id)";

        var rows = [];
        if (hasCatCol && hasCount && joinOk && hasGroupBy) {
          var produkty = tableToObjects(getTable(dbData, "sklep", "produkty"));
          var kategorie = tableToObjects(getTable(dbData, "sklep", "kategorie"));
          var counts = {};
          produkty.forEach(function (p) {
            counts[p.id_kategorii] = (counts[p.id_kategorii] || 0) + 1;
          });
          rows = kategorie
            .filter(function (k) { return counts[k.id] > 0 || /\bLEFT\s+JOIN\b/i.test(norm); })
            .map(function (k) { return [k.nazwa_kategorii, counts[k.id] || 0]; });
        }

        return buildEvalResult(
          ["nazwa_kategorii", countLabel],
          rows,
          checks,
          "Świetnie! Pogrupowano produkty według kategorii: Peryferia (2), Podzespoły (2), Akcesoria (3), Sieci (1)."
        );
      }
    },
    {
      id: "sql-08",
      db: "gryTowarzyskie",
      difficulty: "średnie",
      day: 6,
      title: "Aktualizacja czasu rozgrywki (UPDATE)",
      points: 4,
      source: "Trening CKE",
      prompt: "W bazie gryTowarzyskie zaktualizuj w tabeli gry czas rozgrywki gry o nazwie 'Uno', ustawiając wartość czasRozgrywki na 45 minut. Pamiętaj o klauzuli WHERE!",
      hints: [
        "Składnia aktualizacji to: UPDATE tabela SET kolumna = nowa_wartosc WHERE warunek;.",
        "Użyj dokładnie: WHERE nazwa = 'Uno' (bez WHERE nadpiszesz wszystkie 10 wierszy!)."
      ],
      solutionSql: "UPDATE gry SET czasRozgrywki = 45 WHERE nazwa = 'Uno';",
      evaluate: function (sql, dbData) {
        var norm = normalizeSql(sql);
        var checks = [
          {
            pass: false,
            label: "Poprawne polecenie UPDATE gry",
            hint: "Rozpocznij od UPDATE gry."
          },
          {
            pass: false,
            label: "Ustawia czasRozgrywki = 45 w klauzuli SET",
            hint: "Użyj zapisu SET czasRozgrywki = 45."
          },
          {
            pass: false,
            label: "Zawiera klauzulę WHERE (ochrona przed nadpisaniem całej tabeli)",
            hint: "Zawsze dodawaj WHERE przy UPDATE, aby zmienić tylko wybrany rekord!"
          },
          {
            pass: false,
            label: "Filtruje dokładnie grę nazwa = 'Uno'",
            hint: "Wpisz WHERE nazwa = 'Uno'."
          }
        ];

        if (!norm) return emptySqlResult(checks);

        var hasUpdate = /^UPDATE\s+`?gry`?\b/i.test(norm);
        var setMatch = norm.match(/\bSET\s+`?czasRozgrywki`?\s*=\s*(\d+)\b/i);
        var setOk = Boolean(setMatch && Number(setMatch[1]) === 45);
        var hasWhere = /\bWHERE\b/i.test(norm);
        var whereUno = /\bWHERE\s+`?nazwa`?\s*=\s*['"]uno['"]/i.test(norm);

        checks[0].pass = hasUpdate;
        checks[1].pass = setOk;
        checks[2].pass = hasWhere;
        checks[3].pass = whereUno;

        var table = getTable(dbData, "gryTowarzyskie", "gry");
        var outCols = table.columns.slice();
        var rows = [];

        if (hasUpdate && setMatch) {
          var newVal = Number(setMatch[1]);
          var cloned = table.rows.map(function (r) { return r.slice(); });
          var nameIdx = table.columns.indexOf("nazwa");
          var timeIdx = table.columns.indexOf("czasRozgrywki");

          if (whereUno) {
            rows = cloned
              .filter(function (r) { return String(r[nameIdx]).toLowerCase() === "uno"; })
              .map(function (r) {
                r[timeIdx] = newVal;
                return r;
              });
          } else if (!hasWhere) {
            rows = cloned.map(function (r) {
              r[timeIdx] = newVal;
              return r;
            });
          }
        }

        return buildEvalResult(
          outCols,
          rows,
          checks,
          "Zaktualizowano 1 rekord (id = 3, Uno): czasRozgrywki zmieniono z 20 na 45 minut.",
          !hasWhere && hasUpdate
            ? "Uwaga: brak klauzuli WHERE! W prawdziwej bazie nadpisałbyś czas rozgrywki we wszystkich 10 grach."
            : undefined
        );
      }
    }
  ];

  var phpTasks = [
    {
      id: "php-01",
      difficulty: "podstawowe",
      day: 9,
      title: "Połączenie z bazą MySQLi, UTF-8 i obsługa błędu",
      points: 4,
      source: "Trening CKE",
      prompt: "Napisz skrypt PHP, który połączy się z bazą danych gryTowarzyskie (localhost, root, puste hasło), sprawdzi czy połączenie się udało, ustawi kodowanie polskich znaków utf8 oraz zamknie połączenie na końcu skryptu.",
      requirements: [
        "Nawiąż połączenie funkcją mysqli_connect(\"localhost\", \"root\", \"\", \"gryTowarzyskie\")",
        "Sprawdź błąd połączenia (if (!$conn) lub mysqli_connect_error / mysqli_connect_errno)",
        "Ustaw polskie znaki funkcją mysqli_set_charset($conn, \"utf8\")",
        "Zamknij połączenie funkcją mysqli_close($conn)"
      ],
      starterCode: "<?php\n// 1. Połącz się z bazą gryTowarzyskie\n\n// 2. Sprawdź błąd połączenia\n\n// 3. Ustaw kodowanie utf8\n\n// 4. Zamknij połączenie\n?>",
      solutionCode: "<?php\n$conn = mysqli_connect(\"localhost\", \"root\", \"\", \"gryTowarzyskie\");\n\nif (!$conn) {\n    die(\"Błąd połączenia z bazą: \" . mysqli_connect_error());\n}\n\nmysqli_set_charset($conn, \"utf8\");\n\necho \"Połączono poprawnie z bazą danych.\";\n\nmysqli_close($conn);\n?>",
      hints: [
        "Kolejność argumentów w mysqli_connect to zawsze: serwer, użytkownik, hasło, nazwa_bazy.",
        "Po sprawdzeniu if (!$conn) użyj die(\"Błąd: \" . mysqli_connect_error()); aby przerwać skrypt w razie awarii."
      ],
      checks: [
        {
          id: "c1",
          label: "Poprawny znacznik otwierający <?php",
          test: function (code) {
            return /^\s*<\?php\b/.test(code);
          },
          hint: "Rozpocznij plik od znacznika <?php."
        },
        {
          id: "c2",
          label: "Połączenie mysqli_connect z hostem, użytkownikiem, hasłem i bazą gryTowarzyskie",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /mysqli_connect\s*\([^)]*["']localhost["'][^)]*["']root["'][^)]*["']['"]?[^)]*["']gryTowarzyskie["']\s*\)/i.test(clean);
          },
          hint: "Użyj mysqli_connect(\"localhost\", \"root\", \"\", \"gryTowarzyskie\")."
        },
        {
          id: "c3",
          label: "Sprawdzenie błędu połączenia (if + die/exit/echo)",
          test: function (code) {
            var clean = stripPhpComments(code);
            var hasCheck = /if\s*\(\s*!\s*\$[a-zA-Z_]\w*\s*\)/.test(clean) || /mysqli_connect_(?:error|errno)\s*\(/.test(clean);
            var hasAction = /\b(?:die|exit|echo)\b/.test(clean);
            return hasCheck && hasAction;
          },
          hint: "Dodaj warunek if (!$conn) { die(\"Błąd: \" . mysqli_connect_error()); }."
        },
        {
          id: "c4",
          label: "Ustawienie zestawu znaków mysqli_set_charset(..., \"utf8\")",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /mysqli_set_charset\s*\(\s*\$[a-zA-Z_]\w*\s*,\s*["']utf8(?:mb4)?["']\s*\)/i.test(clean);
          },
          hint: "Wywołaj mysqli_set_charset($conn, \"utf8\"); aby polskie znaki wyświetlały się poprawnie."
        },
        {
          id: "c5",
          label: "Zamknięcie połączenia funkcją mysqli_close",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /mysqli_close\s*\(\s*\$[a-zA-Z_]\w*\s*\)/.test(clean);
          },
          hint: "Na końcu skryptu wywołaj mysqli_close($conn);."
        }
      ]
    },
    {
      id: "php-02",
      difficulty: "średnie",
      day: 9,
      title: "Pobranie i wyświetlenie listy rekordów pętlą while",
      points: 5,
      source: "Trening CKE",
      prompt: "Napisz skrypt PHP, który połączy się z bazą gryTowarzyskie, pobierze nazwy i czas rozgrywki z tabeli gry, a następnie wypisze każdy rekord jako element listy <li> przy pomocy pętli while oraz mysqli_fetch_array lub mysqli_fetch_assoc.",
      requirements: [
        "Połącz się przez mysqli_connect i ustaw utf8 (mysqli_set_charset)",
        "Wykonaj zapytanie SELECT nazwa, czasRozgrywki FROM gry przez mysqli_query",
        "Przejdź po wynikach pętlą while z mysqli_fetch_array lub mysqli_fetch_assoc",
        "Wypisz dane z wiersza w elemencie <li>...</li> za pomocą echo",
        "Zamknij połączenie mysqli_close"
      ],
      starterCode: "<?php\n$conn = mysqli_connect(\"localhost\", \"root\", \"\", \"gryTowarzyskie\");\nmysqli_set_charset($conn, \"utf8\");\n\n// Wykonaj zapytanie SELECT i wypisz wyniki w pętli while jako <li>\n\nmysqli_close($conn);\n?>",
      solutionCode: "<?php\n$conn = mysqli_connect(\"localhost\", \"root\", \"\", \"gryTowarzyskie\");\nmysqli_set_charset($conn, \"utf8\");\n\n$sql = \"SELECT nazwa, czasRozgrywki FROM gry\";\n$res = mysqli_query($conn, $sql);\n\necho \"<ul>\";\nwhile ($row = mysqli_fetch_assoc($res)) {\n    echo \"<li>\" . htmlspecialchars($row[\"nazwa\"]) . \" — \" . (int)$row[\"czasRozgrywki\"] . \" min</li>\";\n}\necho \"</ul>\";\n\nmysqli_close($conn);\n?>",
      hints: [
        "Wynik mysqli_query($conn, $sql) przypisz do zmiennej (np. $res), a następnie przekaż do while ($row = mysqli_fetch_assoc($res)).",
        "Pamiętaj, że każdy element listy HTML powinien być wypisany wewnątrz <li>...</li>."
      ],
      checks: [
        {
          id: "c1",
          label: "Połączenie mysqli_connect oraz kodowanie mysqli_set_charset",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /mysqli_connect\s*\(/.test(clean) && /mysqli_set_charset\s*\(/.test(clean);
          },
          hint: "Upewnij się, że wywołujesz mysqli_connect i mysqli_set_charset."
        },
        {
          id: "c2",
          label: "Zapytanie SELECT na tabeli gry wykonane przez mysqli_query",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /mysqli_query\s*\(/.test(clean) && /\bSELECT\b[\s\S]*\bFROM\s+gry\b/i.test(clean);
          },
          hint: "Zbuduj zapytanie SELECT nazwa, czasRozgrywki FROM gry i przekaż je do mysqli_query($conn, $sql)."
        },
        {
          id: "c3",
          label: "Pętla while z mysqli_fetch_array lub mysqli_fetch_assoc",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /while\s*\(\s*\$[a-zA-Z_]\w*\s*=\s*mysqli_fetch_(?:array|assoc)\s*\(\s*\$[a-zA-Z_]\w*\s*\)\s*\)/.test(clean);
          },
          hint: "Użyj pętli: while ($row = mysqli_fetch_assoc($res)) { ... }."
        },
        {
          id: "c4",
          label: "Wyświetlenie danych z wiersza wewnątrz tagu <li> (echo)",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /\becho\b[\s\S]*<li>/i.test(clean) && /\$[a-zA-Z_]\w*\s*\[/.test(clean);
          },
          hint: "W pętli wypisz element listy: echo \"<li>\" . $row[\"nazwa\"] . \"</li>\";."
        },
        {
          id: "c5",
          label: "Zamknięcie połączenia funkcją mysqli_close",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /mysqli_close\s*\(\s*\$[a-zA-Z_]\w*\s*\)/.test(clean);
          },
          hint: "Nie zapomnij o mysqli_close($conn); na końcu skryptu."
        }
      ]
    },
    {
      id: "php-03",
      difficulty: "średnie",
      day: 10,
      title: "Obsługa formularza $_POST z walidacją !empty",
      points: 4,
      source: "Trening CKE",
      prompt: "Napisz skrypt PHP obsługujący dane przesłane z formularza metodą POST (pola: nazwa oraz czas). Sprawdź, czy oba pola nie są puste za pomocą !empty, zabezpiecz wyświetlaną nazwę funkcją htmlspecialchars i wypisz komunikat sukcesu lub błędu (gałąź else).",
      requirements: [
        "Sprawdź oba pola formularza: $_POST['nazwa'] oraz $_POST['czas']",
        "Zweryfikuj niepustość za pomocą warunku if z !empty(...)",
        "Zabezpiecz dane tekstowe przed XSS funkcją htmlspecialchars(...)",
        "Wypisz komunikat potwierdzający w gałęzi if oraz komunikat o błędzie w gałęzi else"
      ],
      starterCode: "<?php\n// Sprawdź metodę POST oraz niepustość pól nazwa i czas\n\n?>",
      solutionCode: "<?php\nif (!empty($_POST[\"nazwa\"]) && !empty($_POST[\"czas\"])) {\n    $nazwa = htmlspecialchars(trim($_POST[\"nazwa\"]));\n    $czas = (int)$_POST[\"czas\"];\n    echo \"Dodano grę: \" . $nazwa . \" (\" . $czas . \" min).\";\n} else {\n    echo \"Uzupełnij oba pola formularza.\";\n}\n?>",
      hints: [
        "Użyj instrukcji warunkowej: if (!empty($_POST[\"nazwa\"]) && !empty($_POST[\"czas\"])).",
        "W gałęzi else poinformuj użytkownika, że pola muszą być wypełnione."
      ],
      checks: [
        {
          id: "c1",
          label: "Odczyt pola nazwa z tablicy $_POST",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /\$_POST\s*\[\s*["']nazwa["']\s*\]/.test(clean);
          },
          hint: "Odwołaj się do $_POST[\"nazwa\"]."
        },
        {
          id: "c2",
          label: "Odczyt pola czas z tablicy $_POST",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /\$_POST\s*\[\s*["']czas["']\s*\]/.test(clean);
          },
          hint: "Odwołaj się do $_POST[\"czas\"]."
        },
        {
          id: "c3",
          label: "Walidacja niepustości przy użyciu !empty(...) dla obu pól",
          test: function (code) {
            var clean = stripPhpComments(code);
            var matches = clean.match(/!\s*empty\s*\(/g);
            return Boolean(matches && matches.length >= 2);
          },
          hint: "Sprawdź oba pola: if (!empty($_POST[\"nazwa\"]) && !empty($_POST[\"czas\"]))."
        },
        {
          id: "c4",
          label: "Bezpieczne escapowanie tekstu funkcją htmlspecialchars",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /htmlspecialchars\s*\(/.test(clean);
          },
          hint: "Przepuść dane użytkownika przez htmlspecialchars(...), zanim wypiszesz je na stronie."
        },
        {
          id: "c5",
          label: "Komunikat sukcesu (if) oraz komunikat błędu (else) z echo",
          test: function (code) {
            var clean = stripPhpComments(code);
            var echoCount = (clean.match(/\becho\b/g) || []).length;
            return /\belse\b/.test(clean) && echoCount >= 2;
          },
          hint: "Wypisz komunikat potwierdzający w if i komunikat błędu w else (oba przez echo)."
        }
      ]
    },
    {
      id: "php-04",
      difficulty: "egzaminacyjne",
      day: 10,
      title: "Pełny skrypt INF.03: $_POST + INSERT INTO + MySQLi",
      points: 6,
      source: "Trening CKE",
      prompt: "Napisz kompletny skrypt PHP w stylu arkusza INF.03: połącz się z bazą gryTowarzyskie (utf8), odbierz pola nazwa oraz czasRozgrywki z $_POST, sprawdź !empty, zapisz nowy rekord poleceniem INSERT INTO gry (użyj prepared statement albo mysqli_real_escape_string i rzutowania (int)), wypisz komunikat i zamknij połączenie.",
      requirements: [
        "Połącz się z bazą gryTowarzyskie (mysqli_connect + mysqli_set_charset)",
        "Odbierz $_POST['nazwa'] oraz $_POST['czasRozgrywki'] i zweryfikuj !empty",
        "Zabezpiecz dane przed SQL Injection (mysqli_prepare + bind_param lub mysqli_real_escape_string + (int))",
        "Wykonaj zapytanie INSERT INTO gry (nazwa, czasRozgrywki) VALUES (...)",
        "Wyświetl komunikat zwrotny (echo) i zamknij połączenie mysqli_close"
      ],
      starterCode: "<?php\n$conn = mysqli_connect(\"localhost\", \"root\", \"\", \"gryTowarzyskie\");\nmysqli_set_charset($conn, \"utf8\");\n\n// Odbierz dane z $_POST, zwaliduj !empty i wykonaj INSERT INTO gry\n\nmysqli_close($conn);\n?>",
      solutionCode: "<?php\n$conn = mysqli_connect(\"localhost\", \"root\", \"\", \"gryTowarzyskie\");\nif (!$conn) {\n    die(\"Błąd połączenia: \" . mysqli_connect_error());\n}\nmysqli_set_charset($conn, \"utf8\");\n\nif (!empty($_POST[\"nazwa\"]) && !empty($_POST[\"czasRozgrywki\"])) {\n    $nazwa = mysqli_real_escape_string($conn, trim($_POST[\"nazwa\"]));\n    $czas = (int)$_POST[\"czasRozgrywki\"];\n    $sql = \"INSERT INTO gry (nazwa, czasRozgrywki) VALUES ('$nazwa', $czas)\";\n    if (mysqli_query($conn, $sql)) {\n        echo \"Dodano grę do bazy.\";\n    } else {\n        echo \"Błąd zapisu: \" . mysqli_error($conn);\n    }\n} else {\n    echo \"Wypełnij wszystkie pola.\";\n}\n\nmysqli_close($conn);\n?>",
      hints: [
        "Wartość liczbową zawsze rzutuj na liczbę całkowitą: $czas = (int)$_POST[\"czasRozgrywki\"];.",
        "Po wykonaniu INSERT sprawdź wynik mysqli_query($conn, $sql) w instrukcji if/else i wypisz czytelny komunikat."
      ],
      checks: [
        {
          id: "c1",
          label: "Połączenie mysqli_connect z bazą gryTowarzyskie oraz mysqli_set_charset",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /mysqli_connect\s*\([^)]*["']gryTowarzyskie["']\s*\)/i.test(clean) &&
              /mysqli_set_charset\s*\(/.test(clean);
          },
          hint: "Połącz się z bazą gryTowarzyskie i ustaw kodowanie utf8."
        },
        {
          id: "c2",
          label: "Odbiór danych z $_POST (nazwa i czasRozgrywki)",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /\$_POST\s*\[\s*["']nazwa["']\s*\]/.test(clean) &&
              /\$_POST\s*\[\s*["']czasRozgrywki["']\s*\]/.test(clean);
          },
          hint: "Odczytaj oba pola: $_POST[\"nazwa\"] oraz $_POST[\"czasRozgrywki\"]."
        },
        {
          id: "c3",
          label: "Walidacja niepustości !empty przed wykonaniem zapytania",
          test: function (code) {
            var clean = stripPhpComments(code);
            var matches = clean.match(/!\s*empty\s*\(/g);
            return Boolean(matches && matches.length >= 2);
          },
          hint: "Sprawdź oba pola warunkiem if (!empty($_POST[\"nazwa\"]) && !empty($_POST[\"czasRozgrywki\"]))."
        },
        {
          id: "c4",
          label: "Zapytanie INSERT INTO gry z kolumnami nazwa, czasRozgrywki i VALUES",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /INSERT\s+INTO\s+`?gry`?\s*\([^)]*\bnazwa\b[^)]*\bczasRozgrywki\b[^)]*\)\s*VALUES\s*\(/i.test(clean);
          },
          hint: "Użyj składni INSERT INTO gry (nazwa, czasRozgrywki) VALUES (...)."
        },
        {
          id: "c5",
          label: "Zabezpieczenie danych (mysqli_real_escape_string / prepared statement) i wykonanie zapytania",
          test: function (code) {
            var clean = stripPhpComments(code);
            var escaped = /mysqli_real_escape_string\s*\(/.test(clean) && /\(\s*int\s*\)/.test(clean);
            var prepared = /mysqli_prepare\s*\(/.test(clean) && /mysqli_stmt_bind_param\s*\(/.test(clean);
            var executed = /mysqli_query\s*\(/.test(clean) || /mysqli_stmt_execute\s*\(/.test(clean);
            return (escaped || prepared) && executed;
          },
          hint: "Zabezpiecz ciąg znaków przez mysqli_real_escape_string i liczbę przez (int) (lub użyj mysqli_prepare + bind_param), a następnie wykonaj zapytanie."
        },
        {
          id: "c6",
          label: "Komunikat zwrotny (echo) i zamknięcie połączenia (mysqli_close)",
          test: function (code) {
            var clean = stripPhpComments(code);
            return /\becho\b/.test(clean) && /mysqli_close\s*\(\s*\$[a-zA-Z_]\w*\s*\)/.test(clean);
          },
          hint: "Poinformuj użytkownika komunikatem echo i zamknij połączenie mysqli_close($conn)."
        }
      ]
    }
  ];

  window.INF03_TASKS_BACKEND = {
    databases: databases,
    sqlTasks: sqlTasks,
    phpTasks: phpTasks
  };
})();
