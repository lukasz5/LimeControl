<?php
// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (C) 2026 LimeControl contributors

require_once __DIR__ . '/src/Config.php';
require_once __DIR__ . '/src/Questions.php';
require_once __DIR__ . '/src/Texts.php';
require_once __DIR__ . '/src/Admin.php';

/**
 * LimeControlImageRating — ocena poszczególnych elementów na zdjęciu.
 *
 * Wtyczka rozszerza zwykłe pytanie tablicowe (typy A, B, C, E, F): podpytania to elementy obrazu, kolumny to skala.
 * Odpowiedzi zapisuje samo LimeSurvey — wtyczka nie ma własnych tabel. Bez JavaScriptu, bez obrazu albo po
 * wyłączeniu wtyczki respondent widzi zwykłą tablicę.
 *
 * Rate individual elements of a picture. Enhances an ordinary array question (types A, B, C, E, F): subquestions are
 * the elements, answer columns are the scale. LimeSurvey itself stores the answers; without JavaScript, without the
 * picture or with the plugin off the respondent gets the normal array.
 *
 * @license GPL-2.0-or-later
 * @link https://limecontrol.eu/szablony.html
 */
class LimeControlImageRating extends PluginBase
{
    const VERSION = '1.0.0';

    protected $storage = 'DbStorage';
    protected static $name = 'LimeControlImageRating';
    protected static $description = 'Rate individual elements of a picture. Answers stay in an ordinary array question.';

    public function init()
    {
        foreach (array('newQuestionAttributes', 'beforeQuestionRender', 'beforeToolsMenuRender', 'newDirectRequest') as $event) {
            $this->subscribe($event);
        }
    }

    /** Konfiguracja jest atrybutem pytania, więc trafia do eksportu .lss, kopii ankiety i kopii pytania. */
    public function newQuestionAttributes()
    {
        $this->getEvent()->append('questionAttributes', array(LcirConfig::ATTRIBUTE => array(
            'types' => implode('', LcirQuestions::TYPES),
            'category' => 'LimeControl',
            'sortorder' => 900,
            // Ukryte pole tekstowe: edytor pytania przenosi wartość bez zmian. Typ „none” kończy się w nim błędem 500,
            // a „textarea” w LimeSurvey 6 wypisuje wartość bez kodowania HTML.
            'inputtype' => 'text',
            'hidden' => true,
            'default' => '',
            'i18n' => false,
            'expression' => 0,
            'xssfilter' => false, // JSON; sprawdzany ściśle przy zapisie i przy każdym wyświetleniu (LcirConfig)
            'caption' => 'LimeControl Image Rating',
            'help' => 'Managed by the image rating editor (survey tools menu).',
        )));
    }

    public function beforeQuestionRender()
    {
        $event = $this->getEvent();
        if (!in_array($event->get('type'), LcirQuestions::TYPES, true)) {
            return;
        }
        $answers = (string) $event->get('answers');
        try {
            $data = LcirQuestions::respondentData((int) $event->get('surveyId'), (int) $event->get('qid'), App()->getLanguage());
        } catch (Throwable $error) {
            // Błąd wtyczki nigdy nie może zablokować ankiety: zostaje zwykła tablica.
            $this->log('Question ' . (int) $event->get('qid') . ': ' . $error->getMessage(), CLogger::LEVEL_WARNING);
            return;
        }
        if ($data === null) {
            return;
        }
        $cs = App()->getClientScript();
        $cs->registerCssFile(self::asset('image-rating.css'));
        $cs->registerScript('lcirJs', "document.documentElement.classList.add('lcir-js');", CClientScript::POS_HEAD);
        $cs->registerScriptFile(self::asset('image-rating.js'), CClientScript::POS_END);
        // Base64: treść pytania przechodzi przez ExpressionScript, który nawiasy klamrowe JSON-a wziąłby za wyrażenia.
        $event->set('answers', CHtml::tag('div', array(
            'class' => 'lcir-question',
            'data-lcir' => base64_encode(LcirConfig::json($data)),
        ), '<div class="lcir-native">' . $answers . '</div>'));
    }

    public function beforeToolsMenuRender()
    {
        $event = $this->getEvent();
        $sid = (int) $event->get('surveyId');
        if (!$sid || !LcirAdmin::allowed($sid)) {
            return;
        }
        $items = $event->get('menuItems') ?: array();
        $items[] = new \LimeSurvey\Menu\MenuItem(array(
            'label' => LcirTexts::admin('menu'),
            'href' => LcirAdmin::url('editor', $sid),
            'iconClass' => 'ri-map-pin-line',
        ));
        $event->set('menuItems', $items);
    }

    public function newDirectRequest()
    {
        $event = $this->getEvent();
        if ($event->get('target') === self::$name) {
            $admin = new LcirAdmin();
            $admin->dispatch((string) $event->get('function'));
        }
    }

    /**
     * Adres opublikowanego pliku z assets/. PluginBase::publish() szuka tylko w plugins/, a wtyczki wgrane przez panel
     * leżą w upload/plugins/. Wersja w adresie wymusza pobranie nowych plików po aktualizacji.
     */
    public static function asset($file)
    {
        static $base = null;
        if ($base === null) {
            $base = App()->getAssetManager()->publish(__DIR__ . DIRECTORY_SEPARATOR . 'assets');
        }
        return $base . '/' . $file . '?v=' . self::VERSION;
    }
}
