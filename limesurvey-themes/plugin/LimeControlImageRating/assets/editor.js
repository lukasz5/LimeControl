/*!
 * LimeControlImageRating 1.0.0 — edytor / editor
 * License: GPL-2.0-or-later
 */
(function () {
  'use strict';

  var C = JSON.parse(document.getElementById('ed-config').textContent);
  var T = C.text;
  var app = document.getElementById('ed-app');
  var actions = document.getElementById('ed-actions');
  var status = document.getElementById('ed-status');
  var base = C.languages[0];
  var previewLanguage = base;
  var previewSize = 'desktop';
  var question = null; // bieżące pytanie z C.questions
  var draft = null; // { image: {name,src,w,h}|null, alt, points, advance }
  var savedState = '';
  var selected = null; // kod wybranego podpytania
  var picking = false; // otwarty wybór obrazu, mimo że obraz już jest
  var busy = false;
  var ui = {};
  var toastTimer;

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
  function fill(text, values) { return String(text).replace(/\{(\w+)\}/g, function (all, key) { return key in values ? values[key] : all; }); }
  function inLanguage(texts, language) { return texts[language] || texts[base] || ''; }
  function title(element) { return inLanguage(element.texts, base) || element.code; }
  function round(value) { return Math.round(Math.min(100, Math.max(0, value)) * 10) / 10; }

  function toast(message, error) {
    clearTimeout(toastTimer);
    status.textContent = message;
    status.className = 'ed-toast ed-toast-on' + (error ? ' ed-toast-error' : '');
    toastTimer = setTimeout(function () { status.className = 'ed-toast'; }, error ? 9000 : 4000);
  }

  function post(url, data) {
    var body = new FormData();
    body.append(C.csrf.name, C.csrf.token);
    Object.keys(data).forEach(function (key) { body.append(key, data[key]); });
    return fetch(url, { method: 'POST', body: body, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .catch(function () { throw new Error(T.err_network); })
      .then(function (response) {
        return response.json().catch(function () { throw new Error(response.status === 413 ? T.err_size : response.status === 400 || response.status === 403 ? T.err_csrf : T.err_network); });
      })
      .then(function (result) { if (!result.ok) throw new Error(result.error || T.err_network); return result; });
  }

  // ------------------------------------------------------------------ stan

  function serialize() {
    if (!draft || !draft.image) return '';
    var alt = {};
    C.languages.forEach(function (l) { var text = (draft.alt[l] || '').trim(); if (text) alt[l] = text; });
    var points = {};
    question.elements.forEach(function (e) { if (draft.points[e.code]) points[e.code] = draft.points[e.code]; });
    return JSON.stringify({ v: 1, image: draft.image.name, advance: draft.advance, alt: alt, points: points });
  }
  function dirty() { return !!question && serialize() !== savedState; }

  function load(next) {
    question = next;
    var config = next.config;
    draft = {
      image: config && next.image ? { name: config.image, src: next.image.src, w: next.image.w, h: next.image.h } : null,
      alt: Object.assign({}, config ? config.alt : {}),
      points: JSON.parse(JSON.stringify(config ? config.points : {})),
      advance: config ? config.advance : 'button'
    };
    savedState = serialize();
    picking = false;
    // Zapisany układ: nie podpowiadamy elementów, które celowo nie mają punktu.
    selected = config && question.elements[0] ? question.elements[0].code : null;
    if (!config) selectNext();
    render();
  }

  function selectNext() {
    var free = question.elements.filter(function (e) { return !draft.points[e.code]; })[0];
    if (free) selected = free.code;
    else if (!selected && question.elements[0]) selected = question.elements[0].code;
  }

  function changed(previewToo) {
    ui.save.disabled = busy || !draft.image || !dirty();
    ui.state.textContent = dirty() ? T.unsaved : '';
    if (previewToo !== false) schedulePreview();
  }

  // ------------------------------------------------------------------ zapis

  /** W czasie wysyłania nie można zmienić pytania: odpowiedź serwera dotyczy tego, które jest otwarte. */
  function setBusy(on) {
    busy = on;
    var picker = document.getElementById('ed-question');
    if (picker) picker.disabled = on;
  }

  function save() {
    if (busy || !draft.image) return;
    setBusy(true);
    ui.save.disabled = true;
    ui.save.textContent = T.saving;
    var config = serialize();
    var target = question;
    // Kopie sprzed wysłania: szkic może się zmienić, zanim serwer odpowie.
    var image = { src: draft.image.src, w: draft.image.w, h: draft.image.h };
    var alt = JSON.parse(config).alt;
    post(C.urls.save, { qid: target.qid, config: config, expected: target.rev }).then(function (result) {
      target.rev = result.rev;
      target.config = JSON.parse(config);
      target.image = image;
      target.broken = false; target.missing = false;
      if (question === target) savedState = config;
      var gaps = C.languages.filter(function (l) { return !alt[l]; }).map(function (l) { return C.languageNames[l]; });
      toast(T.saved + (gaps.length ? ' ' + fill(T.alt_missing, { languages: gaps.join(', ') }) : ''));
      renderTop();
    }).catch(function (error) { toast(error.message, true); }).then(function () {
      setBusy(false);
      ui.save.textContent = T.save;
      changed(false);
    });
  }

  function detach() {
    if (busy || !window.confirm(T.detach_confirm)) return;
    setBusy(true);
    var target = question;
    post(C.urls.detach, { qid: target.qid, expected: target.rev }).then(function () {
      target.rev = ''; target.config = null; target.image = null; target.broken = false; target.missing = false;
      toast(T.detached);
      load(target);
    }).catch(function (error) { toast(error.message, true); }).then(function () { setBusy(false); changed(false); });
  }

  // ------------------------------------------------------------------ obraz

  /** Zdjęcia z telefonu zmniejszamy przed wysłaniem: szybciej i bez metadanych. Serwer i tak sprawdza plik od nowa. */
  function shrink(file) {
    if (!/^image\/(jpeg|png)$/.test(file.type) || !window.createImageBitmap) return Promise.resolve(file);
    return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bitmap) {
      var scale = Math.min(1, C.storedSide / Math.max(bitmap.width, bitmap.height));
      if (scale === 1 && file.size <= C.maxUpload) { bitmap.close(); return file; }
      var canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      return new Promise(function (resolve) { canvas.toBlob(function (blob) { resolve(blob ? new File([blob], file.name, { type: file.type }) : file); }, file.type, 0.9); });
    }).catch(function () { return file; });
  }

  function upload(file) {
    if (!file || busy) return;
    setBusy(true);
    toast(T.uploading);
    shrink(file).then(function (ready) {
      if (ready.size > C.maxUpload) throw new Error(T.err_size);
      return post(C.urls.upload, { image: ready });
    }).then(function (result) {
      C.images.push(result.image);
      setBusy(false);
      useImage(result.image);
      toast(T.uploaded);
    }).catch(function (error) { setBusy(false); toast(error.message, true); });
  }

  function useImage(info) {
    draft.image = { name: info.name, src: info.src, w: info.w, h: info.h };
    picking = false;
    selectNext();
    render();
    var heading = document.getElementById('ed-elements');
    if (heading) heading.focus({ preventScroll: true });
  }

  function dropTarget(node) {
    ['dragenter', 'dragover'].forEach(function (type) {
      node.addEventListener(type, function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0) { e.preventDefault(); node.classList.add('ed-drop-on'); } });
    });
    ['dragleave', 'drop'].forEach(function (type) { node.addEventListener(type, function () { node.classList.remove('ed-drop-on'); }); });
    node.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); upload(e.dataTransfer.files[0]); } });
    return node;
  }

  function imagePicker() {
    var input = el('input', { type: 'file', accept: '.jpg,.jpeg,.png,image/jpeg,image/png', id: 'ed-file', 'class': 'ed-file', onchange: function () { upload(input.files[0]); input.value = ''; } });
    var tile = function (info, label) {
      return el('li', {}, [el('button', { type: 'button', 'class': 'ed-tile', onclick: function () { useImage(info); } },
        [el('img', { src: info.src, alt: '', loading: 'lazy' }), el('span', { text: label })])]);
    };
    return el('div', { 'class': 'ed-picker' }, [
      dropTarget(el('div', { 'class': 'ed-drop' }, [
        el('p', { 'class': 'ed-drop-title', text: T.image_empty }),
        el('p', { 'class': 'ed-help', text: T.image_empty_help }),
        el('div', { 'class': 'ed-row' }, [
          input, el('label', { 'for': 'ed-file', 'class': 'ed-button ed-primary', text: T.choose }),
          el('button', { type: 'button', 'class': 'ed-button', id: 'ed-sample', text: T.sample, onclick: function () { useImage(C.samples[0]); } }),
          draft.image ? el('button', { type: 'button', 'class': 'ed-button ed-quiet', text: T.cancel, onclick: function () { picking = false; render(); } }) : null
        ])
      ])),
      el('h3', { text: T.library }),
      C.images.length ? el('ul', { 'class': 'ed-tiles' }, C.images.map(function (info) { return tile(info, info.name); }))
        : el('p', { 'class': 'ed-help', text: T.library_empty })
    ]);
  }

  // ------------------------------------------------------------------ punkty

  function setPoint(code, x, y, previewToo) {
    draft.points[code] = { x: round(x), y: round(y) };
    placePin(code);
    syncRow(code);
    changed(previewToo);
  }
  function removePoint(code) {
    delete draft.points[code];
    selected = code;
    renderPoints();
    changed();
    var row = ui.rows[code];
    if (row) row.name.focus();
  }

  function select(code, focusPin) {
    selected = code;
    refreshSelection();
    if (focusPin && ui.pins[code]) ui.pins[code].focus({ preventScroll: true });
  }

  function refreshSelection() {
    question.elements.forEach(function (e) {
      var row = ui.rows[e.code]; var pin = ui.pins[e.code]; var on = e.code === selected;
      row.li.classList.toggle('ed-selected', on);
      if (on) row.name.setAttribute('aria-current', 'true'); else row.name.removeAttribute('aria-current');
      if (pin) pin.classList.toggle('ed-selected', on);
    });
    var element = question.elements.filter(function (e) { return e.code === selected; })[0];
    var count = question.elements.filter(function (e) { return draft.points[e.code]; }).length;
    var placing = element && !draft.points[selected];
    ui.prompt.textContent = placing ? fill(T.place, { name: title(element) }) : count === question.elements.length ? T.placed_all : fill(T.placed, { n: count, m: question.elements.length });
    ui.prompt.classList.toggle('ed-prompt-on', !!placing);
    ui.stage.classList.toggle('ed-placing', !!placing);
  }

  function pinLabel(index, element) {
    var p = draft.points[element.code];
    return fill(T.point, { i: index + 1, name: title(element), x: p.x, y: p.y });
  }
  function placePin(code) {
    var pin = ui.pins[code]; var p = draft.points[code];
    if (!pin || !p) return;
    pin.style.left = p.x + '%';
    pin.style.top = p.y + '%';
    var index = question.elements.findIndex(function (e) { return e.code === code; });
    pin.setAttribute('aria-label', pinLabel(index, question.elements[index]));
  }
  function syncRow(code) {
    var row = ui.rows[code]; var p = draft.points[code];
    if (!row || !row.x || !p) return;
    if (document.activeElement !== row.x) row.x.value = p.x;
    if (document.activeElement !== row.y) row.y.value = p.y;
  }

  function fromEvent(e) {
    var box = ui.image.getBoundingClientRect();
    return { x: (e.clientX - box.left) / box.width * 100, y: (e.clientY - box.top) / box.height * 100 };
  }

  function makePin(element, index) {
    var pin = el('button', { type: 'button', 'class': 'ed-pin', text: String(index + 1) });
    var grab = null;
    pin.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      var at = fromEvent(e); var p = draft.points[element.code];
      grab = { dx: p.x - at.x, dy: p.y - at.y, moved: false };
      pin.setPointerCapture(e.pointerId);
      select(element.code);
    });
    pin.addEventListener('pointermove', function (e) {
      if (!grab) return;
      var at = fromEvent(e);
      grab.moved = true;
      setPoint(element.code, at.x + grab.dx, at.y + grab.dy);
    });
    ['pointerup', 'pointercancel'].forEach(function (type) { pin.addEventListener(type, function () { grab = null; }); });
    pin.addEventListener('click', function (e) { e.stopPropagation(); select(element.code); });
    pin.addEventListener('focus', function () { select(element.code); });
    pin.addEventListener('keydown', function (e) {
      var delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (delta) {
        e.preventDefault();
        var p = draft.points[element.code]; var size = e.shiftKey ? 5 : 0.5;
        setPoint(element.code, p.x + delta[0] * size, p.y + delta[1] * size);
      } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removePoint(element.code); }
    });
    return pin;
  }

  function renderPoints() {
    ui.layer.textContent = '';
    ui.list.textContent = '';
    ui.pins = {}; ui.rows = {};
    question.elements.forEach(function (element, index) {
      var code = element.code; var p = draft.points[code];
      if (p) { ui.pins[code] = makePin(element, index); ui.layer.appendChild(ui.pins[code]); placePin(code); }
      var row = { name: el('button', { type: 'button', 'class': 'ed-element', onclick: function () { select(code, true); } }, [
        el('span', { 'class': 'ed-number' + (p ? ' ed-has' : ''), text: String(index + 1) }),
        el('span', { 'class': 'ed-element-text' }, [el('span', { text: title(element) }), el('small', { text: p ? element.code : element.code + ' · ' + T.without_point })])
      ]) };
      var controls = [];
      if (p) {
        ['x', 'y'].forEach(function (axis) {
          var id = 'ed-' + axis + '-' + index;
          row[axis] = el('input', { type: 'number', id: id, min: 0, max: 100, step: 0.1, value: p[axis], 'aria-label': T[axis] + ' – ' + title(element), oninput: function () {
            var value = parseFloat(row[axis].value);
            if (!isFinite(value)) return;
            var point = draft.points[code];
            setPoint(code, axis === 'x' ? value : point.x, axis === 'y' ? value : point.y);
          }, onfocus: function () { select(code); }, onblur: function () { syncRow(code); } });
          controls.push(el('label', { 'for': id, 'class': 'ed-axis' }, [el('span', { 'aria-hidden': 'true', text: axis.toUpperCase() }), row[axis]]));
        });
        controls.push(el('button', { type: 'button', 'class': 'ed-icon', 'aria-label': T.remove + ': ' + title(element), title: T.remove, text: '×', onclick: function () { removePoint(code); } }));
      } else {
        controls.push(el('button', { type: 'button', 'class': 'ed-button ed-small', 'aria-label': T.add_center + ': ' + title(element), text: T.add_center, onclick: function () {
          draft.points[code] = { x: 50, y: 50 };
          selected = code;
          renderPoints(); changed();
          ui.pins[code].focus({ preventScroll: true });
        } }));
      }
      row.li = el('li', { 'class': 'ed-item' }, [row.name, el('div', { 'class': 'ed-controls' }, controls)]);
      ui.rows[code] = row;
      ui.list.appendChild(row.li);
    });
    refreshSelection();
  }

  // ------------------------------------------------------------------ podgląd

  var previewTimer; var widget;
  function schedulePreview() { clearTimeout(previewTimer); previewTimer = setTimeout(renderPreview, 220); }

  /** Podgląd to ten sam skrypt co w ankiecie, uruchomiony na tabeli zbudowanej w przeglądarce. */
  function renderPreview() {
    if (!ui.preview) return;
    if (widget) { widget.destroy(); widget = null; }
    ui.preview.textContent = '';
    if (!draft.image || !question.elements.length) return;
    var guest = C.guest[previewLanguage];
    var columns = question.columns.map(function (c) { return { value: c.value, text: inLanguage(c.texts || {}, previewLanguage) || c.value }; });
    if (!question.mandatory) columns.push({ value: '', text: guest.none.charAt(0).toUpperCase() + guest.none.slice(1) });
    var tbody = el('tbody');
    var rows = question.elements.map(function (element) {
      var field = 'preview' + element.qid;
      tbody.appendChild(el('tr', { id: 'javatbd' + field }, [el('th', { 'class': 'answertext', text: inLanguage(element.texts, previewLanguage) || element.code })].concat(columns.map(function (c, i) {
        return el('td', {}, [el('input', { type: 'radio', name: field, value: c.value, id: field + '-' + i, form: 'ed-none' }), el('label', { 'for': field + '-' + i, text: c.text })]);
      }))));
      return { f: field, p: draft.points[element.code] || null };
    });
    var host = el('div', { 'class': 'lcir-question' }, [el('div', { 'class': 'lcir-native' }, [el('table', { 'class': 'ed-table' }, [tbody])])]);
    ui.preview.appendChild(el('p', { 'class': 'ed-preview-question', text: inLanguage(question.texts, previewLanguage) }));
    ui.preview.appendChild(host);
    var alt = (draft.alt[previewLanguage] || draft.alt[base] || '').trim();
    widget = window.LimeControlImageRating.mount(host, { id: question.qid, lang: previewLanguage, text: guest, advance: draft.advance,
      image: { src: draft.image.src, w: draft.image.w, h: draft.image.h, alt: alt }, rows: rows });
  }

  function segmented(label, options, value, onchange) {
    var name = 'ed-seg-' + label.replace(/\W/g, '');
    return el('fieldset', { 'class': 'ed-segment' }, [el('legend', { 'class': 'ed-sr', text: label })].concat(options.map(function (o) {
      var input = el('input', { type: 'radio', name: name, value: o[0], onchange: function () { onchange(o[0]); } });
      input.checked = o[0] === value;
      return el('label', {}, [input, el('span', { text: o[1] })]);
    })));
  }

  // ------------------------------------------------------------------ widok

  function renderTop() {
    var attached = question && (question.config || question.broken || question.missing);
    actions.textContent = '';
    ui.state = el('span', { 'class': 'ed-state' });
    ui.save = el('button', { type: 'button', 'class': 'ed-button ed-primary', id: 'ed-save', text: T.save, onclick: save });
    if (!question) return;
    actions.appendChild(ui.state);
    if (attached) actions.appendChild(el('button', { type: 'button', 'class': 'ed-button ed-quiet', id: 'ed-detach', text: T.detach, onclick: detach }));
    actions.appendChild(ui.save);
    changed(false);
  }

  function questionPicker() {
    var select = el('select', { id: 'ed-question', disabled: busy, onchange: function () {
      if (dirty() && !window.confirm(T.leave)) { select.value = String(question.qid); return; }
      load(C.questions.filter(function (q) { return String(q.qid) === select.value; })[0]);
      document.getElementById('ed-question').focus();
    } }, C.questions.map(function (q) {
      var suffix = q.dropdown ? ' (' + T.dropdown + ')' : q.config || q.broken ? ' (' + T.attached + ')' : '';
      var text = inLanguage(q.texts, base);
      return el('option', { value: q.qid, text: q.code + (text ? ' – ' + (text.length > 70 ? text.slice(0, 69) + '…' : text) : '') + suffix });
    }));
    select.value = String(question.qid);
    return el('div', { 'class': 'ed-field ed-question' }, [el('label', { 'for': 'ed-question', text: T.question }), select, el('p', { 'class': 'ed-help', text: T.question_help })]);
  }

  function note(text, kind) { return el('p', { 'class': 'ed-note' + (kind ? ' ed-note-' + kind : ''), text: text }); }

  function render() {
    if (widget) { widget.destroy(); widget = null; }
    ui = { rows: {}, pins: {} };
    renderTop();
    app.textContent = '';
    if (C.active) app.appendChild(note(T.active));
    app.appendChild(questionPicker());
    if (question.dropdown) { app.appendChild(note(T.err_dropdown, 'warn')); ui.save.disabled = true; return; }
    if (!question.elements.length) { app.appendChild(note(T.no_elements, 'warn')); return; }
    if (question.broken) app.appendChild(note(T.broken, 'warn'));
    if (question.missing && !draft.image) app.appendChild(note(fill(T.missing, { file: question.config.image }), 'warn'));
    if (!draft.image || picking) { app.appendChild(imagePicker()); return; }

    ui.image = el('img', { src: draft.image.src, alt: '', draggable: 'false', width: draft.image.w, height: draft.image.h });
    ui.layer = el('div', { 'class': 'ed-layer' });
    ui.stage = dropTarget(el('div', { 'class': 'ed-stage', role: 'group', 'aria-label': T.stage, onclick: function (e) {
      if (!selected || e.target.closest('.ed-pin')) return;
      var at = fromEvent(e); var fresh = !draft.points[selected];
      if (!fresh) return; // istniejący punkt przesuwa się przeciąganiem, więc przypadkowe kliknięcie go nie przestawi
      draft.points[selected] = { x: round(at.x), y: round(at.y) };
      selectNext();
      renderPoints(); changed();
    } }, [ui.image, ui.layer]));
    ui.stage.style.setProperty('--ed-ratio', String(draft.image.w / draft.image.h));
    // Zdjęcie z orientacją EXIF, gdy serwer nie ma rozszerzenia exif: liczą się proporcje, które widać.
    var stage = ui.stage; var picture = ui.image;
    picture.addEventListener('load', function () {
      if (picture.naturalWidth && picture.naturalHeight) stage.style.setProperty('--ed-ratio', String(picture.naturalWidth / picture.naturalHeight));
    });
    ui.prompt = el('p', { 'class': 'ed-prompt', role: 'status' });
    ui.list = el('ol', { 'class': 'ed-list' });

    var altFields = C.languages.map(function (l) {
      var id = 'ed-alt-' + l;
      var input = el('input', { type: 'text', id: id, maxlength: C.maxAlt, value: draft.alt[l] || '', lang: l, oninput: function () { draft.alt[l] = input.value; changed(); } });
      return el('div', { 'class': 'ed-field' }, [el('label', { 'for': id, text: T.alt + (C.languages.length > 1 ? ' (' + C.languageNames[l] + ')' : '') }), input]);
    });
    var advance = el('fieldset', { 'class': 'ed-choices' }, [el('legend', { text: T.behaviour })].concat(['button', 'auto'].map(function (mode) {
      var input = el('input', { type: 'radio', name: 'ed-advance', value: mode, onchange: function () { draft.advance = mode; changed(); } });
      input.checked = draft.advance === mode;
      return el('label', {}, [input, el('span', { text: T['advance_' + mode] })]);
    })));

    app.appendChild(el('div', { 'class': 'ed-columns' }, [
      el('section', { 'class': 'ed-canvas', 'aria-label': T.image }, [
        el('div', { 'class': 'ed-row ed-between' }, [ui.prompt, el('button', { type: 'button', 'class': 'ed-button ed-small', id: 'ed-replace', text: T.replace, onclick: function () { picking = true; render(); } })]),
        ui.stage
      ]),
      el('section', { 'class': 'ed-side', 'aria-labelledby': 'ed-elements' }, [
        el('h2', { id: 'ed-elements', tabindex: '-1', text: T.elements }), el('p', { 'class': 'ed-help', text: T.elements_help }), ui.list
      ])
    ]));
    app.appendChild(el('section', { 'class': 'ed-settings' }, [
      el('div', {}, altFields.concat([el('p', { 'class': 'ed-help', text: T.alt_help })])), advance
    ]));

    ui.preview = el('div', { 'class': 'ed-frame ed-frame-' + previewSize });
    app.appendChild(el('section', { 'class': 'ed-preview', 'aria-labelledby': 'ed-preview-title' }, [
      el('div', { 'class': 'ed-row ed-between' }, [
        el('div', {}, [el('h2', { id: 'ed-preview-title', text: T.preview }), el('p', { 'class': 'ed-help', text: T.preview_help })]),
        el('div', { 'class': 'ed-row' }, [
          C.languages.length > 1 ? segmented(T.language, C.languages.map(function (l) { return [l, l.toUpperCase()]; }), previewLanguage, function (l) { previewLanguage = l; renderPreview(); }) : null,
          segmented(T.preview, [['desktop', T.desktop], ['phone', T.phone]], previewSize, function (s) { previewSize = s; ui.preview.className = 'ed-frame ed-frame-' + s; renderPreview(); })
        ])
      ]),
      ui.preview
    ]));
    renderPoints();
    renderPreview();
  }

  window.addEventListener('beforeunload', function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });

  if (!C.questions.length) {
    app.appendChild(el('div', { 'class': 'ed-empty' }, [el('h2', { text: T.no_questions }), el('p', { text: T.no_questions_help })]));
  } else {
    var usable = C.questions.filter(function (q) { return !q.dropdown; });
    load(C.questions.filter(function (q) { return q.qid === C.selected; })[0] || usable.filter(function (q) { return q.config || q.broken; })[0] || usable[0] || C.questions[0]);
  }
})();
