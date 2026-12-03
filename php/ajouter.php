<?php

require __DIR__ . '/config.php';

requireMethod(['POST']);

$data = getInput();

$title = clean($data['title'] ?? '');
if ($title === '' || mb_strlen($title) > 200) {
    respond(['error' => 'Titre requis (200 caractères maximum)'], 400);
}

$priority = $data['priority'] ?? 'medium';
if (!in_array($priority, PRIORITIES, true)) {
    respond(['error' => 'Priorité invalide'], 400);
}

$description = mb_substr(clean($data['description'] ?? ''), 0, 2000);
$dueDate = validDateOrNull($data['due_date'] ?? null);

withTasks(function (array $tasks) use ($title, $description, $priority, $dueDate) {
    $tasks[] = [
        'id' => 'tsk_' . bin2hex(random_bytes(6)),
        'title' => $title,
        'description' => $description,
        'priority' => $priority,
        'status' => 'pending',
        'created_at' => date('c'),
        'due_date' => $dueDate
    ];

    return [201, ['tasks' => $tasks, 'stats' => stats($tasks)], $tasks];
});
