<?php
require __DIR__ . '/config.php';
requireMethod(['DELETE', 'POST']);

$data = getInput();
$id   = $data['id'] ?? $_GET['id'] ?? '';
if ($id === '') {
    respond(['error' => 'id requis'], 400);
}

withTasks(function (array $tasks) use ($id) {
    $new = array_values(array_filter($tasks, fn($t) => $t['id'] !== $id));
    if (count($new) === count($tasks)) {
        return [404, ['error' => 'Tâche introuvable'], null];
    }
    return [200, ['tasks' => $new, 'stats' => stats($new)], $new];
});