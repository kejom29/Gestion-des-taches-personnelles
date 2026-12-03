<?php
require __DIR__ . '/config.php';
requireMethod(['POST']);

$data  = getInput();
$title = clean($data['title'] ?? '');
if ($title === '' || mb_strlen($title) > 200) {
    respond(['error' => 'Titre requis (200 caractères max)'], 400);
}
$priority = $data['priority'] ?? 'medium';
if (!in_array($priority, PRIORITIES, true)) {
    respond(['error' => 'Priorité invalide'], 400);
}
$description = mb_substr(clean($data['description'] ?? ''), 0, 2000);

withTasks(function (array $tasks) use ($title, $description, $priority) {
    $tasks[] = [
        'id'          => 'tsk_' . bin2hex(random_bytes(6)),
        'title'       => $title,
        'description' => $description,
        'priority'    => $priority,
        'status'      => 'pending',
        'created_at'  => date('c'),
    ];
    return [201, ['tasks' => $tasks, 'stats' => stats($tasks)], $tasks];
});