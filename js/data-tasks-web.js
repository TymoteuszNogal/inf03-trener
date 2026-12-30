/* Zadania praktyczne HTML5, CSS3 i JavaScript DOM do trenera INF.03 */
(function () {
  "use strict";

  function stripHtmlComments(code) {
    return String(code || "").replace(/<!--[\s\S]*?-->/g, "");
  }

  function stripCssComments(css) {
    return String(css || "").replace(/\/\*[\s\S]*?\*\//g, "");
  }

  function stripJsComments(js) {
    return String(js || "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:\\])\/\/.*$/gm, "$1");
  }

  function getStyleText(code, doc) {
    if (doc && typeof doc.querySelectorAll === "function") {
      var nodes = doc.querySelectorAll("style");
      var parts = [];
      for (var i = 0; i < nodes.length; i++) {
        parts.push(nodes[i].textContent || "");
      }
      if (parts.length > 0) {
        return stripCssComments(parts.join("\n"));
      }
    }
    var clean = stripHtmlComments(code);
    var re = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
    var match;
    var out = [];
    while ((match = re.exec(clean)) !== null) {
      out.push(match[1]);
    }
    return stripCssComments(out.join("\n"));
  }

  function getScriptText(code, doc) {
    if (doc && typeof doc.querySelectorAll === "function") {
      var nodes = doc.querySelectorAll("script");
      var parts = [];
      for (var i = 0; i < nodes.length; i++) {
        if (!nodes[i].getAttribute("src")) {
          parts.push(nodes[i].textContent || "");
        }
      }
      if (parts.length > 0) {
        return stripJsComments(parts.join("\n"));
      }
    }
    var clean = stripHtmlComments(code);
    var re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    var match;
    var out = [];
    while ((match = re.exec(clean)) !== null) {
      if (!/\bsrc\s*=/i.test(match[1])) {
        out.push(match[2]);
      }
    }
    return stripJsComments(out.join("\n"));
  }

  function parseCssRules(css) {
    var clean = stripCssComments(css);
    var rules = [];
    var re = /([^{}]+)\{([^{}]*)\}/g;
    var match;
    while ((match = re.exec(clean)) !== null) {
      var rawSelectors = match[1].trim();
      var body = match[2];
      var selectors = rawSelectors.split(",").map(function (s) {
        return s.trim().replace(/\s+/g, " ");
      });
      rules.push({ selectors: selectors, body: body });
    }
    return rules;
  }

  function hasCssDeclaration(css, selectorRe, propValueRe) {
    var rules = parseCssRules(css);
    for (var i = 0; i < rules.length; i++) {
      var matchedSelector = rules[i].selectors.some(function (sel) {
        return selectorRe.test(sel);
      });
      if (matchedSelector && propValueRe.test(rules[i].body)) {
        return true;
      }
    }
    return false;
  }

  function countOpenTags(html, tagName) {
    var clean = stripHtmlComments(html);
    var re = new RegExp("<" + tagName + "(?=[\\s>/])", "gi");
    var matches = clean.match(re);
    return matches ? matches.length : 0;
  }

  function getOpenTags(html, tagName) {
    var clean = stripHtmlComments(html);
    var re = new RegExp("<" + tagName + "(?=[\\s>/])([^>]*)>", "gi");
    var list = [];
    var match;
    while ((match = re.exec(clean)) !== null) {
      list.push(match[1] || "");
    }
    return list;
  }

  function getAttr(attrStr, name) {
    var re = new RegExp(
      "\\b" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))",
      "i"
    );
    var match = String(attrStr || "").match(re);
    if (!match) return null;
    if (match[1] !== undefined) return match[1];
    if (match[2] !== undefined) return match[2];
    return match[3];
  }

  function getInnerBlock(html, tagName) {
    var clean = stripHtmlComments(html);
    var re = new RegExp(
      "<" + tagName + "(?=[\\s>])[^>]*>([\\s\\S]*?)<\\/" + tagName + "\\s*>",
      "i"
    );
    var match = clean.match(re);
    return match ? match[1] : "";
  }

  function hasNonEmptyElement(doc, selector, html, tagName) {
    if (doc && typeof doc.querySelector === "function") {
      var el = doc.querySelector(selector);
      return Boolean(el && el.textContent && el.textContent.trim().length > 0);
    }
    var inner = getInnerBlock(html, tagName).replace(/<[^>]*>/g, "").trim();
    return inner.length > 0;
  }

  function queryCount(doc, selector, html, tagName) {
    if (doc && typeof doc.querySelectorAll === "function") {
      return doc.querySelectorAll(selector).length;
    }
    return countOpenTags(html, tagName);
  }

  window.INF03_TASKS_WEB = [
    /* ===================== HTML (Dni 1-2) ===================== */
    {
      id: "web-01",
      module: "html",
      difficulty: "podstawowe",
      day: 1,
      title: "Szkielet dokumentu HTML5",
      points: 5,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Utwórz poprawny szkielet pliku gra.html zgodnie ze standardem HTML5. Zadeklaruj język polski witryny, kodowanie znaków UTF-8, tytuł strony \"Gra\" oraz podłącz zewnętrzny arkusz stylów styl.css.",
      requirements: [
        "Deklaracja typu dokumentu HTML5 na początku pliku",
        "Element główny html z ustawionym językiem polskim",
        "Jawne kodowanie znaków UTF-8 w sekcji head",
        "Niepusty tytuł strony \"Gra\"",
        "Podłączenie zewnętrznego arkusza stylów styl.css"
      ],
      starterCode: [
        "<!-- Uzupełnij szkielet dokumentu HTML5 -->",
        "<html>",
        "<head>",
        "    ",
        "</head>",
        "<body>",
        "    <h1>Gra</h1>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Gra</title>",
        "    <link rel=\"stylesheet\" href=\"styl.css\">",
        "</head>",
        "<body>",
        "    <h1>Gra</h1>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Każdy dokument HTML5 zaczyna się od deklaracji DOCTYPE, a metadane i link do arkusza CSS trafiają do sekcji head.",
        "Użyj kolejno: <!DOCTYPE html>, <html lang=\"pl\">, <meta charset=\"UTF-8\">, <title>Gra</title> oraz <link rel=\"stylesheet\" href=\"styl.css\">."
      ],
      checks: [
        {
          id: "c1",
          label: "Obecna deklaracja <!DOCTYPE html>",
          test: function (code) {
            return /^\s*<!doctype\s+html\s*>/i.test(stripHtmlComments(code));
          },
          hint: "Umieść <!DOCTYPE html> w pierwszej linii pliku."
        },
        {
          id: "c2",
          label: "Atrybut lang=\"pl\" na znaczniku <html>",
          test: function (code, doc) {
            if (doc && doc.documentElement) {
              var lang = doc.documentElement.getAttribute("lang");
              if (lang) return lang.trim().toLowerCase() === "pl";
            }
            var htmlTags = getOpenTags(code, "html");
            return htmlTags.some(function (attrs) {
              var val = getAttr(attrs, "lang");
              return val !== null && val.trim().toLowerCase() === "pl";
            });
          },
          hint: "Zmień <html> na <html lang=\"pl\">."
        },
        {
          id: "c3",
          label: "Kodowanie znaków UTF-8 w <meta charset=\"UTF-8\">",
          test: function (code, doc) {
            if (doc && typeof doc.querySelector === "function") {
              var meta = doc.querySelector("meta[charset]");
              if (meta) {
                return (meta.getAttribute("charset") || "").trim().toLowerCase() === "utf-8";
              }
            }
            return getOpenTags(code, "meta").some(function (attrs) {
              var cs = getAttr(attrs, "charset");
              var ce = getAttr(attrs, "content") || "";
              return (
                (cs !== null && cs.trim().toLowerCase() === "utf-8") ||
                /charset\s*=\s*utf-8/i.test(ce)
              );
            });
          },
          hint: "Dodaj w <head> znacznik <meta charset=\"UTF-8\">."
        },
        {
          id: "c4",
          label: "Tytuł strony ustawiony w <title>",
          test: function (code, doc) {
            return hasNonEmptyElement(doc, "title", code, "title");
          },
          hint: "Wpisz w <head> np. <title>Gra</title>."
        },
        {
          id: "c5",
          label: "Podłączony arkusz stylów styl.css przez <link>",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              var links = doc.querySelectorAll("link");
              for (var i = 0; i < links.length; i++) {
                var rel = (links[i].getAttribute("rel") || "").trim().toLowerCase();
                var href = (links[i].getAttribute("href") || "").trim().toLowerCase();
                if (rel === "stylesheet" && href === "styl.css") return true;
              }
              return false;
            }
            return getOpenTags(code, "link").some(function (attrs) {
              var rel = getAttr(attrs, "rel");
              var href = getAttr(attrs, "href");
              return (
                rel !== null &&
                rel.trim().toLowerCase() === "stylesheet" &&
                href !== null &&
                href.trim().toLowerCase() === "styl.css"
              );
            });
          },
          hint: "Dodaj <link rel=\"stylesheet\" href=\"styl.css\"> w sekcji <head>."
        }
      ]
    },
    {
      id: "web-02",
      module: "html",
      difficulty: "podstawowe",
      day: 1,
      title: "Semantyczny układ strony",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Zbuduj semantyczny podział strony z arkusza INF.03-07: blok nagłówkowy z nagłówkiem pierwszego stopnia \"Zagraj w kółko i krzyżyk\", blok główny zawierający dokładnie trzy sekcje (lewa: \"Gra kółko\", środkowa: placeholder na planszę, prawa: \"Gra krzyżyk\") oraz stopkę z odnośnikiem otwieranym w nowym oknie.",
      requirements: [
        "Blok header z nagłówkiem h1",
        "Blok main zawierający dokładnie 3 bloki section",
        "Blok footer z odnośnikiem a otwieranym w nowym oknie (target=\"_blank\")",
        "Paragraf p w stopce z informacją o autorze"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Gra</title>",
        "</head>",
        "<body>",
        "    <!-- Zbuduj semantyczny układ: header, main (3 x section), footer -->",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Gra</title>",
        "</head>",
        "<body>",
        "    <header>",
        "        <h1>Zagraj w kółko i krzyżyk</h1>",
        "    </header>",
        "    <main>",
        "        <section id=\"lewy\">",
        "            <h2>Gra kółko</h2>",
        "        </section>",
        "        <section id=\"srodek\">",
        "            <p>Plansza gry</p>",
        "        </section>",
        "        <section id=\"prawy\">",
        "            <h2>Gra krzyżyk</h2>",
        "        </section>",
        "    </main>",
        "    <footer>",
        "        <a href=\"https://pl.battleship-game.org/\" target=\"_blank\">Zagraj w statki</a>",
        "        <p>Grę opracował: 00000000000</p>",
        "    </footer>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Unikaj divów tam, gdzie CKE wymaga semantycznych znaczników HTML5: header, main, section i footer.",
        "Aby link otwierał się w nowej karcie/oknie, dodaj atrybut target=\"_blank\" do znacznika <a> w <footer>."
      ],
      checks: [
        {
          id: "c1",
          label: "Blok <header> zawiera nagłówek <h1>",
          test: function (code, doc) {
            if (doc && typeof doc.querySelector === "function") {
              var h1 = doc.querySelector("header h1");
              return Boolean(h1 && h1.textContent.trim().length > 0);
            }
            var headerHtml = getInnerBlock(code, "header");
            var h1Inner = getInnerBlock(headerHtml, "h1").replace(/<[^>]*>/g, "").trim();
            return h1Inner.length > 0;
          },
          hint: "Wewnątrz <header> umieść niepusty nagłówek <h1>Zagraj w kółko i krzyżyk</h1>."
        },
        {
          id: "c2",
          label: "Blok <main> zawiera dokładnie 3 bloki <section>",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              return doc.querySelectorAll("main section").length === 3;
            }
            var mainHtml = getInnerBlock(code, "main");
            return mainHtml.length > 0 && countOpenTags(mainHtml, "section") === 3;
          },
          hint: "Wewnątrz <main> utwórz dokładnie trzy znaczniki <section>...</section>."
        },
        {
          id: "c3",
          label: "W <footer> znajduje się link <a> z target=\"_blank\"",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              var links = doc.querySelectorAll("footer a");
              for (var i = 0; i < links.length; i++) {
                var target = (links[i].getAttribute("target") || "").trim().toLowerCase();
                var href = (links[i].getAttribute("href") || "").trim();
                if (target === "_blank" && href.length > 0) return true;
              }
              return false;
            }
            var footerHtml = getInnerBlock(code, "footer");
            return getOpenTags(footerHtml, "a").some(function (attrs) {
              var target = getAttr(attrs, "target");
              var href = getAttr(attrs, "href");
              return (
                target !== null &&
                target.trim().toLowerCase() === "_blank" &&
                href !== null &&
                href.trim().length > 0
              );
            });
          },
          hint: "Dodaj w <footer> znacznik <a href=\"https://pl.battleship-game.org/\" target=\"_blank\">Zagraj w statki</a>."
        },
        {
          id: "c4",
          label: "W <footer> znajduje się niepusty paragraf <p>",
          test: function (code, doc) {
            if (doc && typeof doc.querySelector === "function") {
              var p = doc.querySelector("footer p");
              return Boolean(p && p.textContent.trim().length > 0);
            }
            var footerHtml = getInnerBlock(code, "footer");
            var pInner = getInnerBlock(footerHtml, "p").replace(/<[^>]*>/g, "").trim();
            return pInner.length > 0;
          },
          hint: "Wstaw w <footer> znacznik <p>Grę opracował: numer zdającego</p>."
        }
      ]
    },
    {
      id: "web-03",
      module: "html",
      difficulty: "średnie",
      day: 2,
      title: "Tabela 3x3 z obrazkami",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Utwórz w treści strony tabelę planszy gry o wymiarach 3 wiersze na 3 kolumny. W każdej z dziewięciu komórek umieść element obrazu z podanym źródłem (np. nic.png) oraz opisem alternatywnym alt.",
      requirements: [
        "Element table otaczający całą siatkę",
        "Dokładnie 3 wiersze (tr)",
        "Dokładnie 9 komórek (td)",
        "W każdej komórce obraz (img) z atrybutem src i alt"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Plansza</title>",
        "    <style>",
        "        table { border-collapse: collapse; margin: 20px auto; }",
        "        td { width: 80px; height: 80px; border: 2px solid #2e8b57; text-align: center; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <h1>Plansza 3x3</h1>",
        "    <!-- Utwórz tabelę 3 wiersze x 3 kolumny z obrazkami -->",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Plansza</title>",
        "    <style>",
        "        table { border-collapse: collapse; margin: 20px auto; }",
        "        td { width: 80px; height: 80px; border: 2px solid #2e8b57; text-align: center; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <h1>Plansza 3x3</h1>",
        "    <table>",
        "        <tr>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 1\"></td>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 2\"></td>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 3\"></td>",
        "        </tr>",
        "        <tr>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 4\"></td>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 5\"></td>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 6\"></td>",
        "        </tr>",
        "        <tr>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 7\"></td>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 8\"></td>",
        "            <td><img src=\"nic.png\" alt=\"puste pole 9\"></td>",
        "        </tr>",
        "    </table>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Tabela HTML składa się ze znaczników <table>, wierszy <tr> oraz komórek danych <td>.",
        "W każdym z 9 elementów <td> wstaw <img src=\"nic.png\" alt=\"puste pole\">."
      ],
      checks: [
        {
          id: "c1",
          label: "Utworzony element <table>",
          test: function (code, doc) {
            return queryCount(doc, "table", code, "table") >= 1;
          },
          hint: "Otocz wiersze znacznikiem <table>...</table>."
        },
        {
          id: "c2",
          label: "Dokładnie 3 wiersze <tr> wewnątrz tabeli",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              return doc.querySelectorAll("table tr").length === 3;
            }
            var tableHtml = getInnerBlock(code, "table");
            return tableHtml.length > 0 && countOpenTags(tableHtml, "tr") === 3;
          },
          hint: "Dodaj dokładnie trzy wiersze <tr>...</tr> wewnątrz <table>."
        },
        {
          id: "c3",
          label: "Dokładnie 9 komórek <td> wewnątrz tabeli",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              return doc.querySelectorAll("table td").length === 9;
            }
            var tableHtml = getInnerBlock(code, "table");
            return tableHtml.length > 0 && countOpenTags(tableHtml, "td") === 9;
          },
          hint: "W każdym z 3 wierszy umieść po 3 komórki <td>...</td> (razem 9)."
        },
        {
          id: "c4",
          label: "9 obrazków <img> w komórkach z atrybutami src i alt",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              var imgs = doc.querySelectorAll("table td img");
              if (imgs.length !== 9) return false;
              for (var i = 0; i < imgs.length; i++) {
                var src = imgs[i].getAttribute("src");
                var hasAlt = imgs[i].hasAttribute("alt");
                if (!src || !src.trim() || !hasAlt) return false;
              }
              return true;
            }
            var tableHtml = getInnerBlock(code, "table");
            var imgTags = getOpenTags(tableHtml, "img");
            if (imgTags.length !== 9) return false;
            return imgTags.every(function (attrs) {
              var src = getAttr(attrs, "src");
              var alt = getAttr(attrs, "alt");
              return src !== null && src.trim().length > 0 && alt !== null;
            });
          },
          hint: "W każdej komórce wstaw <img src=\"nic.png\" alt=\"opis\"> (wymagane oba atrybuty)."
        }
      ]
    },
    {
      id: "web-04",
      module: "html",
      difficulty: "średnie",
      day: 2,
      title: "Formularz rejestracji CKE",
      points: 6,
      source: "Trening CKE",
      prompt:
        "Zbuduj formularz rejestracji uczestnika turnieju gier. Użyj etykiet label powiązanych z polami: tekstowym (login), liczbowym (wiek), hasła (hasło), listy rozwijanej select z co najmniej 2 opcjami (ulubiona gra), pola wyboru checkbox (regulamin) oraz przycisku wysłania formularza.",
      requirements: [
        "Element form otaczający kontrolki",
        "Etykiety label opisujące pola formularza",
        "Pola input typu text, number oraz password",
        "Pole wyboru checkbox",
        "Lista rozwijana select z minimum 2 elementami option",
        "Przycisk wysłania (button type=\"submit\" lub input type=\"submit\")"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Rejestracja</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "        form { max-width: 340px; display: flex; flex-direction: column; gap: 10px; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <h1>Rejestracja gracza</h1>",
        "    <!-- Utwórz formularz rejestracji -->",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Rejestracja</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "        form { max-width: 340px; display: flex; flex-direction: column; gap: 10px; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <h1>Rejestracja gracza</h1>",
        "    <form method=\"post\" action=\"rejestracja.php\">",
        "        <label for=\"login\">Login:</label>",
        "        <input type=\"text\" id=\"login\" name=\"login\" required>",
        "        <label for=\"wiek\">Wiek:</label>",
        "        <input type=\"number\" id=\"wiek\" name=\"wiek\" min=\"6\" max=\"120\">",
        "        <label for=\"haslo\">Hasło:</label>",
        "        <input type=\"password\" id=\"haslo\" name=\"haslo\" required>",
        "        <label for=\"gra\">Ulubiona gra:</label>",
        "        <select id=\"gra\" name=\"gra\">",
        "            <option value=\"szachy\">Szachy</option>",
        "            <option value=\"catan\">Catan</option>",
        "            <option value=\"uno\">Uno</option>",
        "        </select>",
        "        <label>",
        "            <input type=\"checkbox\" name=\"regulamin\" required> Akceptuję regulamin",
        "        </label>",
        "        <button type=\"submit\">Zarejestruj</button>",
        "    </form>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Wszystkie kontrolki muszą znajdować się wewnątrz jednego znacznika <form>...</form>.",
        "Użyj <input type=\"text\">, <input type=\"number\">, <input type=\"password\">, <input type=\"checkbox\">, <select><option>...</option></select> oraz <button type=\"submit\">."
      ],
      checks: [
        {
          id: "c1",
          label: "Element <form> zawiera pola formularza",
          test: function (code, doc) {
            if (doc && typeof doc.querySelector === "function") {
              return Boolean(doc.querySelector("form"));
            }
            return countOpenTags(code, "form") >= 1;
          },
          hint: "Otocz wszystkie pola znacznikiem <form>...</form>."
        },
        {
          id: "c2",
          label: "Obecne etykiety <label> wewnątrz formularza",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              return doc.querySelectorAll("form label").length >= 2;
            }
            var formHtml = getInnerBlock(code, "form");
            return countOpenTags(formHtml, "label") >= 2;
          },
          hint: "Dodaj etykiety <label> dla pól formularza."
        },
        {
          id: "c3",
          label: "Pola input: text, number oraz password",
          test: function (code, doc) {
            var needed = ["text", "number", "password"];
            if (doc && typeof doc.querySelectorAll === "function") {
              return needed.every(function (t) {
                return doc.querySelectorAll('form input[type="' + t + '"]').length >= 1;
              });
            }
            var formHtml = getInnerBlock(code, "form");
            var inputs = getOpenTags(formHtml, "input");
            return needed.every(function (t) {
              return inputs.some(function (attrs) {
                var val = getAttr(attrs, "type");
                return val !== null && val.trim().toLowerCase() === t;
              });
            });
          },
          hint: "Wstaw w <form> pola z type=\"text\", type=\"number\" oraz type=\"password\"."
        },
        {
          id: "c4",
          label: "Obecne pole wyboru input type=\"checkbox\"",
          test: function (code, doc) {
            if (doc && typeof doc.querySelector === "function") {
              return Boolean(doc.querySelector('form input[type="checkbox"]'));
            }
            var formHtml = getInnerBlock(code, "form");
            return getOpenTags(formHtml, "input").some(function (attrs) {
              var val = getAttr(attrs, "type");
              return val !== null && val.trim().toLowerCase() === "checkbox";
            });
          },
          hint: "Dodaj <input type=\"checkbox\" name=\"regulamin\">."
        },
        {
          id: "c5",
          label: "Lista rozwijana <select> z co najmniej 2 <option>",
          test: function (code, doc) {
            if (doc && typeof doc.querySelectorAll === "function") {
              return doc.querySelectorAll("form select option").length >= 2;
            }
            var formHtml = getInnerBlock(code, "form");
            var selectHtml = getInnerBlock(formHtml, "select");
            return selectHtml.length > 0 && countOpenTags(selectHtml, "option") >= 2;
          },
          hint: "Dodaj <select> zawierający minimum dwa znaczniki <option>."
        },
        {
          id: "c6",
          label: "Przycisk wysłania formularza (submit)",
          test: function (code, doc) {
            if (doc && typeof doc.querySelector === "function") {
              return Boolean(
                doc.querySelector('form button[type="submit"], form button:not([type]), form input[type="submit"]')
              );
            }
            var formHtml = getInnerBlock(code, "form");
            var hasBtn = getOpenTags(formHtml, "button").some(function (attrs) {
              var t = getAttr(attrs, "type");
              return t === null || t.trim().toLowerCase() === "submit";
            });
            var hasInput = getOpenTags(formHtml, "input").some(function (attrs) {
              var t = getAttr(attrs, "type");
              return t !== null && t.trim().toLowerCase() === "submit";
            });
            return hasBtn || hasInput;
          },
          hint: "Dodaj <button type=\"submit\">Zarejestruj</button> lub <input type=\"submit\">."
        }
      ]
    },

    /* ===================== CSS (Dzień 3) ===================== */
    {
      id: "web-05",
      module: "css",
      difficulty: "podstawowe",
      day: 3,
      title: "Styl globalny i tło",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Uzupełnij sekcję <style> zgodnie z arkuszem INF.03-07: ustaw domyślny krój czcionki Lucida Console (zapasowo monospace) dla wszystkich elementów, dla body ustaw kolor tła HoneyDew oraz wyśrodkuj tekst, a dla nagłówka i stopki ustaw marginesy wewnętrzne 20 px.",
      requirements: [
        "Selektor uniwersalny * ustawia font-family (np. \"Lucida Console\", monospace)",
        "Selektor body ustawia kolor tła (background-color lub background)",
        "Selektor body wyśrodkowuje tekst (text-align: center)",
        "header i footer mają marginesy wewnętrzne padding"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Styl globalny</title>",
        "    <style>",
        "        /* Wpisz reguły CSS poniżej */",
        "    </style>",
        "</head>",
        "<body>",
        "    <header><h1>Zagraj w kółko i krzyżyk</h1></header>",
        "    <main><p>Treść główna strony</p></main>",
        "    <footer><p>Stopka strony</p></footer>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Styl globalny</title>",
        "    <style>",
        "        * {",
        "            font-family: \"Lucida Console\", monospace;",
        "        }",
        "        body {",
        "            background-color: HoneyDew;",
        "            text-align: center;",
        "        }",
        "        header, footer {",
        "            padding: 20px;",
        "        }",
        "    </style>",
        "</head>",
        "<body>",
        "    <header><h1>Zagraj w kółko i krzyżyk</h1></header>",
        "    <main><p>Treść główna strony</p></main>",
        "    <footer><p>Stopka strony</p></footer>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Selektor uniwersalny zapisujemy jako gwiazdkę *, a wiele selektorów o tych samych regułach oddzielamy przecinkiem: header, footer.",
        "Użyj: * { font-family: \"Lucida Console\", monospace; } oraz body { background-color: HoneyDew; text-align: center; }."
      ],
      checks: [
        {
          id: "c1",
          label: "Selektor * ustawia właściwość font-family",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /^\*$/, /\bfont-family\s*:\s*[^;]+/i);
          },
          hint: "Dodaj regułę * { font-family: \"Lucida Console\", monospace; }."
        },
        {
          id: "c2",
          label: "Selektor body ustawia kolor tła",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /^body$/i, /\bbackground(?:-color)?\s*:\s*[^;]+/i);
          },
          hint: "Dodaj w body właściwość background-color: HoneyDew;."
        },
        {
          id: "c3",
          label: "Selektor body wyrównuje tekst do środka",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /^body$/i, /\btext-align\s*:\s*center\b/i);
          },
          hint: "Dodaj w body właściwość text-align: center;."
        },
        {
          id: "c4",
          label: "Bloki header i footer mają ustawiony padding",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            var hOk = hasCssDeclaration(css, /^header$/i, /\bpadding(?:-(?:top|right|bottom|left))?\s*:\s*[^;]+/i);
            var fOk = hasCssDeclaration(css, /^footer$/i, /\bpadding(?:-(?:top|right|bottom|left))?\s*:\s*[^;]+/i);
            return hOk && fOk;
          },
          hint: "Dodaj wspólną regułę header, footer { padding: 20px; }."
        }
      ]
    },
    {
      id: "web-06",
      module: "css",
      difficulty: "średnie",
      day: 3,
      title: "Układ 3 kolumn obok siebie",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Ustaw trzy sekcje wewnątrz elementu main w jednym rzędzie za pomocą modelu Flexbox. Sekcjom bocznym (#lewy, #prawy) nadaj szerokość 20%, tło PaleGreen i zaokrąglenie rogów 40 px. Sekcji środkowej (#srodek) nadaj szerokość 60% oraz cień bez przesunięcia (0 0 10px DarkGreen).",
      requirements: [
        "main posiada display: flex",
        "Szerokości 20% dla sekcji bocznych i 60% dla środkowej",
        "Zaokrąglenie rogów border-radius na sekcjach bocznych",
        "Cień box-shadow bez przesunięcia (0 0 ...) na sekcji środkowej"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Układ 3 kolumn</title>",
        "    <style>",
        "        body { background: HoneyDew; font-family: monospace; text-align: center; }",
        "        /* Uzupełnij style dla main, #lewy, #srodek, #prawy */",
        "    </style>",
        "</head>",
        "<body>",
        "    <header><h1>Nagłówek</h1></header>",
        "    <main>",
        "        <section id=\"lewy\"><h2>Gra kółko</h2></section>",
        "        <section id=\"srodek\"><p>Plansza</p></section>",
        "        <section id=\"prawy\"><h2>Gra krzyżyk</h2></section>",
        "    </main>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Układ 3 kolumn</title>",
        "    <style>",
        "        body { background: HoneyDew; font-family: monospace; text-align: center; }",
        "        main {",
        "            display: flex;",
        "        }",
        "        #lewy, #prawy {",
        "            background-color: PaleGreen;",
        "            width: 20%;",
        "            padding: 80px 0;",
        "            border-radius: 40px;",
        "        }",
        "        #srodek {",
        "            width: 60%;",
        "            box-shadow: 0 0 10px DarkGreen;",
        "        }",
        "    </style>",
        "</head>",
        "<body>",
        "    <header><h1>Nagłówek</h1></header>",
        "    <main>",
        "        <section id=\"lewy\"><h2>Gra kółko</h2></section>",
        "        <section id=\"srodek\"><p>Plansza</p></section>",
        "        <section id=\"prawy\"><h2>Gra krzyżyk</h2></section>",
        "    </main>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Aby ustawić trzy bloki obok siebie w HTML5, wystarczy nadać ich wspólnemu rodzicowi main właściwość display: flex.",
        "Cień bez przesunięcia ma dwie pierwsze wartości równe 0: box-shadow: 0 0 10px DarkGreen;."
      ],
      checks: [
        {
          id: "c1",
          label: "Element main używa display: flex",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /^main$/i, /\bdisplay\s*:\s*flex\b/i);
          },
          hint: "Dodaj regułę main { display: flex; }."
        },
        {
          id: "c2",
          label: "Szerokości kolumn ustawione na 20% i 60%",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            var left20 =
              hasCssDeclaration(css, /#lewy\b/i, /\bwidth\s*:\s*20%/i) ||
              hasCssDeclaration(css, /section/i, /\bwidth\s*:\s*20%/i);
            var right20 =
              hasCssDeclaration(css, /#prawy\b/i, /\bwidth\s*:\s*20%/i) ||
              hasCssDeclaration(css, /section/i, /\bwidth\s*:\s*20%/i);
            var mid60 = hasCssDeclaration(css, /#srodek\b/i, /\bwidth\s*:\s*60%/i);
            return left20 && right20 && mid60;
          },
          hint: "Ustaw width: 20% dla #lewy, #prawy oraz width: 60% dla #srodek."
        },
        {
          id: "c3",
          label: "Zaokrąglenie rogów border-radius na sekcjach bocznych",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            var leftR =
              hasCssDeclaration(css, /#lewy\b/i, /\bborder-radius\s*:\s*[^;]+/i) ||
              hasCssDeclaration(css, /section/i, /\bborder-radius\s*:\s*[^;]+/i);
            var rightR =
              hasCssDeclaration(css, /#prawy\b/i, /\bborder-radius\s*:\s*[^;]+/i) ||
              hasCssDeclaration(css, /section/i, /\bborder-radius\s*:\s*[^;]+/i);
            return leftR && rightR;
          },
          hint: "Dodaj border-radius: 40px; dla #lewy, #prawy."
        },
        {
          id: "c4",
          label: "Cień box-shadow bez przesunięcia (0 0 ...) na sekcji środkowej",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(
              css,
              /#srodek\b/i,
              /\bbox-shadow\s*:\s*0(?:px)?\s+0(?:px)?\s+[^;]+/i
            );
          },
          hint: "Dodaj w #srodek właściwość box-shadow: 0 0 10px DarkGreen;."
        }
      ]
    },
    {
      id: "web-07",
      module: "css",
      difficulty: "średnie",
      day: 3,
      title: "Tabela i komórki",
      points: 4,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Ostykuj tabelę planszy wyłącznie za pomocą selektorów znaczników (wymaganie z arkusza INF.03-07!). Połącz obramowania tabeli i komórek, nadaj komórkom linię ciągłą 3 px SeaGreen, a dla obrazów ustaw szerokość 80%, margines 10 px oraz kursor wskazujący.",
      requirements: [
        "Selektor table z border-collapse: collapse",
        "Selektor td z obramowaniem 3px solid (np. SeaGreen)",
        "Selektor img z cursor: pointer",
        "Brak użycia klas (.) ani identyfikatorów (#) dla table, td i img"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Tabela CSS</title>",
        "    <style>",
        "        /* Użyj wyłącznie selektorów znaczników: table, td, img */",
        "    </style>",
        "</head>",
        "<body>",
        "    <table>",
        "        <tr><td><img src=\"nic.png\" alt=\"pole\"></td><td><img src=\"nic.png\" alt=\"pole\"></td></tr>",
        "        <tr><td><img src=\"nic.png\" alt=\"pole\"></td><td><img src=\"nic.png\" alt=\"pole\"></td></tr>",
        "    </table>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Tabela CSS</title>",
        "    <style>",
        "        table {",
        "            width: 90%;",
        "            margin: 10px;",
        "            border-collapse: collapse;",
        "        }",
        "        td {",
        "            border: 3px solid SeaGreen;",
        "        }",
        "        img {",
        "            width: 80%;",
        "            margin: 10px;",
        "            cursor: pointer;",
        "        }",
        "    </style>",
        "</head>",
        "<body>",
        "    <table>",
        "        <tr><td><img src=\"nic.png\" alt=\"pole\"></td><td><img src=\"nic.png\" alt=\"pole\"></td></tr>",
        "        <tr><td><img src=\"nic.png\" alt=\"pole\"></td><td><img src=\"nic.png\" alt=\"pole\"></td></tr>",
        "    </table>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "CKE wyraźnie punktuje użycie samych selektorów znaczników: table, td oraz img — nie dopisuj klas ani ID.",
        "Użyj: table { border-collapse: collapse; }, td { border: 3px solid SeaGreen; }, img { cursor: pointer; }."
      ],
      checks: [
        {
          id: "c1",
          label: "Selektor table ma border-collapse: collapse",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /^table$/i, /\bborder-collapse\s*:\s*collapse\b/i);
          },
          hint: "Dodaj w regule table właściwość border-collapse: collapse;."
        },
        {
          id: "c2",
          label: "Selektor td ma obramowanie 3px solid",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            var shorthand = hasCssDeclaration(
              css,
              /^td$/i,
              /\bborder\s*:\s*(?:3px\s+solid|solid\s+3px)[^;]*/i
            );
            var longhand =
              hasCssDeclaration(css, /^td$/i, /\bborder-width\s*:\s*3px\b/i) &&
              hasCssDeclaration(css, /^td$/i, /\bborder-style\s*:\s*solid\b/i);
            return shorthand || longhand;
          },
          hint: "Dodaj w regule td właściwość border: 3px solid SeaGreen;."
        },
        {
          id: "c3",
          label: "Selektor img ma cursor: pointer",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /^img$/i, /\bcursor\s*:\s*pointer\b/i);
          },
          hint: "Dodaj w regule img właściwość cursor: pointer;."
        },
        {
          id: "c4",
          label: "Style table/td/img bez selektorów klas i #id",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            var rules = parseCssRules(css);
            if (rules.length === 0) return false;
            var hasTagRules = rules.some(function (r) {
              return r.selectors.some(function (s) {
                return /^(table|td|img)$/i.test(s);
              });
            });
            var hasForbidden = rules.some(function (r) {
              return r.selectors.some(function (s) {
                return /[.#]/.test(s);
              });
            });
            return hasTagRules && !hasForbidden;
          },
          hint: "Usuń klasy (.) i identyfikatory (#) — użyj tylko table, td i img."
        }
      ]
    },
    {
      id: "web-08",
      module: "css",
      difficulty: "egzaminacyjne",
      day: 3,
      title: "Stan kliknięcia :active i ukrywanie bloku",
      points: 3,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Zaimplementuj efekt wizualny momentu kliknięcia komórki tabeli (pseudoklasa :active zmieniająca tło na SeaGreen) oraz ukryj początkowo prawą sekcję (#prawy), aby na starcie widoczna była tylko tura kółka.",
      requirements: [
        "Pseudoklasa td:active zmienia kolor tła (np. SeaGreen)",
        "Sekcja prawa (#prawy) jest początkowo ukryta (display: none)",
        "Sekcje #lewy i #prawy mają ustawione tło (np. PaleGreen)"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Pseudoklasa active</title>",
        "    <style>",
        "        main { display: flex; text-align: center; }",
        "        table { border-collapse: collapse; margin: 0 auto; }",
        "        td { width: 80px; height: 80px; border: 3px solid SeaGreen; cursor: pointer; }",
        "        /* Uzupełnij td:active oraz style #lewy, #prawy */",
        "    </style>",
        "</head>",
        "<body>",
        "    <main>",
        "        <section id=\"lewy\"><h2>Gra kółko</h2></section>",
        "        <section id=\"srodek\"><table><tr><td>1</td><td>2</td></tr></table></section>",
        "        <section id=\"prawy\"><h2>Gra krzyżyk</h2></section>",
        "    </main>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Pseudoklasa active</title>",
        "    <style>",
        "        main { display: flex; text-align: center; }",
        "        table { border-collapse: collapse; margin: 0 auto; }",
        "        td { width: 80px; height: 80px; border: 3px solid SeaGreen; cursor: pointer; }",
        "        td:active {",
        "            background-color: SeaGreen;",
        "        }",
        "        #lewy, #prawy {",
        "            width: 20%;",
        "            background-color: PaleGreen;",
        "        }",
        "        #prawy {",
        "            display: none;",
        "        }",
        "    </style>",
        "</head>",
        "<body>",
        "    <main>",
        "        <section id=\"lewy\"><h2>Gra kółko</h2></section>",
        "        <section id=\"srodek\"><table><tr><td>1</td><td>2</td></tr></table></section>",
        "        <section id=\"prawy\"><h2>Gra krzyżyk</h2></section>",
        "    </main>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Uwaga: pseudoklasa :hover reaguje na najechanie myszą, a polecenie kliknięcia wymaga pseudoklasy :active.",
        "Aby całkowicie ukryć prawą sekcję z układu, użyj #prawy { display: none; } (nie visibility: hidden)."
      ],
      checks: [
        {
          id: "c1",
          label: "Reguła td:active zmienia kolor tła",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /^td:active$/i, /\bbackground(?:-color)?\s*:\s*[^;]+/i);
          },
          hint: "Dodaj regułę td:active { background-color: SeaGreen; }."
        },
        {
          id: "c2",
          label: "Prawa sekcja #prawy jest ukryta przez display: none",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            return hasCssDeclaration(css, /#prawy\b/i, /\bdisplay\s*:\s*none\b/i);
          },
          hint: "Dodaj regułę #prawy { display: none; }."
        },
        {
          id: "c3",
          label: "Sekcje boczne mają ustawiony kolor tła",
          test: function (code, doc) {
            var css = getStyleText(code, doc);
            var leftBg = hasCssDeclaration(css, /#lewy\b/i, /\bbackground(?:-color)?\s*:\s*[^;]+/i);
            var rightBg = hasCssDeclaration(css, /#prawy\b/i, /\bbackground(?:-color)?\s*:\s*[^;]+/i);
            return leftBg && rightBg;
          },
          hint: "Dodaj wspólną regułę #lewy, #prawy { background-color: PaleGreen; }."
        }
      ]
    },

    /* ===================== JS DOM (Dni 7-8) ===================== */
    {
      id: "web-09",
      module: "js",
      difficulty: "podstawowe",
      day: 7,
      title: "Odczyt z pola i wyświetlenie wyniku",
      points: 4,
      source: "Trening CKE",
      prompt:
        "Napisz skrypt obsługujący przycisk \"Przywitaj\". Po kliknięciu funkcja powinna pobrać imię wpisane w polu #imie i wypisać w paragrafie #wynik powitanie (np. \"Cześć, Anna!\").",
      requirements: [
        "Zdarzenie kliknięcia onclick lub addEventListener('click', ...)",
        "Pobranie elementów DOM (getElementById lub querySelector)",
        "Odczyt wartości pola przez właściwość .value",
        "Wpisanie wyniku do elementu #wynik przez .innerHTML lub .textContent"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Powitanie DOM</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <label for=\"imie\">Twoje imię:</label>",
        "    <input type=\"text\" id=\"imie\" placeholder=\"Wpisz imię\">",
        "    <button id=\"btn\">Przywitaj</button>",
        "    <p id=\"wynik\"></p>",
        "    <script>",
        "        /* Uzupełnij funkcję i podepnij kliknięcie przycisku */",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Powitanie DOM</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <label for=\"imie\">Twoje imię:</label>",
        "    <input type=\"text\" id=\"imie\" placeholder=\"Wpisz imię\">",
        "    <button id=\"btn\" onclick=\"przywitaj()\">Przywitaj</button>",
        "    <p id=\"wynik\"></p>",
        "    <script>",
        "        function przywitaj() {",
        "            const imie = document.getElementById(\"imie\").value.trim();",
        "            const wynik = document.getElementById(\"wynik\");",
        "            wynik.innerHTML = \"Cześć, \" + (imie || \"graczu\") + \"!\";",
        "        }",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Wartość wpisana przez użytkownika w znaczniku <input> zawsze znajduje się we właściwości .value, nie w .innerHTML.",
        "Użyj: const imie = document.getElementById(\"imie\").value; oraz document.getElementById(\"wynik\").innerHTML = \"Cześć, \" + imie;"
      ],
      checks: [
        {
          id: "c1",
          label: "Obsługa kliknięcia (onclick lub addEventListener)",
          test: function (code) {
            var cleanHtml = stripHtmlComments(code);
            var js = getScriptText(code, null);
            return /\bonclick\s*=/i.test(cleanHtml) || /\.onclick\s*=|addEventListener\s*\(\s*["']click["']/i.test(js);
          },
          hint: "Dodaj onclick=\"przywitaj()\" na przycisku lub użyj addEventListener(\"click\", ...)."
        },
        {
          id: "c2",
          label: "Wyszukanie elementów przez getElementById lub querySelector",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\b(getElementById|querySelector)\s*\(/.test(js);
          },
          hint: "Pobierz pole i wynik metodą document.getElementById(\"imie\") / getElementById(\"wynik\")."
        },
        {
          id: "c3",
          label: "Odczyt wartości pola przez .value",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\.value\b/.test(js);
          },
          hint: "Odczytaj wpisany tekst właściwością .value."
        },
        {
          id: "c4",
          label: "Zapis wyniku do DOM przez .innerHTML lub .textContent",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\.(innerHTML|textContent)\s*=/.test(js);
          },
          hint: "Wpisz tekst do #wynik za pomocą .innerHTML = ... lub .textContent = ... ."
        }
      ]
    },
    {
      id: "web-10",
      module: "js",
      difficulty: "średnie",
      day: 7,
      title: "Kalkulator BMI z warunkami if / else if / else",
      points: 5,
      source: "Trening CKE",
      prompt:
        "Zaimplementuj kalkulator BMI: odczytaj wagę (kg) i wzrost (cm), zamień je na liczby, sprawdź czy pola nie są puste lub niepoprawne (<= 0), oblicz BMI = waga / (wzrost_m * wzrost_m) i wyświetl kategorię (niedowaga, waga prawidłowa, nadwaga).",
      requirements: [
        "Konwersja wartości z pól na liczby (parseFloat lub Number)",
        "Walidacja pustych lub błędnych danych (isNaN / <= 0)",
        "Rozgałęzienie warunkowe if / else if / else dla kategorii BMI",
        "Obliczenie wzoru BMI z przeliczeniem centymetrów na metry",
        "Wyświetlenie wyniku i kategorii w #wynik"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Kalkulator BMI</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "        input { display: block; margin: 6px 0 12px; padding: 6px; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <h1>Kalkulator BMI</h1>",
        "    <label for=\"waga\">Waga (kg):</label>",
        "    <input type=\"number\" id=\"waga\" placeholder=\"np. 72\">",
        "    <label for=\"wzrost\">Wzrost (cm):</label>",
        "    <input type=\"number\" id=\"wzrost\" placeholder=\"np. 178\">",
        "    <button onclick=\"obliczBMI()\">Oblicz BMI</button>",
        "    <p id=\"wynik\"></p>",
        "    <script>",
        "        function obliczBMI() {",
        "            /* Uzupełnij logikę kalkulatora BMI */",
        "        }",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Kalkulator BMI</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "        input { display: block; margin: 6px 0 12px; padding: 6px; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <h1>Kalkulator BMI</h1>",
        "    <label for=\"waga\">Waga (kg):</label>",
        "    <input type=\"number\" id=\"waga\" placeholder=\"np. 72\">",
        "    <label for=\"wzrost\">Wzrost (cm):</label>",
        "    <input type=\"number\" id=\"wzrost\" placeholder=\"np. 178\">",
        "    <button onclick=\"obliczBMI()\">Oblicz BMI</button>",
        "    <p id=\"wynik\"></p>",
        "    <script>",
        "        function obliczBMI() {",
        "            const waga = parseFloat(document.getElementById(\"waga\").value);",
        "            const wzrostCm = parseFloat(document.getElementById(\"wzrost\").value);",
        "            const wynik = document.getElementById(\"wynik\");",
        "",
        "            if (isNaN(waga) || isNaN(wzrostCm) || waga <= 0 || wzrostCm <= 0) {",
        "                wynik.innerHTML = \"Podaj poprawne wartości większe od zera.\";",
        "                return;",
        "            }",
        "",
        "            const wzrostM = wzrostCm / 100;",
        "            const bmi = waga / (wzrostM * wzrostM);",
        "            let kategoria = \"\";",
        "",
        "            if (bmi < 18.5) {",
        "                kategoria = \"niedowaga\";",
        "            } else if (bmi < 25) {",
        "                kategoria = \"waga prawidłowa\";",
        "            } else {",
        "                kategoria = \"nadwaga\";",
        "            }",
        "",
        "            wynik.innerHTML = \"BMI: \" + bmi.toFixed(1) + \" (\" + kategoria + \")\";",
        "        }",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Przed podzieleniem wartości z pól tekstowych zamień je na liczby przy pomocy parseFloat() lub Number().",
        "Wzrost podany w centymetrach podziel przez 100, sprawdź isNaN(...) || <= 0, a potem użyj if (bmi < 18.5) ... else if (bmi < 25) ... else ..."
      ],
      checks: [
        {
          id: "c1",
          label: "Konwersja wejścia na liczbę (parseFloat / Number)",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\b(parseFloat|parseInt|Number)\s*\(/.test(js);
          },
          hint: "Użyj parseFloat(document.getElementById(\"waga\").value)."
        },
        {
          id: "c2",
          label: "Walidacja pustych lub niedodatnich danych",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\bisNaN\s*\(/.test(js) && /<=\s*0|===?\s*["']["']/.test(js);
          },
          hint: "Sprawdź warunek: if (isNaN(waga) || isNaN(wzrost) || waga <= 0 || wzrost <= 0)."
        },
        {
          id: "c3",
          label: "Obliczenie wzoru BMI z dzieleniem przez wzrost w metrach",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\/\s*100\b/.test(js) && /\/[^/]*\*|\bMath\.pow\s*\(|\*\*\s*2/.test(js);
          },
          hint: "Przelicz wzrost na metry (/ 100), a następnie policz waga / (wzrostM * wzrostM)."
        },
        {
          id: "c4",
          label: "Użyta struktura warunkowa if / else if / else",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\bif\s*\(/.test(js) && /\belse\s+if\s*\(/.test(js) && /\belse\s*\{/.test(js);
          },
          hint: "Użyj pełnego łańcucha if (...) { } else if (...) { } else { }."
        },
        {
          id: "c5",
          label: "Wypisanie wyniku do elementu DOM",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\.(innerHTML|textContent)\s*=/.test(js);
          },
          hint: "Zapisz wynik w elemencie #wynik poprzez .innerHTML = ... ."
        }
      ]
    },
    {
      id: "web-11",
      module: "js",
      difficulty: "średnie",
      day: 8,
      title: "Przełącznik widoczności sekcji i stylu",
      points: 4,
      source: "Trening CKE",
      prompt:
        "Napisz funkcję przełączającą dwie sekcje: #panel-a (widoczny na starcie) i #panel-b (ukryty na starcie). Po kliknięciu przycisku jedna sekcja ma się chować (display: \"none\"), druga pojawiać (display: \"block\"), a etykieta #stan ma pokazywać nazwę aktywnego panelu.",
      requirements: [
        "Zmienna stanu przechowująca aktualny widok",
        "Ukrywanie nieaktywnej sekcji przez style.display = \"none\"",
        "Pokazywanie aktywnej sekcji przez style.display = \"block\"",
        "Aktualizacja etykiety #stan z nazwą aktywnego panelu"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Przełącznik sekcji</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "        #panel-a, #panel-b { padding: 16px; border: 1px solid #cbd5e1; margin-top: 12px; }",
        "        #panel-b { display: none; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <button onclick=\"przelacz()\">Przełącz panel</button>",
        "    <p>Aktywny: <strong id=\"stan\">Panel A</strong></p>",
        "    <section id=\"panel-a\"><h2>Panel A</h2><p>Zawartość pierwszego panelu.</p></section>",
        "    <section id=\"panel-b\"><h2>Panel B</h2><p>Zawartość drugiego panelu.</p></section>",
        "    <script>",
        "        /* Uzupełnij zmienną stanu i funkcję przelacz() */",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Przełącznik sekcji</title>",
        "    <style>",
        "        body { font-family: system-ui, sans-serif; padding: 20px; }",
        "        #panel-a, #panel-b { padding: 16px; border: 1px solid #cbd5e1; margin-top: 12px; }",
        "        #panel-b { display: none; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <button onclick=\"przelacz()\">Przełącz panel</button>",
        "    <p>Aktywny: <strong id=\"stan\">Panel A</strong></p>",
        "    <section id=\"panel-a\"><h2>Panel A</h2><p>Zawartość pierwszego panelu.</p></section>",
        "    <section id=\"panel-b\"><h2>Panel B</h2><p>Zawartość drugiego panelu.</p></section>",
        "    <script>",
        "        let aktywnyA = true;",
        "",
        "        function przelacz() {",
        "            const panelA = document.getElementById(\"panel-a\");",
        "            const panelB = document.getElementById(\"panel-b\");",
        "            const stan = document.getElementById(\"stan\");",
        "",
        "            if (aktywnyA) {",
        "                panelA.style.display = \"none\";",
        "                panelB.style.display = \"block\";",
        "                stan.innerHTML = \"Panel B\";",
        "            } else {",
        "                panelA.style.display = \"block\";",
        "                panelB.style.display = \"none\";",
        "                stan.innerHTML = \"Panel A\";",
        "            }",
        "            aktywnyA = !aktywnyA;",
        "        }",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Zadeklaruj zmienną poza funkcją (np. let aktywnyA = true;), żeby jej wartość zachowywała się pomiędzy kliknięciami.",
        "Zmieniaj widoczność za pomocą element.style.display = \"none\" oraz element.style.display = \"block\", a potem odwróć stan (aktywnyA = !aktywnyA)."
      ],
      checks: [
        {
          id: "c1",
          label: "Zmienna stanu zadeklarowana poza funkcją",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\b(let|var)\s+[a-zA-Z_$][\w$]*\s*=/.test(js);
          },
          hint: "Zadeklaruj zmienną stanu za pomocą let lub var przed funkcją."
        },
        {
          id: "c2",
          label: "Ukrywanie sekcji przez style.display = \"none\"",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\.style\.display\s*=\s*["']none["']/.test(js);
          },
          hint: "Ustaw ukrywanej sekcji .style.display = \"none\"."
        },
        {
          id: "c3",
          label: "Pokazywanie sekcji przez style.display = \"block\"",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\.style\.display\s*=\s*["'](block|flex)["']/.test(js);
          },
          hint: "Ustaw pokazywanej sekcji .style.display = \"block\"."
        },
        {
          id: "c4",
          label: "Aktualizacja etykiety aktywnego stanu w DOM",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /stan/i.test(js) && /\.(innerHTML|textContent)\s*=/.test(js);
          },
          hint: "Zaktualizuj tekst elementu #stan poprzez .innerHTML lub .textContent."
        }
      ]
    },
    {
      id: "web-12",
      module: "js",
      difficulty: "egzaminacyjne",
      day: 8,
      title: "Plansza kółko i krzyżyk z INF.03-07",
      points: 5,
      source: "INF.03-07-26.06-SG",
      prompt:
        "Zaimplementuj skrypt planszy do gry w kółko i krzyżyk na wzór arkusza INF.03-07 (bez sprawdzania wygranej). Grę rozpoczyna kółko (widoczna lewa sekcja #lewy). Kliknięcie pustej komórki wstawia znak \"O\" lub \"X\" (albo podmienia obraz o.png / x.png), zamienia widoczność sekcji #lewy i #prawy oraz przełącza gracza. Kliknięcie zajętej komórki jest ignorowane.",
      requirements: [
        "Zmienna stanu aktywnego gracza zadeklarowana globalnie (start: kółko)",
        "Sprawdzenie czy komórka jest pusta (ignorowanie zajętej komórki)",
        "Wstawienie znaku o/x lub podmiana src na o.png/x.png",
        "Naprzemienne przełączanie style.display dla #lewy i #prawy",
        "Zmiana aktualnego gracza po wykonanym ruchu"
      ],
      starterCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Kółko i krzyżyk</title>",
        "    <style>",
        "        * { font-family: \"Lucida Console\", monospace; }",
        "        body { background: HoneyDew; text-align: center; }",
        "        main { display: flex; align-items: center; }",
        "        #lewy, #prawy { width: 22%; background: PaleGreen; padding: 50px 0; border-radius: 30px; }",
        "        #prawy { display: none; }",
        "        #srodek { width: 56%; box-shadow: 0 0 10px DarkGreen; padding: 12px 0; }",
        "        table { border-collapse: collapse; margin: 0 auto; }",
        "        td { width: 64px; height: 64px; border: 3px solid SeaGreen; font-size: 32px; cursor: pointer; }",
        "        td:active { background: SeaGreen; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <header><h1>Zagraj w kółko i krzyżyk</h1></header>",
        "    <main>",
        "        <section id=\"lewy\"><h2>Gra kółko</h2></section>",
        "        <section id=\"srodek\">",
        "            <table>",
        "                <tr><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td></tr>",
        "                <tr><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td></tr>",
        "                <tr><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td></tr>",
        "            </table>",
        "        </section>",
        "        <section id=\"prawy\"><h2>Gra krzyżyk</h2></section>",
        "    </main>",
        "    <script>",
        "        /* Zaimplementuj zmienną gracza i funkcję ruch(komorka) */",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      solutionCode: [
        "<!DOCTYPE html>",
        "<html lang=\"pl\">",
        "<head>",
        "    <meta charset=\"UTF-8\">",
        "    <title>Kółko i krzyżyk</title>",
        "    <style>",
        "        * { font-family: \"Lucida Console\", monospace; }",
        "        body { background: HoneyDew; text-align: center; }",
        "        main { display: flex; align-items: center; }",
        "        #lewy, #prawy { width: 22%; background: PaleGreen; padding: 50px 0; border-radius: 30px; }",
        "        #prawy { display: none; }",
        "        #srodek { width: 56%; box-shadow: 0 0 10px DarkGreen; padding: 12px 0; }",
        "        table { border-collapse: collapse; margin: 0 auto; }",
        "        td { width: 64px; height: 64px; border: 3px solid SeaGreen; font-size: 32px; cursor: pointer; }",
        "        td:active { background: SeaGreen; }",
        "    </style>",
        "</head>",
        "<body>",
        "    <header><h1>Zagraj w kółko i krzyżyk</h1></header>",
        "    <main>",
        "        <section id=\"lewy\"><h2>Gra kółko</h2></section>",
        "        <section id=\"srodek\">",
        "            <table>",
        "                <tr><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td></tr>",
        "                <tr><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td></tr>",
        "                <tr><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td><td onclick=\"ruch(this)\"></td></tr>",
        "            </table>",
        "        </section>",
        "        <section id=\"prawy\"><h2>Gra krzyżyk</h2></section>",
        "    </main>",
        "    <script>",
        "        let aktualnyGracz = \"o\";",
        "",
        "        function ruch(komorka) {",
        "            if (komorka.innerHTML !== \"\") {",
        "                return;",
        "            }",
        "            const lewy = document.getElementById(\"lewy\");",
        "            const prawy = document.getElementById(\"prawy\");",
        "",
        "            if (aktualnyGracz === \"o\") {",
        "                komorka.innerHTML = \"O\";",
        "                lewy.style.display = \"none\";",
        "                prawy.style.display = \"block\";",
        "                aktualnyGracz = \"x\";",
        "            } else {",
        "                komorka.innerHTML = \"X\";",
        "                lewy.style.display = \"block\";",
        "                prawy.style.display = \"none\";",
        "                aktualnyGracz = \"o\";",
        "            }",
        "        }",
        "    </script>",
        "</body>",
        "</html>"
      ].join("\n"),
      hints: [
        "Na początku funkcji sprawdź, czy pole jest puste (np. if (komorka.innerHTML !== \"\") return; lub sprawdź src.includes(\"nic.png\")).",
        "W bloku if dla gracza \"o\" wstaw \"O\" (lub o.png), ukryj #lewy, pokaż #prawy i zmień aktualnyGracz = \"x\". W else zrób odwrotnie."
      ],
      checks: [
        {
          id: "c1",
          label: "Zmienna stanu aktywnego gracza poza funkcją",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            return /\b(let|var)\s+[a-zA-Z_$][\w$]*\s*=\s*["'](o|O|kolko|kółko)["']/.test(js);
          },
          hint: "Zadeklaruj przed funkcją zmienną startową, np. let aktualnyGracz = \"o\";."
        },
        {
          id: "c2",
          label: "Ignorowanie kliknięcia w już zajętą komórkę",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            var checksEmptyText =
              /\.(innerHTML|textContent)\s*(!==?|===?)\s*["']["']/.test(js) ||
              /!\s*[a-zA-Z_$][\w$]*\.(innerHTML|textContent)/.test(js);
            var checksNicImg = /src\.(includes|indexOf|endsWith)\s*\(\s*["'][^"']*nic\.png["']/.test(js);
            return checksEmptyText || checksNicImg;
          },
          hint: "Sprawdź przed ruchem: if (komorka.innerHTML !== \"\") return; (lub img.src.includes(\"nic.png\"))."
        },
        {
          id: "c3",
          label: "Wstawienie znaku o/x lub podmiana obrazu o.png/x.png",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            var textO = /\.(innerHTML|textContent)\s*=\s*["']o["']/i.test(js);
            var textX = /\.(innerHTML|textContent)\s*=\s*["']x["']/i.test(js);
            var imgO = /\.src\s*=\s*["'][^"']*o\.png["']/i.test(js);
            var imgX = /\.src\s*=\s*["'][^"']*x\.png["']/i.test(js);
            return (textO && textX) || (imgO && imgX);
          },
          hint: "W obu gałęziach if/else ustaw znak \"O\" i \"X\" (lub src = \"o.png\" / \"x.png\")."
        },
        {
          id: "c4",
          label: "Przełączanie widoczności sekcji #lewy i #prawy",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            var hasBothRefs = /lewy/i.test(js) && /prawy/i.test(js);
            var setsNone = /\.style\.display\s*=\s*["']none["']/.test(js);
            var setsBlock = /\.style\.display\s*=\s*["'](block|flex)["']/.test(js);
            return hasBothRefs && setsNone && setsBlock;
          },
          hint: "Przełączaj style.display obu sekcji (#lewy i #prawy) między \"none\" a \"block\"."
        },
        {
          id: "c5",
          label: "Zmiana tury gracza po wykonaniu ruchu",
          test: function (code, doc) {
            var js = getScriptText(code, doc);
            var assignX = /=\s*["'](x|X|krzyzyk|krzyżyk)["']/.test(js);
            var assignO = (js.match(/=\s*["'](o|O|kolko|kółko)["']/g) || []).length >= 2;
            return assignX && assignO;
          },
          hint: "Po ruchu kółka zmień zmienną na \"x\", a po ruchu krzyżyka z powrotem na \"o\"."
        }
      ]
    }
  ];
})();
