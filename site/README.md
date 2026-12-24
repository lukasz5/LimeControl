# limecontrol.eu — strona produktowa

Statyczna strona (HTML + CSS + odrobina JS) po polsku, angielsku i niemiecku. **Pliki `.html` w tym katalogu są
generowane** — nie edytuj ich ręcznie, tylko zmień źródła i zbuduj stronę ponownie.

> Strona nie jest częścią otwartego oprogramowania LimeControl — wszelkie prawa zastrzeżone
> (patrz [`site-src/LICENSE.md`](../site-src/LICENSE.md)). Paczki motywów i szablony ankiet w podkatalogach
> `pobierz/` zachowują własne licencje (GPL-2.0-or-later i CC0).

```bash
npm run build:site     # paczki motywów i szablonów + wszystkie podstrony → site/
npm run check:site     # linki, kotwice, wersje językowe, dane strukturalne, llms.txt
```

| Podstrona | PL | EN | DE | Źródło |
| --- | --- | --- | --- | --- |
| Strona główna | `index.html` | `en/index.html` | `de/index.html` | `site-src/pages/home.<lang>.html` |
| Dokumentacja | `docs.html` | `en/docs.html` | `de/docs.html` | `site-src/pages/docs.<lang>.html` |
| Wtyczki StrefaAnkiet | `wtyczki.html` | `en/plugins.html` | `de/plugins.html` | `site-src/pages/plugins.mjs` |
| Polityka prywatności | `prywatnosc.html` | `en/privacy.html` | `de/datenschutz.html` | `site-src/pages/privacy.<lang>.html` |
| Motywy ankiet | `szablony.html` | `en/themes.html` | `de/designs.html` | `site-src/pages/themes.mjs` + dane z `limesurvey-themes/` |
| Szablony ankiet | `ankiety.html` | `en/templates.html` | `de/vorlagen.html` | `site-src/pages/templates.mjs` + dane z `survey-templates/` |
| Blog i poradniki | `blog/` | `en/blog/` | `de/blog/` | `site-src/blog.mjs` + artykuły w `site-src/blog/` |

Pozostałe pliki:

```
site/
├── assets/            # style.css, site.js, logo (kopie z public/brand) — edytowane ręcznie
├── szablony/          # zrzuty i paczki ZIP motywów (generowane)
├── ankiety/           # pliki .lss, katalog i zrzuty szablonów ankiet (generowane)
├── sitemap.xml        # generowany, z wersjami językowymi (hreflang)
├── llms.txt           # generowany (site-src/llms.mjs): opis witryny i lista stron dla narzędzi AI
└── favicon.svg, apple-touch-icon.png, robots.txt
```

## Wspólny szkielet

Nagłówek, nawigacja, stopka, adresy podstron i przełącznik języka są w `site-src/chrome.mjs`, więc menu jest
identyczne na każdej podstronie. Tam też zmienisz adres aplikacji (`APP_URL`), repozytorium, dane kontaktowe,
adres publicznego wydania wtyczek (`PLUGINS_URL`) oraz linki do sklepów z aplikacją mobilną.

W plikach `site-src/pages/*.html` działają znaczniki `{{…}}`, np. `{{APP_URL}}`, `{{docs}}` (adres dokumentacji
w języku strony), `{{THEME_COUNT}}`, `{{THEMES_PL}}` (polska odmiana: motywy/motywów), `{{TEMPLATE_COUNT}}`, `{{VERSION}}`. Nieznany znacznik przerywa budowanie.

Po zmianie `assets/style.css` lub `assets/site.js` podbij `ASSET_VERSION` w `site-src/chrome.mjs`
(pliki są cache'owane przez 7 dni).

## Blog i poradniki

Każdy artykuł to katalog `site-src/blog/<RRRR-MM-DD>-<id>/` z plikami `pl.html`, `en.html` i `de.html`
(format opisany na początku `site-src/blog.mjs`). Data w nazwie katalogu to dzień publikacji: artykuł z przyszłą
datą jest w repozytorium, ale nie trafia na stronę ani do `sitemap.xml`, dopóki ta data nie nadejdzie.

```bash
node site-src/blog.mjs            # tylko blog, sitemap.xml i llms.txt, stan na dziś
node site-src/blog.mjs --drafts   # podgląd wszystkich artykułów, także zaplanowanych
```

Publikacja jest automatyczna: workflow „Deploy (sb)” uruchamia się codziennie o 06:15 (czasu zimowego),
renderuje artykuły z datą ≤ dziś i wdraża stronę tylko wtedy, gdy pojawiło się coś nowego. Strategia, kalendarz
tematów i zasady pisania: [`site-src/SEO.md`](../site-src/SEO.md).

## Wersja aplikacji w sklepach

Dokumentacja i poradnik opisują wersję z `package.json`, a sklepy bywają o krok z tyłu. Wersję, którą naprawdę wydają,
trzymamy w `STORE_VERSIONS` (`site-src/chrome.mjs`). Dopóki jest starsza niż `MOBILE_GUIDE_VERSION`, przy opisie aplikacji
widać uwagę o wersji. **Po wydaniu w App Store i Google Play popraw oba numery i datę sprawdzenia**, a uwaga zniknie.

## SEO, statystyki i pliki cookie

- **Widoczność w wyszukiwaniu AI** (ChatGPT, Perplexity, AI Overviews…): audyt, zasady i pomiar w
  [`site-src/GEO.md`](../site-src/GEO.md).

- **Google Search Console** — w `site-src/chrome.mjs` wpisz wartość metatagu weryfikacyjnego w `GSC_VERIFICATION`
  (albo zweryfikuj domenę rekordem DNS TXT i zostaw pole puste). W Search Console zgłoś `https://limecontrol.eu/sitemap.xml`.
- **Google Analytics 4** — identyfikator strumienia (`G-…`) wpisz w `GA_MEASUREMENT_ID`. Pusty = brak statystyk
  i brak baneru. GA ładuje się dopiero po zgodzie (baner w stopce, obsługa w `assets/site.js`, decyzja w
  `localStorage` pod kluczem `lc-consent` na 12 miesięcy). W ustawieniach usługi GA ustaw przechowywanie danych
  na 14 miesięcy i wyłącz sygnały Google — tak opisuje to polityka prywatności (sekcja `#cookies`).
- **Podgląd linku** — obrazki 1200×630 w `assets/og/<lang>.png` tworzy `npm run site:og -- --playwright <ścieżka>`;
  podstrony motywów i szablonów mają własne obrazki.
- Logo w `assets/` nie zawiera elementów `<text>` (napis jest zamieniony na krzywe), bo SVG w `<img>` nie może
  wczytać fontu z sieci i na iOS zastępczy krój był szerszy, przez co napis był ucinany.

## Nowa wersja językowa strony

Każda podstrona musi istnieć we wszystkich językach z `LANGS` (PL, EN, DE) — `npm run check:site` zgłosi brak
odpowiednika, niedziałający link albo kotwicę, której nie ma na stronie docelowej.

Opisy motywów, szablonów i kategorii po niemiecku są w `site-src/pages/data.de.mjs` (dane źródłowe i katalog
aplikacji zostają PL/EN). Nowy motyw lub szablon bez wpisu w tym pliku przerywa budowanie. Aplikacja działa
po niemiecku od wersji 1.2.0, ale zrzuty ekranu mamy tylko PL i EN, dlatego niemiecka strona pokazuje angielskie.

## Zrzuty pokazowe motywów i wtyczki oceny zdjęć

Sekcje `#image-rating` i `#image-cards` na stronach motywów oraz karta LimeControlImageRating korzystają z plików
`limesurvey-themes/previews/<nazwa>-<język>-showcase.{jpg,webp}`. Kopiuje je `site-src/showcase.mjs`, razem
z przykładową ankietą wtyczki (`szablony/pobierz/ocena-zegarka.lss`).

## Podgląd lokalny

```bash
python3 -m http.server 4321 --directory site
```

## Publikacja

Produkcyjnie stronę serwuje obraz z `deploy/site.Dockerfile` (nginx, konfiguracja w `deploy/nginx-site.conf`),
budowany i wdrażany przez GitHub Actions po zmianie gałęzi `main`. Katalog `site/` można też wgrać na dowolny
hosting statyczny; aplikację (Express + PWA) wdraża się osobno pod `app.limecontrol.eu`.

Logo w `assets/` to kopie plików z `public/brand/` — po zmianie brandu skopiuj je ponownie.
