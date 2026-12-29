// Katalog wtyczek: wyszukiwarka i filtry tabeli (plik edytowany ręcznie, bez zależności)
(function () {
  var bar = document.getElementById('plugin-filter');
  var table = document.querySelector('.plugin-list');
  if (!bar || !table) return;
  var search = document.getElementById('plugin-search');
  var account = document.getElementById('plugin-account');
  var ui = document.getElementById('plugin-ui');
  var count = document.getElementById('plugin-count');
  var reset = document.getElementById('plugin-reset');
  var chips = Array.prototype.slice.call(bar.querySelectorAll('[data-filter]'));
  var category = '';

  // Bez wielkości liter, znaków diakrytycznych i łączników: „e-mail” = „email”, „żółty” = „zolty”.
  var normalize = function (text) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/[-‑]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  };
  // Końcówki odmiany: „restauracja” ma znaleźć „restauracji”, a „kampania” — „kampanii”.
  var stem = function (word) {
    return word.length >= 7 ? word.slice(0, -2) : word.length >= 5 ? word.slice(0, -1) : word;
  };
  var rows = Array.prototype.map.call(table.tBodies[0].rows, function (el) {
    return { el: el, text: ' ' + normalize(el.getAttribute('data-search')), ui: el.getAttribute('data-ui').split(' ') };
  });

  var apply = function () {
    var words = normalize(search.value).split(' ').filter(Boolean);
    var shown = 0;
    rows.forEach(function (row) {
      var ok = (!category || row.el.getAttribute('data-category') === category)
        && (!account.value || row.el.getAttribute('data-account') === account.value)
        && (!ui.value || row.ui.indexOf(ui.value) !== -1)
        // Krótkie słowa (AI, QR, CRM) tylko od początku wyrazu — „ai” nie może trafiać w „email”.
        && words.every(function (w) { return row.text.indexOf(w.length <= 3 ? ' ' + w : stem(w)) !== -1; });
      row.el.hidden = !ok;
      if (ok) shown++;
    });
    table.parentElement.hidden = !shown;
    var message = shown
      ? count.getAttribute('data-count').replace('{n}', shown).replace('{total}', rows.length)
      : count.getAttribute('data-empty');
    if (count.textContent !== message) count.textContent = message;
    reset.hidden = !(category || account.value || ui.value || search.value.trim());
  };
  var setCategory = function (value) {
    category = value;
    chips.forEach(function (chip) { chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter') === value)); });
  };

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { setCategory(chip.getAttribute('data-filter')); apply(); });
  });
  search.addEventListener('input', apply);
  account.addEventListener('change', apply);
  ui.addEventListener('change', apply);
  reset.addEventListener('click', function () {
    search.value = account.value = ui.value = '';
    setCategory('');
    apply();
    search.focus();
  });
  // Po powrocie na stronę przeglądarka może przywrócić wartości pól.
  window.addEventListener('pageshow', apply);
  apply();
})();
