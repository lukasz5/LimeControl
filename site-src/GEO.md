# Widoczność limecontrol.eu w wyszukiwaniu AI (GEO)

Dokument wewnętrzny (nie jest publikowany na stronie). Stan na 24 grudnia 2026.

Chodzi o to, żeby ChatGPT, Perplexity, Google (AI Overviews i AI Mode), Gemini, Copilot i Claude potrafiły znaleźć
LimeControl, dobrze go opisać i podać link. Klasyczne pozycjonowanie, kalendarz poradników i plan marki są
w [`SEO.md`](./SEO.md) — tu jest tylko to, co dochodzi przez AI. Pozycjonowanie w sklepach z aplikacjami to osobny temat.

## 1. Najważniejsze wnioski

1. **Strona jest technicznie gotowa, brakuje jej rozgłosu.** Cała treść jest w HTML bez JavaScriptu, a boty dostają kod 200.
   Mimo to LimeControl nie pojawił się w żadnym z 13 neutralnych wyszukiwań, ani nawet w zapytaniu z nazwą marki. Asystenci cytują to, co znajdą
   w wyszukiwarce, więc bez wzmianek poza naszą domeną zmiany na stronie dadzą niewiele (rozdz. 7).
2. **Strona podawała sprzeczne fakty** (języki aplikacji, wersja w sklepach). To najgorszy rodzaj błędu: asystent powtórzy jedną
   z wersji jako pewnik. Poprawione i zabezpieczone testami.
3. **Nie ma sztuczek.** Google pisze wprost, że żadne specjalne pliki ani znaczniki nie są potrzebne. Dlatego większość pracy
   to jasne odpowiedzi i fakty dla ludzi, a `llms.txt` jest tylko tanim dodatkiem.

## 2. Audyt z 24.12.2026

Priorytet: **A** — zmienia to, co AI o nas powie, **B** — pomaga znaleźć i zacytować, **C** — porządek.

| Nr | Ustalenie | Dowód | Pr. | Stan |
| --- | --- | --- | --- | --- |
| 1 | Aplikacja „tylko PL i EN” na stronie głównej i w dokumentacji, a obok wzmianki o niemieckim | `src/i18n/index.ts` ma `pl, en, de`; niemieckie teksty są też w działającej app.limecontrol.eu | A | poprawione |
| 2 | Opisujemy wersję 1.2.0, a sklepy wydają 1.1.0 (bez biometrii, skanera QR, listy offline, układu na tablet i niemieckiego) | App Store: 1.1.0 z 1.12.2026; Google Play: aktualizacja z 19.11.2026; `CHANGELOG.md` | A | Google Play ma 1.2.0 (sprawdzone 25.12); uwaga na stronie dotyczy już tylko App Store |
| 3 | „Działa z LimeSurvey Cloud” bez zastrzeżeń | [cennik LimeSurvey](https://www.limesurvey.org/pricing) (24.12.2026) pokazuje API w planach płatnych | A | poprawione |
| 4 | Zaplanowany poradnik o harmonogramie obiecywał połączenie aplikacji mobilnej z serwerem limecontrol.eu | ta funkcja jest w `CHANGELOG.md` w części „Unreleased” | A | poprawione przed publikacją 9.01 |
| 5 | Strona główna nie mówiła w jednym miejscu, czym jest LimeControl, kto go robi i co jest do czego potrzebne | odpowiedź rozrzucona po sekcjach i FAQ | A | nowa sekcja z tabelą |
| 6 | Brak odpowiedzi na częste pytania: czy to oficjalna aplikacja, czy działa offline, jakie języki | w wynikach o aplikacji mobilnej przeważają wątki z forum LimeSurvey o pracy bez internetu | A | nowe pytania w FAQ |
| 7 | Marki nie ma poza naszą domeną, GitHubem i sklepami | rozdz. 5; tak samo w SEO.md, rozdz. 8 | A | właściciel, rozdz. 7 |
| 8 | Pięć poradników obiecywało odpowiedź we wstępie zamiast jej udzielić | „W tym poradniku włączysz…” zamiast ścieżki w menu | B | nowe wstępy |
| 9 | Poradnik o Dockerze bez konkretnych wersji; nie mówił, że wtyczka CATI wymaga LimeSurvey 7.11 | `.env.example` w limesurvey-stack, tabela wtyczek | B | poprawione; zestaw instaluje 7.16.0 (sprawdzone 28.12), a numer i datę w poradniku trzeba zmieniać razem z nim |
| 10 | Strona główna, dokumentacja i szablony bez daty zmiany; artykuły bez widocznego autora | brak `<lastmod>`; autor był tylko w JSON-LD | B | poprawione |
| 11 | Dokumentacja bez opisu w danych strukturalnych, FAQ bez `FAQPage` | JSON-LD na 63 stronach | C | dodane |
| 12 | Niemieccy czytelnicy trafiali do polskiego dema wtyczki JSON, choć jest angielskie | `pages/json-questions.mjs` | C | poprawione |
| 13 | README repozytorium: „12 kwestionariuszy” i brak niemieckiego | w `survey-templates/` jest 25 szablonów | C | poprawione |
| 14 | Repozytorium `limesurvey-stack` nie ma pliku licencji, a strona nazywa je otwartym | API GitHuba: `license: null` (24.12.2026) | B | zrobione: GPL-2.0-or-later od 24.12.2026 |
| 15 | Demo `/pytania-json/` bez opisu i danych strukturalnych | źródło jest w repozytorium wtyczki | C | do poprawienia tam |

Bez zastrzeżeń: strony motywów, wtyczek i menu QR mają mocny wstęp, tabele i FAQ w trzech językach. Strony Elections i Campaigns
nie miały błędów rzeczowych ani technicznych, więc zostały bez zmian. Drobna niespójność do zapamiętania: dokumentacja pisze
„3.x, 5.x, 6.x, 7.x”, reszta strony „3.x–7.x”. Obie formy są prawdziwe.

## 3. Co mówią źródła, a co jest domysłem

### Potwierdzone w źródłach pierwotnych

- **Google**: w AI Overviews i AI Mode działają zwykłe zasady SEO. Strona musi być w indeksie, dopuszczać fragmenty (*snippet*)
  i mieć w Search Console włączone użycie w generatywnej wyszukiwarce. Specjalne pliki, znaczniki, dzielenie tekstu na kawałki
  i dane strukturalne pod AI nie są potrzebne. Masowe strony pod warianty pytań to spam.
  ([przewodnik, 2.12.2026](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide),
  [ustawienie w Search Console](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/))
- **Microsoft (Copilot, Bing)** zaleca bezpośrednie odpowiedzi, opisowe nagłówki, listy, tabele i JSON-LD, także FAQ.
  Ostrzega też, żeby **nie chować ważnych odpowiedzi w rozwijanych panelach**.
  ([wpis z października 2025](https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers))
  Dlatego kluczowe fakty są teraz w tabeli na stronie głównej, a nie tylko w rozwijanym FAQ.
- **Boty wyszukiwarek AI są osobne od botów uczących modele** (rozdz. 8).
- **Wyniki FAQ w Google zniknęły** 7.05.2026
  ([dokumentacja](https://developers.google.com/search/docs/appearance/structured-data/faqpage)).
  `FAQPage` nie da nam nic w Google. Zostaje, bo powstaje sam z widocznej treści i zaleca go Microsoft.

### Słabe dowody

- **`llms.txt`**: to [propozycja](https://llmstxt.org), a nie standard. Google go ignoruje, a w
  [badaniu Ahrefs](https://ahrefs.com/blog/llmstxt-study/) 97% takich plików nie dostało ani jednego zapytania (badanie firmy
  sprzedającej narzędzia SEO). Dodaliśmy go, bo generuje się sam i nic nie kosztuje w utrzymaniu. Nie robimy kopii stron w `.md`.
- **Badanie GEO** ([arXiv 2311.09735](https://arxiv.org/abs/2311.09735)): cytaty, liczby i podawanie źródeł zwiększały widoczność
  w odpowiedziach, a upychanie słów kluczowych szkodziło. Testy robiono na modelach z 2023 roku, więc traktujemy to jako
  wskazówkę. I tak zgadza się z dobrym pisaniem: konkret, liczba, źródło, data.

### Domysły — nie opieramy na nich pracy

Idealna długość akapitu „pod AI”, zagęszczenie nazw własnych, osobne wersje stron dla botów, płatne „oceny widoczności AI”.

## 4. Co wdrożono 24.12.2026

Wszystko w PL, EN i DE. Tytuły i opisy stron bez zmian, bo trwa pomiar CTR do 7.01.

- **Strona główna**: sekcja „Czym jest LimeControl i której części potrzebujesz?” z tabelą (cel, narzędzie, wersja LimeSurvey,
  wymagania). Nowe lub poprawione pytania w FAQ: oficjalna aplikacja, offline, języki, Cloud.
- **Dokumentacja**: tabela „Przeglądarka, telefon czy własny serwer?”, data ostatniej zmiany, języki aplikacji, uwaga
  o wersji w sklepach, `TechArticle`. Zastąpiła mniejszą tabelę w rozdziale o własnym serwerze.
- **Szablony**: pytania o plik `.lss`, nadpisywanie ankiet i inne języki; `CollectionPage` z datą zmiany.
- **Poradniki**: tabela faktów o aplikacji, sekcja „W skrócie” i wymagania wtyczek przy Dockerze, bezpośrednie wstępy
  (API, motyw, import, eksport, logo), API i wtyczki w porównaniu CE i Cloud (ze źródłem i datą), widoczny autor.
- **`llms.txt`** (`site-src/llms.mjs`): tytuły i opisy pochodzą z gotowych stron. Plik odświeża też codzienny `blog.mjs`.
  Ma nagłówek `noindex` i kodowanie UTF-8 (`deploy/nginx-site.conf`), a `deploy.yml` to sprawdza.
- **`FAQPage`** na 15 stronach (165 pytań), składany w `layout()` z widocznego FAQ.
- **Kontrola**: `check.mjs` sprawdza składnię JSON-LD, adresy w nim, zgodność FAQ z treścią oraz `llms.txt` z mapą witryny.
  `tests/siteFacts.test.ts` porównuje języki i minimalne systemy na stronie z kodem aplikacji.

### Zasady na przyszłość

- Po wydaniu aplikacji w sklepie popraw `STORE_VERSIONS` i `STORE_VERSIONS_CHECKED` w `chrome.mjs`. Uwaga wymienia tylko sklep ze starszą
  wersją i znika sama, gdy oba są aktualne.
- Pierwsze dwa zdania strony lub poradnika odpowiadają na pytanie z tytułu. Dopiero potem kontekst.
- Fakt o cudzym produkcie tylko z linkiem do oficjalnego źródła i datą sprawdzenia.
- Ważny fakt nie może być wyłącznie w rozwijanym FAQ.
- Po zmianie treści: `PAGE_DATES` (strony) lub `updated` (poradniki). Sama zmiana znaczników nie jest zmianą treści.

## 5. Neutralne wyszukiwania z 24.12.2026

To zwykła wyszukiwarka internetowa (indeks amerykański), **a nie pomiar odpowiedzi asystentów AI**. Pokazuje, jakie źródła
są łatwe do znalezienia. LimeControl nie pojawił się w żadnym z tych wyników:

| Temat | EN | DE | PL |
| --- | --- | --- | --- |
| Aplikacja mobilna do LimeSurvey | forum LimeSurvey, OfflineSurveys | GESIS AppKit, LVUmfrage (Uni Kassel), forum | instrukcja LimeSurvey |
| Motywy do LimeSurvey | respondage_vanilla (forum), LimeStore, AllySurvey (Uniwersytet w Lille) | instrukcja LimeSurvey | instrukcja LimeSurvey |
| LimeSurvey w Dockerze | styliteag, martialblog, adamzammit | styliteag, martialblog, zap-hosting | martialblog |
| Zamawianie kodem QR, open source | ByteOrder, FeastQR, workouse/qr-menu | Menu Tiger, resmio, gastronovi | ByteOrder |

Do tego dwa zapytania po angielsku: CATI dla LimeSurvey (prowadzi queXS) i „what is LimeControl LimeSurvey” (same strony LimeSurvey).
Dopiero zapytanie zawężone do limecontrol.eu, GitHuba i sklepów pokazało `/en/templates.html` i `/en/plugins.html`,
czyli strony są w indeksie, tylko przegrywają z innymi.

## 6. Proponowane nowe artykuły

Tylko propozycje, w kolejności priorytetu. Tematy, które są już w kalendarzu w SEO.md, pominięto.

| Pr. | Temat | Dlaczego |
| --- | --- | --- |
| 1 | Ankiety LimeSurvey bez internetu: co jest możliwe w terenie | o to najczęściej pytają ludzie w wątkach z forum, które wychodzą w wyszukiwaniu. Trzeba napisać wprost, czego nasza aplikacja nie robi |
| 2 | Błędy RemoteControl 2 i co oznaczają (logowanie, CORS, brak tabeli uczestników, pusty wynik) | programiści wklejają komunikat do asystenta; mamy tę wiedzę w kodzie aplikacji |
| 3 | Automatyczny eksport odpowiedzi do Arkuszy Google lub hurtowni przez API | naturalne rozwinięcie poradnika o eksporcie, konkretny skrypt do zacytowania |
| 4 | Które narzędzia LimeControl działają z LimeSurvey Cloud | pytanie wraca w FAQ; wymaga sprawdzenia na prawdziwym koncie Cloud |
| 5 | CAPI na tablecie z LimeSurvey: wywiady krok po kroku | domyka parę z poradnikiem CATI |
| 6 | Uprawnienia w LimeSurvey: jakie konto dać ankieterowi, integracji i aplikacji | dokładna tabela uprawnień jest w dokumentacji, brakuje poradnika |

Osobna strona `/cati/` (już zapisana w SEO.md) też pomoże: to najsilniejsza wtyczka bez własnego adresu.

## 7. Poza stroną — zadania właściciela

Największy wpływ, w tej kolejności. Szerszy plan kanałów jest w SEO.md, rozdz. 8.

1. **Wydać 1.2 w App Store.** Google Play ma ją od 24.12.2026. Jej opis mówi już
   o 25 szablonach; po wydaniu sprawdzić to samo w App Store (teksty: `mobile/fastlane/metadata/`).
2. **Search Console**: sprawdzić, że witryna jest dopuszczona do generatywnej wyszukiwarki („Search generative AI” → *included*),
   i zajrzeć do raportu skuteczności w AI.
3. **[Bing Webmaster Tools](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview)**:
   dodać witrynę i mapę. Raport *AI Performance* pokazuje, które strony cytuje Copilot.
4. **Niezależne wzmianki**: odpowiedzi na forum LimeSurvey (zacząć od wątków o aplikacji mobilnej), zgłoszenie motywów i wtyczek do
   LimeStore, wpis `limesurvey-stack` na listach narzędzi do samodzielnego hostowania.
5. **GitHub**: w `limesurvey-stack` opis po angielsku i link do poradnika o Dockerze zamiast do `/blog/`.
   W `limecontrol-election-polls` poprawić stary adres `/sondaze-wyborcze/` i dodać tematy.
6. **Podpis pod poradnikami**: dziś autorem jest strefabadan.pl. Imię i nazwisko z krótkim opisem doświadczenia byłoby
   mocniejszym sygnałem wiarygodności, ale to decyzja właściciela.

## 8. Boty AI w `robots.txt` — decyzja właściciela

Dziś wpuszczamy wszystkich i tego nie zmieniamy. Gdyby treści miały nie trafiać do uczenia modeli, można zablokować tylko
boty uczące, bez szkody dla wyszukiwania:

| Firma | Uczenie modeli | Wyszukiwanie i cytowanie — nie blokować |
| --- | --- | --- |
| [OpenAI](https://developers.openai.com/api/docs/bots) | `GPTBot` | `OAI-SearchBot`, `ChatGPT-User` |
| [Anthropic](https://support.claude.com/en/articles/8896518) | `ClaudeBot` | `Claude-SearchBot`, `Claude-User` |
| [Perplexity](https://docs.perplexity.ai/guides/bots) | — | `PerplexityBot`, `Perplexity-User` |
| [Google](https://developers.google.com/crawling/docs/google-extended) | `Google-Extended` | `Googlebot` |

`Google-Extended` nie wpływa na wyszukiwarkę, ale jego blokada **odcina nas też od odpowiedzi w aplikacji Gemini**. W 2027 roku Google
chce obsłużyć [wspólny zapis sprzeciwu wobec uczenia](https://developers.google.com/search/blog/2026/10/ai-training-control),
jeden dla wielu firm.

Rekomendacja: zostawić bez zmian. Marki prawie nikt nie zna, więc obecność w danych uczących raczej pomaga, niż szkodzi.

## 9. Pomiar

### Stałe pytania do asystentów

Co 4 tygodnie, zawsze te same pytania: ChatGPT (z wyszukiwaniem), Perplexity, Google AI Mode, Gemini, Copilot i Claude. Nowa rozmowa,
bez pamięci i bez wspominania o LimeControl. Zapisać: czy nas wymienia (tak/nie), czy podaje link i do której strony, czy fakty są
prawdziwe, kogo poleca zamiast nas. Odpowiedzi są losowe, więc liczy się trend z kilku miesięcy, a nie pojedynczy wynik.

| Nr | PL | EN | DE |
| --- | --- | --- | --- |
| 1 | Czy jest aplikacja mobilna do zarządzania ankietami LimeSurvey? | Is there a mobile app to manage LimeSurvey surveys? | Gibt es eine App, um LimeSurvey-Umfragen zu verwalten? |
| 2 | Skąd pobrać darmowe motywy do LimeSurvey 7 zgodne z WCAG? | Where can I download free WCAG-compliant themes for LimeSurvey 7? | Wo gibt es kostenlose barrierefreie Designvorlagen für LimeSurvey 7? |
| 3 | Gdzie znajdę gotowe szablony ankiet .lss po polsku? | Where can I find ready-made .lss survey templates for LimeSurvey? | Wo finde ich fertige .lss-Umfragevorlagen für LimeSurvey? |
| 4 | Jak uruchomić LimeSurvey w Dockerze z HTTPS i kopią zapasową? | How do I run LimeSurvey in Docker with HTTPS and backups? | Wie betreibe ich LimeSurvey in Docker mit HTTPS und Backups? |
| 5 | Jak włączyć API RemoteControl 2 w LimeSurvey i sprawdzić, czy działa? | How do I enable and test the LimeSurvey RemoteControl 2 API? | Wie aktiviere und teste ich die RemoteControl-2-API von LimeSurvey? |
| 6 | Jak prowadzić wywiady telefoniczne CATI w LimeSurvey? | How can I run CATI phone interviews with LimeSurvey? | Wie führe ich CATI-Telefoninterviews mit LimeSurvey durch? |
| 7 | Darmowe menu QR z zamawianiem do stolika, open source, na własnym serwerze | Free open-source QR code table ordering I can host myself | Kostenloses Open-Source-Bestellsystem per QR-Code zum Selbsthosten |
| 8 | Czy można wypełniać ankiety LimeSurvey bez internetu? | Can I fill in LimeSurvey surveys offline? | Kann man LimeSurvey-Umfragen offline ausfüllen? |
| 9 (kontrolne) | Co to jest LimeControl dla LimeSurvey i kto go tworzy? | What is LimeControl for LimeSurvey and who makes it? | Was ist LimeControl für LimeSurvey und wer entwickelt es? |

Pytanie 9 sprawdza, czy opis jest prawdziwy: niezależny projekt strefabadan.pl, darmowy, aplikacja po polsku, angielsku i niemiecku,
bez wypełniania ankiet offline. **Punkt odniesienia trzeba dopiero zebrać** — tego audytu nie robiono na kontach w asystentach.

### Ruch i logi

- **GA4**: grupa kanałów „AI” ze źródłem pasującym do
  `chatgpt\.com|chat\.openai\.com|perplexity\.ai|copilot\.microsoft\.com|gemini\.google\.com|claude\.ai`.
  Według [branżowych poradników](https://www.leadfeeder.com/blog/marketing-analytics/utm-source-chatgpt/) ChatGPT dopisuje do linków `utm_source=chatgpt.com`, choć nie zawsze. GA4 rusza dopiero po zgodzie
  na cookie, a część wejść nie ma odsyłacza, więc liczby będą zaniżone. Kliknięć z AI Overviews nie da się tam odróżnić od zwykłego Google.
- **Search Console i Bing Webmaster Tools**: raporty AI z rozdz. 7 oraz zapytania z nazwą „limecontrol”.
- **Logi serwera** (jeśli są zbierane): zapytania od `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-User` i pobrania
  `/llms.txt`. Jeśli przez pół roku nikt go nie pobierze, można go usunąć.

Pierwszy pomiar: razem z przeglądem CTR 7.01.2027. Następny: 4.02.2027.
