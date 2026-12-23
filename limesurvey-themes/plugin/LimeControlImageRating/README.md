# LimeControlImageRating

Ocena poszczególnych elementów na zdjęciu produktu. Wtyczka dla LimeSurvey 6.x i 7.x, działa z każdym motywem
opartym na standardowych szablonach pytań. Wersja 1.0.0, licencja GPL-2.0-or-later.

*English version below.*

## Co robi wtyczka

- Na Twoim obrazie pojawiają się **numerowane punkty**, np. pasek, sprzączka, tarcza. Respondent wybiera punkt
  i ocenia ten element w panelu obok obrazu, a na telefonie bezpośrednio pod nim.
- Oceniony punkt zmienia wygląd i pokazuje ocenę. Widać też postęp, np. „Oceniono 3 z 5”.
- Pełna lista elementów jest zawsze dostępna. Elementy bez punktu, np. „produkt jako całość”, ocenia się z listy.
- **Odpowiedzi zapisuje samo LimeSurvey** w zwykłym pytaniu typu „Tabela”, więc trafiają do eksportu jak każde inne.
  Działają też pytania obowiązkowe i filtr tabeli. Wtyczka nie ma własnych tabel w bazie.
- Gdy wtyczka jest wyłączona, brakuje obrazu albo przeglądarka nie obsługuje JavaScriptu, respondent widzi zwykłą
  tabelę. Może ją też włączyć sam przyciskiem „Pokaż jako tabelę”.
- Obsługa myszą, dotykiem i klawiaturą, nazwy i stany dla czytników ekranu, tryb wysokiego kontrastu i wydruk.
- Teksty dla respondentów i edytor: polski, angielski, niemiecki. W innych językach ankiety teksty są angielskie.

## Instalacja

1. *Konfiguracja → Wtyczki → Prześlij i zainstaluj*: wybierz `LimeControlImageRating.zip`.
2. Kliknij *Aktywuj* przy **LimeControlImageRating**.

## Konfiguracja krok po kroku

1. Dodaj pytanie jednego z typów: „Tabela”, „Tabela (skala 5-punktowa)”, „Tabela (skala 10-punktowa)”,
   „Tabela (tak/nie/nie wiem)” albo „Tabela (wzrost/bez zmian/spadek)”.
2. W podpytaniach wpisz elementy do oceny, a w opcjach odpowiedzi skalę.
3. Otwórz *Narzędzia → Ocena elementów na zdjęciu* w górnym pasku ankiety. W LimeSurvey 7 z nowym edytorem menu
   *Narzędzia* znajdziesz na stronach ustawień ankiety (ikona koła zębatego → *Ogólne*).
4. Wgraj obraz JPG lub PNG (do 5 MB) albo wybierz obraz z zasobów ankiety. Na próbę możesz użyć dołączonej
   ilustracji zegarka.
5. Klikaj miejsca kolejnych elementów. Punkty przeciągniesz myszą, przesuniesz strzałkami albo ustawisz w polach X i Y.
6. Wpisz tekst alternatywny w każdym języku ankiety, sprawdź podgląd na komputerze i telefonie, a potem kliknij *Zapisz*.

W aktywnej ankiecie obraz i punkty można zmieniać bezpiecznie: zebrane odpowiedzi pozostają bez zmian.

## Kopiowanie, eksport i import

Konfiguracja jest atrybutem pytania: zawiera tylko nazwę pliku i położenie punktów według **kodów podpytań**. Trafia
więc do kopii ankiety i pliku `.lss`. Plik `.lss` nie zawiera jednak obrazów. Po imporcie wgraj obraz ponownie
w edytorze wtyczki, a punkty zostaną zachowane. Kopiując ankietę w panelu, zostaw zaznaczoną opcję kopiowania zasobów.
Po zmianie kodu podpytania ustaw jego punkt ponownie.

## Kolory

Wtyczka przejmuje kolory motywów LimeControl i Bootstrapa, a zbyt słaby kontrast koryguje. Własne wartości ustawisz
w CSS motywu:

```css
.lcir {
  --lcir-accent: #1f5fd0;  --lcir-on-accent: #ffffff;  --lcir-surface: #ffffff;  --lcir-text: #1c2530;
  --lcir-muted: #55606e;   --lcir-border: #7f8a98;     --lcir-radius: 12px;      --lcir-focus: #1c2530;
}
```

## Ograniczenia

- Nieobsługiwane: tabele z listami rozwijanymi, tabele dwuskalowe, tekstowe, liczbowe i „według kolumn” oraz
  własne szablony pytań bez standardowych pól wyboru. Takie pytania pozostają bez zmian.
- Punkty leżące bliżej niż 44 px wtyczka rozsuwa, a linia i kropka wskazują właściwe miejsce. Na telefonie najlepiej
  sprawdza się do około 10 punktów.
- Dłuższa ocena, która zasłoniłaby inny punkt, jest przy punkcie zastąpiona znakiem ✓. Pełny tekst jest na liście.
- Nie zapisuj pytania w edytorze LimeSurvey otwartym przed zmianą punktów: przywróciłoby to poprzedni układ.

## Dane i prywatność

Wtyczka nie zbiera dodatkowych danych, nie ustawia plików cookie i nie łączy się z zewnętrznymi serwerami. Wgrany
obraz trafia do `upload/surveys/<numer ankiety>/images` i jest dostępny publicznie pod swoim adresem, jak inne obrazy
ankiety. Gdy na serwerze działa rozszerzenie PHP GD, obraz jest zapisywany od nowa, bez metadanych takich jak
położenie GPS, i zmniejszany do 2400 px.

## Odinstalowanie

Dezaktywuj wtyczkę i usuń ją na liście wtyczek. Pytania wrócą do zwykłej tabeli, a odpowiedzi zostaną. Konfiguracja
punktów pozostaje w atrybutach pytań. Aby ją usunąć, przed dezaktywacją użyj w edytorze przycisku *Odłącz obraz*.

---

# English

Rate individual elements of a product picture. A plugin for LimeSurvey 6.x and 7.x that works with any theme based on
the standard question templates. Version 1.0.0, licence GPL-2.0-or-later.

## What it does

- **Numbered points** appear on your picture, for example strap, buckle, dial. The respondent chooses a point and rates
  that element in a panel beside the picture, or directly below it on a phone.
- A rated point changes its look and shows the rating. Progress is visible, for example "3 of 5 rated".
- The full list of elements is always available. Elements without a point, such as "the product as a whole", are rated
  from the list.
- **LimeSurvey itself stores the answers** in an ordinary array question, so they are exported like any others.
  Mandatory questions and array filters work too. The plugin has no database tables of its own.
- With the plugin off, the picture missing or no JavaScript, the respondent sees the normal table. They can also switch
  to it with "Show as a table".
- Mouse, touch and keyboard operation, names and states for screen readers, high contrast mode and print.
- Respondent texts and the editor: Polish, English, German. Other survey languages get English texts.

## Installation

1. *Configuration → Plugins → Upload & install*: choose `LimeControlImageRating.zip`.
2. Click *Activate* next to **LimeControlImageRating**.

## Setup step by step

1. Add a question of type "Array", "Array (5 point choice)", "Array (10 point choice)", "Array (Yes/No/Uncertain)" or
   "Array (Increase/Same/Decrease)".
2. Enter the elements to rate as subquestions and the scale as answer options.
3. Open *Tools → Image rating* in the survey's top bar. In LimeSurvey 7 with the new editor the *Tools* menu is on the
   survey settings pages (gear icon → *General*).
4. Upload a JPG or PNG picture (up to 5 MB) or choose one from the survey resources. The bundled wristwatch
   illustration is there to try things out.
5. Click the place of each element. Drag points, move them with the arrow keys or type X and Y values.
6. Enter alternative text in every survey language, check the desktop and phone preview, then click *Save*.

In an active survey you can safely change the picture and the points: collected responses stay as they are.

## Copying, export and import

The configuration is a question attribute holding only the file name and the point positions keyed by **subquestion
codes**, so it travels with survey copies and `.lss` files. An `.lss` file does not contain pictures, though. After an
import, upload the picture again in the plugin's editor; the points are kept. When copying a survey in the admin panel,
leave the option to copy resource files on. If you change a subquestion code, place its point again.

## Colours

The plugin takes its colours from the LimeControl themes and Bootstrap and corrects contrast that is too low. Set your
own values in the theme's CSS with the variables shown in the Polish section above.

## Limits

- Not supported: arrays with dropdowns, dual scale, text, number and "by column" arrays, and custom question templates
  without standard radio buttons. Such questions are left untouched.
- Points closer than 44 px are moved apart; a line and a dot mark the exact place. On phones up to about 10 points
  work best.
- A longer rating that would cover another point is replaced by a ✓ at the point. The full text is in the list.
- Do not save the question in a LimeSurvey editor tab opened before you changed the points: it would restore the
  previous layout.

## Data and privacy

The plugin collects no additional data, sets no cookies and contacts no external servers. An uploaded picture is stored
in `upload/surveys/<survey ID>/images` and is publicly available at its address, like other survey pictures. If the PHP
GD extension is available, the picture is re-saved without metadata such as GPS position and reduced to 2400 px.

## Uninstall

Deactivate the plugin and delete it in the plugin list. Questions become normal tables again and responses stay. The
point configuration remains in the question attributes. To remove it, use *Detach picture* in the editor before you
deactivate the plugin.
