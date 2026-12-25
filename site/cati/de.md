# Eine telefonische Befragung in LimeSurvey durchführen

## Erste Studie

Version 0.1 unterstützt nicht anonymisierte Umfragen mit einer Antwort pro Zugangsschlüssel. Einen Fragebogen ohne Datei-Upload-Fragen verwenden und die Bearbeitung nach dem Abschluss deaktivieren.

1. Die ZIP-Datei **LimeControlCati** im Plugin-Manager von LimeSurvey CE hochladen, installieren und aktivieren. Die Datei `cati-library.lss` als Umfrage importieren. Sie enthält zwei Fragen zur Bibliothek auf getrennten Seiten in deutscher, polnischer und englischer Sprache.
2. Eine Teilnehmertabelle anlegen und die nicht anonymisierte Umfrage mit tokenbasierter Antwortpersistenz aktivieren. Prüfen, ob das Zusatzattribut „Telefon“ (`attribute_1`) vorhanden ist. Falls es beim Import fehlt, das erste Zusatzattribut mit diesem Namen anlegen. Die Datei `participants.csv` mit UTF-8, Komma als Trennzeichen und Zusatzattribut importieren. Fehlende Zugangsschlüssel erzeugen.
3. Als Koordinator CATI über die Umfragewerkzeuge öffnen und Telefonieprofil, Teamkonten sowie Telefonattribut auswählen. Die Stichprobe in der Vorschau prüfen und die ausgewählten Teilnehmenden in die Warteschlange übernehmen. Die tatsächliche Umfrage-ID (SID) dieser Installation verwenden.
4. Als Interviewer einen Fall übernehmen und den Fragebogen öffnen, sobald die Person dem Interview zustimmt. Kontaktergebnis und Rückruftermin im CATI-Panel erfassen. Zum Testen die erste Frage beantworten, auf die zweite Seite wechseln, den Fragebogen schließen und über denselben Fall fortsetzen. Nach dem Absenden der letzten Seite in LimeSurvey genau eine abgeschlossene Antwort prüfen.

Die CSV-Datei enthält fiktive Rufnummern. Für einen Audiotest eine freigegebene Testnummer verwenden, bei der beide Gesprächsseiten erreichbar sind. Es gelten die Gesprächstarife des Anbieters.

### Gesprächsleitfaden für die Übung

Zuerst prüfen, ob die vorgesehene Person am Telefon ist. Vor dem Öffnen des Fragebogens sagen: „Guten Tag, mein Name ist [Name]. Ich rufe im Auftrag von [Organisation] an. Wir möchten erfahren, wie die Bibliothek genutzt wird. Ich hätte zwei Fragen, das dauert etwa eine Minute. Darf ich sie Ihnen jetzt stellen?“

Nach Zustimmung den Fragebogen öffnen. Passt der Zeitpunkt nicht, fragen: „Wann darf ich Sie wieder anrufen?“ Den Rückruftermin oder die Absage im CATI-Panel erfassen. Nach der zweiten Frage abschließen: „Das war die letzte Frage. Vielen Dank für Ihre Teilnahme. Ich wünsche Ihnen einen schönen Tag.“

## Telefonieprofile

| Profil | Arbeitsplatz und Anbieter einrichten |
| --- | --- |
| Beliebiges Softphone | Die Telefon-App als Standardprogramm für `tel:`-Links einrichten. SIP-Konto oder Telefonanlage in der App konfigurieren. Ein Klick im Panel übergibt die Rufnummer an die App. Das Kontaktergebnis trägt der Interviewer manuell ein. |
| Twilio | Ein Konto für Programmable Voice, einen API-Schlüssel, eine TwiML App und eine eigene Sprachrufnummer für die Studie vorbereiten. Die ausgehende URL aus dem Assistenten als **Voice Request URL** der App hinterlegen. Für die Rufnummer die eingehende URL bei **A call comes in** mit POST eintragen. Das Panel über HTTPS öffnen, das Browsertelefon einschalten und den Mikrofonzugriff erlauben. |
| DIDWW phone.systems | Die phone.systems-App am Arbeitsplatz aktivieren. Eine ausgehende Rufnummer festlegen und eingehende Anrufe für diese Nummer an die Rufgruppe des Interviewteams leiten. In den Webhook-Einstellungen die gemeinsame URL aus dem Assistenten hinterlegen und das Signaturgeheimnis in der Serverkonfiguration speichern. Das Panel öffnet die App über `phone.systems://`. |
| DIDWW über Twilio BYOC | Das Browsertelefon wie für Twilio einrichten. In Twilio einen BYOC-Trunk anlegen. Eine authentifizierte SIP-Domain für den eingehenden Verkehr von DIDWW konfigurieren. Als Ziel der Origination Connection Policy den DIDWW-Endpunkt eintragen. Bei DIDWW die Studienrufnummer auf diese Twilio-SIP-Domain leiten. Die eingehende URL aus dem Assistenten für den Trunk und für die Sprachverarbeitung der SIP-Domain hinterlegen. Die Trunk-SID in `byoc_sid` speichern. |

Bei Twilio und BYOC das Panel geöffnet und das Browsertelefon empfangsbereit halten. Für einen bekannten Fall wird zuerst die verfügbare zuständige Person angerufen, anschließend das verfügbare Team. Bei phone.systems übernimmt die DIDWW-Rufgruppe die Zustellung. Eingehende Anrufe ohne eindeutige Zuordnung prüft die Koordination. Die Audioaufzeichnung ist ausgeschaltet.

## Serverkonfiguration

Für das Softphone-Profil genügt eine App für `tel:`. Für die anderen Profile die Struktur aus `provider.example.json` in eine private Datei außerhalb des Webverzeichnisses übernehmen. Den Dateipfad in der PHP-Prozessumgebung als `LIMECONTROL_CATI_CONFIG` setzen. Zugriff nur dem PHP-Prozess und dem Administrator gewähren. Als `public_base_url` die von außen erreichbare Einstiegsadresse zu LimeSurvey verwenden. `123456` durch die tatsächliche SID ersetzen.

- Twilio benötigt `account_sid`, `key_sid`, `key_secret`, `auth_token`, `app_sid` und `caller_id`. Für die Rufnummer das internationale E.164-Format verwenden.
- BYOC verwendet dieselben Felder sowie `byoc_sid`. Der Anbieter muss die angezeigte Rufnummer freigeben.
- DIDWW phone.systems benötigt `didww_secret` und `didww_number`. Eine eigene Rufnummer für die Studie und die gemeinsame Webhook-URL der Installation verwenden.

Vor dem Einsatz einen ausgehenden und einen eingehenden Anruf mit dem eigenen Anbieter durchführen, die Verständigung in beiden Richtungen prüfen und einen besetzten oder unbeantworteten Anruf testen. Das Öffnen eines Softphones bestätigt die Übergabe an die App.

**Pilotstand der Version 0.1.0.** Lokale Tests in LimeSurvey CE 6.17.19, 7.11.0 und 7.16.0 umfassten die Installation und Aktualisierung der ZIP-Datei, den Import der Übung, die Fortsetzung nach einem Zuständigkeitswechsel und das Speichern einer vollständigen Antwort. Die HTTP-Callbacks wurden mit synthetischen Ereignissen und Anbietersignaturen geprüft. Reale Anrufe und die Audioübertragung müssen noch mit dem jeweiligen Anbieterkonto getestet werden.

[Twilio Voice SDK](https://www.twilio.com/docs/voice/sdks) · [Twilio BYOC](https://www.twilio.com/docs/voice/bring-your-own-carrier-byoc) · [DIDWW phone.systems](https://doc.didww.com/phone-systems/app/additional-resources/integration-protocols.html) · [DIDWW-Ereignisse](https://doc.didww.com/phone-systems/Settings/webhooks/webhook-event-reference.html)
