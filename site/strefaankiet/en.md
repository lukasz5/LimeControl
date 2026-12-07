# StrefaAnkiet plugins for LimeSurvey 1.0.1

[Wersja polska](README.md)

Five free plugins for LimeSurvey Community Edition and a command-line converter. Respondents keep filling in the survey in your LimeSurvey. The plugins add questionnaire and response export and, once a survey is linked to a [StrefaAnkiet](https://strefaankiet.pl) account, Amazon SES mailing, CATI/CAPI fieldwork and analysis.

Licence: GPL-2.0 or later (`LICENSE` file). Developed by [strefabadan.pl](https://strefabadan.pl). LimeSurvey is a trademark of LimeSurvey GmbH; these plugins are an independent project.

## Contents

| Package | StrefaAnkiet account | What it does |
| --- | --- | --- |
| `StrefaSurveyExchange-1.0.1.zip` | no | Tools → download the questionnaire as LSS or as a JSON package with a field map and a report of elements that cannot be transferred. Strips other plugins’ settings from the export. Checks that ranking fields are complete before the survey is activated. |
| `StrefaResponseExport-1.0.1.zip` | no | Tools → coded responses of an active survey as JSON, in pages of up to 1000 rows. Skips tokens, IP addresses, the referrer and timings. Requires read and export permission for the survey’s responses. |
| `StrefaWorkspace-1.0.1.zip` | yes | Shortcuts to the study in StrefaAnkiet in the survey menu. A survey is linked to a study only through an explicit SID → study ID map. Links grant no permissions. |
| `StrefaInvitationRelay-1.0.1.zip` | yes | LimeSurvey invitations and reminders for linked surveys go through your company’s Amazon SES channel in StrefaAnkiet. Without SES confirmation the participant is not marked as notified and nothing falls back to SMTP. |
| `StrefaResearch-1.0.1.zip` | yes | A research workspace in LimeSurvey: projects, CAPI assignments, CATI workstation and coordination, mail campaigns, respondents, qualitative research and response analysis. |
| `StrefaConverters-1.0.1.zip` | no | CLI converters: LSS ↔ JSON with a SHA-256 checksum, and responses from JSON, CSV and the VV export. Codes with leading zeros (e.g. `001`) stay text. |

Install each plugin separately — only the ones you need. The packages are independent: each carries its own copy of the shared classes in `lib/`.

## Requirements

- LimeSurvey CE 6 or 7. Tested on 6.15.12 and 7.10.0.
- PHP 8.1 or later with the `dom`, `json`, `zip` and `mbstring` extensions. Plugins that connect to the platform also need `curl`.
- For StrefaResearch: PostgreSQL or MySQL with InnoDB (writes use transactions).

## Installation

1. In LimeSurvey open **Configuration → Plugins → Upload & install** and choose the plugin ZIP.
2. After the upload click **Install**, then **Activate**.
3. For plugins that use a StrefaAnkiet account, open the plugin settings and fill in the survey map (see below).
4. Check that the survey’s **Tools** menu shows “StrefaAnkiet · …” items. Only users with the matching survey permissions see them.

Update: upload a newer ZIP of the same plugin. Settings stay in the LimeSurvey database. Removal: deactivate and uninstall the plugin in Plugin Manager; data in StrefaAnkiet is not touched.

The admin interface (menus, settings, messages) and the StrefaResearch panels follow the LimeSurvey interface language: Polish or English.

## Connecting to StrefaAnkiet

Access keys never go into plugin forms or the browser. Set them as environment variables of the PHP process of your LimeSurvey server (e.g. in the PHP-FPM or container configuration). Generate the keys in your company’s integration settings in StrefaAnkiet.

| Plugin | Plugin settings | Environment variables |
| --- | --- | --- |
| StrefaWorkspace | `platformUrl`, `studyMap`, e.g. `{"123456": 42}` | none |
| StrefaInvitationRelay | `platformUrl`, `studyMap`, e.g. `{"123456": 42}` | `STREFA_MAIL_TOKEN_<SID>`, `STREFA_MAIL_IDEMPOTENCY_SECRET` (at least 32 characters), optionally `STREFA_MAIL_ENVIRONMENT_<SID>`, `STREFA_MAIL_CA_FILE` |
| StrefaResearch | `platformUrl`, `researchMap`, e.g. `{"123456": {"project_id": 42, "quantitative_survey_id": 58}}` | `STREFA_HEADLESS_TOKEN_<SID>`, `STREFA_HEADLESS_ENVIRONMENT_<SID>`, optionally `STREFA_HEADLESS_CA_<SID>` |

Additional StrefaResearch features are switched on explicitly: mail campaigns (`STREFA_MAIL_CAMPAIGN_*`), CAPI fieldwork (`STREFA_FIELDWORK_*`), the CATI runner (`STREFA_CATI_RUNNER_ENABLED=1`, `STREFA_CATI_ATTESTATION_KEY_<ID>`, a private lock directory `STREFA_CATI_LOCK_DIRECTORY` with `0700` permissions). Without these variables the features stay off. You get the values together with the keys in the StrefaAnkiet integration panel.

The **StrefaAnkiet · Connection diagnostics** item in the survey menu checks the address, certificate, key and map without changing any data.

## Compatibility

| LimeSurvey CE | PHP | Result |
| --- | --- | --- |
| 6.15.12 | 8.1+ | installation, export, SES mailing (with a simulated provider), CAPI, report downloads — tested |
| 7.10.0 | 8.1+ | as above — tested |
| other 6.x and 7.x releases | 8.1+ | expected to work; report a problem if they do not |

LSS conversion is not fully lossless: wider ExpressionScript, randomisation, dynamic validation and some survey resources are listed in the report for manual review, and the original LSS always stays in the package.

## Security

- The plugins use LimeSurvey sessions and permissions; there is no shared key for all users.
- Connection errors fail closed: without confirmation nothing changes on the LimeSurvey side.
- Logs never contain addresses, tokens, message content or API responses.

Report vulnerabilities privately to info@strefabadan.pl.

## Support

Questions about the account and services: [strefaankiet.pl](https://strefaankiet.pl). Version history: `CHANGELOG.md`.
