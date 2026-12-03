
<?php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

const DATA_FILE = __DIR__ . '/../data/tasks.json';
const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['pending', 'completed'];

function respond(array $payload, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function requireMethod(array $methods): void
{
    if (!in_array($_SERVER['REQUEST_METHOD'], $methods, true)) {
        header('Allow: ' . implode(', ', $methods));
        respond(['error' => 'Méthode non autorisée'], 405);
    }
}

function getInput(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

function clean($value): string
{
    return is_string($value) ? trim($value) : '';
}

function validDateOrNull($value): ?string
{
    if ($value === null || $value === '') {
        return null;
    }

    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
        respond(['error' => 'Date limite invalide (format AAAA-MM-JJ attendu)'], 400);
    }

    [$year, $month, $day] = array_map('intval', explode('-', $value));

    if (!checkdate($month, $day, $year)) {
        respond(['error' => 'Date limite invalide'], 400);
    }

    return $value;
}

function stats(array $tasks): array
{
    $completed = count(array_filter(
        $tasks,
        fn($task) => ($task['status'] ?? '') === 'completed'
    ));

    return [
        'total' => count($tasks),
        'completed' => $completed,
        'pending' => count($tasks) - $completed
    ];
}

/**
 * Lit tasks.json avec verrouillage.
 * Le callback retourne [code HTTP, réponse JSON, nouvelle liste ou null].
 */
function withTasks(callable $callback, bool $write = true): void
{
    $directory = dirname(DATA_FILE);

    if (!is_dir($directory) && !mkdir($directory, 0775, true) && !is_dir($directory)) {
        respond(['error' => 'Impossible de créer le dossier data'], 500);
    }

    $handle = fopen(DATA_FILE, 'c+');

    if (!$handle) {
        respond(['error' => 'Impossible d’ouvrir data/tasks.json'], 500);
    }

    if (!flock($handle, $write ? LOCK_EX : LOCK_SH)) {
        fclose($handle);
        respond(['error' => 'Impossible de verrouiller tasks.json'], 500);
    }

    rewind($handle);
    $raw = stream_get_contents($handle);
    $tasks = trim($raw) === '' ? [] : json_decode($raw, true);

    if (!is_array($tasks) || !array_is_list($tasks)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        respond(['error' => 'tasks.json doit contenir un tableau JSON (exemple : [])'], 500);
    }

    [$statusCode, $payload, $newTasks] = $callback($tasks);

    if ($newTasks !== null) {
        $json = json_encode(
            array_values($newTasks),
            JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
        );

        if ($json === false) {
            flock($handle, LOCK_UN);
            fclose($handle);
            respond(['error' => 'Impossible de convertir les tâches en JSON'], 500);
        }

        rewind($handle);

        if (!ftruncate($handle, 0) || fwrite($handle, $json) === false) {
            flock($handle, LOCK_UN);
            fclose($handle);
            respond(['error' => 'Impossible d’enregistrer tasks.json'], 500);
        }

        fflush($handle);
    }

    flock($handle, LOCK_UN);
    fclose($handle);

    respond($payload, $statusCode);
}
