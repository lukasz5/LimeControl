# Telefoniczne badanie CATI w LimeSurvey

## Pierwsze badanie

Wersja 0.1 obsługuje ankiety imienne z jedną odpowiedzią na token. Wybierz kwestionariusz bez pytań o przesłanie pliku, z wyłączoną edycją po zakończeniu.

1. W menedżerze wtyczek LimeSurvey CE wgraj ZIP **LimeControlCati**, zainstaluj i aktywuj wtyczkę. Zaimportuj do LimeSurvey plik `cati-library.lss`. Zawiera dwa pytania o bibliotekę, każde na oddzielnej stronie, po polsku, angielsku i niemiecku.
2. Utwórz tabelę uczestników i aktywuj ankietę w trybie imiennym, z zapamiętywaniem odpowiedzi dla tokenu. W tabeli sprawdź obecność pola „Telefon” (`attribute_1`). Jeśli podczas importu nie zostało utworzone, dodaj pierwsze pole dodatkowe o tej nazwie. Zaimportuj `participants.csv` jako UTF-8 z przecinkiem, wraz z dodatkowym polem. Wygeneruj brakujące tokeny.
3. Koordynator otwiera CATI w narzędziach ankiety, wybiera profil telefonii, konta zespołu oraz pole telefonu. Przegląda próbę i dodaje wybranych uczestników do kolejki. Dla każdej ankiety użyj jej rzeczywistego numeru SID.
4. Ankieter pobiera sprawę. Po uzyskaniu zgody rozmówcy otwiera natywny kwestionariusz. Wynik kontaktu i termin oddzwonienia zapisuje w panelu. Aby przećwiczyć wznowienie, odpowiedz na pierwsze pytanie, przejdź dalej, zamknij kwestionariusz i otwórz go dla tej samej sprawy. Po zakończeniu drugiej strony sprawdź jedną kompletną odpowiedź w LimeSurvey.

Numery z CSV są fikcyjne. Do ćwiczenia z dźwiękiem wpisz autoryzowany numer testowy z dostępem do obu końców rozmowy. Koszty połączeń wynikają z umowy z operatorem.

### Skrypt rozmowy do ćwiczenia

Po potwierdzeniu rozmówcy, przed otwarciem kwestionariusza, powiedz: „Dzień dobry, nazywam się [imię i nazwisko] i dzwonię z [organizacja]. Zbieramy opinie o bibliotece. Mam dwa pytania, rozmowa potrwa około minuty. Czy mogę je teraz zadać?”.

Po zgodzie otwórz kwestionariusz. Jeśli rozmówca woli inny termin, zapytaj: „Kiedy mogę zadzwonić ponownie?”. Zapisz termin lub odmowę w panelu CATI. Po drugim pytaniu zakończ: „To już wszystkie pytania. Dziękuję za udział i życzę miłego dnia”.

## Profile telefonii

| Profil | Przygotowanie stanowiska i operatora |
| --- | --- |
| Dowolny softphone | Ustaw swoją aplikację telefoniczną jako domyślną dla odnośników `tel:`. Sprawdź konto SIP lub własną centralę w tej aplikacji. Kliknięcie w panelu przekazuje jej numer. Ankieter potwierdza wynik ręcznie. |
| Twilio | Przygotuj konto z Programmable Voice, klucz API, TwiML App i numer głosowy przypisany tej ankiecie. Ustaw adres wychodzący z kreatora jako **Voice Request URL** aplikacji, a przychodzący jako **A call comes in** numeru. Użyj POST. Ankieter otwiera panel przez HTTPS, włącza telefon w przeglądarce i udziela dostępu do mikrofonu. |
| DIDWW phone.systems | Aktywuj aplikację phone.systems na stanowisku. Skonfiguruj prezentację dedykowanego numeru przy połączeniach wychodzących i przypisz jego ruch przychodzący do grupy dzwonienia ankieterów. W ustawieniach webhooków phone.systems wpisz wspólny adres z kreatora i zapisz sekret podpisu w konfiguracji serwera. Panel otwiera aplikację przez `phone.systems://`. |
| DIDWW przez Twilio BYOC | Przygotuj stanowisko jak dla Twilio. W Twilio utwórz trunk BYOC. Skonfiguruj odbiór ruchu z DIDWW w domenie SIP z uwierzytelnieniem, a w polityce połączeń wychodzących wskaż punkt końcowy DIDWW. W DIDWW skieruj dedykowany numer na domenę SIP Twilio. Ustaw adres przychodzący z kreatora w obsłudze połączeń trunku i domeny SIP. Zapisz SID trunku w `byoc_sid`. |

Przy Twilio i BYOC ankieter gotowy do przyjmowania rozmów powinien mieć aktywny telefon w otwartym panelu. Znany kontakt trafia najpierw do dostępnego opiekuna, potem do dostępnego zespołu. W phone.systems dzwonieniem zarządza grupa operatora. Koordynator weryfikuje połączenia wymagające ręcznego przypisania. Wtyczka pracuje bez nagrywania audio.

## Konfiguracja serwera

Przy `softphone` wystarczy obsługa `tel:`. Dla pozostałych profili skopiuj strukturę z `provider.example.json` do prywatnego pliku poza katalogiem udostępnianym przez WWW. Przekaż PHP ścieżkę w zmiennej `LIMECONTROL_CATI_CONFIG` i ogranicz dostęp do pliku do procesu PHP i administratora. `public_base_url` ma wskazywać publiczny adres wejściowy LimeSurvey używany przez operatora. Podmień `123456` na SID ankiety.

- Twilio potrzebuje `account_sid`, `key_sid`, `key_secret`, `auth_token`, `app_sid` i `caller_id`. Numer zapisz w formacie E.164 z prefiksem kraju.
- BYOC korzysta z tych samych pól i `byoc_sid`. Numer nadawcy musi być dopuszczony u operatora.
- DIDWW phone.systems potrzebuje `didww_secret` i `didww_number`. Wskaż osobny numer badania. Użyj adresu webhooka wygenerowanego dla instalacji.

Przed użyciem na prawdziwej próbie sprawdź ze swoim operatorem połączenie wychodzące, przychodzące, audio w obu kierunkach oraz sygnał zajętości lub brak odpowiedzi. Samo otwarcie aplikacji telefonicznej nie potwierdza odebrania rozmowy.

**Status pilotażu 0.1.0.** W LimeSurvey CE 6.17.19, 7.11.0 i 7.16.0 lokalnie sprawdzono instalację i aktualizację ZIP, import ćwiczenia, wznowienie po przekazaniu sprawy i zapis jednej ukończonej odpowiedzi. Test endpointów HTTP używa fikcyjnych danych i podpisów operatorów. Rzeczywiste rozmowy i audio pozostają do sprawdzenia na koncie operatora.

[Twilio Voice SDK](https://www.twilio.com/docs/voice/sdks) · [Twilio BYOC](https://www.twilio.com/docs/voice/bring-your-own-carrier-byoc) · [DIDWW phone.systems](https://doc.didww.com/phone-systems/app/additional-resources/integration-protocols.html) · [Zdarzenia DIDWW](https://doc.didww.com/phone-systems/Settings/webhooks/webhook-event-reference.html)
