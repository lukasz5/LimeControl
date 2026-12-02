# LimeControl mobile app (iOS and Android)

🇵🇱 [Wersja polska](README.md)

The same app as in the browser, embedded in a native [Capacitor 8](https://capacitorjs.com) shell
and prepared for the App Store and Google Play. This document covers building, signing and
releasing — step by step, including suggested answers to both stores' forms.

- App identifier (Bundle ID / package name): `eu.limecontrol.app`
- iOS 15 or later, iPhone and iPad · Android 8.0 (API 26) or later, target API 36
- Languages: Polish, English and German (interface, store listings, screenshots)
- Roadmap: [ROADMAP.en.md](ROADMAP.en.md)

## How it differs from the browser version

| | Browser / PWA | Mobile app |
|---|---|---|
| Account | Google account (hosted service) or access key (self-hosted) | none — no registration, no sign-in |
| Server profiles | in the cloud or in the browser | on the device only (native app storage), without passwords |
| Server password | only in the tab's memory (optional) | optionally in the system keychain, unlocked with biometrics; a separate copy without biometrics only for background checks the user turned on |
| Adding a server | form; profile QR code for the app | form or QR code scan, `limecontrol://` link |
| Offline survey list | — | last downloaded list (titles, status, dates) |
| Connection to the survey server | direct (needs CORS) or through the relay | direct through the native networking layer — no CORS, no relay |
| Scheduler | LimeControl server | after connecting to the limecontrol.eu server (one button, no account) or your own LimeControl server (optional) |
| Export and sharing | file download | system share sheet |
| Light / dark theme | switch in the header | follows the system until you pick one |

## Password, QR codes and links

- **Password in the keychain** (`src/services/secureCredentials.ts`, the `@capgo/capacitor-native-biometric`
  plugin). The option appears only on devices with strong biometrics (Face ID, Touch ID, a class 3
  fingerprint). The entry uses the `BIOMETRY_ANY` access control — every read needs a confirmation,
  enrolling a new fingerprint keeps it, turning off the screen lock removes it. The profile only keeps
  the `biometricPassword` flag. A password the server rejects is removed automatically.
- **Profile QR code.** The browser version shows a code with the link
  `limecontrol://open?server=<RPC endpoint>&user=<user name>&name=<name>[&plugin=<plugin>][&sid=<survey>]`.
  The link never holds the password, and a `password` parameter is ignored. With `sid` the app opens
  that survey after connecting.
- **Scanner** (`@capacitor/barcode-scanner`, the ZXing library — no Google Play services). It also
  accepts a plain server address. Needs Android 8.0 (API 26).
- **The `limecontrol://` scheme** is registered in `Info.plist` (`CFBundleURLTypes`) and in
  `AndroidManifest.xml` (an intent filter with the `open` host). Universal Links / App Links
  (`https://limecontrol.eu/…` addresses) need the Apple team ID and the Google Play signing key
  fingerprint — that is the next step.

## Deadline reminders

- **Turning them on:** the "Deadline reminders" button on the survey list (mobile app only). The first
  time, the system asks for permission to show notifications; if it is refused, the feature stays off.
- **What and when** (`src/services/surveyReminders.ts`, the `@capacitor/local-notifications` plugin):
  a day before `expires` and at `startdate` of active surveys, the 20 nearest per instance at most (iOS
  keeps up to 64 scheduled notifications per app). LimeSurvey 7 dates are UTC, older versions use the
  device time.
- **Refreshing:** an instance's reminders are rescheduled every time its survey list is downloaded;
  deleting the profile or turning the feature off cancels the scheduled notifications.
- **Tapping** a notification opens the survey through the same `limecontrol://open?…&sid=…` link as the
  QR code.
- **Follow-up reminder:** when a survey's participant list loads, the app counts invited people who have
  not responded (and still can), and schedules a notification 3 days after the last invitation or
  reminder sent to them — unless the survey expires first. The notification gives only the number of
  people, no names or addresses, and opens the participant list
  (`limecontrol://open?…&sid=…&view=participants`). It is counted from the loaded page of the list (up to
  100 people) and rescheduled after every load and every send. It never sends anything by itself.
- **Android:** no `SCHEDULE_EXACT_ALARM` (removed in `AndroidManifest.xml`), so the system may deliver a
  notification a few minutes late. Status bar icon: `res/drawable/ic_stat_limecontrol.xml`.

## New responses in the background

- **Turning it on:** the "New responses in the background" button on the survey list, per profile (mobile
  app only, direct connection). The consent sheet says what happens to the password; the app checks the
  password against the server before saving it and records the current response counts right away, so
  the first notification only covers responses that arrive later.
- **Password:** the background task runs without the user, so it cannot ask for Face ID or a
  fingerprint. On iOS the password goes into the keychain (service `eu.limecontrol.app/background`,
  `AfterFirstUnlockThisDeviceOnly` access — no iCloud copy and no other device); on Android it is
  encrypted with an AES key from the Android Keystore. Turning the feature off or deleting the profile
  removes the entry. If the server rejects the password, checks pause (so the account is not locked
  out) until the user turns them on again; the survey list then shows a warning.
- **What and when** (`src/services/backgroundCheck.ts`, natively `App/BackgroundCheck.swift` plus
  `BackgroundCheckStore.java` and `BackgroundCheckWorker.java`): `get_session_key`, `get_summary(…,
  "completed_responses")` for up to 20 active, unexpired surveys and `release_session_key`. An increase
  produces one notification per profile ("+15 responses in 2 surveys: …") that replaces the previous one.
  Tapping it opens the survey (or the profile when several surveys changed). The survey list is updated
  every time the app downloads it.
- **The system picks the time:** iOS `BGTaskScheduler` (`BGAppRefreshTask` `eu.limecontrol.app.responses`,
  every 3 hours at the earliest), Android WorkManager (every 3 hours, with a network, the first check
  after 3 hours). Notifications can be late or never arrive, e.g. in power saving mode or when the app is
  rarely opened — the consent sheet says so.
- **Testing (debug builds only):** the iOS simulator never runs background tasks. With the app in the
  foreground:
  `xcrun lldb -p <PID> --batch -o 'expr -l objc -- (void)[(Class)NSClassFromString(@"LCBackgroundCheckDebug") performSelector:@selector(runNow)]' -o 'process detach'`.
  WorkManager will not force periodic work before it is due, so on Android:
  `adb shell am broadcast -n eu.limecontrol.app/.BackgroundCheckDebugReceiver` (runs the same Worker).

## Home screen widget

- **Pinning:** the "On the widget" button in survey details (mobile app only), up to 4 surveys from
  any profiles. The LimeControl widget is added like any other: long-press the home screen → widgets →
  LimeControl. iOS: small (first survey) and medium (up to 4); Android: 4 × 2, resizable.
- **What it shows:** the title, complete and incomplete response counts, the state ("until 31 Dec",
  "ended", "inactive") and the time of the last update. Tapping a row opens the survey through the
  `limecontrol://open?…&sid=…` link.
- **Where the data comes from** (`src/services/homeWidget.ts`): the widget never connects to the server
  and does not know the password. The app writes the counts — when the survey list downloads
  (`get_summary` for pinned surveys) and when survey details open — and so do background checks for
  new responses, if turned on (complete responses). The widget texts follow the app language; before
  the app's first launch, the system language.
- **iOS:** the `LimeControlWidget` extension (WidgetKit, SwiftUI, `mobile/ios/App/LimeControlWidget/`,
  identifier `eu.limecontrol.app.widget`). The app and the widget share the UserDefaults of the
  `group.eu.limecontrol.app` app group (`App/HomeWidget.swift`, entitlements in `App.entitlements` and
  `LimeControlWidget.entitlements`). The widget version must equal the app version —
  `scripts/sync-version.mjs` sets both.
- **Android:** `LimeControlWidgetProvider` (a classic AppWidget with RemoteViews, without Kotlin or
  Compose — instead of the Glance in the plan), data in `HomeWidgetStore` (the app's SharedPreferences).

The mobile bundle is built with `VITE_PLATFORM=native` — without Firebase, without a service worker
and without fonts loaded from the internet.

## LimeControl server (optional)

The app works without a server. A LimeControl server adds the scheduler (jobs that run while the phone
is off) and the relay. **Instances → Server** and the **Schedule** tab offer two ways:

- **Connect to the limecontrol.eu server** — one button, no account, nothing to install. The app asks
  `https://app.limecontrol.eu` for an anonymous device key (`POST /api/devices`), stores it and is signed
  in straight away. The server keeps only the key's SHA-256 hash and when it was created and last used
  (`server/devices.ts`); scheduled jobs belong to the device (`ownerUid = device:<id>`). **Disconnect
  server** calls `DELETE /api/devices/current`, which deletes the key and the device's jobs. A key unused
  for 180 days and without jobs expires on its own. When the key stops working, the sign-in screen shows
  a **Reconnect** button instead of the key field.
- **Your own LimeControl server** — the address of a self-hosted installation (`local` mode), then its
  access key.

Entering the address of a server that issues device keys in the own-server field works the same as the
button. The hosted server issues keys only with `AUTH_MODE=firebase` and `DEVICE_KEYS=1` (set in
`deploy/compose.yaml`); otherwise the app says the limecontrol.eu server does not accept connections yet.
Registration is limited to 5 keys per IP address per hour and 50,000 devices. Connecting to the hosted
server changes the answers in the store privacy forms (see
[Suggested answers to the store forms](#suggested-answers-to-the-store-forms)).

## Directory layout

```
capacitor.config.ts        Capacitor configuration (in the repository root)
mobile/
  ios/                     Xcode project (App/App.xcodeproj, dependencies via Swift Package Manager)
  ios/App/LimeControlWidget/ home screen widget extension (WidgetKit)
  android/                 Gradle project
  assets/                  sources of icons, splash screen and the Google Play graphic (SVG → PNG)
  scripts/sync-version.mjs version from package.json → native projects
  store/                   demo data, screenshots, notes for reviewers
  fastlane/                store listings (PL/EN) and upload commands
```

## Requirements

- Node.js 22 or later and the project dependencies (`npm install` or `bun install`).
- **iOS:** macOS with Xcode (verified on Xcode 27.2; Capacitor 8 needs at least Xcode 26).
- **Android:** Android SDK with platform 36 and **JDK 21** — with a newer JDK Gradle fails with
  “Unsupported class file major version”. Point `JAVA_HOME` at JDK 21.
- Optional: [fastlane](https://fastlane.tools) (store uploads), Python 3 with Pillow (icons),
  Playwright and Chrome (screenshots, rendering graphics).

## Building and running

```bash
npm run build:mobile
```

The command syncs the version number, builds the bundle into `dist-mobile/` and copies it into both
native projects (`cap sync`). Run it after every change in `src/`.

**iOS — simulator**

```bash
xcodebuild -project mobile/ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath mobile/build/ios build
```

```bash
xcrun simctl install booted mobile/build/ios/Build/Products/Debug-iphonesimulator/App.app
```

```bash
xcrun simctl launch booted eu.limecontrol.app
```

More convenient: `npx cap open ios` opens the project in Xcode, where you pick a device and press Run.

**Android — emulator or phone**

```bash
cd mobile/android && ./gradlew assembleDebug
```

```bash
adb install -r mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

The `debug` build may connect to test servers over `http://`. The Android release build requires
HTTPS; on iOS an unencrypted connection is allowed only to addresses on the local network.

## Version and build number

- The **version** shown in the stores is `version` from `package.json`. `npm run build:mobile`
  copies it to `MARKETING_VERSION` (iOS) and `versionName` (Android).
- The **build number** must grow with every package sent to a store:
  - iOS: `CURRENT_PROJECT_VERSION` — in Xcode (target App → General → Build) or the
    `LIMECONTROL_BUILD` variable in the fastlane commands,
  - Android: `./gradlew bundleRelease -PlimecontrolVersionCode=2` or `LIMECONTROL_BUILD`.

## Icons, splash screen and store graphics

The sources are the SVG files in `mobile/assets/`. After changing them:

```bash
node mobile/assets/render.mjs
```

```bash
python3 mobile/assets/generate.py
```

The first command renders SVG to PNG (needs Playwright; pass its path with `--playwright`). The
second one generates the iOS and Android icons and splash screens, plus the 512 px icon and the
1024×500 feature graphic for the Google Play listing.

## Demo instance for reviewers

The app has no accounts of its own, so App Store and Google Play reviewers need a **publicly
reachable demo server**: a LimeSurvey installation with HTTPS, the JSON-RPC interface enabled and
an account used for this purpose only. The server has to stay online after publication too — every
update is reviewed again.

Demo data (five surveys from the templates, fictitious responses and `@example.com` participants):

```bash
LS_URL=https://demo.example.com LS_USER=reviewer LS_PASSWORD='…' node mobile/store/seed-demo.mjs --lang en --reset
```

> ⚠️ `--reset` **deletes every survey** on that instance. Use it only on an instance dedicated to
> the demo.

A reviewer may change or delete the data, so it is worth restoring it periodically (for example
with a cron job). Ready-to-paste text for reviewers is in [`store/review-notes.md`](store/review-notes.md).

## Screenshots

```bash
SHOTS_PL_ENDPOINT='https://demo-pl.example.com/index.php/admin/remotecontrol' SHOTS_EN_ENDPOINT='https://demo-en.example.com/index.php/admin/remotecontrol' LS_USER=reviewer LS_PASSWORD='…' node mobile/store/screenshots.mjs
```

The script opens the `dist-mobile/` bundle in Chrome at the sizes the stores require and saves the
screenshots in the fastlane layout — in Polish, English and German (German ones come from the
English instance by default, because survey templates exist only in Polish and English;
`SHOTS_DE_ENDPOINT` overrides that):

| Store | Device | Size | Directory |
|---|---|---|---|
| App Store | iPhone 6.9″ | 1320×2868 | `fastlane/screenshots/<pl\|en-US\|de-DE>/` |
| App Store | iPad 13″ | 2064×2752 | `fastlane/screenshots/<pl\|en-US\|de-DE>/` |
| Google Play | phone | 1080×1920 | `fastlane/metadata/android/<pl-PL\|en-US\|de-DE>/images/phoneScreenshots/` |
| Google Play | 7″ tablet | 1920×1080 | `…/images/sevenInchScreenshots/` |
| Google Play | 10″ tablet | 2560×1440 | `…/images/tenInchScreenshots/` |

The instance address is replaced with an example address in the screenshots. Screenshots are not
kept in the repository (`.gitignore`) — recreate them with this command. Survey titles in Polish
and in English need two instances, or one that is seeded and captured in turn:
`seed-demo.mjs --lang pl` and `screenshots.mjs --lang pl`, then the same with `--lang en`. The
`--only` option limits a run to chosen devices (for example `--only ios-phone,ios-tablet`).

## Release signing

**iOS.** The project uses automatic signing. Pick the Team in Xcode (target App → Signing &
Capabilities) or pass it to fastlane in `APPLE_TEAM_ID`. The team identifier does not have to be
stored in the repository. Pick the same team for the `LimeControlWidget` target. Automatic signing (in
fastlane with `-allowProvisioningUpdates`) registers the `eu.limecontrol.app.widget` identifier and the
`group.eu.limecontrol.app` app group; if that fails, add the group under Apple Developer →
Identifiers → App Groups and assign it to both identifiers.

**Android.** Generate an upload key and keep a backup of it — without it you cannot ship updates:

```bash
keytool -genkeypair -v -keystore ~/keys/limecontrol-upload.jks -alias limecontrol-upload -keyalg RSA -keysize 2048 -validity 10000
```

Then create `mobile/android/keystore.properties` (the file is in `.gitignore`):

```properties
storeFile=/full/path/to/limecontrol-upload.jks
storePassword=…
keyAlias=limecontrol-upload
keyPassword=…
```

Without this file `bundleRelease` builds an unsigned package, which Google Play rejects. The actual
app signing key is held by Google (Play App Signing).

## Releasing on the App Store

1. **Account.** Apple Developer Program membership. For distribution in the EU, fill in the trader
   status in App Store Connect (Digital Services Act) — without it the app is not available in EU
   countries.
2. **Identifier.** Register the App ID `eu.limecontrol.app` in the developer portal.
3. **App record.** App Store Connect → Apps → New App: platform iOS, name `LimeControl`, Bundle ID
   as above. Choose English (U.S.) as the primary language and add Polish — the primary-language
   listing is shown in every country without its own translation.
4. **API key.** Users and Access → Integrations → App Store Connect API. The *Admin* role allows
   automatic signing; *App Manager* is enough for uploading listings. Keep the `.p8` file outside
   the repository.
5. **Listings and screenshots:**

   ```bash
   cd mobile && ASC_KEY_ID=… ASC_ISSUER_ID=… ASC_KEY_PATH=~/keys/AuthKey.p8 fastlane ios metadata
   ```

6. **Build to TestFlight:**

   ```bash
   cd mobile && ASC_KEY_ID=… ASC_ISSUER_ID=… ASC_KEY_PATH=~/keys/AuthKey.p8 APPLE_TEAM_ID=… LIMECONTROL_BUILD=1 fastlane ios beta
   ```

   Or by hand: `npm run build:mobile`, then in Xcode Product → Archive → Distribute App →
   App Store Connect.
7. **Forms in App Store Connect** — see the [answers below](#suggested-answers-to-the-store-forms):
   App Privacy, age rating, price (free) and availability, App Review Information (demo account and
   the notes from [`store/review-notes.md`](store/review-notes.md)).
8. **Test on a real device** through TestFlight, then **Submit for Review** — by hand.

## Releasing on Google Play

1. **Account.** Google Play Console with identity verification completed. A personal account
   created after 13 November 2023 has to run a closed test (at least 12 testers for 14 days) before
   production access — the console shows the current requirement. An organisation account needs a
   D-U-N-S number.
2. **App.** Create app: name `LimeControl`, type *App*, *Free*. Choose English (U.S.) as the default
   language and add the Polish translation.
3. **Signing.** Prepare the upload key and `keystore.properties` ([Release signing](#release-signing)).
4. **First package — by hand.** The Google Play API works only after the first package has been
   uploaded manually:

   ```bash
   npm run build:mobile && cd mobile/android && ./gradlew bundleRelease -PlimecontrolVersionCode=1
   ```

   Upload `mobile/android/app/build/outputs/bundle/release/app-release.aab` in the console: Testing →
   Internal testing → Create new release, and enable Play App Signing.
5. **Service account.** In Google Cloud create a service account with a JSON key, enable the
   “Google Play Android Developer API” and invite the account in Play Console (Users and
   permissions). Keep the JSON file outside the repository.
6. **Listings, graphics and screenshots:**

   ```bash
   cd mobile && SUPPLY_JSON_KEY=~/keys/play.json fastlane android metadata
   ```

7. **Later packages:**

   ```bash
   cd mobile && SUPPLY_JSON_KEY=~/keys/play.json LIMECONTROL_BUILD=2 fastlane android internal
   ```

   The package lands as a draft on the internal testing track.
8. **“App content” forms** — see the [answers below](#suggested-answers-to-the-store-forms).
9. **Testing, promotion to production and sending for review** — by hand in the console.

The fastlane commands never publish anything to users and never send the app for review.

## Suggested answers to the store forms

Suggestions that follow from how the app works. The declarations are made by the publisher — read
the definitions in each form before confirming them.

| Form | Answer | Why |
|---|---|---|
| App Store: App Privacy | **Data Collected** (only after connecting to the limecontrol.eu server): *Identifiers → User ID* (the random device key) and *Other Data* (scheduled jobs: LimeSurvey server address, user name, encrypted password, survey ID); purpose *App Functionality*, no tracking. Whether the data is “Linked to You” is the publisher's call — “yes” is the safer answer, as jobs are tied to the device key. | No accounts, analytics or ads. Without the hosted server the app connects only to the server the user enters. The form covers optional features, so jobs on the publisher's server must be declared. Change the answer before releasing a version with the limecontrol.eu button. The keychain password (including the copy for background checks), the camera image, the last survey list and the response counts never leave the device, so they are not “collected” as the form defines it. |
| Google Play: Data safety | Collects (optional), shares nothing: *Personal info → User IDs* and *Other user-generated content*; purpose *App functionality*; encrypted in transit; data deleted by disconnecting the server in the app | As above. Without the hosted server, sign-in details go only to the user's own server, at the user's request. |
| Privacy policy | `https://limecontrol.eu/en/privacy.html` · `https://limecontrol.eu/prywatnosc.html` · `https://limecontrol.eu/de/datenschutz.html` | The link is also in the app footer. Version 1.6 covers the camera, biometrics, the saved list, reminders (deadlines and follow-ups) and background checks for new responses. Version 1.7 — connecting to the limecontrol.eu server and the device key. Version 1.8 — the home screen widget. |
| Encryption (App Store) | No proprietary cryptography | `ITSAppUsesNonExemptEncryption = false` in `Info.plist`; the app only uses the system's HTTPS. |
| Age rating | Lowest (every answer “no”) | No sensitive content, chat, user-generated content, gambling or web browser. |
| Target audience (Google Play) | 18 and over | A professional tool; not directed at children. |
| Ads | No | — |
| In-app purchases | No | The app is free; it sells and unlocks nothing. |
| App access / demo account | Sign-in required — provide the demo instance details | Text: [`store/review-notes.md`](store/review-notes.md). |
| Category | Business (secondary: Productivity) | — |
| Permissions (Android) | `INTERNET`, `CAMERA`, `USE_BIOMETRIC`, `POST_NOTIFICATIONS` (plus `USE_FINGERPRINT`, `ACCESS_NETWORK_STATE`, `RECEIVE_BOOT_COMPLETED` and `WAKE_LOCK` added by libraries) | The camera only scans a QR code on request (`android.hardware.camera` is not required); biometrics only unlock a saved password; notifications only for reminders and background checks the user turned on (`RECEIVE_BOOT_COMPLETED` restores them after a reboot; WorkManager also uses `WAKE_LOCK` and `ACCESS_NETWORK_STATE`, and the `FOREGROUND_SERVICE` it adds is removed in `AndroidManifest.xml`). No access to location, contacts or files. |
| Permissions (iOS) | `NSCameraUsageDescription`, `NSFaceIDUsageDescription`; the `fetch` background mode with `BGTaskSchedulerPermittedIdentifiers` | The background mode is only for new-response checks, which the user turns on per profile. The `group.eu.limecontrol.app` app group only exchanges data with the app's own widget. Texts in Polish, English and German in `App/<language>.lproj/InfoPlist.strings`. |

## Store rules reflected in the app

- **Trademark.** The name, subtitle and keywords do not contain the word “LimeSurvey”. The
  description uses it only to state compatibility and ends with a note about independence from
  LimeSurvey GmbH; the same note is in the app footer.
- **Payments.** The “Buy me a coffee” link is hidden in the mobile app and the StrefaAnkiet card
  leads to the documentation, not to an offer — the stores do not allow external payments.
- **Privacy.** A privacy policy link in the footer, the iOS privacy manifest
  (`PrivacyInfo.xcprivacy` in the app and in the widget extension), no cloud backup of app data on Android.
- **Security.** The server password is stored only on explicit request, in the system keychain and
  behind biometrics — except for background checks, which need separate consent, store the password
  without biometrics (on this device only) and pause when it is rejected. The Android release build
  blocks unencrypted connections.
- **Listings.** The App Store description does not mention other platforms.

## Verification status

Verified locally: launch and the main paths in the iOS simulator (iPhone, iOS 27.2) and in an
Android 16 emulator — connecting to a server, survey list and details, sharing, CSV export, import
from the template library, the Back button, light and dark appearance following the system. The
`Release` configuration compiles on both platforms (iOS without signing, Android as an unsigned AAB).

Version 1.2 (25 November 2026): a `limecontrol://open?…` link opens the app with the form filled in,
in the iPad simulator (iOS) and in an Android 16 tablet emulator; both show the tablet layout (list
and form side by side) and the "Scan QR code" button. The profile QR code and the German interface
were checked in the browser.

Background checks (1 December 2026), against a test RPC server: in the iPhone simulator and in an
Android 16 emulator — consent with a wrong password rejected before saving, the baseline taken when
turning it on, the "+N responses" notification from the native check (on Android from the Worker with
the app closed), opening the survey from the notification, pausing after a rejected password, and
turning it off with the password removed.

Home screen widget (1 December 2026), against a test RPC server: in the iPhone simulator (small and
medium) and in an Android 16 emulator — pinning two surveys, the data in the widget, new counts after
refreshing the list in the app, on Android also from the background check Worker with the app stopped,
and opening the right survey when a row is tapped.

Not verified yet:

- **The widget with release signing** (the app group on a physical iPhone) and how the widget looks
  in dark and tinted/clear modes (iOS 18+).

- **System-scheduled background checks** on a physical phone (the iOS simulator never runs
  `BGAppRefreshTask`, and WorkManager timing depends on the vendor's power saving).

- **Version 1.2 on physical devices:** scanning a QR code with the camera and keeping the password
  in the keychain with Face ID, Touch ID or a fingerprint. The simulator and the emulator have no
  biometrics set up, so the "Remember the password on this device" option is hidden there.
- **Android with a current WebView.** The emulator ships WebView 133, where Capacitor leaves room
  for the system bars. Devices with WebView 140 or later (most phones) draw the content under the
  system bars and use the same CSS rules (`env(safe-area-inset-*)`) as iOS, where they were
  verified. Look at the app on a physical Android phone before publishing.
- **Whatever needs the publisher's accounts:** signed builds, testing on physical devices, the
  fastlane commands against real accounts (their syntax, the missing-credential messages and the
  option names, file names and screenshot sizes were checked against fastlane 2.238) and the store
  review itself.
