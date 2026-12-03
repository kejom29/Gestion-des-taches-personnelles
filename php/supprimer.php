
<?php

require __DIR__ . '/config.php';

requireMethod(['POST', 'DELETE']);

$data = getInput();
$id = clean($data['id'] ?? ($_GET['id'] ?? ''));

if ($id === '') {
    respond(['error' => 'Identifiant de tâche requis'], 400);
}

withTasks(function (array $tasks) use ($id) {
    $newTasks = array_values(array_filter(
        $tasks,
        fn($task) => ($task['id'] ?? '') !== $id
    ));

    if (count($newTasks) === count($tasks)) {
        return [404, ['error' => 'Tâche introuvable'], null];
    }

    return [
        200,
        ['tasks' => $newTasks, 'stats' => stats($newTasks)],
        $newTasks
    ];
});
