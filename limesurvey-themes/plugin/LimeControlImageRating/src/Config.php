<?php
// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (C) 2026 LimeControl contributors

/**
 * Model konfiguracji zapisywanej w atrybucie pytania. Bez zależności od LimeSurvey, więc testowalny osobno.
 *
 * {"v":1,"image":"watch.jpg","advance":"button","alt":{"pl":"…","en":"…"},"points":{"STRAP":{"x":71.5,"y":32}}}
 *
 * Tylko nazwa pliku (bez ścieżki i bez numeru ankiety) i kody podpytań, dlatego kopia ankiety, eksport/import .lss
 * i zmiana numerów pytań niczego nie psują.
 */
final class LcirConfig
{
    const ATTRIBUTE = 'lcir_config';
    const MAX_BYTES = 60000;
    const MAX_POINTS = 200;
    const MAX_ALT = 300;
    const ADVANCE = array('button', 'auto');
    /** Obrazy dołączone do wtyczki: zastrzeżona nazwa => plik w assets/. */
    const SAMPLES = array('sample:watch' => 'sample-watch.jpg');
    /** Bez ukośników, dwukropka, znaków sterujących, kropki na początku i „..”; reszta jak w nazwach plików z dysku. */
    const FILE = '/^(?!\.)(?!.*\.\.)[^\/\\\\:\p{Cc}\p{Zl}\p{Zp}]{1,200}\.(?:jpe?g|png)$/iuD';
    const CODE = '/^[A-Za-z0-9_-]{1,50}$/D';
    const LANGUAGE = '/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,12}){0,3}$/D';

    /** Tylko nazwa pliku JPG/PNG: bez ukośników, bez „..”, bez kropki na początku. */
    public static function validImage($name)
    {
        return is_string($name) && (isset(self::SAMPLES[$name]) || preg_match(self::FILE, $name) === 1);
    }

    /**
     * Ścisła walidacja. Używana przy zapisie i przy każdym odczycie (atrybut mógł przyjść z cudzego pliku .lss).
     *
     * @param mixed $raw zdekodowany JSON
     * @return array|null poprawna konfiguracja albo null
     */
    public static function normalize($raw)
    {
        if (!is_array($raw) || !isset($raw['v'], $raw['image']) || $raw['v'] !== 1 || !self::validImage($raw['image'])) {
            return null;
        }
        $advance = isset($raw['advance']) ? $raw['advance'] : 'button';
        $alts = isset($raw['alt']) ? $raw['alt'] : array();
        $points = isset($raw['points']) ? $raw['points'] : array();
        if (!in_array($advance, self::ADVANCE, true) || !is_array($alts) || !is_array($points)
            || count($points) > self::MAX_POINTS || count($alts) > 200) {
            return null;
        }
        $alt = array();
        foreach ($alts as $language => $text) {
            if (!preg_match(self::LANGUAGE, (string) $language) || !is_string($text) || !mb_check_encoding($text, 'UTF-8')) {
                return null;
            }
            $text = trim((string) preg_replace('/[\p{Cc}\s]+/u', ' ', $text));
            if (mb_strlen($text, 'UTF-8') > self::MAX_ALT) {
                return null;
            }
            if ($text !== '') {
                $alt[(string) $language] = $text;
            }
        }
        $clean = array();
        foreach ($points as $code => $point) {
            if (!preg_match(self::CODE, (string) $code) || !is_array($point) || !isset($point['x'], $point['y'])
                || !self::percent($point['x']) || !self::percent($point['y'])) {
                return null;
            }
            $clean[(string) $code] = array('x' => round((float) $point['x'], 2), 'y' => round((float) $point['y'], 2));
        }
        return array('v' => 1, 'image' => $raw['image'], 'advance' => $advance, 'alt' => $alt, 'points' => $clean);
    }

    private static function percent($value)
    {
        return (is_int($value) || is_float($value)) && is_finite((float) $value) && $value >= 0 && $value <= 100;
    }

    /** @return array|null */
    public static function decode($json)
    {
        if (!is_string($json) || $json === '' || strlen($json) > self::MAX_BYTES) {
            return null;
        }
        return self::normalize(json_decode($json, true, 6));
    }

    /** Zapis do atrybutu; puste mapy i kody liczbowe („1”, „2”) zostają obiektami JSON. */
    public static function encode(array $config)
    {
        $config['alt'] = (object) $config['alt'];
        $config['points'] = (object) $config['points'];
        return self::json($config);
    }

    /** JSON bezpieczny także wewnątrz elementu <script>. */
    public static function json($data)
    {
        return json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_INVALID_UTF8_SUBSTITUTE);
    }

    /** Tekst alternatywny w języku ankiety, potem w języku podstawowym, potem pierwszy podany. */
    public static function alt(array $config, $language, $base)
    {
        foreach (array($language, $base) as $key) {
            if (isset($config['alt'][$key])) {
                return $config['alt'][$key];
            }
        }
        return $config['alt'] ? (string) reset($config['alt']) : '';
    }
}
