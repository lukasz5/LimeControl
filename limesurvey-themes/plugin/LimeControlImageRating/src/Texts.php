<?php
// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (C) 2026 LimeControl contributors

/** Teksty PL/EN/DE z i18n.php; brakujący język albo klucz = angielski. */
final class LcirTexts
{
    private static $all;

    /** @return array<string, string> cała sekcja w danym języku */
    public static function section($section, $language)
    {
        if (self::$all === null) {
            self::$all = require dirname(__DIR__) . '/i18n.php';
        }
        $code = strtolower(substr((string) $language, 0, 2));
        $texts = self::$all[$section];
        return (isset($texts[$code]) ? $texts[$code] : array()) + $texts['en'];
    }

    public static function text($section, $key, $language)
    {
        $texts = self::section($section, $language);
        return isset($texts[$key]) ? $texts[$key] : $key;
    }

    /** Tekst panelu administracyjnego w języku zalogowanej osoby. */
    public static function admin($key)
    {
        return self::text('admin', $key, App()->getLanguage());
    }
}
