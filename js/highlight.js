/**
 * Lightweight single-pass syntax highlighter for INF.03 (HTML, CSS, JS, SQL, PHP).
 * Escapes HTML entities first so untrusted snippets can never inject markup,
 * and avoids multi-pass regex collisions so tokens never corrupt each other.
 */
(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function span(cls, text) {
    return '<span class="tok-' + cls + '">' + text + '</span>';
  }

  var JS_KEYWORDS = new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do',
    'switch', 'case', 'break', 'continue', 'default', 'new', 'this', 'typeof', 'instanceof',
    'true', 'false', 'null', 'undefined', 'NaN', 'try', 'catch', 'finally', 'throw',
    'async', 'await', 'class', 'extends', 'of', 'in', 'delete', 'void'
  ]);

  var SQL_KEYWORDS = new Set([
    'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'AS', 'DISTINCT',
    'ORDER', 'BY', 'ASC', 'DESC', 'GROUP', 'HAVING', 'LIMIT', 'OFFSET',
    'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'JOIN', 'ON', 'USING', 'UNION', 'ALL',
    'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'DATABASE',
    'DROP', 'ALTER', 'ADD', 'COLUMN', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES',
    'AUTO_INCREMENT', 'INT', 'VARCHAR', 'TEXT', 'DATE', 'FLOAT', 'DOUBLE', 'BOOLEAN',
    'DECIMAL', 'CHAR', 'DEFAULT', 'UNIQUE', 'LIKE', 'BETWEEN', 'EXISTS', 'CASE', 'WHEN',
    'THEN', 'ELSE', 'END', 'COLLATE', 'CHARACTER', 'USE', 'SHOW', 'TABLES', 'DESCRIBE',
    'TRUE', 'FALSE'
  ]);

  var SQL_FUNCS = new Set([
    'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'COALESCE', 'IFNULL', 'CONCAT',
    'LOWER', 'UPPER', 'LENGTH', 'SUBSTRING', 'TRIM', 'NOW', 'CURDATE', 'YEAR', 'MONTH',
    'DAY', 'DATEDIFF', 'ABS', 'FLOOR', 'CEIL', 'CEILING', 'MOD', 'CAST', 'CONVERT'
  ]);

  var PHP_KEYWORDS = new Set([
    'if', 'else', 'elseif', 'endif', 'while', 'endwhile', 'for', 'foreach', 'endforeach',
    'as', 'do', 'switch', 'case', 'break', 'continue', 'default', 'return', 'function',
    'class', 'public', 'private', 'protected', 'static', 'new', 'echo', 'print', 'include',
    'include_once', 'require', 'require_once', 'isset', 'empty', 'unset', 'die', 'exit',
    'array', 'true', 'false', 'null', 'TRUE', 'FALSE', 'NULL', 'and', 'or', 'xor',
    'try', 'catch', 'finally', 'throw', 'global', 'const', 'use', 'namespace', 'extends',
    'implements', 'match', 'fn'
  ]);

  /**
   * Highlights already-escaped JavaScript source in a single regex pass.
   */
  function highlightJs(escaped) {
    var pattern = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|&quot;(?:\\.|(?!&quot;)[^\\\n])*&quot;|&#39;(?:\\.|(?!&#39;)[^\\\n])*&#39;|`(?:\\.|[^\\`])*`|\b\d+(?:\.\d+)?\b|\b([A-Za-z_$][A-Za-z0-9_$]*)\b(\s*\()?)/g;
    return escaped.replace(pattern, function (m, _whole, ident, paren) {
      if (m.indexOf('//') === 0 || m.indexOf('/*') === 0) return span('com', m);
      if (m.indexOf('&quot;') === 0 || m.indexOf('&#39;') === 0 || m.charAt(0) === '`') return span('str', m);
      if (/^\d/.test(m)) return span('num', m);
      if (ident) {
        if (JS_KEYWORDS.has(ident)) return span('kw', ident) + (paren || '');
        if (paren) return span('fn', ident) + paren;
      }
      return m;
    });
  }

  /**
   * Highlights already-escaped CSS source in a single regex pass.
   */
  function highlightCss(escaped) {
    // Match comments, strings, declaration blocks or selector segments via stateful single pass
    var tokenRe = /(\/\*[\s\S]*?\*\/|&quot;(?:\\.|(?!&quot;)[^\\\n])*&quot;|&#39;(?:\\.|(?!&#39;)[^\\\n])*&#39;|[{}]|@[A-Za-z-]+|#[0-9a-fA-F]{3,8}\b|-?\d+(?:\.\d+)?(?:(?:px|rem|em|vh|vw|vmin|vmax|s|ms|deg|fr)\b|%)?|[A-Za-z-]+(?=\s*:)|:[A-Za-z-]+(?:\([^)]*\))?|\.[A-Za-z_-][A-Za-z0-9_-]*|#[A-Za-z_-][A-Za-z0-9_-]*|!important)/g;
    var depth = 0;
    return escaped.replace(tokenRe, function (m) {
      if (m.indexOf('/*') === 0) return span('com', m);
      if (m === '{') { depth += 1; return m; }
      if (m === '}') { depth = Math.max(0, depth - 1); return m; }
      if (m.indexOf('&quot;') === 0 || m.indexOf('&#39;') === 0) return span('str', m);
      if (m.charAt(0) === '@' || m === '!important') return span('kw', m);
      if (depth > 0) {
        if (m.charAt(0) === '#') return span('num', m);
        if (/^-?\d/.test(m)) return span('num', m);
        if (/^[A-Za-z-]+$/.test(m)) return span('prop', m);
        return m;
      }
      // Selector context
      if (m.charAt(0) === '.' || m.charAt(0) === '#' || m.charAt(0) === ':') return span('sel', m);
      if (/^-?\d/.test(m)) return span('num', m);
      return m;
    });
  }

  /**
   * Highlights already-escaped SQL source in a single regex pass.
   */
  function highlightSql(escaped) {
    var pattern = /(--[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|&#39;(?:&#39;&#39;|(?!&#39;)[\s\S])*&#39;|&quot;(?:\\.|(?!&quot;)[^\\])*&quot;|`[^`]*`|\b\d+(?:\.\d+)?\b|\b([A-Za-z_][A-Za-z0-9_]*)\b(\s*\()?)/g;
    return escaped.replace(pattern, function (m, _whole, ident, paren) {
      if (m.indexOf('--') === 0 || m.indexOf('/*') === 0 || m.charAt(0) === '#') return span('com', m);
      if (m.indexOf('&#39;') === 0 || m.indexOf('&quot;') === 0) return span('str', m);
      if (m.charAt(0) === '`') return span('attr', m);
      if (/^\d/.test(m)) return span('num', m);
      if (ident) {
        var upper = ident.toUpperCase();
        if (paren && SQL_FUNCS.has(upper)) return span('fn', ident) + paren;
        if (SQL_KEYWORDS.has(upper)) return span('kw', ident) + (paren || '');
        if (paren) return span('fn', ident) + paren;
      }
      return m;
    });
  }

  /**
   * Highlights already-escaped PHP code body (without outer <?php / ?> tags).
   */
  function highlightPhpBody(escaped) {
    var pattern = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#(?![\[])[^\n]*|&quot;(?:\\.|(?!&quot;)[^\\])*&quot;|&#39;(?:\\.|(?!&#39;)[^\\])*&#39;|\$[A-Za-z_][A-Za-z0-9_]*|\b\d+(?:\.\d+)?\b|\b([A-Za-z_][A-Za-z0-9_]*)\b(\s*\()?)/g;
    return escaped.replace(pattern, function (m, _whole, ident, paren) {
      if (m.indexOf('//') === 0 || m.indexOf('/*') === 0 || m.charAt(0) === '#') return span('com', m);
      if (m.indexOf('&quot;') === 0 || m.indexOf('&#39;') === 0) return span('str', m);
      if (m.charAt(0) === '$') return span('var', m);
      if (/^\d/.test(m)) return span('num', m);
      if (ident) {
        if (PHP_KEYWORDS.has(ident) || PHP_KEYWORDS.has(ident.toLowerCase())) {
          return span('kw', ident) + (paren || '');
        }
        if (paren) return span('fn', ident) + paren;
      }
      return m;
    });
  }

  /**
   * Highlights attributes inside an already-escaped HTML opening tag.
   */
  function highlightHtmlAttrs(attrsEscaped) {
    var attrRe = /([A-Za-z_:][A-Za-z0-9_.:-]*)(\s*=\s*)(&quot;[^&]*(?:&(?!quot;)[^&]*)*&quot;|&#39;[^&]*(?:&(?!#39;)[^&]*)*&#39;|[^\s&]+)/g;
    return attrsEscaped.replace(attrRe, function (_m, name, eq, val) {
      return span('attr', name) + eq + span('str', val);
    });
  }

  /**
   * Highlights already-escaped HTML, delegating inline <style>, <script>, and PHP blocks.
   */
  function highlightHtml(escaped) {
    var pattern = /(&lt;!--[\s\S]*?--&gt;|&lt;!DOCTYPE[\s\S]*?&gt;|&lt;(style)\b([\s\S]*?)&gt;([\s\S]*?)(&lt;\/style\s*&gt;)|&lt;(script)\b([\s\S]*?)&gt;([\s\S]*?)(&lt;\/script\s*&gt;)|&lt;\/?[A-Za-z][A-Za-z0-9:-]*((?:\s+|&quot;(?:\\.|(?!&quot;)[^\\])*&quot;|&#39;(?:\\.|(?!&#39;)[^\\])*&#39;|(?!&gt;)[\s\S])*?)\/?&gt;)/gi;
    return escaped.replace(pattern, function (
      m,
      _all,
      styleTag, styleAttrs, styleBody, styleClose,
      scriptTag, scriptAttrs, scriptBody, scriptClose
    ) {
      if (m.indexOf('&lt;!--') === 0) return span('com', m);
      if (/^&lt;!DOCTYPE/i.test(m)) return span('kw', m);

      if (styleTag) {
        return (
          span('tag', '&lt;' + styleTag) +
          highlightHtmlAttrs(styleAttrs || '') +
          span('tag', '&gt;') +
          highlightCss(styleBody || '') +
          span('tag', styleClose)
        );
      }

      if (scriptTag) {
        return (
          span('tag', '&lt;' + scriptTag) +
          highlightHtmlAttrs(scriptAttrs || '') +
          span('tag', '&gt;') +
          highlightJs(scriptBody || '') +
          span('tag', scriptClose)
        );
      }

      // Generic open/close/self-closing tag
      var tagParts = /^(&lt;\/?[A-Za-z][A-Za-z0-9:-]*)([\s\S]*?)(\/?&gt;)$/.exec(m);
      if (!tagParts) return m;
      return span('tag', tagParts[1]) + highlightHtmlAttrs(tagParts[2]) + span('tag', tagParts[3]);
    });
  }

  /**
   * Highlights mixed HTML + PHP files (or standalone PHP snippets without <?php tags).
   */
  function highlightPhp(escaped) {
    if (escaped.indexOf('&lt;?php') === -1 && escaped.indexOf('&lt;?=') === -1 && escaped.indexOf('&lt;?') === -1) {
      return highlightPhpBody(escaped);
    }
    var phpBlockRe = /(&lt;\?(?:php|=)?)([\s\S]*?)(\?&gt;|$)/gi;
    var out = '';
    var lastIndex = 0;
    var match;
    while ((match = phpBlockRe.exec(escaped)) !== null) {
      if (match.index > lastIndex) {
        out += highlightHtml(escaped.slice(lastIndex, match.index));
      }
      out += span('tag', match[1]) + highlightPhpBody(match[2]) + (match[3] ? span('tag', match[3]) : '');
      lastIndex = phpBlockRe.lastIndex;
    }
    if (lastIndex < escaped.length) {
      out += highlightHtml(escaped.slice(lastIndex));
    }
    return out;
  }

  function highlightCode(code, lang) {
    var escaped = escapeHtml(code);
    if (!escaped) return '';

    var normalized = String(lang || '').trim().toLowerCase();
    if (normalized === 'html' || normalized === 'htm' || normalized === 'xml' || normalized === 'svg') {
      return highlightHtml(escaped);
    }
    if (normalized === 'css' || normalized === 'scss') {
      return highlightCss(escaped);
    }
    if (normalized === 'js' || normalized === 'javascript' || normalized === 'ts' || normalized === 'typescript') {
      return highlightJs(escaped);
    }
    if (normalized === 'sql' || normalized === 'mysql') {
      return highlightSql(escaped);
    }
    if (normalized === 'php') {
      return highlightPhp(escaped);
    }
    return escaped;
  }

  window.highlightCode = highlightCode;
})();
