# Archiwum zgłoszeń LimeControl Campaigns

Wtyczkę i materiały do ćwiczeń można pobrać bezpośrednio z publicznej strony produktu. W produkcyjnym Compose tryb `CAMPAIGNS_PILOT_ENABLED=archive` zwraca HTTP 410 dla dawnego adresu formularza. Dotychczasowe wpisy na woluminie `app-data` podlegają tej samej retencji. Wpisy mające co najmniej 180 dni są usuwane przy uruchomieniu aplikacji i podczas godzinnego czyszczenia.

## Odczyt wcześniejszego zgłoszenia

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

## Kontrola po wdrożeniu

Odczyt `curl -s -o /dev/null -w '%{http_code}' https://limecontrol.eu/api/campaigns/pilot` zwraca `410`. Wersje PL, EN i DE oferują pobranie instalatora, raportu oraz pakietu ćwiczeniowego.
