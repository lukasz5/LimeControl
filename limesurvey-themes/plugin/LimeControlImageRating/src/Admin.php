<?php
// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (C) 2026 LimeControl contributors

/**
 * Edytor i jego żądania JSON (trasa plugins/direct). Każda akcja wymaga zalogowania i prawa do zmiany treści
 * tej ankiety; każdy POST wymaga tokenu CSRF.
 */
final class LcirAdmin
{
    const ACTIONS = array('editor' => 'GET', 'save' => 'POST', 'detach' => 'POST', 'upload' => 'POST');
    const MAX_UPLOAD = 5242880;
    /** Najdłuższy bok przyjmowanego i zapisywanego obrazu (px). */
    const MAX_SIDE = 6000;
    const STORED_SIDE = 2400;

    public static function allowed($sid)
    {
        return !App()->user->getIsGuest() && Permission::model()->hasSurveyPermission((int) $sid, 'surveycontent', 'update');
    }

    public static function url($function, $sid, array $params = array())
    {
        return App()->createUrl('plugins/direct', array('plugin' => 'LimeControlImageRating', 'function' => $function, 'sid' => (int) $sid) + $params);
    }

    public function dispatch($function)
    {
        $request = App()->getRequest();
        if (!isset(self::ACTIONS[$function])) {
            throw new CHttpException(404);
        }
        // plugins/direct startuje w domyślnym języku serwisu; panel ma język zalogowanej osoby.
        $language = App()->session['adminlang'];
        if (is_string($language) && $language !== '' && $language !== 'auto') {
            App()->setLanguage($language);
        }
        if (App()->user->getIsGuest()) {
            if ($function === 'editor') {
                App()->user->setReturnUrl($request->getUrl());
                App()->getController()->redirect(App()->createUrl('admin/authentication/sa/login'));
            }
            $this->fail('err_login', 401);
        }
        $sid = (int) $request->getQuery('sid', 0);
        $exists = $sid && Survey::model()->findByPk($sid);
        // Ten sam komunikat dla braku ankiety i braku uprawnień: nie zdradzamy, które numery istnieją.
        if (!$exists || !self::allowed($sid)) {
            if ($function === 'editor') {
                throw new CHttpException(403, LcirTexts::admin('err_permission'));
            }
            $this->fail('err_permission', 403);
        }
        if ($request->getRequestType() !== self::ACTIONS[$function]) {
            $this->fail('err_request', 405);
        }
        if (self::ACTIONS[$function] === 'POST') {
            $token = $request->getPost($request->csrfTokenName);
            if (!is_string($token) || !hash_equals((string) $request->getCsrfToken(), $token)) {
                $this->fail('err_csrf', 403);
            }
        }
        header('Cache-Control: private, no-store');
        header('X-Content-Type-Options: nosniff');
        $this->{'action' . ucfirst($function)}($sid);
        App()->end();
    }

    private function json(array $data, $status = 200)
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=UTF-8');
        header('X-Content-Type-Options: nosniff');
        echo LcirConfig::json($data);
        App()->end();
    }

    private function fail($key, $status)
    {
        $this->json(array('ok' => false, 'code' => $key, 'error' => LcirTexts::admin($key)), $status);
    }

    private static function revision($raw)
    {
        return $raw === '' ? '' : sha1($raw);
    }

    /**
     * Pytanie z żądania; musi być tablicą obsługiwanego typu i należeć do tej ankiety.
     * Tablica z listami rozwijanymi nie przyjmie obrazu, ale zapisaną wcześniej konfigurację można z niej usunąć.
     */
    private function question($sid, $allowDropdown = false)
    {
        $qid = App()->getRequest()->getPost('qid');
        $questions = is_string($qid) && ctype_digit($qid) ? LcirQuestions::all($sid, (int) $qid) : array();
        if (!$questions) {
            $this->fail('err_question', 404);
        }
        $question = reset($questions);
        if ($question['dropdown'] && !$allowDropdown) {
            $this->fail('err_dropdown', 422);
        }
        return $question;
    }

    private function actionEditor($sid)
    {
        $survey = Survey::model()->findByPk($sid);
        $base = (string) $survey->language;
        $languages = array_values(array_unique(array_filter(array_merge(array($base), (array) $survey->getAllLanguages()))));
        $questions = array();
        foreach (LcirQuestions::all($sid) as $qid => $row) {
            $raw = LcirQuestions::attribute($qid, LcirConfig::ATTRIBUTE);
            $config = LcirConfig::decode($raw);
            $image = $config ? LcirQuestions::image($sid, $config['image']) : null;
            $texts = App()->db->createCommand()->select('language, question')->from('{{question_l10ns}}')
                ->where('qid = :qid', array(':qid' => $qid))->queryAll();
            $title = array();
            foreach ($texts as $text) {
                $title[(string) $text['language']] = LcirQuestions::plain($text['question']);
            }
            $questions[] = array(
                'qid' => $qid,
                'code' => (string) $row['title'],
                'type' => $row['type'],
                'texts' => $title,
                'dropdown' => $row['dropdown'],
                'mandatory' => $row['mandatory'] === 'Y',
                'elements' => LcirQuestions::elements($qid),
                'columns' => LcirQuestions::columns($row, $languages),
                'config' => $config ? array('alt' => (object) $config['alt'], 'points' => (object) $config['points']) + $config : null,
                'image' => $image,
                'broken' => $raw !== '' && !$config,
                'missing' => $config && !$image,
                'rev' => self::revision($raw),
            );
        }
        $samples = array();
        foreach (array_keys(LcirConfig::SAMPLES) as $name) {
            $samples[] = array('name' => $name) + LcirQuestions::image($sid, $name);
        }
        $uiLanguage = strtolower(substr((string) App()->getLanguage(), 0, 2));
        $uiLanguage = in_array($uiLanguage, array('pl', 'de'), true) ? $uiLanguage : 'en';
        $request = App()->getRequest();
        $names = array();
        foreach ($languages as $language) {
            $names[$language] = getLanguageNameFromCode($language, false);
        }
        $config = array(
            'sid' => $sid,
            'selected' => (int) $request->getQuery('qid', 0),
            'active' => $survey->active === 'Y',
            'languages' => $languages,
            'languageNames' => $names,
            'questions' => $questions,
            'images' => LcirQuestions::images($sid),
            'samples' => $samples,
            'maxUpload' => self::MAX_UPLOAD,
            'maxAlt' => LcirConfig::MAX_ALT,
            'storedSide' => self::STORED_SIDE,
            'csrf' => array('name' => $request->csrfTokenName, 'token' => $request->getCsrfToken()),
            'urls' => array('save' => self::url('save', $sid), 'detach' => self::url('detach', $sid), 'upload' => self::url('upload', $sid)),
            'text' => LcirTexts::section('admin', App()->getLanguage()),
            'guest' => array(),
        );
        foreach ($languages as $language) {
            $config['guest'][$language] = LcirTexts::section('guest', $language);
        }
        $json = LcirConfig::json($config);
        $title = $survey->getLocalizedTitle();
        $back = App()->createUrl('surveyAdministration/view', array('surveyid' => $sid));
        // Adres upload/ może wskazywać inny host (konfiguracja LimeSurvey) — wtedy obrazy z niego też są dozwolone.
        $origin = preg_match('#^(?:https?:)?//[A-Za-z0-9.:-]+#i', (string) App()->getConfig('uploadurl'), $m) ? ' ' . ltrim($m[0], '/') : '';
        header('Content-Type: text/html; charset=UTF-8');
        header("Content-Security-Policy: default-src 'none'; connect-src 'self'; img-src 'self' data: blob:" . $origin
            . "; style-src 'self'; script-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'");
        header('Referrer-Policy: same-origin');
        require dirname(__DIR__) . '/views/editor.php';
    }

    private function actionSave($sid)
    {
        $question = $this->question($sid);
        $request = App()->getRequest();
        $config = LcirConfig::decode($request->getPost('config'));
        if (!$config) {
            $this->fail('err_config', 422);
        }
        if (!LcirQuestions::image($sid, $config['image'])) {
            $this->fail('err_image', 422);
        }
        // Zapisujemy tylko punkty istniejących podpytań i opisy w językach ankiety.
        $codes = array();
        foreach (LcirQuestions::elements($question['qid']) as $element) {
            $codes[$element['code']] = true;
        }
        $config['points'] = array_intersect_key($config['points'], $codes);
        $config['alt'] = array_intersect_key($config['alt'], array_flip((array) Survey::model()->findByPk($sid)->getAllLanguages()));
        $value = LcirConfig::encode($config);
        if (strlen($value) > LcirConfig::MAX_BYTES) {
            $this->fail('err_config', 422);
        }
        $this->store($question['qid'], $value);
        $this->json(array('ok' => true, 'rev' => self::revision($value)));
    }

    private function actionDetach($sid)
    {
        $question = $this->question($sid, true);
        $this->store($question['qid'], null);
        $this->json(array('ok' => true, 'rev' => ''));
    }

    /** Zapis (albo usunięcie) atrybutu, o ile nikt inny nie zmienił go od wczytania edytora. */
    private function store($qid, $value)
    {
        $expected = App()->getRequest()->getPost('expected');
        $db = App()->db;
        $transaction = $db->beginTransaction();
        try {
            $lock = in_array($db->getDriverName(), array('mysql', 'pgsql'), true) ? ' FOR UPDATE' : '';
            $db->createCommand('SELECT qid FROM {{questions}} WHERE qid = :qid' . $lock)->queryScalar(array(':qid' => $qid));
            $stale = !is_string($expected) || !hash_equals(self::revision(LcirQuestions::attribute($qid, LcirConfig::ATTRIBUTE)), $expected);
            if (!$stale) {
                $db->createCommand()->delete('{{question_attributes}}', 'qid = :qid AND attribute = :name', array(':qid' => $qid, ':name' => LcirConfig::ATTRIBUTE));
                if ($value !== null) {
                    $db->createCommand()->insert('{{question_attributes}}', array('qid' => $qid, 'attribute' => LcirConfig::ATTRIBUTE, 'value' => $value));
                }
            }
            $transaction->commit();
        } catch (Throwable $error) {
            if ($transaction->getActive()) {
                $transaction->rollback();
            }
            throw $error;
        }
        if ($stale) {
            $this->fail('err_stale', 409);
        }
    }

    // ------------------------------------------------------------------ wgrywanie obrazu

    private function actionUpload($sid)
    {
        $file = isset($_FILES['image']) ? $_FILES['image'] : null;
        if (!is_array($file) || !is_string($file['tmp_name'])) {
            $this->fail('err_upload', 400);
        }
        if (in_array($file['error'], array(UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE), true) || (int) $file['size'] > self::MAX_UPLOAD) {
            $this->fail('err_size', 413);
        }
        if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
            $this->fail('err_upload', 400);
        }
        $info = @getimagesize($file['tmp_name']);
        $types = array(IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png');
        $extension = strtolower((string) pathinfo((string) $file['name'], PATHINFO_EXTENSION));
        // O typie decyduje zawartość; rozszerzenie musi się z nią zgadzać.
        if (!$info || !isset($types[$info[2]]) || ($extension === 'jpeg' ? 'jpg' : $extension) !== $types[$info[2]]) {
            $this->fail('err_type', 415);
        }
        if ($info[0] < 1 || $info[1] < 1 || $info[0] > self::MAX_SIDE || $info[1] > self::MAX_SIDE) {
            $this->fail('err_dimensions', 415);
        }
        $dir = LcirQuestions::imageDir($sid);
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            $this->fail('err_write', 500);
        }
        $slug = strtolower(trim((string) preg_replace('/[^A-Za-z0-9]+/', '-', pathinfo((string) $file['name'], PATHINFO_FILENAME)), '-'));
        $name = substr($slug !== '' ? $slug : 'image', 0, 40) . '-' . bin2hex(random_bytes(4)) . '.' . $types[$info[2]];
        $path = $dir . DIRECTORY_SEPARATOR . $name;
        $result = self::reencode($file['tmp_name'], $path, $info);
        if ($result === false) {
            $this->fail('err_type', 415);
        }
        if ($result === null && !move_uploaded_file($file['tmp_name'], $path)) {
            $this->fail('err_write', 500);
        }
        @chmod($path, 0664);
        $image = LcirQuestions::image($sid, $name);
        if (!$image) {
            @unlink($path);
            $this->fail('err_write', 500);
        }
        $this->json(array('ok' => true, 'image' => array('name' => $name) + $image));
    }

    /**
     * Zapisuje obraz od nowa przez GD: usuwa metadane (np. współrzędne GPS zdjęcia) i wszystko, co dopisano do pliku,
     * uwzględnia orientację z aparatu i zmniejsza bardzo duże obrazy.
     *
     * @return bool|null true = zapisano, false = uszkodzony plik, null = GD niedostępne albo za mało pamięci
     */
    private static function reencode($source, $target, array $info)
    {
        $jpeg = $info[2] === IMAGETYPE_JPEG;
        if (!function_exists($jpeg ? 'imagecreatefromjpeg' : 'imagecreatefrompng') || !function_exists('imagecopyresampled')) {
            return null;
        }
        $limit = self::bytes((string) ini_get('memory_limit'));
        $needed = memory_get_usage() + (int) ($info[0] * $info[1] * 5 * 2.2);
        if ($limit > 0 && $needed > $limit && @ini_set('memory_limit', (string) min($needed + 16777216, 805306368)) === false) {
            return null;
        }
        $image = $jpeg ? @imagecreatefromjpeg($source) : @imagecreatefrompng($source);
        if (!$image) {
            return false;
        }
        if ($jpeg && function_exists('exif_read_data')) {
            $exif = @exif_read_data($source);
            $angles = array(3 => 180, 6 => -90, 8 => 90);
            $orientation = is_array($exif) && isset($exif['Orientation']) ? (int) $exif['Orientation'] : 1;
            if (isset($angles[$orientation]) && ($rotated = imagerotate($image, $angles[$orientation], 0))) {
                $image = $rotated;
            }
        }
        $width = imagesx($image);
        $height = imagesy($image);
        $scale = min(1, self::STORED_SIDE / max($width, $height));
        $newWidth = max(1, (int) round($width * $scale));
        $newHeight = max(1, (int) round($height * $scale));
        $copy = imagecreatetruecolor($newWidth, $newHeight);
        if (!$jpeg) {
            imagealphablending($copy, false);
            imagesavealpha($copy, true);
        }
        imagecopyresampled($copy, $image, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
        return $jpeg ? imagejpeg($copy, $target, 88) : imagepng($copy, $target, 9);
    }

    private static function bytes($value)
    {
        $number = (int) $value;
        $units = array('k' => 1024, 'm' => 1048576, 'g' => 1073741824);
        $unit = strtolower(substr(trim($value), -1));
        return isset($units[$unit]) ? $number * $units[$unit] : $number;
    }
}
