# Strategia SEO limecontrol.eu

Dokument wewnętrzny (nie jest publikowany na stronie). Stan na 10 grudnia 2026.
Widoczność w wyszukiwaniu AI (ChatGPT, Perplexity, AI Overviews…): [`GEO.md`](./GEO.md).

## 1. Punkt wyjścia — Search Console, 19 listopada – 7 grudnia 2026

Dane pobrane 10.12.2026 (usługa `sc-domain:limecontrol.eu`; Google ma dane dopiero od 19.11).

**Razem:** 10 kliknięć, 629 wyświetleń, CTR 1,6%, średnia pozycja 30,3.

Zapytania (kliknięcia / wyświetlenia / pozycja):

| Zapytanie | Kl. | Wyśw. | Poz. | Wniosek |
| --- | --- | --- | --- | --- |
| limesurvey themes download | 1 | 4 | 4,2 | motywy to jedyny klaster, który już przynosi kliknięcia |
| limesurvey themes | 0 | 4 | 6,0 | j.w. — poradnik o motywach przesunięty na 13.12 |
| lime ankiety | 0 | 4 | 5,0 | marka PL, strona `ankiety.html` |
| limequery | 0 | 3 | 8,3 | marka konkurencji — nie celujemy |
| limesurvey app | 0 | 2 | 8,5 | blisko top 5 — poradnik o aplikacji 19.12 |
| limesurvey templates / examples | 0 | 3 / 2 | 24 | szablony — poradnik o imporcie 16.12 |
| docker limesurvey / limesurvey docker | 0 | 2 / 1 | 31–60 | słabo — poradnik Docker 22.12, potem linki z README stacku |
| limesurvey api / api documentation | 0 | 1 / 1 | 23–34 | poradnik API opublikowany 10.12 |
| lime server, limes demo management, listware plugin | 0 | 3–14 | 67–89 | przypadkowe, ignorujemy |
| limesurvey oidc | 0 | 2 | 56 | nie mamy takiej funkcji — nie piszemy |
| limesurvey kostenlos | 0 | 1 | 37 | DE: „czy LimeSurvey jest darmowy” → temat w kalendarzu |

Strony (kliknięcia / wyświetlenia / pozycja):

- `/en/themes.html` — **8 / 99 / 17,4** (CTR 8,1%) — najlepsza strona serwisu.
- `/en/docs.html` 0 / 143 / 38,3 i `/en/` 0 / 137 / 42,5 — dużo wyświetleń, za nisko na kliknięcia.
- `/en/templates.html` 0 / 78 / 26,1, `/en/plugins.html` 0 / 70 / 35,2.
- `ankiety.html` 1 / 19 / 7,8, `/de/vorlagen.html` 1 / 10 / 12,5, `app.limecontrol.eu` 0 / 17 / 5,4.
- Strony PL (`/`, `docs.html`, `szablony.html`) są na pozycjach 5–8, ale mają po kilka wyświetleń — mały rynek.

Kraje: Niemcy 66 wyświetleń (2 kliknięcia), Polska 39, potem Brazylia 64 i Wietnam 53 na pozycji ~41
(angielskie strony). Wersje EN i DE są ważniejsze dla zasięgu niż PL.

Indeksowanie: **56 stron w indeksie, 12 poza** — 7 duplikatów bez kanonicznego adresu
(`/pytania-json/?example=…` i `/pytania-json/en/?example=…`), 3 „zeskanowane, niezaindeksowane”
(`/pytania-json/LICENSE`, `packages/SHA256SUMS`, dokumentacja), 1 błąd 403, 1 przekierowanie.

**Mapa witryn:** `sitemap.xml` zgłoszona 28.11 ze stanem „Nie udało się pobrać” i 0 wykrytych stron.
10.12 plik zwraca 200, `application/xml`, poprawny XML i jest wskazany w `robots.txt` — trzeba go
**zgłosić ponownie** w Search Console (*Mapy witryn → sitemap.xml → Prześlij ponownie*).

Przewaga: niszowy, techniczny temat, mała konkurencja w PL i DE, trzy wersje językowe z hreflang,
szybka statyczna strona i otwarte narzędzia, do których można linkować (aplikacja, motywy, szablony, stack Docker).

## 2. Cele na 3 miesiące (do marca 2027)

1. Wyświetlenia i kliknięcia z Google — wzrost miesiąc do miesiąca; punkt odniesienia: 10 kliknięć / 629 wyświetleń (19.11–7.12.2026).
   Cel na marzec: 100 kliknięć / 5000 wyświetleń w 28 dni.
2. Każdy poradnik w indeksie Google w ciągu 7 dni od publikacji (raport *Strony* w Search Console).
3. Średnia pozycja < 10 dla klastrów „limesurvey themes”, „limesurvey templates”, „limesurvey app” i „limesurvey api”
   (EN i DE), < 20 dla „limesurvey docker”. `/en/docs.html` i `/en/` z pozycji ~40 do < 20.
4. Ruch z bloga do aplikacji (app.limecontrol.eu) i do stron motywów/szablonów — mierzone w GA4 po zgodzie.

## 3. Klastry tematów (filary → poradniki)

| Filar (strona produktowa) | Słowa kluczowe | Poradniki |
| --- | --- | --- |
| Dokumentacja → API RemoteControl 2 | limesurvey api, remotecontrol 2, json-rpc, export_responses, python | API krok po kroku ✔, eksport wyników do CSV/Excel/SPSS ✔, automatyczny eksport do Google Sheets, dodawanie uczestników z CSV przez API, błędy API (CORS, session key) |
| Strona główna → hosting | limesurvey docker, serwer ankiet, limesurvey kostenlos / free, instalacja limesurvey | Docker krok po kroku ✔, czy LimeSurvey jest darmowy (CE, Cloud, własny serwer), backup i odtwarzanie LimeSurvey ✔, aktualizacja LimeSurvey 6 → 7 ✔, HTTPS i CORS dla LimeSurvey, LimeSurvey za Traefikiem/Nginx |
| Strona główna → aplikacja | limesurvey app, limesurvey mobile, zarządzanie ankietami | aplikacja mobilna ✔, harmonogram ankiet (aktywacja/zamknięcie o godzinie) ✔, kod QR do ankiety ✔, wiele serwerów LimeSurvey w jednym miejscu |
| Szablony ankiet | limesurvey templates, przykładowa ankieta, ankieta NPS/CSAT, lss | import .lss ✔, ankieta NPS (jak ją zbudować i liczyć wynik), ankieta satysfakcji pracowników, ewaluacja szkolenia, SUS — kwestionariusz użyteczności |
| Motywy ankiet (**najsilniejszy klaster**) | limesurvey themes (download), wygląd ankiety, wcag ankieta | instalacja motywu ✔, logo i kolory marki w ankiecie ✔, dostępność ankiet WCAG 2.2 ✔, motyw ciemny / dla dzieci / dla urzędów |
| Menu QR dla gastronomii (`/menu-qr/`) | menu qr dla restauracji, qr code ordering open source, qr code bestellsystem | jak zrobić menu QR w restauracji krok po kroku ✔ |
| Wtyczki / CATI | ankieta telefoniczna, cati limesurvey, capi | wywiady CATI w LimeSurvey ✔, CAPI na tablecie, zaproszenia i przypomnienia e-mail (SMTP) |

✔ = napisane (patrz kalendarz).

## 4. Kalendarz publikacji (co 3 dni)

Kolejność zmieniona 10.12 według danych z Search Console: najpierw motywy i szablony (już mają
wyświetlenia i pozycje 4–26), Docker na koniec pierwszej serii (pozycje 31–60).

| Data | Katalog `site-src/blog/` | Temat |
| --- | --- | --- |
| 2026-12-10 | `2026-12-10-api-remotecontrol` | API LimeSurvey (RemoteControl 2): włączenie, test, Python |
| 2026-12-13 | `2026-12-13-motyw-ankiety` | Instalacja motywu ankiety |
| 2026-12-16 | `2026-12-16-import-szablonu` | Import szablonu ankiety (.lss) |
| 2026-12-18 | `2026-12-18-menu-qr-restauracja` | Jak zrobić menu QR w restauracji (wtyczka menu + nasz Docker); intencja „jak zrobić”, strona `/menu-qr/` zostaje na „menu qr dla restauracji” |
| 2026-12-19 | `2026-12-19-aplikacja-mobilna` | Aplikacja mobilna dla LimeSurvey |
| 2026-12-22 | `2026-12-22-limesurvey-docker` | Serwer LimeSurvey w Dockerze |
| 2026-12-25 | `2026-12-25-eksport-wynikow` | Eksport wyników LimeSurvey do CSV, Excela i SPSS |
| 2026-12-28 | `2026-12-28-logo-kolory-marki` | Logo i kolory marki w ankiecie (wtyczka LimeControlBranding) |
| 2026-12-31 | `2026-12-31-zaproszenia-email` | Zaproszenia i przypomnienia e-mail w LimeSurvey (SMTP, tokeny) |
| 2027-01-03 | `2027-01-03-ankieta-nps` | Ankieta NPS w LimeSurvey: budowa i liczenie wyniku |
| 2027-01-06 | `2027-01-06-czy-limesurvey-darmowy` | Czy LimeSurvey jest darmowy? CE, Cloud i własny serwer („kostenlos”, „free”) |
| 2027-01-09 | `2027-01-09-harmonogram-ankiety` | Harmonogram: aktywacja i zamknięcie ankiety o zadanej godzinie |
| 2027-01-12 | `2027-01-12-wywiady-cati` | Wywiady telefoniczne CATI w LimeSurvey |
| 2027-01-15 | `2027-01-15-dostepnosc-wcag` | Dostępność ankiety: WCAG 2.2 w LimeSurvey |
| 2027-01-18 | `2027-01-18-kod-qr-ankieta` | Kod QR do ankiety: plakaty, ulotki, wydarzenia (link do `/menu-qr/`) |
| 2027-01-21 | `2027-01-21-backup-aktualizacja` | Backup i aktualizacja LimeSurvey 6 → 7 |

Poradnik może linkować (`{{post:<id>}}`) tylko do artykułów o tej samej lub wcześniejszej dacie —
przy zmianie kolejności trzeba to sprawdzić (`npm run check:site` po buildzie z `--drafts`).
Następny przegląd danych: **24.12.2026**.

## 5. Zasady pisania poradnika

- Jeden poradnik = jedno główne zapytanie. Słowo kluczowe w `title` (≤ 60 znaków), w `description`
  (≤ 155 znaków), w pierwszym akapicie (`lead`) i w co najmniej jednym nagłówku `h2`.
- Trzy wersje językowe (PL, EN, DE) w jednym katalogu — każda z własnym, przetłumaczonym `slug`.
  Nie tłumaczymy dosłownie: w EN i DE używamy fraz, które ludzie faktycznie wpisują w tych językach.
- Konkretne kroki, polecenia i nazwy przycisków z panelu LimeSurvey oraz z aplikacji (`src/i18n/*.ts`).
  Każdy fakt o naszych narzędziach sprawdzamy w kodzie lub dokumentacji — żadnych wymyślonych funkcji.
- Linki wewnętrzne: do strony-filaru (dokumentacja, motywy, szablony) i do 1–2 wcześniejszych poradników
  (`{{post:<id>}}`). Wezwanie do działania (aplikacja, dokumentacja) dodaje szablon artykułu.
- Znak towarowy: piszemy „dla LimeSurvey” / „oparty na silniku LimeSurvey”, nigdy nie nazywamy naszych
  usług „… LimeSurvey”.
- Bez lania wody: 600–1200 słów, sekcje `<section id><h2>` (z nich powstaje spis treści).

## 6. Rytm pracy

- **Co 3 dni** — publikacja kolejnego poradnika. Codzienny przebieg workflow „Deploy (sb)” o 06:15 sam
  wdraża artykuły, których data nadeszła; nowe artykuły wystarczy wcześniej scalić do `main`.
- **Co 2 tygodnie** — przegląd Search Console (*Skuteczność*, 28 dni, porównanie z poprzednim okresem):
  - zapytania z pozycją 5–20 i niskim CTR → popraw `title`/`description` strony, która się na nie pokazuje,
  - nowe zapytania bez pasującej strony → dopisz poradnik do kalendarza,
  - raport *Strony* → czy nowe poradniki są zaindeksowane; jeśli nie, *Sprawdź URL → Poproś o zindeksowanie*.
- **Co miesiąc** — odświeżenie najlepszych poradników (nowe wersje LimeSurvey, zrzuty, pole `updated`).

## 7. Poza treścią

- Mapa witryny `https://limecontrol.eu/sitemap.xml` ma `lastmod` dla artykułów i stron z `PAGE_DATES`. W Search Console ma stan
  „Nie udało się pobrać” (zgłoszona 28.11) — zgłosić ponownie i sprawdzić, czy pokazuje wykryte strony.
- Demo `/pytania-json/` (źródło: `limesurvey-plugins/limecontrol-plugin-json-questions/demo/`) potrzebuje
  `<link rel="canonical">` wskazującego adres bez `?example=…`, a pliki `LICENSE` i `SHA256SUMS` nie muszą być
  w indeksie — 10 z 12 niezaindeksowanych adresów pochodzi stąd.
- `/en/docs.html` i `/en/` mają najwięcej wyświetleń, ale pozycję ~40: poradniki linkują do nich jako do
  filarów, a tytuł `/en/docs.html` zaczyna się od „LimeSurvey API”, czyli frazy, na którą się pokazuje.
- Dane strukturalne: `BlogPosting` na artykułach, `Blog` na liście, `BreadcrumbList` wszędzie.
- Linki zewnętrzne (budowanie autorytetu): README repozytoriów na GitHubie (LimeControl, limesurvey-stack)
  linkują do odpowiednich poradników; wątki na forum LimeSurvey i w społecznościach, gdzie poradnik
  odpowiada na zadane pytanie; strona strefabadan.pl → blog.

### Zmiany z 18.12.2026

- **Kanały Atom** `/blog/feed.xml`, `/en/blog/feed.xml`, `/de/blog/feed.xml` (generuje `blog.mjs`, wskazane
  w `robots.txt` i w `<head>` bloga). Po wdrożeniu zgłosić je w Search Console jako mapy witryn — obejście
  stanu „Nie udało się pobrać” przy `sitemap.xml` (test na żywo 18.12: Googlebot pobiera plik bez błędu).
- **Poradniki na stronach-filarach** (strona główna, motywy, szablony, dokumentacja): blok „Poradniki krok po
  kroku” z maks. 3 opublikowanymi artykułami. Przypisanie artykułu do filaru: `PILLAR_POSTS` w `blog.mjs` —
  **każdy nowy artykuł dopisz tam do pasującego filaru**. Codzienny przebieg publikacji odświeża te bloki.
- **Tytuły i opisy EN** stron z wyświetleniami bez kliknięć (`/en/`, `/en/docs.html`, `/en/plugins.html`) —
  porównać CTR na przeglądzie 24.12 i 7.01; jeśli rośnie, przenieść podejście na PL i DE.
- **`noindex`** (`X-Robots-Tag`) dla `SHA256SUMS`, `LICENSE` i `*.example.json` w całej witrynie.
- **Nowa strona `/menu-qr/`, `/en/qr-code-ordering/`, `/de/qr-bestellsystem/`** dla wtyczki Menu i zamówienia.
  Frazy: „menu qr dla restauracji”, „open source qr code ordering system”, „qr code bestellsystem kostenlos”.
  To inna grupa odbiorców (gastronomia) niż reszta serwisu, dlatego ma własną stronę, a nie tylko kartę w katalogu.
- **Motywy i wtyczki (PL/EN/DE)**: nowe tytuły i opisy. DE używa „Designvorlagen”, czyli nazwy z panelu LimeSurvey.
  Każda karta motywu ma opis zastosowania i linki do pasujących szablonów ankiet; podglądy w WebP, próbki pisma
  wczytywane dopiero przy galerii. Tabela wtyczek podaje minimalną i sprawdzoną wersję LimeSurvey oraz język panelu.
  **Pomiar CTR tych stron zaczyna się od nowa 18.12** — przegląd 24.12 (indeksacja) i 7.01 (pozycje, CTR).
- **`PAGE_DATES`** w `chrome.mjs`: data zmiany treści stron motywów, wtyczek i menu → `dateModified` i `<lastmod>`.
  Zmieniaj ją razem z treścią. `check.mjs` pilnuje długości tytułu i opisu tych stron.
- Dane strukturalne wtyczek i motywów: `SoftwareSourceCode`. `SoftwareApplication` wymaga w Google ocen, których nie mamy.
- **Jeden adres na stronę** (`deploy/nginx-site.conf`): `/wtyczki`, `/wtyczki/`, `/index.html` itd. przekierowują 301 na adres
  kanoniczny; wcześniej każda strona odpowiadała kodem 200 pod dwoma adresami.
- **Strona 404 w języku adresu** (`pages/not-found.mjs`, `noindex`, poza mapą witryny). Foldery bez strony (np. `/szablony/img/`)
  zwracają 404 zamiast 403. Ten błąd 403 w Search Console brał się najpewniej ze ścieżki zapisanej w skrypcie strony motywów.
- **`noindex`** także dla instrukcji `.md` przy wtyczkach: w wynikach ma być strona produktu, a nie surowy plik.
- Do zrobienia: osobna strona `/cati/`, strona CRM po przetłumaczeniu panelu na EN i DE, wpisy w katalogach
  wtyczek i motywów w instrukcji LimeSurvey (decyzja właściciela).
- Do czasu, aż mapa witryny zacznie działać: w dniu publikacji każdego artykułu *Sprawdzenie adresu URL →
  Poproś o zindeksowanie* (przynajmniej wersja EN).

### Zmiany z 24.12.2026

- **Wyszukiwanie AI**: audyt, wdrożenie i pomiar opisuje [`GEO.md`](./GEO.md). Na stronie doszły: sekcja „Czym jest LimeControl”,
  tabela wersji aplikacji w dokumentacji, nowe pytania w FAQ, `llms.txt` oraz `FAQPage` i `TechArticle` w JSON-LD.
- **Poprawione fakty**: języki aplikacji, wersja w sklepach, LimeSurvey Cloud. Tytuły i opisy stron bez zmian, pomiar CTR trwa.
- **`PAGE_DATES`** obejmuje też stronę główną, dokumentację i szablony. Długość tytułu i opisu `check.mjs` nadal sprawdza tylko
  na stronach motywów, wtyczek i menu (`LENGTH_CHECKED`). Pozostałe skrócić po przeglądzie 7.01.

## 8. Rozpoznawalność marki (plan od 11.12.2026)

### Stan 11.12.2026 (Search Console, 28 dni do 9.12)

| Wskaźnik | Wartość | Wniosek |
| --- | --- | --- |
| Kliknięcia / wyświetlenia | 13 / 684, CTR 1,9 %, śr. pozycja 28,9 | ruch prawie wyłącznie z fraz ogólnych |
| Zapytania z nazwą marki („limecontrol”) | **0** | marki nikt jeszcze nie szuka — to główny cel tego planu |
| Najlepsza strona | `/en/themes.html`: 10 z 13 kliknięć | motywy są „wizytówką” — przez nie ludzie poznają markę |
| Linki zewnętrzne | 10, z 3 domen: github.com (6), google.com (2), strefabadan.pl (2) | brak niezależnych źródeł, które polecają LimeControl |
| Indeks | 56 stron zaindeksowanych, 12 nie (7 duplikatów `/pytania-json/?example=`, 3 „zeskanowane”, 1×403 `/szablony/img/`, 1 przekierowanie) | do sprzątnięcia, bez wpływu na markę |
| Mapa witryny | wciąż „Nie udało się pobrać”, brak ostatniego odczytu (plik działa, także dla User-Agenta Googlebota) | sprawdzić 24.12; jeśli bez zmian — usunąć i dodać ponownie |
| Blog | `/blog/` wysłany do indeksowania 11.12 (*Sprawdzenie adresu URL → Poproś o zindeksowanie*) | sprawdzić 18.12 |
| Wyszukiwarka (zapytanie „LimeControl” LimeSurvey) | brak jakiejkolwiek wzmianki poza naszą stroną | marka nie istnieje poza limecontrol.eu i GitHubem |

Kraje: Niemcy 80 wyświetleń, Polska 42, potem rozproszone (101 krajów). Rynek DE jest dla nas
równie ważny jak PL.

### Cel

Do marca 2027: **zapytania z nazwą „limecontrol” w Search Console** (choćby kilkanaście wyświetleń w miesiącu),
**≥ 30 linków zewnętrznych z ≥ 10 domen** i obecność w miejscach, w których użytkownicy LimeSurvey szukają
narzędzi: forum LimeSurvey, GitHub, katalogi oprogramowania, sklepy z aplikacjami.

### Etap 1 — fundament encji marki ✔ (12.12.2026)

Google rozpoznaje markę jako „byt”, gdy wszystkie źródła mówią o niej spójnie i wskazują na siebie nawzajem.

1. ✔ **Dane strukturalne** na stronie głównej (PL/EN/DE, `site-src/pages/home.*.html`) jako jeden `@graph`:
   `Organization` (`#organization`: logo, opis, `sameAs` → GitHub, App Store, Google Play, `parentOrganization`
   strefabadan.pl), `WebSite` (`#website`) i `SoftwareApplication` (`#app`: `image`, `screenshot`, `downloadUrl`,
   `installUrl`, `sameAs`, `inLanguage` z `de`, `publisher` → `#organization`). Artykuły i lista bloga wskazują
   wydawcę przez ten sam `@id`.
2. ✔ **Opis marki w jednym zdaniu** — używać wszędzie (strona, GitHub, sklepy, katalogi):
   - PL: „LimeControl — darmowe, otwarte narzędzia dla LimeSurvey: aplikacja mobilna, motywy WCAG, szablony ankiet i serwer w Dockerze.”
   - EN: „LimeControl — free, open-source tools for LimeSurvey: a mobile app, WCAG themes, survey templates and a Docker server stack.”
   - DE: „LimeControl — kostenlose Open-Source-Werkzeuge für LimeSurvey: mobile App, WCAG-Designs, Umfragevorlagen und ein Docker-Server-Stack.”
3. ✔ **Profile GitHub**: `lukasz5/LimeControl` — *Website* `https://limecontrol.eu`, opis marki, tematy
   `limesurvey`, `survey`, `remotecontrol`, `capacitor`, `pwa`, `wcag`, `survey-themes`;
   `lukasz5/limesurvey-stack` — *Website* `https://limecontrol.eu/blog/` (po 22.12 zmienić na poradnik Docker).
4. ✔ **Sprzątanie indeksu**: demo `/pytania-json/` ma już canonical (adresy `?example=` wypadną z raportu
   duplikatów po ponownym skanowaniu); `LICENSE` i `packages/` dostają nagłówek `X-Robots-Tag: noindex`
   (`deploy/nginx-site.conf`).
5. Po wdrożeniu: sprawdzić stronę główną w [Rich Results Test](https://search.google.com/test/rich-results)
   i w *Sprawdzeniu adresu URL* poprosić o ponowne zindeksowanie `/`, `/en/`, `/de/`.

### Etap 2 — obecność tam, gdzie są użytkownicy LimeSurvey (grudzień–styczeń)

| Kanał | Działanie | Rytm |
| --- | --- | --- |
| Forum LimeSurvey (forums.limesurvey.org, EN i DE) | odpowiadać na pytania o motywy, API, eksport, Docker; link do poradnika tylko tam, gdzie naprawdę odpowiada na pytanie | 2–3 odpowiedzi tygodniowo |
| LimeSurvey Marketplace / lista rozszerzeń | zgłosić motywy i LimeControlBranding, gdy będzie dostęp | jednorazowo |
| GitHub | osobne repozytorium z motywami (instalowalne ZIP-y, README z podglądami i linkiem do strony) — repozytoria są indeksowane i dają linki | jednorazowo, potem wydania |
| Listy „awesome” (np. awesome-selfhosted przy stacku Docker, listy narzędzi do ankiet) | PR z wpisem zgodnie z zasadami listy | jednorazowo |
| Katalogi: AlternativeTo (jako dodatek do LimeSurvey), SourceForge, Product Hunt, F-Droid (jeśli aplikacja spełnia zasady) | profil z opisem z pkt 3 i linkami | jednorazowo |
| App Store i Google Play | nazwa „LimeControl — LimeSurvey app”, słowa kluczowe, link do strony w opisie; prośba o ocenę w aplikacji | przy wydaniach |
| LinkedIn / społeczności badaczy (PL: badacze rynku, ewaluatorzy projektów UE; DE: Marktforschung, Hochschulen) | krótki post o każdym poradniku z konkretną korzyścią | co tydzień |
| strefabadan.pl | sekcja „Narzędzia” z linkami do motywów, szablonów i bloga (tekst linku: „LimeControl”) | jednorazowo |

### Etap 3 — treści, które się linkuje (styczeń–marzec)

Poradniki przyciągają wyszukiwania, ale linki zdobywa się treściami, które inni cytują:

- **Darmowe zasoby z nazwą marki**: paczka motywów WCAG, biblioteka szablonów `.lss`, generator ankiety NPS.
  W każdym README i pliku `config.xml` link do limecontrol.eu.
- **„Raport” lub zestawienie** raz na kwartał, np. „Dostępność motywów LimeSurvey — test WCAG 2.2” albo
  „LimeSurvey 7 — co się zmieniło dla administratorów”. Takie teksty linkują blogi i forum.
- **Poradniki gościnne** dla uczelni i instytucji, które używają LimeSurvey (wiele ma własne strony pomocy —
  zob. wyniki wyszukiwania dla „LimeSurvey” z domen uczelni): zaproponować link do motywów WCAG jako pomocy
  w dostępności.
- **Nazwa marki w treści**: w poradnikach pisać „w aplikacji LimeControl”, „motywy LimeControl” — tak,
  żeby ludzie zapamiętali nazwę, a nie tylko trafiali na stronę.

### Pomiar (co 2 tygodnie, razem z przeglądem z sekcji 6)

- Search Console → *Skuteczność* → filtr zapytania zawiera „limecontrol” (wyświetlenia marki).
- Search Console → *Linki* → liczba linków zewnętrznych i domen.
- Liczba gwiazdek i pobrań wydań na GitHubie, instalacje w sklepach.
- GA4 (po zgodzie): wejścia bezpośrednie i z odesłań (forum, GitHub, katalogi).
