# Testy wtyczki LimeControlImageRating

- `php config.test.php` sprawdza walidację konfiguracji i komplet tłumaczeń. Nie wymaga LimeSurvey.
- `node run.mjs` to test integracyjny na **jednorazowej, lokalnej** instancji LimeSurvey 6 albo 7 z włączonym
  RemoteControl (JSON-RPC). Instaluje ZIP przez panel, tworzy i usuwa ankiety, zakłada konto bez uprawnień.
  Zmienne: `LS_URL`, `LS_USER`, `LS_PASSWORD`, `PLUGIN_ZIP`, `PLAYWRIGHT` (ścieżka do `playwright/index.mjs`), `CHROME`.
- `example/build.mjs` tworzy przykładową ankietę PL/EN/DE `example/ocena-zegarka.lss`.
- `example/draw-watch.mjs` rysuje obraz `LimeControlImageRating/assets/sample-watch.jpg` (Canvas 2D, własna ilustracja).
