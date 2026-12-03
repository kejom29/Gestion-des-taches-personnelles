<?php
require __DIR__ . '/config.php';
requireMethod(['GET']);

$q  = mb_strtolower($_GET['search'] ?? '');
$st = $_GET['status'] ?? '';
$pr = $_GET['priority'] ?? '';

withTasks(function (array $tasks) use ($q, $st, $pr) {
    $res = array_filter($tasks, fn($t) =>
        (!$st || $st === 'all' || ($t['status'] ?? '') === $st) &&
        (!$pr || $pr === 'all' || ($t['priority'] ?? '') === $pr) &&
        (!$q  || str_contains(mb_strtolower(($t['title'] ?? '') . ' ' . ($t['description'] ?? '')), $q))
    );
    return [200, ['tasks' => array_values($res), 'stats' => stats($tasks)], null];
}, false);