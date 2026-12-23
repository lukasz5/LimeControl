<?php
// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (C) 2026 LimeControl contributors

/** Odczyt pytań tablicowych, ich konfiguracji i obrazów ankiety. */
final class LcirQuestions
{
    /** A: 5 punktów, B: 10 punktów, C: tak/niepewne/nie, E: wzrost/bez zmian/spadek, F: etykiety. */
    const TYPES = array('A', 'B', 'C', 'E', 'F');

    /** Pytania tablicowe ankiety w kolejności wyświetlania. */
    public static function all($sid, $qid = null)
    {
        $query = App()->db->createCommand()->select('q.qid, q.title, q.type, q.mandatory, q.gid')->from('{{questions}} q')
            ->join('{{groups}} g', 'g.gid = q.gid AND g.sid = q.sid')
            ->where(array('and', 'q.sid = :sid', 'q.parent_qid = 0', array('in', 'q.type', self::TYPES)), array(':sid' => (int) $sid));
        if ($qid !== null) {
            $query->andWhere('q.qid = :qid', array(':qid' => (int) $qid));
        }
        $rows = $query->order('g.group_order, q.question_order, q.qid')->queryAll();
        $out = array();
        foreach ($rows as $row) {
            $row['qid'] = (int) $row['qid'];
            $row['dropdown'] = $row['type'] === 'F' && self::attribute($row['qid'], 'use_dropdown') === '1';
            $out[$row['qid']] = $row;
        }
        return $out;
    }

    /** Wartość atrybutu pytania bez wersji językowej. */
    public static function attribute($qid, $name)
    {
        $rows = App()->db->createCommand()->select('value, language')->from('{{question_attributes}}')
            ->where('qid = :qid AND attribute = :name', array(':qid' => (int) $qid, ':name' => $name))->queryAll();
        foreach ($rows as $row) {
            if ((string) $row['language'] === '') {
                return (string) $row['value'];
            }
        }
        return '';
    }

    /** Podpytania: [['qid' => …, 'code' => …, 'texts' => [język => tekst]]]. */
    public static function elements($qid)
    {
        $rows = App()->db->createCommand()->select('q.qid, q.title, l.language, l.question')->from('{{questions}} q')
            ->leftJoin('{{question_l10ns}} l', 'l.qid = q.qid')
            ->where('q.parent_qid = :qid AND q.scale_id = 0', array(':qid' => (int) $qid))
            ->order('q.question_order, q.qid')->queryAll();
        $out = array();
        foreach ($rows as $row) {
            $id = (int) $row['qid'];
            if (!isset($out[$id])) {
                $out[$id] = array('qid' => $id, 'code' => (string) $row['title'], 'texts' => array());
            }
            if ($row['language'] !== null) {
                $out[$id]['texts'][(string) $row['language']] = self::plain($row['question']);
            }
        }
        return array_values($out);
    }

    /** Kolumny skali dla podglądu w edytorze: [['value' => …, 'texts' => [język => tekst]]]. */
    public static function columns(array $question, array $languages)
    {
        $out = array();
        if ($question['type'] === 'F') {
            $rows = App()->db->createCommand()->select('a.aid, a.code, l.language, l.answer')->from('{{answers}} a')
                ->leftJoin('{{answer_l10ns}} l', 'l.aid = a.aid')
                ->where('a.qid = :qid AND a.scale_id = 0', array(':qid' => $question['qid']))->order('a.sortorder, a.aid')->queryAll();
            foreach ($rows as $row) {
                $out[$row['aid']]['value'] = (string) $row['code'];
                if ($row['language'] !== null) {
                    $out[$row['aid']]['texts'][(string) $row['language']] = self::plain($row['answer']);
                }
            }
            return array_values($out);
        }
        $keys = array('C' => array('Y' => 'yes', 'U' => 'uncertain', 'N' => 'no'), 'E' => array('I' => 'increase', 'S' => 'same', 'D' => 'decrease'));
        if (isset($keys[$question['type']])) {
            foreach ($keys[$question['type']] as $value => $key) {
                $texts = array();
                foreach ($languages as $language) {
                    $texts[$language] = LcirTexts::text('scale', $key, $language);
                }
                $out[] = array('value' => $value, 'texts' => $texts);
            }
            return $out;
        }
        for ($i = 1; $i <= ($question['type'] === 'B' ? 10 : 5); $i++) {
            $out[] = array('value' => (string) $i, 'texts' => array_fill_keys($languages, (string) $i));
        }
        return $out;
    }

    public static function plain($html)
    {
        $text = html_entity_decode(strip_tags((string) $html), ENT_QUOTES, 'UTF-8');
        return trim((string) preg_replace('/\s+/u', ' ', $text));
    }

    // ------------------------------------------------------------------ obrazy

    public static function imageDir($sid)
    {
        return rtrim((string) App()->getConfig('uploaddir'), '/\\') . DIRECTORY_SEPARATOR . 'surveys' . DIRECTORY_SEPARATOR . (int) $sid . DIRECTORY_SEPARATOR . 'images';
    }

    /**
     * Obraz z konfiguracji: adres i wymiary albo null, gdy pliku nie ma lub nie jest obrazem JPG/PNG.
     * @return array|null ['src', 'w', 'h']
     */
    public static function image($sid, $name)
    {
        if (!LcirConfig::validImage($name)) {
            return null;
        }
        if (isset(LcirConfig::SAMPLES[$name])) {
            $file = LcirConfig::SAMPLES[$name];
            $path = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . $file;
            $src = LimeControlImageRating::asset($file);
        } else {
            $dir = realpath(self::imageDir($sid));
            $path = $dir === false ? false : realpath($dir . DIRECTORY_SEPARATOR . $name);
            // realpath rozwija dowiązania: plik musi leżeć bezpośrednio w katalogu obrazów tej ankiety.
            if ($path === false || dirname($path) !== $dir) {
                return null;
            }
            $src = self::uploadUrl() . '/surveys/' . (int) $sid . '/images/' . rawurlencode(basename($path)) . '?v=' . (int) @filemtime($path);
        }
        $size = is_file($path) ? @getimagesize($path) : false;
        if (!$size || $size[0] < 1 || $size[1] < 1 || !in_array($size[2], array(IMAGETYPE_JPEG, IMAGETYPE_PNG), true)) {
            return null;
        }
        if ($size[2] === IMAGETYPE_JPEG && self::sideways($path)) {
            $size = array($size[1], $size[0]);
        }
        return array('src' => $src, 'w' => (int) $size[0], 'h' => (int) $size[1]);
    }

    /** Zdjęcie z telefonu obrócone o 90° dopiero przy wyświetlaniu (EXIF 5–8): przeglądarka zamienia szerokość z wysokością. */
    private static function sideways($path)
    {
        $exif = function_exists('exif_read_data') ? @exif_read_data($path) : false;
        return is_array($exif) && isset($exif['Orientation']) && in_array((int) $exif['Orientation'], array(5, 6, 7, 8), true);
    }

    /** Obrazy JPG/PNG w zasobach ankiety. */
    public static function images($sid)
    {
        $dir = self::imageDir($sid);
        $out = array();
        foreach (is_dir($dir) ? (scandir($dir) ?: array()) : array() as $name) {
            if (LcirConfig::validImage($name) && ($image = self::image($sid, $name))) {
                $out[] = array('name' => $name) + $image;
                if (count($out) >= 200) {
                    break;
                }
            }
        }
        return $out;
    }

    /** Katalog upload/ jako ścieżka od korzenia serwisu (także gdy LimeSurvey działa w podkatalogu). */
    private static function uploadUrl()
    {
        $url = rtrim((string) App()->getConfig('uploadurl'), '/');
        if ($url === '' || (!preg_match('#^(https?:)?//#i', $url) && $url[0] !== '/')) {
            $url = rtrim(App()->getBaseUrl(false), '/') . '/' . ltrim($url !== '' ? $url : 'upload', '/');
        }
        return $url;
    }

    // ------------------------------------------------------------------ strona ankiety

    /** Dane dla przeglądarki respondenta albo null, gdy pytanie ma zostać zwykłą tablicą. */
    public static function respondentData($sid, $qid, $language)
    {
        $config = LcirConfig::decode(self::attribute($qid, LcirConfig::ATTRIBUTE));
        $questions = self::all($sid, $qid);
        if (!$config || !isset($questions[$qid])) {
            return null;
        }
        $image = self::image($sid, $config['image']);
        $survey = Survey::model()->findByPk($sid);
        if (!$image || !$survey) {
            return null;
        }
        // Nazwy pól bierzemy z mapy pól LimeSurvey: w wersji 6 to SIDXGIDXQID+kod, w wersji 7 Q<qid>_S<sqid>.
        $rows = array();
        foreach (createFieldMap($survey, 'full', false, false, $language) as $name => $field) {
            if (isset($field['qid'], $field['aid']) && (int) $field['qid'] === $qid && (string) $field['aid'] !== '') {
                $code = (string) $field['aid'];
                $rows[] = array('f' => (string) $name, 'p' => isset($config['points'][$code]) ? $config['points'][$code] : null);
            }
        }
        if (!$rows) {
            return null;
        }
        $image['alt'] = LcirConfig::alt($config, $language, (string) $survey->language);
        return array('id' => $qid, 'image' => $image, 'rows' => $rows, 'advance' => $config['advance'],
            'soft' => $questions[$qid]['mandatory'] === 'S',
            'lang' => $language, 'text' => LcirTexts::section('guest', $language));
    }
}
