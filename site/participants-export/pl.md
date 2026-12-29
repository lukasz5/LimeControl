# LimeControl: eksport uczestników wielu ankiet — wtyczka dla LimeSurvey

[English](en.md) · [Français](fr.md) · [Deutsch](de.md)

LimeSurvey eksportuje uczestników osobno dla każdej ankiety. Ta wtyczka zapisuje listy uczestników wielu ankiet w jednym pliku Excel lub CSV, a w każdym wierszu podaje ID i tytuł ankiety.

To niezależny produkt LimeControl. Nie jest tworzony ani firmowany przez LimeSurvey GmbH. LimeSurvey jest znakiem towarowym LimeSurvey GmbH.

## Co potrafi

- Wyszukiwanie ankiet po tytule lub ID i zaznaczanie wielu naraz.
- Atrybuty dodatkowe łączone według opisu. „Dział” trafia do jednej kolumny, nawet jeśli w jednej ankiecie to `attribute_1`, a w innej `attribute_4`. Atrybuty bez opisu są łączone według nazwy technicznej.
- Filtry: ankieta ukończona lub nie, zaproszenie wysłane lub nie, język uczestnika.
- Wybór kolumn oraz formatu: Excel (.xlsx), CSV ze średnikiem lub z przecinkiem (UTF-8).
- Odczyt pól zaszyfrowanych przez LimeSurvey.
- Interfejs po polsku, angielsku, francusku i niemiecku, zgodnie z językiem wybranym przy logowaniu.

## Instalacja

1. W LimeSurvey otwórz **Konfiguracja → Wtyczki** i wgraj plik `LimeControlParticipantsExport-<wersja>.zip`.
2. Włącz wtyczkę. W górnym menu pojawi się **Eksport uczestników**.

Wgranie wtyczki wymaga uprawnień administratora LimeSurvey. Pliki Excel wymagają rozszerzenia PHP `zip`; bez niego działa CSV.

## Uprawnienia i dane osobowe

Użytkownik widzi tylko ankiety, w których ma uprawnienie **Uczestnicy: eksport**, to samo, którego wymaga eksport wbudowany w LimeSurvey. Wtyczka sprawdza je ponownie przy pobieraniu.

Wtyczka tylko odczytuje dane, nie tworzy tabel i niczego nie wysyła na zewnątrz. Plik tymczasowy jest usuwany po pobraniu. Pobrany plik zawiera dane osobowe i, jeśli zostawisz tę kolumnę, kody dostępu do ankiet.

W CSV wartości zaczynające się od `=`, `+`, `-` lub `@` dostają apostrof, aby arkusz nie uruchomił ich jako formuły. Dotyczy to też numerów telefonów z `+`. Możesz to wyłączyć. W pliku Excel wartości pozostają bez zmian, bo są zapisane jako tekst.

## Zgodność

Wersja 1.0.0 przeszła testy na LimeSurvey 6.5.1, 6.15.12, 7.10.0 i 7.16.0 z PHP 8.3, a 6.15.12, 7.10.0 i 7.16.0 zarówno na MariaDB, jak i PostgreSQL. Instaluje się od LimeSurvey 6.5 w serii 6 i od 7.10 w serii 7. Wersji pomiędzy nie sprawdzono osobno. LimeSurvey 6.5.1 nie obsługuje PHP 8.3, dlatego w testowej kopii tej wersji poprawiono jedno przestarzałe wywołanie; na serwerze używaj wersji PHP, którą wspiera Twoje LimeSurvey.

Licencja: GPL-2.0-or-later.
