
<?php

require __DIR__ . '/config.php';

requireMethod(['POST', 'PUT']);

$data = getInput();
$id = clean($data['id'] ?? ($_GET['id'] ?? ''));

if ($id === '') {
    respond(['error' => 'Identifiant de tâche requis'], 400);
}

$allowedFields = ['title', 'description', 'priority', 'status', 'due_date'];
$changes = array_intersect_key($data, array_flip($allowedFields));

if (array_key_exists('title', $changes)) {
    $changes['title'] = clean($changes['title']);
    if ($changes['title'] === '' || mb_strlen($changes['title']) > 200) {
        respond(['error' => 'Titre invalide (200 caractères maximum)'], 400);
    }
}

if (array_key_exists('description', $changes)) {
    $changes['description'] = mb_substr(clean($changes['description']), 0, 2000);
}

if (array_key_exists('priority', $changes) &&
    !in_array($changes['priority'], PRIORITIES, true)) {
    respond(['error' => 'Priorité invalide'], 400);
}

if (array_key_exists('status', $changes) &&
    !in_array($changes['status'], STATUSES, true)) {
    respond(['error' => 'Statut invalide'], 400);
}

if (array_key_exists('due_date', $changes)) {
    $changes['due_date'] = validDateOrNull($changes['due_date']);
}

if (!$changes) {
    respond(['error' => 'Aucune modification fournie'], 400);
}

withTasks(function (array $tasks) use ($id, $changes) {
    foreach ($tasks as $index => $task) {
        if (($task['id'] ?? '') === $id) {
            $tasks[$index] = array_merge($task, $changes);

            return [
                200,
                ['tasks' => $tasks, 'stats' => stats($tasks)],
                $tasks
            ];
        }
    }

    return [404, ['error' => 'Tâche introuvable'], null];
});
