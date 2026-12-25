# LimeControl: Teilnehmer mehrerer Umfragen exportieren — ein Plugin für LimeSurvey

[Polski](pl.md) · [English](en.md) · [Français](fr.md)

LimeSurvey exportiert Teilnehmer für jede Umfrage einzeln. Dieses Plugin schreibt die Teilnehmerlisten mehrerer Umfragen in eine einzige Excel- oder CSV-Datei, jede Zeile enthält ID und Titel der Umfrage.

Dies ist ein unabhängiges Produkt von LimeControl. Es wird von der LimeSurvey GmbH weder hergestellt noch unterstützt. LimeSurvey ist eine Marke der LimeSurvey GmbH.

## Funktionen

- Umfragen nach Titel oder ID suchen und mehrere auf einmal auswählen.
- Zusätzliche Attribute werden nach ihrer Beschreibung zusammengeführt. „Abteilung“ steht in einer Spalte, auch wenn es in einer Umfrage `attribute_1` und in einer anderen `attribute_4` ist. Attribute ohne Beschreibung werden nach ihrem technischen Namen zusammengeführt.
- Filter: Umfrage abgeschlossen oder nicht, Einladung gesendet oder nicht, Sprache des Teilnehmers.
- Auswahl der Spalten und des Formats: Excel (.xlsx), CSV mit Semikolon oder Komma (UTF-8).
- Liest von LimeSurvey verschlüsselte Felder.
- Oberfläche auf Polnisch, Englisch, Französisch und Deutsch, je nach der beim Anmelden gewählten Sprache.

## Installation

1. Öffnen Sie in LimeSurvey **Konfiguration → Plugins** und laden Sie `LimeControlParticipantsExport-<Version>.zip` hoch.
2. Aktivieren Sie das Plugin. Im oberen Menü erscheint **Teilnehmerexport**.

Zum Hochladen brauchen Sie Administratorrechte in LimeSurvey. Excel-Dateien benötigen die PHP-Erweiterung `zip`; CSV funktioniert auch ohne sie.

## Rechte und personenbezogene Daten

Benutzer sehen nur Umfragen, für die sie das Recht **Teilnehmer: Export** haben, dasselbe, das der eingebaute Export von LimeSurvey verlangt. Das Plugin prüft es beim Herunterladen erneut.

Das Plugin liest nur Daten, legt keine Tabellen an und sendet nichts nach außen. Die temporäre Datei wird nach dem Herunterladen gelöscht. Die heruntergeladene Datei enthält personenbezogene Daten und, wenn Sie diese Spalte behalten, die Zugangscodes zu den Umfragen.

In CSV-Dateien erhalten Werte, die mit `=`, `+`, `-` oder `@` beginnen, einen Apostroph, damit eine Tabellenkalkulation sie nicht als Formel ausführt. Das betrifft auch Telefonnummern mit `+`. Sie können das abschalten. In der Excel-Datei bleiben die Werte unverändert, weil sie als Text gespeichert sind.

## Kompatibilität

Version 1.0.0 wurde mit LimeSurvey 6.5.1, 6.15.12, 7.10.0 und 7.16.0 unter PHP 8.3 getestet, 6.15.12, 7.10.0 und 7.16.0 sowohl mit MariaDB als auch mit PostgreSQL. Sie lässt sich ab LimeSurvey 6.5 in der Reihe 6 und ab 7.10 in der Reihe 7 installieren. Die Versionen dazwischen wurden nicht einzeln getestet. LimeSurvey 6.5.1 unterstützt PHP 8.3 nicht, deshalb wurde in der Testkopie dieser Version ein veralteter Aufruf korrigiert. Verwenden Sie auf Ihrem Server eine PHP-Version, die Ihr LimeSurvey unterstützt.

Lizenz: GPL-2.0-or-later.
