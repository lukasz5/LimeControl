# Notatki dla recenzentów sklepów / Notes for store reviewers

**PL:** Teksty poniżej są po angielsku, bo recenzenci nie czytają po polsku. Pierwszy wklej
w App Store Connect → *App Review Information → Notes* (login i hasło demo mają tam osobne pola).
Drugi, krótszy — w Google Play Console → *Zawartość aplikacji → Dostęp do aplikacji* (pole
z instrukcjami ma limit znaków; login i hasło podajesz w osobnych polach). Uzupełnij pola
w nawiasach ostrych danymi **instancji demonstracyjnej**
(patrz [README](../README.md#instancja-demonstracyjna-dla-recenzentów)). Hasła nie zapisuj w repozytorium.

**EN:** The texts below are in English for the reviewers. Paste the first one into App Store
Connect → *App Review Information → Notes* (the demo user name and password have their own fields
there). Paste the second, shorter one into Google Play Console → *App content → App access* (the
instructions field has a character limit; the user name and password go into separate fields).
Fill in the fields in angle brackets with the details of your **demo instance**
(see the [README](../README.en.md#demo-instance-for-reviewers)). Never commit the password to the repository.

---

## App Store Connect — App Review Information → Notes

```text
LimeControl is a free, open-source client for survey servers that run the LimeSurvey software.
It manages surveys through the server's official RemoteControl 2 (JSON-RPC) API.

The app has no accounts of its own and nothing to buy: there is no registration, no in-app
purchase, no subscription, no advertising and no analytics or tracking. The user enters the
address of their own survey server and signs in with that server's user name and password.
Server profiles are stored on the device only. The password is stored only if the user ticks
"Remember the password on this device": it then goes into the iOS Keychain and is unlocked with
Face ID or Touch ID. It never leaves the device.

DEMO SERVER FOR REVIEW

  Server address:  <DEMO_URL>
  User name:       <DEMO_USER>
  Password:        <DEMO_PASSWORD>

The demo server contains fictitious surveys, responses and participants (example.com addresses).

HOW TO SIGN IN

1. Launch the app and open the "Instances" tab (bottom bar).
2. In the "Add LimeSurvey instance" form enter the server address above in
   "Instance URL or RPC endpoint", the user name in "Admin username" and the password in "Password".
3. Tap "Save profile and connect".

WHAT TO LOOK AT

- "Surveys" tab: the list of surveys with response statistics. Tap a survey to see the response
  summary and charts, the public link with a QR code, CAPI (interviewer) mode, the survey theme,
  activation and expiry controls, and the export of responses to CSV, Excel or JSON
  (saved through the system share sheet).
- "Template library" button on the "Surveys" tab: 12 ready-made questionnaires that can be
  imported into the server.
- "Participants" tab: choose the NPS survey to see the participant list, add a participant and
  send invitations or reminders.
- "Schedule" tab: scheduling runs on an optional LimeControl server. "Connect to the limecontrol.eu
  server" connects to the server run by the publisher with one tap, without an account (the server
  issues an anonymous device key); "Disconnect server" in Instances → Server deletes that key and its
  jobs. A self-hosted server can be entered instead. Neither is needed to use the rest of the app.
- "Instances" tab, "Scan QR code" button: scans a QR code shown by the LimeControl browser
  version (profile card, QR icon) and fills in the server address and user name. This is the only
  use of the camera. Scanning is optional — the form can be filled in by hand.
- Pull the survey list down to refresh it. After a connection, the last survey list stays
  visible on the "Surveys" tab even before signing in again.
- "Deadline reminders" button on the "Surveys" tab (optional): asks for notification permission and
  schedules local notifications a day before a survey expires and when it starts. In the demo
  instance, set an expiry date on a survey and refresh the list to schedule one. With reminders on,
  the "Participants" tab also schedules a follow-up notification 3 days after invitations to people
  who have not responded; it shows only their number.
- "New responses in the background" button on the "Surveys" tab (optional, off by default): after a
  consent sheet, a few times a day iOS runs a short background app refresh task that reads the
  number of completed responses of active surveys from the user's server and shows a local
  notification such as "+12 responses in NPS Q4". This is the only use of the "fetch" background
  mode. For this task only, the password is kept in the Keychain without Face ID (this device
  only); turning the feature off deletes it.
- "On the widget" button in survey details: pins the survey to the LimeControl home screen widget
  (long-press the home screen → Edit → Add Widget → LimeControl). The widget shows response counts
  saved by the app; it makes no network requests.

NATIVE FUNCTIONALITY

The app is not a wrapper around a website: there is no LimeControl web service behind it. It
connects directly from the device to the user's server through the native networking layer,
stores server profiles in native storage, keeps the password (optionally) in the Keychain behind
Face ID / Touch ID, scans QR codes with the camera, schedules local deadline notifications, checks
for new responses with background app refresh (optional), offers a home screen widget, opens
limecontrol:// links, shares links and exports files through the system share sheet, follows the
system light or dark appearance, uses a split layout on iPad and respects the screen's safe areas.

TRADEMARK NOTE

LimeSurvey is a registered trademark of LimeSurvey GmbH. LimeControl is an independent project
and is not affiliated with LimeSurvey GmbH. The name appears in the description and in the app
only to state which server software the app is compatible with.

Source code (GPL-2.0-or-later): https://github.com/lukasz5/LimeControl
Privacy policy: https://limecontrol.eu/en/privacy.html
Contact: info@strefabadan.pl
```

## Google Play Console — App access

```text
LimeControl has no accounts of its own: it signs in to the user's own survey server.
Demo server address: <DEMO_URL>
In the app open the "Instances" tab, enter the address in "Instance URL or RPC endpoint",
the user name in "Admin username" and the password, then tap "Save profile and connect".
The demo server contains fictitious data only. The "Schedule" tab needs an optional
self-hosted server and is not required to use the app.
```
