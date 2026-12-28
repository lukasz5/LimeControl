# LimeControl: export participants of many surveys — a plugin for LimeSurvey

[Polski](pl.md) · [Français](fr.md) · [Deutsch](de.md)

LimeSurvey exports participants one survey at a time. This plugin writes the participant lists of many surveys to one Excel or CSV file, with the survey ID and title in every row.

This is an independent LimeControl product. It is not made or endorsed by LimeSurvey GmbH. LimeSurvey is a trademark of LimeSurvey GmbH.

## Features

- Search surveys by title or ID and select many at once.
- Additional attributes are matched by description. “Department” goes into one column even if it is `attribute_1` in one survey and `attribute_4` in another. Attributes without a description are matched by their technical name.
- Filters: survey completed or not, invitation sent or not, participant language.
- Choice of columns and format: Excel (.xlsx), CSV with semicolons or commas (UTF-8).
- Reads fields encrypted by LimeSurvey.
- Interface in Polish, English, French and German, following the language chosen at login.

## Installation

1. In LimeSurvey open **Configuration → Plugins** and upload `LimeControlParticipantsExport-<version>.zip`.
2. Activate the plugin. **Participant export** appears in the top menu.

Uploading a plugin requires LimeSurvey administrator rights. Excel files need the PHP `zip` extension; CSV works without it.

## Permissions and personal data

Users see only surveys where they have the **Participants: export** permission, the same one LimeSurvey's own export requires. The plugin checks it again on download.

The plugin only reads data, creates no tables and sends nothing elsewhere. The temporary file is deleted after the download. The downloaded file contains personal data and, if you keep that column, survey access codes.

In CSV, values starting with `=`, `+`, `-` or `@` get an apostrophe so that a spreadsheet does not run them as formulas. This includes phone numbers with a `+`. You can turn it off. Values in the Excel file stay unchanged, because they are stored as text.

## Compatibility

Version 1.0.0 passed tests on LimeSurvey 6.5.1, 6.15.12, 7.10.0 and 7.16.0 with PHP 8.3; 6.15.12, 7.10.0 and 7.16.0 on both MariaDB and PostgreSQL. It installs on LimeSurvey 6.5 or later in the 6 series and 7.10 or later in the 7 series. Versions in between were not tested separately. LimeSurvey 6.5.1 does not support PHP 8.3, so one deprecated call was corrected in the test copy of that version; on your server use a PHP version your LimeSurvey supports.

License: GPL-2.0-or-later.
