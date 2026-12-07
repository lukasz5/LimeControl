# Wtyczki StrefaAnkiet dla LimeSurvey 1.0.1

[English version](README.en.md)

Pięć bezpłatnych wtyczek dla LimeSurvey Community Edition i konwerter wiersza poleceń. Respondenci nadal wypełniają ankietę w Twoim LimeSurvey. Wtyczki dodają eksport kwestionariusza i odpowiedzi, a po powiązaniu ankiety z kontem [StrefaAnkiet](https://strefaankiet.pl) także wysyłkę przez Amazon SES, realizację CATI/CAPI i analizy.

Licencja: GPL-2.0 lub nowsza (plik `LICENSE`). Kod tworzy [strefabadan.pl](https://strefabadan.pl). LimeSurvey jest znakiem towarowym LimeSurvey GmbH; wtyczki są niezależnym projektem.

## Zawartość

| Paczka | Konto StrefaAnkiet | Co robi |
| --- | --- | --- |
| `StrefaSurveyExchange-1.0.1.zip` | nie | Narzędzia → pobranie kwestionariusza jako LSS albo pakietu JSON z mapą pól i raportem elementów, których nie da się przenieść. Usuwa z eksportu ustawienia innych wtyczek. Przed aktywacją ankiety sprawdza kompletność pól rankingu. |
| `StrefaResponseExport-1.0.1.zip` | nie | Narzędzia → zakodowane odpowiedzi aktywnej ankiety w JSON, stronami po maks. 1000 wierszy. Pomija tokeny, adresy IP, adres odsyłający i czasy. Wymaga prawa odczytu i eksportu odpowiedzi tej ankiety. |
| `StrefaWorkspace-1.0.1.zip` | tak | Skróty do badania w StrefieAnkiet w menu ankiety. Ankieta łączy się z badaniem tylko przez jawną mapę SID → ID badania. Linki nie nadają uprawnień. |
| `StrefaInvitationRelay-1.0.1.zip` | tak | Zaproszenia i przypomnienia LimeSurvey dla powiązanych ankiet idą przez kanał Amazon SES Twojej firmy w StrefieAnkiet. Bez potwierdzenia SES uczestnik nie jest oznaczany jako powiadomiony i nic nie wraca do SMTP. |
| `StrefaResearch-1.0.1.zip` | tak | Panel pracy badawczej w LimeSurvey: projekty, przydziały CAPI, stanowisko i koordynacja CATI, kampanie mailingowe, respondenci, badania jakościowe i analiza odpowiedzi. |
| `StrefaConverters-1.0.1.zip` | nie | Konwertery CLI: LSS ↔ JSON z sumą SHA-256 oraz odpowiedzi z JSON, CSV i eksportu VV. Kody z zerami wiodącymi (np. `001`) zostają tekstem. |

Każdą wtyczkę instalujesz osobno — tylko te, których potrzebujesz. Paczki są niezależne: każda zawiera własną kopię wspólnych klas w katalogu `lib/`.

## Wymagania

- LimeSurvey CE 6 lub 7. Sprawdzone na 6.15.12 i 7.10.0.
- PHP 8.1 lub nowszy z rozszerzeniami `dom`, `json`, `zip` i `mbstring`. Wtyczki łączące się z platformą wymagają też `curl`.
- Dla StrefaResearch: PostgreSQL albo MySQL z InnoDB (zapisy korzystają z transakcji).

## Instalacja

1. W LimeSurvey otwórz **Konfiguracja → Wtyczki → Prześlij i zainstaluj** i wskaż ZIP wtyczki.
2. Po wgraniu kliknij **Zainstaluj**, a następnie **Aktywuj**.
3. Dla wtyczek z kontem StrefaAnkiet otwórz ustawienia wtyczki i uzupełnij mapę ankiet (opis niżej).
4. Sprawdź, czy w menu **Narzędzia** ankiety pojawiły się pozycje „StrefaAnkiet · …”. Widzą je tylko użytkownicy z odpowiednimi prawami do ankiety.

Aktualizacja: wgraj nowszy ZIP tej samej wtyczki. Ustawienia zostają w bazie LimeSurvey. Usunięcie: dezaktywuj i odinstaluj wtyczkę w menedżerze wtyczek; dane w StrefieAnkiet pozostają nietknięte.

Interfejs administracyjny (menu, ustawienia, komunikaty) i panele StrefaResearch są po polsku lub angielsku, zgodnie z językiem panelu LimeSurvey.

## Konfiguracja połączenia ze StrefąAnkiet

Klucze dostępu nigdy nie trafiają do formularzy wtyczek ani do przeglądarki. Ustawiasz je jako zmienne środowiskowe procesu PHP serwera LimeSurvey (np. w konfiguracji PHP-FPM lub kontenera). Klucze wygenerujesz w ustawieniach integracji swojej firmy w StrefieAnkiet.

| Wtyczka | Ustawienia wtyczki | Zmienne środowiskowe |
| --- | --- | --- |
| StrefaWorkspace | `platformUrl`, `studyMap`, np. `{"123456": 42}` | brak |
| StrefaInvitationRelay | `platformUrl`, `studyMap`, np. `{"123456": 42}` | `STREFA_MAIL_TOKEN_<SID>`, `STREFA_MAIL_IDEMPOTENCY_SECRET` (min. 32 znaki), opcjonalnie `STREFA_MAIL_ENVIRONMENT_<SID>`, `STREFA_MAIL_CA_FILE` |
| StrefaResearch | `platformUrl`, `researchMap`, np. `{"123456": {"project_id": 42, "quantitative_survey_id": 58}}` | `STREFA_HEADLESS_TOKEN_<SID>`, `STREFA_HEADLESS_ENVIRONMENT_<SID>`, opcjonalnie `STREFA_HEADLESS_CA_<SID>` |

Funkcje dodatkowe StrefaResearch włączasz jawnie: kampanie mailingowe (`STREFA_MAIL_CAMPAIGN_*`), realizację CAPI (`STREFA_FIELDWORK_*`), wykonawcę CATI (`STREFA_CATI_RUNNER_ENABLED=1`, `STREFA_CATI_ATTESTATION_KEY_<ID>`, prywatny katalog blokad `STREFA_CATI_LOCK_DIRECTORY` z prawami `0700`). Bez tych zmiennych funkcje pozostają wyłączone. Wartości otrzymasz razem z kluczami w panelu integracji StrefyAnkiet.

Pozycja **StrefaAnkiet · Diagnostyka połączenia** w menu ankiety sprawdza adres, certyfikat, klucz i mapę bez zmieniania danych.

## Zgodność

| LimeSurvey CE | PHP | Wynik |
| --- | --- | --- |
| 6.15.12 | 8.1+ | instalacja, eksport, wysyłka przez SES (z symulowanym dostawcą), CAPI, pobieranie raportów — sprawdzone |
| 7.10.0 | 8.1+ | jak wyżej — sprawdzone |
| inne wydania 6.x i 7.x | 8.1+ | powinny działać; zgłoś problem, jeśli nie działają |

Konwersja LSS nie odtwarza wszystkiego bezstratnie: szerszy ExpressionScript, losowanie, dynamiczna walidacja i część zasobów ankiet są zgłaszane w raporcie do ręcznego przeglądu, a oryginalny LSS zawsze zostaje w pakiecie.

## Bezpieczeństwo

- Wtyczki korzystają z sesji i uprawnień LimeSurvey; nie ma wspólnego klucza dla wszystkich użytkowników.
- Błędy połączenia zamykają operację bezpiecznie: brak potwierdzenia oznacza brak zmiany statusu po stronie LimeSurvey.
- Do dzienników nie trafiają adresy, tokeny, treści ani odpowiedzi API.

Podatności zgłaszaj prywatnie na adres info@strefabadan.pl.

## Wsparcie

Pytania o konto i usługi: [strefaankiet.pl](https://strefaankiet.pl). Zmiany w wersjach: `CHANGELOG.md`.
