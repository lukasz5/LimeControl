# Changelog

All notable changes to LimeControl are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).
The survey themes and the survey templates carry their own version numbers, noted below.

## Unreleased

### Added

**Mobile app (iOS and Android)**
- Deadline reminders: an optional switch on the survey list schedules local notifications a day before a
  survey expires and when it starts collecting responses, computed on the device from the survey dates
  (`@capacitor/local-notifications`, at most 20 per instance). Tapping a reminder opens the survey. No push
  service and no server are involved.
- Follow-up reminders: with reminders on, loading a survey's participant list schedules a notification
  3 days after the last invitation or reminder to people who have not responded ("3 invited people have
  not responded. Send a reminder."). It carries only the count and opens the participant list through a
  new `view=participants` app link parameter. The participants view shows when it is due.
- New responses in the background: an opt-in switch per server profile. A few times a day the system runs
  a short native task (iOS `BGTaskScheduler`, Android WorkManager) that signs in, reads the completed
  response counts of up to 20 active surveys (`get_summary`) and shows one notification per profile, e.g.
  "+12 responses in NPS Q4"; tapping it opens the survey. The password for this task is kept in the
  keychain without biometrics (iOS Keychain `AfterFirstUnlockThisDeviceOnly`, Android Keystore), only
  after the user agrees in a consent sheet that explains this and that the timing is not guaranteed.
  Checks pause after a rejected password so the account is not locked out; turning the feature off
  deletes the password.
- Home screen widget (iOS WidgetKit, Android AppWidget): up to 4 surveys pinned with "On the widget" in
  survey details, showing complete and incomplete responses, the survey state and when the numbers were
  last updated; tapping a row opens the survey. The widget never connects to the server or sees a
  password: the app writes the counts when it refreshes the survey list or opens a survey, and so do
  background checks if they are on. On iOS the app and the widget share an app group
  (`group.eu.limecontrol.app`).
- One-button connection to the limecontrol.eu server: **Instances → Server** and the **Schedule** tab
  now offer "Connect to the limecontrol.eu server" next to the own-server form. No account is needed —
  the app gets an anonymous device key from the server and is signed in right away. Disconnecting deletes
  the key and the device's scheduled jobs from the server; if the key stops working, the sign-in screen
  offers "Reconnect".
- Privacy policy 1.4 (PL, EN, DE): deadline reminders in the mobile app. Version 1.5: follow-up reminders.
  Version 1.6: background checks for new responses. Version 1.7: the limecontrol.eu server connection and
  device key. Version 1.8: the home screen widget.

**LimeControlParticipantsExport plugin 1.0.0** (2026-12-25)
- New free plugin (GPL-2.0-or-later) that exports the participants of many surveys to one Excel or CSV file on
  LimeSurvey CE 6.5+ and 7.10+. Attributes are matched by description. The interface and the guides are in Polish,
  English, French and German. Source: [limecontrol-participants-export](https://github.com/lukasz5/limecontrol-participants-export);
  package and guides in `site/participants-export/`, card and question on the plugins page.

**LimeControlMcp plugin 0.2.0** (2026-12-25)
- New free plugin (GPL-2.0-or-later) that adds an MCP server to LimeSurvey CE 6.15+ and 7.10+, so AI assistants
  and agents can read survey structure, statistics and, when allowed, single responses. With a separate consent
  they can create and edit inactive draft surveys; no tool activates, sends or deletes. Access uses tokens limited
  to chosen surveys instead of an administrator password. Source:
  [limecontrol-mcp](https://github.com/lukasz5/limecontrol-mcp); package and guides in `site/mcp/`, card and
  question on the plugins page in Polish, English and German.

**Website: free QR menu and ordering plugin**
- LimeControl Menu & Orders 0.1.1 (GPL-2.0-or-later), a free plugin for LimeSurvey: pages `/menu-qr/`,
  `/en/qr-code-ordering/` and `/de/qr-bestellsystem/` with the ZIP, its SHA-256, an example survey and guides,
  plus a blog article on setting up a restaurant menu with our Docker kit.
- Version 0.1.2 (2026-12-23) fixes HTTP 500 in the classic LimeSurvey question editor for "Huge free text" questions
  while the plugin is active.
- LimeControlJsonQuestions 0.1.1 (2026-12-23) fixes the same HTTP 500; the demo pages in `/pytania-json/` offer
  release candidate 0.2.1 with this fix instead of 0.2.0.
- SEO for the plugins and themes pages in Polish, English and German: titles and descriptions, per-item
  anchors, comparison table, WebP previews, structured data, one address per page, localized 404 pages.

**Survey themes 1.4.0** (2026-12-23)
- Three themes, twenty-two in total: Jewelry (`lc_jewelry`: Marcellus and Mulish, a sapphire header and gold
  lines, for jewellery shops), Product Review (`lc_review`: Schibsted Grotesk, large 1–5 scales, a picture from the
  question text beside the scale on wide screens) and Variants (`lc_variants`: Unbounded and Onest, answer cards with
  the letters A, B, C, for choosing product variants for marketing campaigns).
- In these three themes an answer with a picture becomes a card with its caption below: in single choice, multiple
  choice, Image select, Bootstrap buttons and ranking questions.
- All themes: picture-only answers get a readable name for screen readers ("Image 1").
- Tested on LimeSurvey 6.15.12 and 7.10.0. LimeSurvey does not overwrite an installed theme: replace its files, or
  uninstall and delete the old version before importing the new ZIP.

**LimeControlImageRating plugin 1.0.0** (2026-12-23)
- Respondents rate individual elements of a picture by choosing numbered points. Works with any survey theme based on
  the standard question templates and with five native array question types; LimeSurvey stores the answers itself and
  the plugin adds no database tables.
- A visual editor in the admin panel: JPG or PNG upload, points placed by mouse, keyboard or coordinates, alternative
  text per survey language, desktop and phone preview. Interface in Polish, English and German.
- Without JavaScript, the picture or the active plugin the question is a normal table.
- Tested on LimeSurvey 6.15.12 and 7.10.0; an example survey (PL, EN, DE) is on the themes page.

**Website: image rating and picture cards**
- Themes pages (PL, EN, DE): sections on rating elements of a picture and on answer cards with pictures, with
  screenshots in each language, step-by-step instructions, the plugin ZIP and the example survey. The plugins pages
  list LimeControlImageRating.

**Survey themes 1.3.0**
- Three industry themes, each with its own self-hosted typefaces: Gaming (dark, neon lime, Chakra Petch and
  Exo 2), School (Fredoka and Nunito, a blue header with a yellow stripe, 18 px text) and Health & Beauty
  (`lc_beauty`: Cormorant Garamond and Jost, sage green on blush) — nineteen themes in total, all checked
  against WCAG 2.2 AA and with German texts on the site.

**Survey themes 1.2.0**
- Eight themes with their own typefaces: Editorial (Literata), Civic (Brygada 1918 and Noto Sans), Product
  (Geist), Studio (Bricolage Grotesque and DM Sans), Logistics (Barlow Condensed and Barlow), Finance
  (IBM Plex Sans), Hospitality (Newsreader and Instrument Sans) and the dark Midnight (Inter) — sixteen
  themes in total, all checked against WCAG 2.2 AA.
- Fonts (SIL OFL 1.1, WOFF2) ship inside the theme packages with latin, latin-ext and cyrillic subsets; no
  font CDN, so respondents' IP addresses are not sent to third parties.
- Optional theme tokens for typography and colour mode: heading style, case and tracking, question font,
  tabular numbers, a header accent stripe and `color-scheme: dark`.
- A larger, phone-friendly file upload button and an upload list that reads as cards on small screens.

**LimeControlBranding plugin 1.0.0**
- Logos in the survey header (main and partner logo) and footer (up to 12 logos, e.g. EU funding), footer
  text and a link, with images uploaded straight from the settings form.
- A brand colour that replaces the theme accent and is corrected automatically to WCAG 2.2 AA contrast.
- Defaults for all surveys, with per-survey override or opt-out; multilingual texts (`[pl] … [en] …`).
- Admin texts in Polish, English and German.

**Server**
- Anonymous device keys for the mobile app (`DEVICE_KEYS=1`, `firebase` mode only): `POST /api/devices`
  issues a random `lcd_…` key (5 per IP address per hour, at most 50,000 devices), the server stores only
  its SHA-256 hash, and `DELETE /api/devices/current` removes it together with the device's jobs. Keys
  unused for 180 days and without jobs expire. `/api/config` reports `deviceKeys`. Enabled for
  app.limecontrol.eu in `deploy/compose.yaml`.

### Removed

- The limecontrol.eu website sources (`site/`, `site-src/`): the website is developed outside this repository.
  `npm run build:themes` and `npm run build:templates` write their packages to `dist-packages/` (not committed).

### Fixed

- Mobile app: the Google sign-in screen no longer flashes for a moment when the app starts without a
  LimeControl server.
- Survey themes: validation hints were near-black in dark themes, and the header accent stripe was hidden,
  both by high-specificity rules in Fruity TwentyThree.

## 1.2.0 — 2026-11-25

Convenience release for the mobile app: biometric sign-in, QR codes and links, an offline survey list,
a tablet layout and a German interface.

### Added

**Mobile app (iOS and Android)**
- Optional saved password: kept in the iOS Keychain or Android Keystore and unlocked with Face ID, Touch ID
  or a fingerprint (`BIOMETRY_ANY` access control). The profile stores only a flag; a password the server
  rejects is removed automatically, and "Forget password" removes it by hand.
- "Scan QR code" on the Instances tab fills in the server address and user name from a QR code or a plain
  server address.
- `limecontrol://open?server=…&user=…&name=…&sid=…` links open the app on a saved profile (connecting
  straight away) or fill in the new-instance form; with `sid` the survey opens after connecting.
- Pull to refresh on the survey list, and the last downloaded survey list (titles, status, dates) shown
  before connecting and offline.
- Permission texts for the camera and Face ID in Polish, English and German.

**App (all platforms)**
- German interface (`de`), chosen automatically for German-language devices and browsers; links to the
  German website pages.
- QR code for the mobile app on every instance profile card, with a copyable `limecontrol://` link
  (never containing the password).
- Tablet layout: from 768 px the survey list and details sit side by side and the details pane scrolls on
  its own; the instances, schedule and participants views use two columns from the same width.

**Store listings and website**
- German App Store and Google Play listings and German screenshots in `mobile/store/screenshots.mjs`.
- Mobile app roadmap (`mobile/ROADMAP.md`, `mobile/ROADMAP.en.md`).
- Privacy policy 1.3 (PL, EN, DE): camera, biometrics and the saved survey list in the mobile app.

### Changed

- Android 8.0 (API 26) is now the minimum version, required by the QR code scanner.
- Server messages for the German interface are in English (`X-LimeControl-Lang: de`).
- Store listings no longer say "without logging in to the admin panel", in line with the website.
- The untranslated "Signing in..." label in the instance form now follows the interface language.

## 1.1.0 — 2026-11-18

LimeControl becomes a complete set of free, open-source tools — the app, survey themes, survey templates
and deployments — with a bilingual website and a clear split between free software and paid services.

### Added

**App**
- Survey template library: import a ready-made questionnaire into the connected instance (`import_survey`),
  with a category filter and a checksum check of the bundled `.lss` files.
- “Link, CAPI mode and theme” card: public survey link per language, copy / share / open, a QR code generated
  in the browser, and a survey theme switch that verifies the theme is installed.
- CAPI mode: “Start an interview” (always a new, empty response) and an interview loop that restarts the
  survey after each completed interview.
- Scheduler operations: close a survey, send invitations, send reminders — including a repeating reminder
  series with a minimum interval and a per-person limit.
- Participant fields defined by a template (for example the CATI interview skeleton) can be created
  together with the participant table.
- Self-hosted mode without Firebase: sign-in with an access key, profiles stored in the browser
  (`AUTH_MODE=local`), with a Docker Compose kit in `deploy/selfhost/`.
- StrefaAnkiet connector (beta): read-only CATI/CAPI fieldwork status for a survey linked to a study.
- Server messages in English and Polish (`X-LimeControl-Lang`).
- A privacy policy link in the app footer.

**Mobile app (iOS and Android)**
- The same app in a native Capacitor 8 shell (`mobile/`), built with `npm run build:mobile`: no account
  and no sign-in, server profiles stored on the device only, direct connections through the native
  networking layer (no CORS, no relay), the system share sheet for links and exported files, the system
  light or dark appearance, safe-area and Android Back button support.
- An optional connection to a self-hosted LimeControl server adds the scheduler to the mobile app.
- Store release kit: listings in Polish and English, a demo-data seeder, a screenshot generator for
  every required device size, icon and splash-screen generators, fastlane commands for uploading
  listings and builds, suggested answers to the store forms and notes for reviewers
  (`mobile/README.en.md`). Not published in the stores yet.

**Survey themes 1.1.0**
- Two interviewer themes: **CATI** (wide layout, keyboard shortcuts, sticky navigation) and **CAPI**
  (large touch targets for tablets).
- Interviewer mode in every theme: the `lc-interviewer` CSS class marks scripts and interviewer-only fields.
- English descriptions in the theme metadata and README files.

**Survey templates 1.0.0**
- Twelve bilingual (Polish + English) templates in `.lss` format with conditional logic and email texts:
  NPS, CSAT, employee engagement, exit interview, training evaluation, event feedback, course feedback,
  patient satisfaction, SUS, product concept test, CATI interview and CAPI interview.
- A dependency-free generator (`survey-templates/`), unit tests and a verification script that imports
  every template into a real LimeSurvey through the API.

**Website**
- English version of every page under `/en/`, with language switch, `hreflang` and a bilingual sitemap.
- New pages: survey templates, the free StrefaAnkiet plugins for LimeSurvey, privacy policy; rewritten home
  page and documentation.
- “Free and paid”: the software is free and open source; the StrefaAnkiet account (managed Amazon SES, VoIP
  telephony, fieldwork, analysis) and survey-server deployment and maintenance are paid services.
- A shared layout generator (`site-src/`) and a link, anchor and language-version checker. The website is
  not part of the open-source software (`site-src/LICENSE.md`).

**Project**
- Licence files (GPL-2.0-or-later for the software; CC0 1.0 for survey templates; the website excluded),
  contribution guide, security policy, code of conduct, issue and pull request templates, and a CI workflow.
- Unit tests for the server (network guard, encryption, scheduler, connector) and client services.

### Changed

- The server relay (`/api/rpc-relay`) now requires sign-in, is rate-limited, accepts only HTTP/HTTPS
  targets, does not follow redirects and — in the public service — refuses private network addresses.
- Scheduled-job passwords are encrypted at rest (AES-256-GCM); passwords stored by earlier versions are
  encrypted on first start.
- Scheduled dates use the time zone of the device that created the job instead of the server's time zone.
- Theme and template packages are built reproducibly (identical input gives identical files).
- `limesurvey-stack` moved to its own repository.
- The brand tagline is now “Survey control app”. “LimeSurvey” is used only to state compatibility
  (“for LimeSurvey”, “based on the LimeSurvey engine”), never as the name of an offer; the website and the
  app carry a note that the projects are independent of LimeSurvey GmbH.

### Fixed

- Connecting to an instance with no surveys no longer fails with “No surveys found”.
- Sending invitations or reminders is no longer reported as an error when LimeSurvey answers
  “N left to send”; a mailing in which every message fails is no longer reported as a success.
- A missing participant table is recognised on LimeSurvey 6 and 7.
- Participants: after quickly switching surveys, a late answer for the previous survey could overwrite
  the view of the current one (for example “participant table is not active” next to a full list).
- Themes: array questions were rendered as broken tiles in LimeSurvey 6 and 7; stacked arrays on small
  screens now use the tile layout correctly.

## 1.0.0 — 2026-11-17

First public release.

- PWA for the LimeSurvey RemoteControl 2 API: multiple instances, survey activation and closing,
  server-side activation scheduler, participants and email template editor, statistics, comparison and
  response export, RPC log, in-app notifications.
- Google sign-in with profiles in Cloud Firestore; Polish and English interface.
- Six WCAG 2.2 AA survey themes for LimeSurvey 6 and 7.
- Product website with documentation, Docker deployment pipeline.
