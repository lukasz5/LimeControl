<?php
// Testy modelu konfiguracji bez LimeSurvey: php config.test.php
require __DIR__ . '/../../LimeControlImageRating/src/Config.php';
$ok = array('v' => 1, 'image' => 'Zegarek ręczny (1).jpg', 'advance' => 'auto', 'alt' => array('pl' => " Zegarek\n na stole "), 'points' => array('1' => array('x' => 0, 'y' => 100), 'PASEK' => array('x' => 12.345, 'y' => 1)));
$fail = 0;
$is = function ($name, $condition) use (&$fail) { if (!$condition) { $fail++; echo "BŁĄD  $name\n"; } };
$clean = LcirConfig::normalize($ok);
$is('poprawna konfiguracja', $clean !== null && $clean['alt']['pl'] === 'Zegarek na stole' && $clean['points']['PASEK']['x'] === 12.35);
$is('kody liczbowe zostają obiektem', strpos(LcirConfig::encode($clean), '"points":{"1":') !== false);
$is('zapis i odczyt', LcirConfig::decode(LcirConfig::encode($clean)) == $clean);
$is('puste punkty', LcirConfig::encode(LcirConfig::normalize(array('v' => 1, 'image' => 'a.png'))) === '{"v":1,"image":"a.png","advance":"button","alt":{},"points":{}}');
$is('bez znaczników script w JSON', strpos(LcirConfig::json(array('a' => "</script>'&")), '<') === false);
foreach (array('../a.jpg', 'a/b.jpg', 'a\\b.jpg', '.jpg', '.htaccess', 'a.jpg.php', 'a.svg', 'a.gif', "a.jpg\n", "a\0.jpg", 'a..jpg', 'a:b.jpg', '..jpg', 'sample:x', 'http://x/a.jpg', '', null, array('a.jpg')) as $name) {
    $is('nazwa odrzucona: ' . json_encode($name), !LcirConfig::validImage($name));
}
foreach (array('a+b.jpg', 'a,b.jpg', 'kawa & mleko.png', 'product@2x.png', "x'y.jpg", "zdje\u{328}cie.JPG", '_robocze.jpeg', '100% bawełna.png') as $name) {
    $is('nazwa przyjęta: ' . $name, LcirConfig::validImage($name));
    $is('nazwa bez zmian po zapisie: ' . $name, LcirConfig::decode(LcirConfig::encode(LcirConfig::normalize(array('v' => 1, 'image' => $name))))['image'] === $name);
}
foreach (array(NAN, INF, -0.1, 100.1, '5', null, true, array()) as $x) {
    $is('współrzędna odrzucona: ' . var_export($x, true), LcirConfig::normalize(array('points' => array('A' => array('x' => $x, 'y' => 1))) + $ok) === null);
}
$is('zły UTF-8', LcirConfig::normalize(array('alt' => array('pl' => "\xff")) + $ok) === null);
$is('za dużo punktów', LcirConfig::normalize(array('points' => array_fill_keys(range(1, 201), array('x' => 1, 'y' => 1))) + $ok) === null);
$is('opis zastępczy z języka podstawowego', LcirConfig::alt($clean, 'de', 'pl') === 'Zegarek na stole');
$i18n = require __DIR__ . '/../../LimeControlImageRating/i18n.php';
foreach ($i18n as $section => $languages) {
    foreach (array('pl', 'de') as $language) {
        $is("teksty $section/$language", array_keys($languages[$language]) === array_keys($languages['en']));
        foreach ($languages['en'] as $key => $text) {
            preg_match_all('/\{\w+\}/', $text, $a); preg_match_all('/\{\w+\}/', $languages[$language][$key], $b); sort($a[0]); sort($b[0]);
            $is("symbole $section/$language/$key", $a[0] === $b[0]);
        }
    }
}
echo $fail ? "NIEPOWODZENIE: $fail\n" : "OK\n";
exit($fail ? 1 : 0);
