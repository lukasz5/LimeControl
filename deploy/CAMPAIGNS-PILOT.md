# Obsługa zgłoszeń do pilotażu LimeControl Campaigns

Publiczny formularz wysyła dane na `POST https://limecontrol.eu/api/campaigns/pilot`. Traefik kieruje wyłącznie tę ścieżkę z domeny strony do serwisu `app`. Publiczny Compose włącza obsługę zmienną `CAMPAIGNS_PILOT_ENABLED=1`. Repozytorium, katalog `site/`, analityka strony i logi aplikacji nie są rejestrem zgłoszeń.

Koordynator pilotażu sprawdza nowe zgłoszenia w rejestrze na serwerze i odpowiada pod podany adres. Podczas zapisu aplikacja wyświetla nadawcy numer zgłoszenia. Do odbioru nie jest wymagany serwer pocztowy. Powtórzenie identycznych danych w ciągu 24 godzin zwraca ten sam numer. Treść formularza jest przechowywana w `/app/data/campaigns-pilot/applications.sqlite` na nazwanym woluminie `app-data`. Proces usuwa wpisy mające co najmniej 180 dni przy każdym uruchomieniu oraz co godzinę podczas pracy.

## Przegląd nowych zgłoszeń

Uprawniony operator wykonuje polecenia na serwerze produkcyjnym w katalogu `/home/lukasz/opt/web/limecontrol`. Poniższy odczyt wyświetla daty i referencje z ostatnich siedmiu dni. Wynik nie zawiera adresów e-mail i opisu kampanii.

```sh
docker compose exec -T app node --input-type=module -e '
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync("/app/data/campaigns-pilot/applications.sqlite", { readOnly: true });
const rows = db.prepare("SELECT created_at,reference FROM applications WHERE created_at >= ? ORDER BY created_at DESC").all(Date.now() - 7 * 86400000);
for (const row of rows) console.log(new Date(row.created_at).toISOString(), row.reference);
db.close();
'
```

Aby rozpatrzyć konkretne zgłoszenie, wpisz jego numer. Polecenie pobiera tylko ten rekord. Wklejaj dane kontaktowe wyłącznie do kanałów przeznaczonych do obsługi wniosku.

```sh
docker compose exec -T app node --input-type=module -e '
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync("/app/data/campaigns-pilot/applications.sqlite", { readOnly: true });
const record = db.prepare("SELECT reference,created_at,organisation_type,organisation,email,description,language FROM applications WHERE reference=?").get(process.argv[1]);
if (!record) process.exitCode = 1;
else console.log(JSON.stringify(record, null, 2));
db.close();
' 'NUMER-ZGŁOSZENIA'
```

## Kontrola odbioru po wdrożeniu

Do syntetycznej próby z uprawnionym operatorem użyj organizacji oznaczonej jako `QA LimeControl Campaigns` i adresu w domenie `example.invalid`. Potwierdzenie odczytu sprawdzaj wyłącznie dla numeru zwróconego przez formularz. Poniższe polecenie podaje wyłącznie wynik porównania, bez wyświetlania innych zgłoszeń.

```sh
docker compose exec -T app node --input-type=module -e '
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync("/app/data/campaigns-pilot/applications.sqlite", { readOnly: true });
const test = db.prepare("SELECT 1 FROM applications WHERE reference=? AND organisation=? AND email=?").get(process.argv[1], "QA LimeControl Campaigns", "qa@example.invalid");
console.log(test ? "Potwierdzono zapis testowy" : "Brak wskazanego wpisu testowego");
if (!test) process.exitCode = 1;
db.close();
' 'NUMER-TESTOWEGO-ZGŁOSZENIA'
```
