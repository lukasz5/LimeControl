/*!
 * LimeControlImageRating 1.0.0 — strona ankiety / survey page
 * Obraz z ponumerowanymi punktami + panel oceny + lista elementów. Jedynym źródłem odpowiedzi są natywne pola
 * radio tabeli LimeSurvey: panel tylko je klika, a każda zmiana w tabeli odświeża panel, punkty i listę.
 * License: GPL-2.0-or-later
 */
(function () {
  'use strict';

  var PIN = 44; // najmniejsza odległość środków dwóch punktów (px) = rozmiar pola dotyku
  var EDGE = 24; // punkt nie wystaje poza obraz

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === null || value === undefined || value === false) return;
      if (key === 'text') node.textContent = value;
      else if (key.slice(0, 2) === 'on') node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? '' : value);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }
  function icon(path) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('class', 'lcir-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', path);
    svg.appendChild(p);
    return svg;
  }
  var ICONS = { check: 'M4.5 10.5l3.6 3.6 7.4-8', prev: 'M12.5 4.5L7 10l5.5 5.5', next: 'M7.5 4.5L13 10l-5.5 5.5' };

  function fill(text, values) {
    return String(text).replace(/\{(\w+)\}/g, function (all, key) { return key in values ? values[key] : all; });
  }
  function plain(node) { return (node ? node.textContent : '').replace(/\s+/g, ' ').trim(); }

  /** Kopia treści komórki (może zawierać formatowanie i obrazy) bez pól, skryptów i zdublowanych id. */
  function copyContent(from, to) {
    to.textContent = '';
    if (!from) return;
    var copy = from.cloneNode(true);
    Array.prototype.forEach.call(copy.querySelectorAll('input, script, style, button, select, textarea'), function (n) { n.remove(); });
    Array.prototype.forEach.call(copy.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    while (copy.firstChild) to.appendChild(copy.firstChild);
  }

  // ------------------------------------------------------------------ kolory

  function rgb(value) {
    var m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/.exec(value || '');
    return m && (m[4] === undefined || Number(m[4]) > 0.95) ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
  }
  function luminance(c) {
    var v = c.map(function (x) { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function contrast(a, b) {
    var x = luminance(a); var y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function css(c) { return 'rgb(' + c.map(Math.round).join(', ') + ')'; }
  function toward(c, target, against, ratio) {
    for (var i = 0; i <= 20; i++) {
      var mixed = c.map(function (x, k) { return x + (target[k] - x) * i / 20; });
      if (contrast(mixed, against) >= ratio) return mixed;
    }
    return target;
  }

  /** Motyw może mieć zbyt jasny akcent (np. zielony w fruity_twentythree): dociągamy kolory do progów WCAG AA. */
  function tuneColors(root) {
    ['--lcir_accent', '--lcir_on', '--lcir_muted', '--lcir_border', '--lcir_danger'].forEach(function (name) { root.style.removeProperty(name); });
    var probe = el('span', { 'class': 'lcir-probe' });
    root.appendChild(probe);
    function read(name) { probe.style.color = 'var(' + name + ')'; return rgb(getComputedStyle(probe).color); }
    var surface = read('--lcir_surface'); var text = read('--lcir_text'); var accent = read('--lcir_accent');
    var on = read('--lcir_on'); var muted = read('--lcir_muted'); var border = read('--lcir_border'); var danger = read('--lcir_danger');
    probe.remove();
    if (!surface || !text || !accent) return;
    var pole = luminance(surface) > 0.18 ? [0, 0, 0] : [255, 255, 255];
    // Najtrudniejsze tło to podświetlenie wybranego elementu (--lcir_soft: 9% akcentu na powierzchni).
    var tint = function (c) { return surface.map(function (x, i) { return x + (c[i] - x) * 0.09; }); };
    var safe = toward(accent, pole, tint(accent), 4.6);
    var soft = tint(safe);
    root.style.setProperty('--lcir_accent', css(safe));
    if (!on || contrast(on, safe) < 4.5) {
      root.style.setProperty('--lcir_on', contrast([255, 255, 255], safe) >= contrast([17, 17, 17], safe) ? '#fff' : '#111');
    }
    if (muted && contrast(muted, soft) < 4.6) root.style.setProperty('--lcir_muted', css(toward(muted, pole, soft, 4.6)));
    if (border && contrast(border, surface) < 3) root.style.setProperty('--lcir_border', css(toward(border, pole, surface, 3.05)));
    if (danger && contrast(danger, soft) < 4.6) root.style.setProperty('--lcir_danger', css(toward(danger, pole, soft, 4.6)));
  }

  // ------------------------------------------------------------------ rozkład punktów

  /**
   * Punkty leżące bliżej siebie niż PIN rozsuwamy, a prawdziwe miejsce zaznacza kropka z linią.
   * Dzięki temu pola dotyku nigdy na siebie nie nachodzą (o ile mieszczą się na obrazie).
   */
  function spread(points, width, height) {
    var pos = points.map(function (p) { return { x: p.x / 100 * width, y: p.y / 100 * height }; });
    function clamp(p) {
      p.x = Math.min(Math.max(p.x, EDGE), Math.max(EDGE, width - EDGE));
      p.y = Math.min(Math.max(p.y, EDGE), Math.max(EDGE, height - EDGE));
    }
    pos.forEach(clamp);
    for (var round = 0; round < 80; round++) {
      var moved = false;
      for (var i = 0; i < pos.length; i++) {
        for (var j = i + 1; j < pos.length; j++) {
          var dx = pos[j].x - pos[i].x; var dy = pos[j].y - pos[i].y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d >= PIN - 0.25) continue;
          if (d < 0.5) { var a = (i * 2.4 + j); dx = Math.cos(a); dy = Math.sin(a); d = 1; }
          var push = (PIN + 0.5 - Math.min(d, PIN)) / 2;
          pos[i].x -= dx / d * push; pos[i].y -= dy / d * push;
          pos[j].x += dx / d * push; pos[j].y += dy / d * push;
          clamp(pos[i]); clamp(pos[j]);
          moved = true;
        }
      }
      if (!moved) break;
    }
    return pos;
  }

  // ------------------------------------------------------------------ jedno pytanie

  var counter = 0;

  function mount(host, config) {
    var native = host.querySelector('.lcir-native');
    var t = config.text;
    var uid = 'lcir' + config.id + '-' + (++counter);
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var items = [];
    var byField = {};
    config.rows.forEach(function (row) { byField[row.f] = row; });
    // Kolejność z tabeli, nie z konfiguracji: podpytania mogą być losowane.
    Array.prototype.forEach.call(native.querySelectorAll('tr'), function (tr) {
      if (tr.id.indexOf('javatbd') !== 0 || !byField[tr.id.slice(7)]) return;
      var field = tr.id.slice(7);
      var options = Array.prototype.filter.call(tr.querySelectorAll('input[type="radio"]'), function (i) { return i.name === field; })
        .map(function (input) {
          var cell = input.closest('td') || input.parentNode;
          return { input: input, label: cell.querySelector('label') || cell, none: input.value === '' };
        });
      if (options.length < 1) return;
      items.push({
        tr: tr, point: byField[field].p, options: options,
        heading: tr.querySelector('.answertext'), right: tr.querySelector('.answertextright'),
        failed: tr.classList.contains('ls-error-mandatory') || tr.classList.contains('has-error'), skipped: false
      });
    });
    // Nieobsługiwany układ (listy rozwijane, własny szablon pytania): zostaje zwykła tabela.
    if (!items.length || items.length !== config.rows.length) { host.classList.add('lcir-failed'); return null; }

    var visible = [];
    var current = null;
    var shownSource = '';
    var failedOnLoad = items.some(function (item) { return item.failed; });

    // --- szkielet
    var root = el('div', { 'class': 'lcir', id: uid, lang: config.lang });
    var progressText = el('span', { 'class': 'lcir-progress-text' });
    var progressBar = el('span', { 'class': 'lcir-progress-fill' });
    var progress = el('div', { 'class': 'lcir-progress' }, [
      progressText, el('span', { 'class': 'lcir-progress-track', 'aria-hidden': 'true' }, [progressBar])
    ]);
    var switcher = el('button', { type: 'button', 'class': 'lcir-switch', text: t.table });
    var image = el('img', { 'class': 'lcir-image', src: config.image.src, width: config.image.w, height: config.image.h, alt: config.image.alt || t.alt, draggable: 'false', decoding: 'async' });
    var lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    lines.setAttribute('class', 'lcir-lines');
    lines.setAttribute('aria-hidden', 'true');
    lines.setAttribute('focusable', 'false');
    var pins = el('div', { 'class': 'lcir-pins', role: 'group', 'aria-label': t.pins });
    var stage = el('div', { 'class': 'lcir-stage' }, [image, lines, pins]);
    stage.style.setProperty('--lcir_ratio', String(config.image.w / config.image.h));
    var panel = el('div', { 'class': 'lcir-panel', id: uid + '-panel' });
    var list = el('ol', { 'class': 'lcir-list', 'aria-label': t.list });
    var live = el('div', { 'class': 'lcir-sr', role: 'status', 'aria-live': 'polite' });
    var body = el('div', { 'class': 'lcir-body' }, [
      el('div', { 'class': 'lcir-media' }, [stage]),
      panel,
      el('div', { 'class': 'lcir-all' }, [el('p', { 'class': 'lcir-list-title', 'aria-hidden': 'true', text: t.list }), list])
    ]);
    root.appendChild(el('p', { 'class': 'lcir-hint', text: config.advance === 'auto' ? t.hintAuto : t.hint }));
    root.appendChild(el('div', { 'class': 'lcir-bar' }, [progress, switcher]));
    root.appendChild(body);
    root.appendChild(live);

    // --- panel (jeden dla wszystkich elementów)
    var panelNumber = el('span', { 'class': 'lcir-number', 'aria-hidden': 'true' });
    var panelName = el('span', { 'class': 'lcir-name', id: uid + '-name' });
    var panelPosition = el('span', { 'class': 'lcir-position', id: uid + '-position' });
    var panelError = el('p', { 'class': 'lcir-error', id: uid + '-error', text: config.soft ? t.missingSoft : t.missingHelp });
    var panelOptions = el('div', { 'class': 'lcir-options', role: 'radiogroup', 'aria-labelledby': uid + '-name' });
    var previous = el('button', { type: 'button', 'class': 'lcir-step', 'aria-label': t.previous, title: t.previous, onclick: function () { step(-1); } }, [icon(ICONS.prev)]);
    var following = el('button', { type: 'button', 'class': 'lcir-step', 'aria-label': t.next, title: t.next, onclick: function () { step(1); } }, [icon(ICONS.next)]);
    var nextUnrated = el('button', { type: 'button', 'class': 'lcir-next', onclick: function () { var item = unratedAfter(current); if (item) open(item, true); } },
      [el('span', { text: t.nextUnrated }), icon(ICONS.next)]);
    var done = el('p', { 'class': 'lcir-done' }, [icon(ICONS.check), el('span', { text: t.done })]);
    [
      el('div', { 'class': 'lcir-panel-head' }, [panelNumber, el('div', { 'class': 'lcir-panel-title' }, [panelName, panelPosition]),
        el('div', { 'class': 'lcir-steps' }, [previous, following])]),
      panelError, panelOptions,
      el('div', { 'class': 'lcir-panel-foot' }, [nextUnrated, done])
    ].forEach(function (node) { panel.appendChild(node); });
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && current && current.opener) { e.stopPropagation(); (current.pin && current.opener === 'pin' ? current.pin : current.button).focus(); }
    });
    // Nasze pola nie należą do formularza; ich zdarzeń nie mają widzieć skrypty ankiety.
    panel.addEventListener('change', function (e) { e.stopPropagation(); });

    // --- punkty i lista
    items.forEach(function (item) {
      if (item.point) {
        item.pinNumber = el('span', { 'class': 'lcir-pin-number' });
        item.badge = el('span', { 'class': 'lcir-badge' });
        item.pin = el('button', { type: 'button', 'class': 'lcir-pin', onclick: function () { open(item, true, 'pin'); } },
          [el('span', { 'class': 'lcir-pin-dot', 'aria-hidden': 'true' }, [item.pinNumber]), item.badge]);
        item.badge.setAttribute('aria-hidden', 'true');
      }
      item.listNumber = el('span', { 'class': 'lcir-number', 'aria-hidden': 'true' });
      item.listName = el('span', { 'class': 'lcir-row-name' });
      item.listValue = el('span', { 'class': 'lcir-row-value' });
      item.button = el('button', { type: 'button', 'class': 'lcir-row', onclick: function () { open(item, true, 'list'); } }, [item.listNumber, item.listName, item.listValue]);
      item.li = el('li', {}, [item.button]);
      if (item.pin) {
        ['mouseenter', 'mouseleave'].forEach(function (type) {
          item.button.addEventListener(type, function () { item.pin.classList.toggle('lcir-hover', type === 'mouseenter'); });
          item.pin.addEventListener(type, function () { item.button.classList.toggle('lcir-hover', type === 'mouseenter'); });
        });
      }
    });

    // --- odczyt stanu z tabeli
    function hidden(tr) {
      return tr.classList.contains('ls-irrelevant') || tr.classList.contains('ls-hidden') || tr.classList.contains('ls-disabled') || tr.style.display === 'none';
    }
    function chosen(item) {
      for (var i = 0; i < item.options.length; i++) if (item.options[i].input.checked) return item.options[i];
      return null;
    }
    function rated(item) { var o = chosen(item); return !!(o && !o.none); }
    function name(item) {
      var left = plainHeading(item); var right = plain(item.right);
      return right && right !== left ? left + ' – ' + right : left;
    }
    function plainHeading(item) { return plain(item.heading); }
    function label(option) { return plain(option.label) || option.input.value; }

    function unratedAfter(item) {
      var start = visible.indexOf(item);
      for (var i = 1; i <= visible.length; i++) {
        var next = visible[(start + i) % visible.length];
        if (next !== item && !rated(next) && !next.skipped) return next;
      }
      return null;
    }
    function step(delta) {
      var i = visible.indexOf(current) + delta;
      if (visible[i]) open(visible[i], false);
    }

    /** Treść z tabeli, którą panel kopiuje. ExpressionScript może ją zmienić na tej samej stronie ({KOD.shown}, {if(…)}). */
    function source(item) {
      return [item.heading, item.right].concat(item.options.map(function (o) { return o.label; }))
        .map(function (node) { return node ? node.innerHTML : ''; }).join('\u0000');
    }
    /** Nowe treści w tabeli: odświeżamy nazwy, a panel przerysowujemy tylko wtedy, gdy zmienił się jego element. */
    function retext() {
      if (current && source(current) !== shownSource) {
        var focused = panelOptions.contains(document.activeElement) ? document.activeElement.value : null;
        renderPanel();
        var input = focused === null ? null : panelOptions.querySelector('input[value="' + focused + '"]');
        if (input) input.focus({ preventScroll: true });
      }
      refresh();
    }

    // --- wybór elementu
    function open(item, focus, opener) {
      current = item;
      if (opener) item.opener = opener;
      else if (!item.opener) item.opener = item.pin ? 'pin' : 'list';
      renderPanel();
      refresh();
      if (!focus) return;
      var target = panelOptions.querySelector('input:checked') || panelOptions.querySelector('input');
      if (target) target.focus({ preventScroll: true });
      reveal();
    }
    /** Na telefonie panel jest pod obrazem: przewijamy tylko wtedy, gdy nie widać go w całości. */
    function reveal() {
      var box = panel.getBoundingClientRect();
      var height = window.innerHeight || document.documentElement.clientHeight;
      if (box.top >= 56 && box.bottom <= height) return; // 56 px: przyklejony pasek motywu
      panel.scrollIntoView({ block: box.height > height - 72 ? 'start' : 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    }

    function renderPanel() {
      shownSource = source(current);
      copyContent(current.heading, panelName);
      if (current.right && plain(current.right)) {
        var end = el('span');
        copyContent(current.right, end);
        panelName.appendChild(document.createTextNode(' – '));
        panelName.appendChild(end);
      }
      panelOptions.textContent = '';
      var compact = current.options.every(function (o) { return o.none || plain(o.label).length <= 3; });
      var count = current.options.filter(function (o) { return !o.none; }).length;
      panelOptions.className = 'lcir-options ' + (compact ? 'lcir-options-scale' : 'lcir-options-list');
      panelOptions.style.setProperty('--lcir_count', String(count));
      panelOptions.classList.toggle('lcir-options-long', compact && count > 7);
      var scale = el('div', { 'class': 'lcir-scale' });
      panelOptions.appendChild(scale);
      current.options.forEach(function (option, i) {
        var id = uid + '-o' + i;
        // form="" z nieistniejącym id odłącza pole od formularza ankiety: nic dodatkowego nie jest wysyłane.
        var input = el('input', { type: 'radio', id: id, name: uid + '-rating', value: String(i), form: uid + '-none', 'class': 'lcir-input' });
        input.checked = option.input.checked;
        var text = el('span', { 'class': 'lcir-option-text' });
        copyContent(option.label, text);
        if (!plain(text) && !text.querySelector('img')) text.textContent = option.input.value;
        var choice = el('label', { 'for': id, 'class': 'lcir-option' + (option.none ? ' lcir-option-none' : '') },
          [input, el('span', { 'class': 'lcir-mark', 'aria-hidden': 'true' }), text]);
        var pointer = false;
        choice.addEventListener('pointerup', function () { pointer = true; setTimeout(function () { pointer = false; }, 300); });
        input.addEventListener('change', function () { choose(option, pointer); });
        (option.none ? panelOptions : scale).appendChild(choice);
      });
    }

    function choose(option, pointer) {
      var item = current;
      if (option.input.disabled) return;
      if (!option.input.checked) option.input.click(); // natywne zdarzenia: ExpressionScript, warunki, walidacja
      item.skipped = option.none;
      refresh();
      var count = visible.filter(rated).length;
      live.textContent = fill('{name}: {v}. ', { name: name(item), v: option.none ? t.none : label(option) })
        + (count === visible.length ? t.done : fill(t.progress, { n: count, m: visible.length })) + '.';
      if (config.advance === 'auto' && pointer) {
        var next = unratedAfter(item);
        if (next) setTimeout(function () { if (current === item) open(next, true); }, 420);
      }
    }

    // --- odświeżenie widoku
    function refresh() {
      var now = items.filter(function (item) { return !hidden(item.tr); });
      var changed = now.length !== visible.length || now.some(function (item, i) { return item !== visible[i]; });
      visible = now;
      if (changed) {
        list.textContent = ''; pins.textContent = '';
        visible.forEach(function (item) { list.appendChild(item.li); if (item.pin) pins.appendChild(item.pin); });
        layout();
      }
      root.classList.toggle('lcir-empty', !visible.length);
      if (!visible.length) return;
      if (visible.indexOf(current) < 0) {
        current = visible.filter(function (i) { return i.failed && !rated(i); })[0] || visible.filter(function (i) { return !rated(i); })[0] || visible[0];
        renderPanel();
      }
      var count = visible.filter(rated).length;
      progressText.textContent = fill(t.progress, { n: count, m: visible.length });
      progressBar.style.inlineSize = (count / visible.length * 100) + '%';
      visible.forEach(function (item, i) {
        var option = chosen(item);
        var isRated = rated(item);
        var error = item.failed && !isRated;
        var value = option && !option.none ? label(option) : '';
        var state = error && !config.soft ? t.missing : isRated ? fill(t.rating, { v: value }) : item.skipped ? t.none : t.unrated;
        var number = String(i + 1);
        item.listNumber.textContent = number;
        copyContent(item.heading, item.listName);
        if (item.right && plain(item.right)) item.listName.textContent = name(item);
        item.listValue.textContent = isRated ? value : state;
        [item.button, item.pin].forEach(function (node) {
          if (!node) return;
          node.classList.toggle('lcir-rated', isRated);
          node.classList.toggle('lcir-missing', error);
          node.classList.toggle('lcir-current', item === current);
          if (item === current) node.setAttribute('aria-current', 'true'); else node.removeAttribute('aria-current');
          node.setAttribute('aria-label', number + '. ' + name(item) + ', ' + state);
        });
        if (item.pin) {
          item.pinNumber.textContent = number;
          item.badge.textContent = error ? '!' : isRated ? value : item.skipped ? '–' : '';
          item.badge.hidden = !item.badge.textContent;
        }
      });
      badges();

      var index = visible.indexOf(current);
      panelNumber.textContent = String(index + 1);
      panelNumber.classList.toggle('lcir-rated', rated(current));
      panelPosition.textContent = fill(t.position, { i: index + 1, m: visible.length });
      previous.disabled = index === 0;
      following.disabled = index === visible.length - 1;
      var bad = current.failed && !rated(current);
      panel.classList.toggle('lcir-missing', bad);
      panelError.hidden = !bad;
      if (bad) panelOptions.setAttribute('aria-describedby', uid + '-error'); else panelOptions.removeAttribute('aria-describedby');
      if (bad) panelOptions.setAttribute('aria-invalid', 'true'); else panelOptions.removeAttribute('aria-invalid');
      Array.prototype.forEach.call(panelOptions.querySelectorAll('input'), function (input) {
        input.checked = current.options[Number(input.value)].input.checked;
      });
      nextUnrated.hidden = !unratedAfter(current);
      done.hidden = count !== visible.length;
    }

    /** Długą ocenę („Bardzo dobrze”) pokazujemy pod punktem, a gdy coś by zasłoniła — nad nim; w ostateczności jako znak ✓. */
    function badges() {
      var pinned = visible.filter(function (item) { return item.pin; });
      pinned.forEach(function (item) { item.pin.classList.remove('lcir-compact', 'lcir-above'); });
      var bounds = stage.getBoundingClientRect();
      if (!bounds.width) return;
      var boxes = pinned.map(function (item) { return item.pin.getBoundingClientRect(); });
      var used = [];
      pinned.forEach(function (item, i) {
        if (item.badge.hidden) return;
        var clash = function () {
          var b = item.badge.getBoundingClientRect();
          var hits = function (o) { return b.left < o.right - 3 && b.right > o.left + 3 && b.top < o.bottom - 3 && b.bottom > o.top + 3; };
          if (b.left < bounds.left || b.right > bounds.right || b.bottom > bounds.bottom || b.top < bounds.top
            || boxes.some(function (box, k) { return k !== i && hits(box); }) || used.some(hits)) return true;
          used.push(b);
          return false;
        };
        if (!clash()) return;
        item.pin.classList.add('lcir-above');
        if (!clash()) return;
        item.pin.classList.remove('lcir-above');
        if (item.badge.textContent.length > 2) item.pin.classList.add('lcir-compact');
      });
    }

    function layout() {
      var width = stage.clientWidth; var height = stage.clientHeight;
      lines.textContent = '';
      if (!width || !height) return;
      lines.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      var pinned = visible.filter(function (item) { return item.pin; });
      spread(pinned.map(function (item) { return item.point; }), width, height).forEach(function (pos, i) {
        var item = pinned[i];
        item.pin.style.left = pos.x + 'px';
        item.pin.style.top = pos.y + 'px';
        var x = item.point.x / 100 * width; var y = item.point.y / 100 * height;
        if (Math.abs(x - pos.x) + Math.abs(y - pos.y) < 8) return;
        ['lcir-line-back', 'lcir-line'].forEach(function (kind) {
          var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('class', kind);
          line.setAttribute('x1', x); line.setAttribute('y1', y); line.setAttribute('x2', pos.x); line.setAttribute('y2', pos.y);
          lines.appendChild(line);
        });
        var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', 4);
        lines.appendChild(dot);
      });
      badges();
    }

    function asTable(on) {
      host.classList.toggle('lcir-as-table', on);
      switcher.textContent = on ? t.picture : t.table;
      if (!on) { layout(); refresh(); }
    }
    switcher.addEventListener('click', function () { asTable(!host.classList.contains('lcir-as-table')); });

    function destroy() {
      root.remove();
      host.classList.remove('lcir-ready', 'lcir-as-table');
      host.classList.add('lcir-failed');
      if (observer) observer.disconnect();
      if (textObserver) textObserver.disconnect();
      clearTimeout(textTimer);
      if (resize) resize.disconnect();
    }
    image.addEventListener('error', destroy); // brak pliku obrazu: wracamy do zwykłej tabeli
    // Zdjęcie z orientacją EXIF, gdy serwer nie ma rozszerzenia exif: liczą się proporcje, które widać.
    function proportions() {
      var w = image.naturalWidth; var h = image.naturalHeight;
      if (!w || !h || (w > h) === (config.image.w > config.image.h)) return;
      image.setAttribute('width', w); image.setAttribute('height', h);
      stage.style.setProperty('--lcir_ratio', String(w / h));
      layout();
    }
    image.addEventListener('load', proportions);

    host.insertBefore(root, native);
    host.classList.add('lcir-ready');
    tuneColors(root);
    refresh();

    native.addEventListener('change', refresh);
    var observer = new MutationObserver(function () { refresh(); });
    items.forEach(function (item) { observer.observe(item.tr, { attributes: true, attributeFilter: ['class', 'style'] }); });
    var textTimer;
    var textObserver = new MutationObserver(function () { clearTimeout(textTimer); textTimer = setTimeout(retext, 60); });
    textObserver.observe(native, { childList: true, characterData: true, subtree: true });
    var resize = window.ResizeObserver ? new ResizeObserver(function () { layout(); }) : null;
    if (resize) resize.observe(stage); else window.addEventListener('resize', layout);
    window.addEventListener('pageshow', function () { refresh(); });

    return {
      root: root, failed: failedOnLoad, destroy: destroy,
      focusFirst: function () {
        var item = visible.filter(function (i) { return i.failed && !rated(i); })[0];
        if (item) open(item, true);
      }
    };
  }

  // ------------------------------------------------------------------ start

  function decode(value) {
    var bytes = Uint8Array.from(atob(value), function (c) { return c.charCodeAt(0); });
    return JSON.parse(new TextDecoder('utf-8').decode(bytes));
  }

  /** Po nieudanej próbie przejścia dalej: fokus na pierwszy nieoceniony element, o ile nie ma wcześniejszego błędu. */
  function focusError(widget) {
    var question = widget.root.closest('.question-container');
    var first = document.querySelector('.question-container.input-error, .question-container.ls-error-mandatory, .question-container.missing');
    if (first && question && first !== question && !first.contains(question)) return;
    var go = function () {
      var active = document.activeElement;
      // Motyw LimeControl sam ustawia fokus na nagłówku pytania z błędem — wtedy go nie zabieramy.
      if (!active || active === document.body || (active.closest && active.closest('.modal'))) widget.focusFirst();
    };
    setTimeout(function () {
      var modal = document.querySelector('.modal.show, .modal.in');
      if (modal) modal.addEventListener('hidden.bs.modal', function () { setTimeout(go, 450); }, { once: true });
      else go();
    }, 600);
  }

  function init() {
    var pending = null;
    Array.prototype.forEach.call(document.querySelectorAll('.lcir-question[data-lcir]:not(.lcir-ready):not(.lcir-failed)'), function (host) {
      try {
        var widget = mount(host, decode(host.getAttribute('data-lcir')));
        if (widget && widget.failed && !pending) pending = widget;
      } catch (e) {
        var broken = host.querySelector('.lcir');
        if (broken) broken.remove();
        host.classList.remove('lcir-ready');
        host.classList.add('lcir-failed'); // nigdy nie blokuj ankiety
      }
    });
    if (pending) focusError(pending);
  }

  window.LimeControlImageRating = { mount: mount, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('pjax:scriptcomplete', init);
  if (window.jQuery) window.jQuery(document).on('pjax:scriptcomplete', init);
})();
