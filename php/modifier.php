<?php
require __DIR__ . '/config.php';
requireMethod(['PUT', 'POST']);

$data = getInput();
$id   = $data['id'] ?? $_GET['id'] ?? '';
if ($id === '') {
    respond(['error' => 'id requis'], 400);
}

$changes = array_intersect_key($data, array_flip(['title', 'description', 'priority', 'status']));

if (isset($changes['title'])) {
    $changes['title'] = clean($changes['title']);
    if ($changes['title'] === '' || mb_strlen($changes['title']) > 200) {
        respond(['error' => 'Titre invalide'], 400);
    }
}
if (isset($changes['description'])) {
    $changes['description'] = mb_substr(clean($changes['description']), 0, 2000);
}
if (isset($changes['priority']) && !in_array($changes['priority'], PRIORITIES, true)) {
    respond(['error' => 'Priorité invalide'], 400);
}
if (isset($changes['status']) && !in_array($changes['status'], STATUSES, true)) {
    respond(['error' => 'Statut invalide'], 400);
}

withTasks(function (array $tasks) use ($id, $changes) {
    foreach ($tasks as $i => $t) {
        if ($t['id'] === $id) {
            $tasks[$i] = array_merge($t, $changes);
            return [200, ['tasks' => $tasks, 'stats' => stats($tasks)], $tasks];
        }
    }
    return [404, ['error' => 'Tâche introuvable'], null];
});