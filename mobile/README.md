# Aplikacja mobilna LimeControl (iOS i Android)

🇬🇧 [English version](README.en.md)

Ta sama aplikacja co w przeglądarce, osadzona w natywnej powłoce [Capacitor 8](https://capacitorjs.com)
i przygotowana do publikacji w App Store oraz Google Play. Ten dokument opisuje budowanie, podpis
i wydanie — krok po kroku, razem z odpowiedziami do formularzy obu sklepów.

- Identyfikator aplikacji (Bundle ID / nazwa pakietu): `eu.limecontrol.app`
- iOS 15 lub nowszy, iPhone i iPad · Android 8.0 (API 26) lub nowszy, docelowe API 36
- Języki: polski, angielski i niemiecki (interfejs, opisy w sklepach, zrzuty ekranu)
- Plan rozwoju: [ROADMAP.md](ROADMAP.md)

## Czym różni się od wersji przeglądarkowej

| | Przeglądarka / PWA | Aplikacja mobilna |
|---|---|---|
| Konto | konto Google (usługa) lub klucz dostępu (własna instalacja) | brak — bez rejestracji i logowania |
| Profile serwerów | w chmurze lub w przeglądarce | tylko na urządzeniu (natywna pamięć aplikacji), bez haseł |
| Hasło do serwera | tylko w pamięci karty (opcjonalnie) | opcjonalnie w pęku kluczy systemu, odblokowywane biometrią; osobna kopia bez biometrii tylko dla włączonego sprawdzania w tle |
| Dodanie serwera | formularz; kod QR profilu dla aplikacji | formularz albo skan kodu QR, link `limecontrol://` |
| Lista ankiet bez sieci | — | ostatnio pobrana lista (tytuły, stan, daty) |
| Połączenie z serwerem ankiet | bezpośrednie (wymaga CORS) albo przez przekaźnik | bezpośrednie przez natywną warstwę sieciową — bez CORS i bez przekaźnika |
| Harmonogram | serwer LimeControl | po połączeniu z serwerem limecontrol.eu (jeden przycisk, bez konta) albo z własnym serwerem LimeControl (opcjonalnie) |
| Eksport i udostępnianie | pobieranie pliku | systemowe okno udostępniania |
| Motyw jasny / ciemny | przełącznik w nagłówku | motyw systemu, dopóki nie wybierzesz własnego |

## Hasło, kody QR i linki

- **Hasło w pęku kluczy** (`src/services/secureCredentials.ts`, wtyczka `@capgo/capacitor-native-biometric`).
  Opcja pojawia się tylko na urządzeniu z silną biometrią (Face ID, Touch ID, odcisk palca klasy 3).
  Wpis jest chroniony kontrolą dostępu `BIOMETRY_ANY` — odczyt zawsze wymaga potwierdzenia, dodanie
  nowego odcisku palca go nie unieważnia, wyłączenie blokady ekranu — tak. Profil przechowuje tylko
  flagę `biometricPassword`. Odrzucone przez serwer hasło jest usuwane automatycznie.
- **Kod QR profilu.** Wersja przeglądarkowa pokazuje kod z linkiem
  `limecontrol://open?server=<endpoint RPC>&user=<login>&name=<nazwa>[&plugin=<wtyczka>][&sid=<ankieta>]`.
  Link nie zawiera hasła, a parametr `password` jest ignorowany. Z parametrem `sid` aplikacja po
  połączeniu otwiera wskazaną ankietę.
- **Skaner** (`@capacitor/barcode-scanner`, biblioteka ZXing — bez usług Google Play). Przyjmuje też
  zwykły adres serwera. Wymaga Androida 8.0 (API 26).
- **Schemat `limecontrol://`** jest zarejestrowany w `Info.plist` (`CFBundleURLTypes`) i w
  `AndroidManifest.xml` (intent-filter z hostem `open`). Universal Links / App Links (adresy
  `https://limecontrol.eu/…`) wymagają identyfikatora zespołu Apple i odcisku klucza podpisu Google
  Play — to kolejny krok.

## Przypomnienia o terminach

- **Włączanie:** przycisk „Przypomnienia o terminach” na liście ankiet (tylko w aplikacji mobilnej).
  Przy pierwszym włączeniu system pyta o zgodę na powiadomienia; odmowa zostawia funkcję wyłączoną.
- **Co i kiedy** (`src/services/surveyReminders.ts`, wtyczka `@capacitor/local-notifications`):
  dobę przed `expires` i w chwili `startdate` aktywnych ankiet, najwyżej 20 najbliższych na instancję
  (iOS przechowuje do 64 zaplanowanych powiadomień aplikacji). Daty LimeSurvey 7 są w UTC, starszych
  wersji — w czasie urządzenia.
- **Odświeżanie:** przypomnienia instancji są planowane od nowa przy każdym pobraniu listy ankiet;
  usunięcie profilu albo wyłączenie funkcji kasuje zaplanowane powiadomienia.
- **Dotknięcie** powiadomienia otwiera ankietę przez ten sam link `limecontrol://open?…&sid=…` co kod QR.
- **Przypomnienie o wysyłce:** przy wczytaniu listy uczestników ankiety aplikacja liczy osoby zaproszone,
  które nie odpowiedziały (i mogą jeszcze odpowiedzieć), i planuje powiadomienie 3 dni po ostatnim
  zaproszeniu lub przypomnieniu wysłanym do nich — chyba że ankieta wygaśnie wcześniej. Powiadomienie
  podaje tylko liczbę osób, bez nazwisk i adresów, i otwiera listę uczestników
  (`limecontrol://open?…&sid=…&view=participants`). Liczone z wczytanej strony listy (do 100 osób);
  planowane od nowa po każdym wczytaniu i każdej wysyłce. Samo niczego nie wysyła.
- **Android:** bez `SCHEDULE_EXACT_ALARM` (usunięte w `AndroidManifest.xml`), więc system może opóźnić
  powiadomienie o kilka minut. Ikona w pasku stanu: `res/drawable/ic_stat_limecontrol.xml`.

## Nowe odpowiedzi w tle

- **Włączanie:** przycisk „Nowe odpowiedzi w tle” na liście ankiet, osobno dla każdego profilu (tylko
  aplikacja mobilna, połączenie bezpośrednie). Okno zgody mówi, co się stanie z hasłem; aplikacja sprawdza
  hasło na serwerze, zanim je zapisze, i od razu zapamiętuje bieżące liczby odpowiedzi, więc pierwsze
  powiadomienie dotyczy tylko odpowiedzi, które przyjdą później.
- **Hasło:** zadanie w tle działa bez użytkownika, więc nie może prosić o Face ID ani odcisk palca. Na
  iOS hasło trafia do pęku kluczy (usługa `eu.limecontrol.app/background`, dostęp
  `AfterFirstUnlockThisDeviceOnly` — bez kopii w iCloud i na innym urządzeniu), na Androidzie jest
  szyfrowane kluczem AES z Android Keystore. Wyłączenie funkcji albo usunięcie profilu kasuje wpis.
  Gdy serwer odrzuci hasło, sprawdzanie się wstrzymuje (żeby nie zablokować konta) i czeka na ponowne
  włączenie; lista ankiet pokazuje wtedy ostrzeżenie.
- **Co i kiedy** (`src/services/backgroundCheck.ts`, natywnie `App/BackgroundCheck.swift` oraz
  `BackgroundCheckStore.java` i `BackgroundCheckWorker.java`): `get_session_key`, `get_summary(…,
  "completed_responses")` dla najwyżej 20 aktywnych, niewygasłych ankiet i `release_session_key`. Wzrost
  daje jedno powiadomienie na profil („+15 odpowiedzi w 2 ankietach: …”), które zastępuje poprzednie.
  Dotknięcie otwiera ankietę (albo profil, gdy ankiet jest kilka). Lista ankiet aktualizuje się przy
  każdym jej pobraniu w aplikacji.
- **Termin wybiera system:** iOS `BGTaskScheduler` (`BGAppRefreshTask` `eu.limecontrol.app.responses`,
  najwcześniej co 3 godziny), Android WorkManager (co 3 godziny, z siecią, pierwsze sprawdzenie po
  3 godzinach). Powiadomienia mogą się spóźniać albo nie przyjść, np. w trybie oszczędzania energii albo
  gdy użytkownik rzadko otwiera aplikację — okno zgody to mówi.
- **Testowanie (tylko build debug):** symulator iOS nie uruchamia zadań w tle. Przy aplikacji na
  pierwszym planie:
  `xcrun lldb -p <PID> --batch -o 'expr -l objc -- (void)[(Class)NSClassFromString(@"LCBackgroundCheckDebug") performSelector:@selector(runNow)]' -o 'process detach'`.
  WorkManager nie wymusza pracy okresowej przed terminem, więc na Androidzie:
  `adb shell am broadcast -n eu.limecontrol.app/.BackgroundCheckDebugReceiver` (uruchamia ten sam Worker).

## Widżet na ekranie głównym

- **Przypinanie:** przycisk „Na widżecie” w szczegółach ankiety (tylko aplikacja mobilna), najwyżej
  4 ankiety z dowolnych profili. Widżet LimeControl dodaje się jak każdy inny: przytrzymanie ekranu
  głównego → widżety → LimeControl. iOS: rozmiar mały (pierwsza ankieta) i średni (do 4); Android:
  4 × 2 ze zmianą rozmiaru.
- **Co pokazuje:** tytuł, liczbę odpowiedzi ukończonych i niepełnych, stan („do 31 gru”, „zakończona”,
  „nieaktywna”) i czas ostatniej aktualizacji. Dotknięcie wiersza otwiera ankietę przez link
  `limecontrol://open?…&sid=…`.
- **Skąd dane** (`src/services/homeWidget.ts`): widżet nie łączy się z serwerem i nie zna hasła.
  Liczby zapisuje aplikacja — przy pobraniu listy ankiet (`get_summary` dla przypiętych ankiet) i przy
  otwarciu szczegółów ankiety — oraz, jeśli jest włączone, sprawdzanie nowych odpowiedzi w tle (liczba
  ukończonych odpowiedzi). Teksty widżetu są w języku aplikacji; przed pierwszym uruchomieniem
  aplikacji — w języku systemu.
- **iOS:** rozszerzenie `LimeControlWidget` (WidgetKit, SwiftUI, `mobile/ios/App/LimeControlWidget/`,
  identyfikator `eu.limecontrol.app.widget`). Aplikacja i widżet dzielą UserDefaults grupy
  `group.eu.limecontrol.app` (`App/HomeWidget.swift`, uprawnienia w `App.entitlements` i
  `LimeControlWidget.entitlements`). Wersja widżetu musi być równa wersji aplikacji —
  `scripts/sync-version.mjs` ustawia obie.
- **Android:** `LimeControlWidgetProvider` (klasyczny AppWidget z RemoteViews, bez Kotlina i Compose —
  zamiast Glance z planu), dane w `HomeWidgetStore` (SharedPreferences aplikacji).

Paczkę dla aplikacji mobilnej buduje `VITE_PLATFORM=native` — bez Firebase, bez service workera
i bez czcionek pobieranych z internetu.

## Serwer LimeControl (opcjonalnie)

Aplikacja działa bez serwera. Serwer LimeControl dodaje harmonogram (zadania wykonywane, gdy telefon
jest wyłączony) i przekaźnik. W **Instancje → Serwer** oraz w zakładce **Harmonogram** są dwie drogi:

- **Połącz z serwerem limecontrol.eu** — jeden przycisk, bez konta i bez instalacji. Aplikacja prosi
  serwer `https://app.limecontrol.eu` o anonimowy klucz urządzenia (`POST /api/devices`), zapisuje go
  i od razu jest zalogowana. Serwer przechowuje tylko skrót SHA-256 klucza oraz daty utworzenia
  i ostatniego użycia (`server/devices.ts`); zadania harmonogramu należą do urządzenia
  (`ownerUid = device:<id>`). **Odłącz serwer** wywołuje `DELETE /api/devices/current`, który usuwa
  klucz i zadania tego urządzenia. Klucz nieużywany przez 180 dni i bez zadań wygasa sam. Gdy klucz
  przestanie działać, ekran logowania pokazuje przycisk **Połącz ponownie** zamiast pola klucza.
- **Własny serwer LimeControl** — adres własnej instalacji (tryb `local`), potem klucz dostępu.

Wpisanie adresu serwera wydającego klucze urządzeń w polu własnego serwera działa tak samo jak przycisk.
Serwer usługi wydaje klucze tylko z `AUTH_MODE=firebase` i `DEVICE_KEYS=1` (ustawione
w `deploy/compose.yaml`); bez tego aplikacja pokazuje, że serwer limecontrol.eu nie przyjmuje jeszcze
połączeń. Rejestracja jest ograniczona do 5 kluczy na adres IP na godzinę i 50 000 urządzeń.
Połączenie z usługą zmienia odpowiedzi w formularzach prywatności sklepów (patrz
[Odpowiedzi do formularzy sklepów](#odpowiedzi-do-formularzy-sklepów)).

## Układ katalogów

```
capacitor.config.ts        konfiguracja Capacitora (w katalogu głównym repozytorium)
mobile/
  ios/                     projekt Xcode (App/App.xcodeproj, zależności przez Swift Package Manager)
  ios/App/LimeControlWidget/ rozszerzenie z widżetem na ekranie głównym (WidgetKit)
  android/                 projekt Gradle
  assets/                  źródła ikon, ekranu startowego i grafiki Google Play (SVG → PNG)
  scripts/sync-version.mjs wersja z package.json → projekty natywne
  store/                   dane demo, zrzuty ekranu, notatki dla recenzentów
  fastlane/                opisy do sklepów (PL/EN) i polecenia wysyłki
```

## Wymagania

- Node.js 22 lub nowszy i zależności projektu (`npm install` albo `bun install`).
- **iOS:** macOS z Xcode (sprawdzone na Xcode 27.2; Capacitor 8 wymaga co najmniej Xcode 26).
- **Android:** Android SDK z platformą 36 oraz **JDK 21** — z nowszym JDK Gradle zgłasza błąd
  „Unsupported class file major version”. Ustaw `JAVA_HOME` na JDK 21.
- Opcjonalnie: [fastlane](https://fastlane.tools) (wysyłka do sklepów), Python 3 z biblioteką Pillow
  (ikony), Playwright i Chrome (zrzuty ekranu, rendering grafik).

## Budowanie i uruchamianie

```bash
npm run build:mobile
```

Polecenie synchronizuje numer wersji, buduje paczkę do `dist-mobile/` i kopiuje ją do obu projektów
natywnych (`cap sync`). Uruchamiaj je po każdej zmianie w `src/`.

**iOS — symulator**

```bash
xcodebuild -project mobile/ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath mobile/build/ios build
```

```bash
xcrun simctl install booted mobile/build/ios/Build/Products/Debug-iphonesimulator/App.app
```

```bash
xcrun simctl launch booted eu.limecontrol.app
```

Wygodniej: `npx cap open ios` otwiera projekt w Xcode, gdzie wybierasz urządzenie i klikasz Run.

**Android — emulator lub telefon**

```bash
cd mobile/android && ./gradlew assembleDebug
```

```bash
adb install -r mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

Wersja `debug` pozwala łączyć się z serwerami testowymi przez `http://`. Wersja wydania na Androidzie
wymaga HTTPS; na iOS nieszyfrowane połączenie jest dozwolone tylko z adresami w sieci lokalnej.

## Wersja i numer builda

- **Wersja** widoczna w sklepach to `version` z `package.json`. `npm run build:mobile` przenosi ją
  do `MARKETING_VERSION` (iOS) i `versionName` (Android).
- **Numer builda** musi rosnąć przy każdej paczce wysyłanej do sklepu:
  - iOS: `CURRENT_PROJECT_VERSION` — w Xcode (cel App → General → Build) albo zmienna
    `LIMECONTROL_BUILD` w poleceniach fastlane,
  - Android: `./gradlew bundleRelease -PlimecontrolVersionCode=2` albo `LIMECONTROL_BUILD`.

## Ikony, ekran startowy i grafiki sklepów

Źródłami są pliki SVG w `mobile/assets/`. Po ich zmianie:

```bash
node mobile/assets/render.mjs
```

```bash
python3 mobile/assets/generate.py
```

Pierwsze polecenie renderuje SVG do PNG (wymaga Playwrighta; ścieżkę do niego podasz opcją
`--playwright`). Drugie generuje ikony i ekrany startowe iOS oraz Androida, a także ikonę 512 px
i grafikę główną 1024×500 do wizytówki w Google Play.

## Instancja demonstracyjna dla recenzentów

Aplikacja nie ma własnych kont, więc recenzenci App Store i Google Play potrzebują **publicznie
dostępnego serwera demonstracyjnego**: instalacji LimeSurvey z HTTPS, włączonym interfejsem JSON-RPC
i osobnym kontem tylko do tego celu. Serwer musi działać także po publikacji — każda aktualizacja
jest sprawdzana ponownie.

Dane demonstracyjne (pięć ankiet z szablonów, fikcyjne odpowiedzi i uczestnicy `@example.com`):

```bash
LS_URL=https://demo.example.com LS_USER=recenzent LS_PASSWORD='…' node mobile/store/seed-demo.mjs --lang en --reset
```

> ⚠️ `--reset` **usuwa wszystkie ankiety** na wskazanej instancji. Używaj wyłącznie na instancji
> przeznaczonej na demo.

Recenzent może zmienić lub usunąć dane, dlatego warto odtwarzać je cyklicznie (np. zadaniem cron).
Gotowy tekst dla recenzentów jest w [`store/review-notes.md`](store/review-notes.md).

## Zrzuty ekranu

```bash
SHOTS_PL_ENDPOINT='https://demo-pl.example.com/index.php/admin/remotecontrol' SHOTS_EN_ENDPOINT='https://demo-en.example.com/index.php/admin/remotecontrol' LS_USER=recenzent LS_PASSWORD='…' node mobile/store/screenshots.mjs
```

Skrypt otwiera paczkę `dist-mobile/` w Chrome w rozmiarach wymaganych przez sklepy i zapisuje
zrzuty w układzie fastlane — po polsku, angielsku i niemiecku (niemieckie domyślnie z instancji
angielskiej, bo szablony ankiet są tylko PL/EN; `SHOTS_DE_ENDPOINT` zmienia ten wybór):

| Sklep | Urządzenie | Rozmiar | Katalog |
|---|---|---|---|
| App Store | iPhone 6,9″ | 1320×2868 | `fastlane/screenshots/<pl\|en-US\|de-DE>/` |
| App Store | iPad 13″ | 2064×2752 | `fastlane/screenshots/<pl\|en-US\|de-DE>/` |
| Google Play | telefon | 1080×1920 | `fastlane/metadata/android/<pl-PL\|en-US\|de-DE>/images/phoneScreenshots/` |
| Google Play | tablet 7″ | 1920×1080 | `…/images/sevenInchScreenshots/` |
| Google Play | tablet 10″ | 2560×1440 | `…/images/tenInchScreenshots/` |

Adres instancji jest na zrzutach zastępowany adresem przykładowym. Zrzuty nie są przechowywane
w repozytorium (`.gitignore`) — odtworzysz je tym poleceniem. Tytuły ankiet po polsku i po angielsku
wymagają dwóch instancji albo jednej, zasilanej i fotografowanej po kolei: `seed-demo.mjs --lang pl`
i `screenshots.mjs --lang pl`, a potem to samo z `--lang en`. Opcja `--only` ogranicza przebieg do
wybranych urządzeń (np. `--only ios-phone,ios-tablet`).

## Podpis wydania

**iOS.** Projekt używa podpisu automatycznego. Zespół (Team) wybierasz w Xcode (cel App → Signing
& Capabilities) albo podajesz w zmiennej `APPLE_TEAM_ID` dla fastlane. Identyfikatora zespołu nie
trzeba zapisywać w repozytorium. Wybierz ten sam zespół w celu `LimeControlWidget`. Podpis automatyczny
(w fastlane z `-allowProvisioningUpdates`) rejestruje identyfikator `eu.limecontrol.app.widget` i grupę
aplikacji `group.eu.limecontrol.app`; gdyby się nie udało, dodaj grupę w Apple Developer →
Identifiers → App Groups i przypisz ją obu identyfikatorom.

**Android.** Wygeneruj klucz wysyłania (upload key) i zachowaj jego kopię zapasową — bez niego nie
wyślesz aktualizacji:

```bash
keytool -genkeypair -v -keystore ~/klucze/limecontrol-upload.jks -alias limecontrol-upload -keyalg RSA -keysize 2048 -validity 10000
```

Następnie utwórz `mobile/android/keystore.properties` (plik jest w `.gitignore`):

```properties
storeFile=/pełna/ścieżka/do/limecontrol-upload.jks
storePassword=…
keyAlias=limecontrol-upload
keyPassword=…
```

Bez tego pliku `bundleRelease` buduje paczkę niepodpisaną, której Google Play nie przyjmie.
Właściwy klucz podpisu aplikacji przechowuje Google (Play App Signing).

## Wydanie w App Store

1. **Konto.** Członkostwo w Apple Developer Program. Dla dystrybucji w UE uzupełnij w App Store
   Connect status przedsiębiorcy (akt o usługach cyfrowych, DSA) — bez niego aplikacja nie będzie
   dostępna w krajach UE.
2. **Identyfikator.** W portalu deweloperskim zarejestruj App ID `eu.limecontrol.app`.
3. **Rekord aplikacji.** App Store Connect → Apps → New App: platforma iOS, nazwa `LimeControl`,
   Bundle ID jak wyżej. Jako język podstawowy wybierz angielski (USA) i dodaj polski — wizytówka
   w języku podstawowym trafia do wszystkich krajów bez własnego tłumaczenia.
4. **Klucz API.** Users and Access → Integrations → App Store Connect API. Rola *Admin* pozwala
   na automatyczny podpis; do samej wysyłki opisów wystarczy *App Manager*. Plik `.p8` trzymaj poza
   repozytorium.
5. **Opisy i zrzuty ekranu:**

   ```bash
   cd mobile && ASC_KEY_ID=… ASC_ISSUER_ID=… ASC_KEY_PATH=~/klucze/AuthKey.p8 fastlane ios metadata
   ```

6. **Build do TestFlight:**

   ```bash
   cd mobile && ASC_KEY_ID=… ASC_ISSUER_ID=… ASC_KEY_PATH=~/klucze/AuthKey.p8 APPLE_TEAM_ID=… LIMECONTROL_BUILD=1 fastlane ios beta
   ```

   Albo ręcznie: `npm run build:mobile`, potem w Xcode Product → Archive → Distribute App →
   App Store Connect.
7. **Formularze w App Store Connect** — patrz [odpowiedzi poniżej](#odpowiedzi-do-formularzy-sklepów):
   App Privacy, klasyfikacja wiekowa, cena (bezpłatna) i dostępność, App Review Information
   (konto demo i notatki z [`store/review-notes.md`](store/review-notes.md)).
8. **Test na prawdziwym urządzeniu** przez TestFlight, a potem **Submit for Review** — ręcznie.

## Wydanie w Google Play

1. **Konto.** Google Play Console z zakończoną weryfikacją tożsamości. Konto osobiste założone po
   13 listopada 2023 r. musi przed publikacją produkcyjną przeprowadzić test zamknięty (co najmniej
   12 testerów przez 14 dni) — aktualny wymóg pokazuje konsola. Konto firmowe wymaga numeru D-U-N-S.
2. **Aplikacja.** Create app: nazwa `LimeControl`, typ *App*, *Free*. Jako język domyślny wybierz
   angielski (USA) i dodaj tłumaczenie polskie.
3. **Podpis.** Przygotuj klucz wysyłania i `keystore.properties` ([Podpis wydania](#podpis-wydania)).
4. **Pierwsza paczka — ręcznie.** Interfejs API Google Play działa dopiero po ręcznym przesłaniu
   pierwszej paczki:

   ```bash
   npm run build:mobile && cd mobile/android && ./gradlew bundleRelease -PlimecontrolVersionCode=1
   ```

   Prześlij `mobile/android/app/build/outputs/bundle/release/app-release.aab` w konsoli: Testing →
   Internal testing → Create new release, i włącz Play App Signing.
5. **Konto usługi.** W Google Cloud utwórz konto usługi z kluczem JSON, włącz „Google Play Android
   Developer API” i zaproś konto w Play Console (Users and permissions). Plik JSON trzymaj poza
   repozytorium.
6. **Opisy, grafiki i zrzuty ekranu:**

   ```bash
   cd mobile && SUPPLY_JSON_KEY=~/klucze/play.json fastlane android metadata
   ```

7. **Kolejne paczki:**

   ```bash
   cd mobile && SUPPLY_JSON_KEY=~/klucze/play.json LIMECONTROL_BUILD=2 fastlane android internal
   ```

   Paczka trafia jako wersja robocza na ścieżkę testów wewnętrznych.
8. **Formularze „Zawartość aplikacji”** — patrz [odpowiedzi poniżej](#odpowiedzi-do-formularzy-sklepów).
9. **Test, promocja do produkcji i wysyłka do recenzji** — ręcznie w konsoli.

Polecenia fastlane niczego nie publikują użytkownikom i nie wysyłają aplikacji do recenzji.

## Odpowiedzi do formularzy sklepów

Propozycje wynikające z tego, jak działa aplikacja. Oświadczenia składa wydawca — przeczytaj
definicje w formularzu, zanim je potwierdzisz.

| Formularz | Odpowiedź | Uzasadnienie |
|---|---|---|
| App Store: App Privacy | **Data Collected** (tylko po połączeniu z serwerem limecontrol.eu): *Identifiers → User ID* (losowy klucz urządzenia) i *Other Data* (zadania harmonogramu: adres serwera LimeSurvey, nazwa użytkownika, zaszyfrowane hasło, numer ankiety); cel *App Functionality*, bez śledzenia. Czy dane są „Linked to You”, rozstrzyga wydawca — bezpieczniej zaznaczyć „tak”, bo zadania są przypisane do klucza urządzenia. | Brak kont, analityki i reklam. Bez połączenia z usługą aplikacja łączy się wyłącznie z serwerem podanym przez użytkownika. Formularz obejmuje funkcje opcjonalne, dlatego zadania na serwerze wydawcy trzeba zgłosić. Zmień odpowiedź przed wydaniem wersji z przyciskiem limecontrol.eu. Hasło w pęku kluczy (także kopia dla sprawdzania w tle), obraz z aparatu, ostatnia lista ankiet i liczby odpowiedzi nie opuszczają urządzenia, więc nie są „zbierane” w rozumieniu formularza. |
| Google Play: Data safety | Zbiera (opcjonalnie), nie udostępnia: *Personal info → User IDs* i *Other user-generated content*; cel *App functionality*; szyfrowanie w transmisji; usunięcie danych przez odłączenie serwera w aplikacji | Jak wyżej. Bez połączenia z usługą dane logowania trafiają tylko do serwera użytkownika, na jego żądanie. |
| Polityka prywatności | `https://limecontrol.eu/prywatnosc.html` · `https://limecontrol.eu/en/privacy.html` · `https://limecontrol.eu/de/datenschutz.html` | Link jest też w stopce aplikacji. Wersja 1.6 opisuje aparat, biometrię, zapamiętaną listę, przypomnienia (o terminach i o wysyłce) i sprawdzanie nowych odpowiedzi w tle. Wersja 1.7 — połączenie z serwerem limecontrol.eu i klucz urządzenia. Wersja 1.8 — widżet na ekranie głównym. |
| Szyfrowanie (App Store) | Brak własnej kryptografii | `ITSAppUsesNonExemptEncryption = false` w `Info.plist`; aplikacja używa wyłącznie HTTPS systemu. |
| Klasyfikacja wiekowa | Najniższa (wszystkie odpowiedzi „nie”) | Brak treści wrażliwych, czatu, treści użytkowników, hazardu i przeglądarki. |
| Grupa docelowa (Google Play) | 18 lat i więcej | Narzędzie zawodowe; nie jest kierowane do dzieci. |
| Reklamy | Nie | — |
| Zakupy w aplikacji | Nie | Aplikacja jest bezpłatna; nie sprzedaje i nie odblokowuje niczego. |
| Dostęp do aplikacji / konto demo | Wymaga logowania — podaj dane instancji demonstracyjnej | Tekst: [`store/review-notes.md`](store/review-notes.md). |
| Kategoria | Biznes (dodatkowa: Produktywność) | — |
| Uprawnienia (Android) | `INTERNET`, `CAMERA`, `USE_BIOMETRIC`, `POST_NOTIFICATIONS` (oraz dołączane przez biblioteki `USE_FINGERPRINT`, `ACCESS_NETWORK_STATE`, `RECEIVE_BOOT_COMPLETED` i `WAKE_LOCK`) | Aparat tylko do skanowania kodu QR na żądanie (`android.hardware.camera` nie jest wymagany), biometria tylko do odblokowania zapisanego hasła, powiadomienia tylko dla włączonych przypomnień i sprawdzania w tle (`RECEIVE_BOOT_COMPLETED` przywraca je po restarcie telefonu; WorkManager używa też `WAKE_LOCK` i `ACCESS_NETWORK_STATE`, a dołączane przez niego `FOREGROUND_SERVICE` jest usunięte w `AndroidManifest.xml`). Brak dostępu do lokalizacji, kontaktów i plików. |
| Uprawnienia (iOS) | `NSCameraUsageDescription`, `NSFaceIDUsageDescription`; tryb tła `fetch` z `BGTaskSchedulerPermittedIdentifiers` | Tryb tła tylko dla sprawdzania nowych odpowiedzi, które użytkownik włącza osobno dla profilu. Grupa aplikacji `group.eu.limecontrol.app` tylko do wymiany danych z własnym widżetem. Teksty po polsku, angielsku i niemiecku w `App/<język>.lproj/InfoPlist.strings`. |

## Zasady sklepów uwzględnione w aplikacji

- **Znak towarowy.** Nazwa, podtytuł i słowa kluczowe nie zawierają słowa „LimeSurvey”. Opis używa
  go wyłącznie do wskazania zgodności i kończy się notą o niezależności od LimeSurvey GmbH; ta sama
  nota jest w stopce aplikacji.
- **Płatności.** Link „Postaw mi kawę” jest w aplikacji mobilnej ukryty, a karta StrefaAnkiet
  prowadzi do dokumentacji, nie do oferty — sklepy nie dopuszczają zewnętrznych płatności.
- **Prywatność.** Link do polityki prywatności w stopce, manifest prywatności iOS
  (`PrivacyInfo.xcprivacy` w aplikacji i w rozszerzeniu widżetu), brak kopii zapasowej danych aplikacji w chmurze na Androidzie.
- **Bezpieczeństwo.** Hasło do serwera jest zapisywane tylko na wyraźne życzenie, w pęku kluczy
  systemu i za biometrią — wyjątkiem jest sprawdzanie w tle, które wymaga osobnej zgody, zapisuje hasło
  bez biometrii (tylko na tym urządzeniu) i wstrzymuje się po jego odrzuceniu. Wydanie na Androida
  blokuje nieszyfrowane połączenia.
- **Opisy.** Opis w App Store nie wspomina o innych platformach.

## Stan weryfikacji

Sprawdzone lokalnie: uruchomienie i główne ścieżki w symulatorze iOS (iPhone, iOS 27.2) oraz
w emulatorze Androida 16 — połączenie z serwerem, lista i szczegóły ankiet, udostępnianie, eksport
CSV, import z biblioteki szablonów, przycisk „Wstecz”, motyw jasny i ciemny zgodny z systemem.
Konfiguracja `Release` kompiluje się na obu platformach (iOS bez podpisu, Android jako niepodpisany
plik AAB).

Wersja 1.2 (25 listopada 2026 r.): link `limecontrol://open?…` otwiera aplikację z wypełnionym
formularzem w symulatorze iPada (iOS) i w emulatorze tabletu z Androidem 16; na obu widać układ
tabletowy (lista i formularz obok siebie) i przycisk „Skanuj kod QR”. W przeglądarce sprawdzono kod QR
profilu i interfejs po niemiecku.

Sprawdzanie w tle (1 grudnia 2026 r.), z testowym serwerem RPC: w symulatorze iPhone'a i w emulatorze
Androida 16 — zgoda z hasłem odrzuconym przed zapisem, punkt odniesienia przy włączeniu, powiadomienie
„+N odpowiedzi” z natywnego sprawdzenia (na Androidzie z Workera przy zamkniętej aplikacji), otwarcie
ankiety z powiadomienia, wstrzymanie po odrzuceniu hasła i wyłączenie z usunięciem hasła.

Widżet na ekranie głównym (1 grudnia 2026 r.), z testowym serwerem RPC: w symulatorze iPhone'a
(rozmiar mały i średni) i w emulatorze Androida 16 — przypinanie dwóch ankiet, dane w widżecie, nowe
liczby po odświeżeniu listy w aplikacji, na Androidzie także z Workera sprawdzania w tle przy
zatrzymanej aplikacji, otwarcie właściwej ankiety po dotknięciu wiersza.

Jeszcze niesprawdzone:

- **Widżet z podpisem wydania** (grupa aplikacji na fizycznym iPhonie) i wygląd widżetu w trybie
  ciemnym oraz przyciemnionym/przezroczystym (iOS 18+).

- **Sprawdzanie w tle uruchamiane przez system** na fizycznym telefonie (symulator iOS nie uruchamia
  `BGAppRefreshTask`, a terminy WorkManagera zależą od trybu oszczędzania energii producenta).

- **Wersja 1.2 na fizycznych urządzeniach:** skanowanie kodu QR aparatem i zapis hasła w pęku kluczy
  z Face ID, Touch ID lub odciskiem palca. Symulator i emulator nie mają skonfigurowanej biometrii,
  więc pole „Zapamiętaj hasło na tym urządzeniu” jest w nich ukryte.
- **Android z aktualnym WebView.** Emulator ma WebView 133, w którym Capacitor zostawia odstęp na
  paski systemu. Urządzenia z WebView 140 lub nowszym (czyli większość telefonów) rysują treść pod
  paskami systemu i korzystają z tych samych reguł CSS (`env(safe-area-inset-*)`) co iOS, gdzie
  zostały sprawdzone. Przed publikacją obejrzyj aplikację na fizycznym telefonie z Androidem.
- **To, co wymaga kont wydawcy:** podpisane buildy, test na fizycznych urządzeniach, polecenia
  fastlane na prawdziwych kontach (sprawdzono ich składnię, komunikaty o brakujących danych oraz
  zgodność nazw opcji, plików i rozmiarów zrzutów z fastlane 2.238) i sama recenzja w sklepach.
