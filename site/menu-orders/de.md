# LimeControl Speisekarte & Bestellungen — ein Plugin für LimeSurvey

Interaktive Speisekarte und Bestellung am Tisch für Bars, Cafés und Restaurants, aufgebaut auf einer LimeSurvey-Umfrage. Gäste scannen den QR-Code am Tisch, wählen Positionen, Varianten und Extras, sehen einen Warenkorb mit der Summe und senden die Bestellung als gewöhnliche Umfrageantwort ab. Das Personal sieht die Bestellungen in einer Übersicht, ändert ihren Status und kann per E-Mail benachrichtigt werden.

Das Plugin ist ein unabhängiges Produkt von LimeControl. Es wird von der LimeSurvey GmbH weder hergestellt noch unterstützt. LimeSurvey ist eine Marke der LimeSurvey GmbH.

Seite mit Screenshots und Download: <https://limecontrol.eu/de/qr-bestellsystem/>

## Funktionen

- **Speisekarte ohne Programmierung.** Ein Editor im Umfrage-Panel: Kategorien, Positionen mit Name, Beschreibung, Preis und Foto, die 14 Allergene der EU-Verordnung 1169/2011, Kennzeichnungen (vegetarisch, vegan, glutenfrei, laktosefrei, enthält Alkohol, neu, empfohlen), Schärfe 0–3, Varianten mit eigenem Preis und Extras mit Aufpreis. Texte in jeder Umfragesprache. JSON-Import und -Export sowie eine Beispiel-Speisekarte.
- **Verfügbarkeit im laufenden Betrieb.** Ist etwas ausverkauft, schaltet das Personal Kategorie, Position, Variante oder Extra in der Bestellübersicht aus. Eine ausgeschaltete Position trägt den Hinweis „Derzeit nicht verfügbar“, eine ausgeschaltete Kategorie verschwindet aus der Speisekarte. Hat ein Gast die Seite noch offen, lehnt der Server die Position beim Absenden ab.
- **Gästeansicht für das Smartphone.** Feste Kategorienavigation, große Touch-Flächen, Auswahldialog, Warenkorb mit Summe, Anmerkungen, vor Ort oder zum Mitnehmen, Tischnummer. Getestet mit den Designs Fruity TwentyThree und LimeControl Hospitality.
- **Tischnummer aus dem QR-Code.** Die Seite „Tische und QR-Codes“ erzeugt druckbare Codes ohne externe Dienste. Die Links sind signiert (HMAC-SHA256). Schalten Sie die Prüfung der Signatur ein, können Gäste die Tischnummer in der Adresse nicht ändern. Verlangen Sie zusätzlich eine Tischnummer, sind Bestellungen vor Ort nur nach dem Scannen eines Codes möglich. Ein signierter Link läuft nicht ab; nach einer Deinstallation und Neuinstallation des Plugins müssen Sie die Codes aber neu drucken.
- **Der Server berechnet die Preise.** Der Browser entscheidet nicht über Preise: Die angezeigte Summe hilft nur, eine veraltete Seite zu erkennen. Vor dem Speichern berechnet das Plugin die Bestellung aus der in der Umfrage gespeicherten Speisekarte und signiert sie. Bestellungen ohne diese Signatur, etwa in die Seitenadresse eingetragene, werden abgelehnt. Hat sich ein Preis geändert, ist eine Position nicht verfügbar oder der Tisch ungültig, sehen Gäste eine Meldung und einen korrigierten Warenkorb.
- **Bestellübersicht.** Neue und laufende Bestellungen mit Aktualisierung alle 15 Sekunden, Status (neu, in Zubereitung, abholbereit, serviert, storniert) und Bondruck über den Browser.
- **E-Mail-Benachrichtigungen** an bis zu 5 Adressen über die in LimeSurvey eingerichteten E-Mail-Einstellungen.
- **CSV-Export:** eine Zeile pro Position oder pro Bestellung. Der normale Antwortexport von LimeSurvey funktioniert weiterhin.
- **Barrierefreiheit.** Die Gästeansicht ist nach WCAG 2.2 AA gestaltet und besteht unsere automatischen Prüfungen. Manuelle Tests mit Screenreadern stehen noch aus.
- **Deutsch, Englisch und Polnisch** im Panel und in der Gästeansicht.

## Voraussetzungen

- LimeSurvey Community Edition ab 6.15 (Serie 6) oder ab 7.10 (Serie 7); Version 0.1.2 geprüft mit 6.15.12, 7.10.0 und 7.16.0 unter MariaDB und PostgreSQL.
- Die von Ihrer LimeSurvey-Version verlangte PHP-Version (getestet mit PHP 8.3).

## Installation

1. ZIP-Datei `LimeControlMenuOrders-<Version>.zip` herunterladen.
2. In LimeSurvey: **Konfiguration → Plugins → Hochladen & installieren**, ZIP-Datei auswählen und bestätigen.
3. „LimeControlMenuOrders“ in der Plugin-Liste aktivieren.

Das Plugin legt eine Tabelle `{{limecontrolmenuorders_orders}}` an (Bestellliste für das Personal). In den Plugin-Einstellungen legen Sie fest, nach wie vielen Tagen Einträge aus dieser Liste entfernt werden (Standard: 90). Die Umfrageantworten selbst werden nie entfernt.

## Schnellstart

1. Eine Umfrage anlegen (z. B. „Bestellung — Café“) und eine Frage vom Typ **Ausführlicher Freitext** hinzufügen, z. B. mit dem Code `ORDER`. Machen Sie sie zur Pflichtfrage, sonst können Gäste die Umfrage ohne Bestellung absenden. Weitere Fragen sind möglich, etwa ein Name für die Abholung.
2. In der Umfrage **Werkzeuge → Speisekarte: Editor** öffnen. Die Frage auswählen, **Beispiel-Café-Speisekarte einfügen** anklicken oder eigene Kategorien und Positionen anlegen, dann **Speisekarte speichern**. Das Plugin speichert die Speisekarte in einem Attribut der Frage und ergänzt deren Validierung um `lcmoValid(this.NAOK)`.
3. Die Umfrage aktivieren. Das Plugin blockiert die Aktivierung, wenn die Speisekarte beschädigt ist oder die Validierung entfernt wurde.
4. **Werkzeuge → Speisekarte: Tische und QR-Codes** öffnen, Tische eingeben (z. B. `1-12, Bar`), Codes erzeugen und drucken.
5. Das Personal arbeitet mit **Werkzeuge → Speisekarte: Bestellungen**.

Beispielumfrage zum Import: [`kawiarnia-zamowienia.lss`](https://limecontrol.eu/menu-orders/kawiarnia-zamowienia.lss) (ein fiktives Café, DE/EN/PL).

## Berechtigungen

| Seite oder Aktion | Erforderliche Umfrageberechtigung |
| --- | --- |
| Editor, Fotos, QR-Codes | Umfrageinhalt: Aktualisierung |
| Bestellübersicht | Antworten: Anzeigen |
| Status einer Bestellung ändern | Antworten: Aktualisierung |
| Verfügbarkeit umschalten | Antworten: Aktualisierung oder Umfrageinhalt: Aktualisierung |
| CSV-Export | Antworten: Export und Anzeigen |

Die Berechtigung „Antworten: Anzeigen“ öffnet auch die normale Antwortliste dieser Umfrage in LimeSurvey, und „Aktualisierung“ erlaubt, Antworten zu bearbeiten.

## Format der gespeicherten Antwort

```json
{"v":1,"rev":"c4743670d7d4","lang":"de","currency":"PLN","decimals":2,"mode":"onsite","table":"3","tableSource":"signed",
 "note":"Bitte ohne Zucker",
 "lines":[{"item":"espresso","category":"coffee","name":"Espresso","extras":[],"qty":1,"unit":900,"total":900},
          {"item":"cappuccino","category":"coffee","name":"Cappuccino","variant":"L","variantName":"Groß 350 ml",
           "extras":[{"code":"oat","name":"Hafermilch","price":200},{"code":"shot","name":"Extra Shot","price":300}],
           "qty":2,"unit":2000,"total":4000}],
 "count":3,"total":4900,"sig":"9f2c…"}
```

Beträge stehen in der kleinsten Währungseinheit (Zahl der Nachkommastellen in `decimals`). `tableSource` ist `signed` (signierter QR-Code), `link` (Link ohne Signatur) oder `guest` (von Hand eingegeben). `rev` bezeichnet die Version der Speisekarte, aus der die Preise berechnet wurden. `sig` ist die Signatur des Servers. Bestellungen ohne gültige Signatur nimmt das Plugin nicht an. Bearbeiten Sie diese Antwort nicht von Hand: Die Übersicht zeigt weiterhin die ursprüngliche Bestellung, der CSV-Export dagegen die geänderte Antwort.

## Datenschutz

Das Plugin verlangt keine personenbezogenen Daten. Eine Bestellung enthält nur Positionen, Tisch und die Anmerkungen des Gastes. Das Plugin speichert eine Kopie jeder Bestellung in der Tabelle der Bestellliste. Ist die Frage verschlüsselt, ist auch die Kopie der Positionen und Anmerkungen verschlüsselt; Tischnummer, Summe und Status bleiben lesbar. Kopien, die älter als die eingestellte Zahl von Tagen sind, werden beim Öffnen der Übersicht und bei der nächsten Bestellung entfernt. Die geöffnete Übersicht entfernt auch Kopien gelöschter Antworten, und beim erneuten Aktivieren oder Löschen der Umfrage werden alle entfernt. Die E-Mail-Benachrichtigung enthält die vollständige Bestellung. Nach der Deinstallation des Plugins bleibt die Tabelle in der Datenbank.

## Einschränkungen

- Keine Online-Zahlung, keine Kassen- oder TSE-Anbindung, kein Küchendrucker, keine Push-Nachrichten. Die Bestellübersicht hat kein akustisches Signal, und das Plugin begrenzt die Zahl der Bestellungen pro Person nicht.
- Eine Umfrage steht für einen Betrieb mit einer Währung. Möglich sind bis zu 30 Kategorien und 300 Positionen. Die Übersicht zeigt die 200 neuesten Bestellungen gleichzeitig und nennt die Zahl der älteren, die nicht mehr passen.
- Gäste senden die Bestellung mit der normalen Schaltfläche „Absenden“ von LimeSurvey.

## Plugin deaktivieren

Vor dem Deaktivieren im Editor für jede Frage **Speisekarte von der Frage trennen** wählen. Das Plugin verhindert die Deaktivierung, solange eine Validierung `lcmoValid` verwendet, weil die Umfrage sonst keine Antworten mehr annehmen würde. Gespeicherte Antworten bleiben erhalten.

## Lizenz und Sicherheit

GPL-2.0-or-later; der Lizenztext und der vollständige Quellcode liegen in der ZIP-Datei. Enthaltener QR-Generator: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4, MIT-Lizenz. „QR Code“ ist eine eingetragene Marke von DENSO WAVE INCORPORATED.

Sicherheitsprobleme bitte vertraulich an [info@strefabadan.pl](mailto:info@strefabadan.pl) melden, nur mit synthetischen Daten.
