<?php
// SPDX-License-Identifier: GPL-2.0-or-later
/** @var string $uiLanguage @var string $title @var string $back @var string $json */
$t = static function ($key) {
    return CHtml::encode(LcirTexts::admin($key));
};
?><!doctype html>
<html lang="<?= CHtml::encode($uiLanguage) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?= $t('title') . ' · ' . CHtml::encode($title) ?></title>
<link rel="stylesheet" href="<?= CHtml::encode(LimeControlImageRating::asset('image-rating.css')) ?>">
<link rel="stylesheet" href="<?= CHtml::encode(LimeControlImageRating::asset('editor.css')) ?>">
</head>
<body>
<a class="ed-skip" href="#ed-main"><?= $t('skip') ?></a>
<header class="ed-top">
    <a class="ed-back" href="<?= CHtml::encode($back) ?>"><span aria-hidden="true">←</span> <?= $t('back') ?></a>
    <div class="ed-heading">
        <h1><?= $t('title') ?></h1>
        <p><?= CHtml::encode($title) ?></p>
    </div>
    <div class="ed-actions" id="ed-actions"></div>
</header>
<main id="ed-main" tabindex="-1">
    <div id="ed-app"></div>
    <noscript><p class="ed-note ed-note-warn"><?= $t('noscript') ?></p></noscript>
</main>
<div id="ed-status" class="ed-toast" role="status" aria-live="polite"></div>
<script type="application/json" id="ed-config"><?= $json ?></script>
<script src="<?= CHtml::encode(LimeControlImageRating::asset('image-rating.js')) ?>"></script>
<script src="<?= CHtml::encode(LimeControlImageRating::asset('editor.js')) ?>"></script>
</body>
</html>
