
<?php

require __DIR__ . '/config.php';

requireMethod(['GET']);

$search = mb_strtolower(trim($_GET['search'] ?? ''));
$status = $_GET['status'] ?? '';
$priority = $_GET['priority'] ?? '';

withTasks(function (array $tasks) use ($search, $status, $priority) {
    $filtered = array_filter($tasks, function ($task) use ($search, $status, $priority) {
        $statusMatches = !$status || $status === 'all' ||
            ($task['status'] ?? '') === $status;
        $priorityMatches = !$priority || $priority === 'all' ||
            ($task['priority'] ?? '') === $priority;

        $content = mb_strtolower(
            ($task['title'] ?? '') . ' ' . ($task['description'] ?? '')
        );
        $searchMatches = !$search || str_contains($content, $search);

        return $statusMatches && $priorityMatches && $searchMatches;
    });

    return [
        200,
        ['tasks' => array_values($filtered), 'stats' => stats($tasks)],
        null
    ];
}, false);
