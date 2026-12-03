<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

const DATA_FILE  = __DIR__ . '/../data/tasks.json';
const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES   = ['pending', 'completed'];

function respond(array $payload, int $code = 200): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireMethod(array $methods): void {
    if (!in_array($_SERVER['REQUEST_METHOD'], $methods, true)) {
        header('Allow: ' . implode(', ', $methods));
        respond(['error' => 'Méthode non autorisée'], 405);
    }
}

function getInput(): array {
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

function clean($v): string {
    return is_string($v) ? trim($v) : '';
}

function stats(array $list): array {
    $done = count(array_filter($list, fn($t) => ($t['status'] ?? '') === 'completed'));
    return ['total' => count($list), 'completed' => $done, 'pending' => count($list) - $done];
}

/**
 * Ouvre tasks.json avec un verrou, exécute $fn($tasks) puis répond.
 * $fn retourne [codeHttp, payload, nouvelleListeOuNull].
 * Si la 3e valeur n'est pas null, le fichier est réécrit.
 */
function withTasks(callable $fn, bool $write = true): void {
    $dir = dirname(DATA_FILE);
    if (!is_dir($dir)) {
        mkdir($dir, 0775, true);
    }

    $fp = fopen(DATA_FILE, 'c+');
    if (!$fp) {
        respond(['error' => 'Impossible d\'ouvrir tasks.json'], 500);
    }
    flock($fp, $write ? LOCK_EX : LOCK_SH);

    $raw   = stream_get_contents($fp);
    $tasks = trim($raw) === '' ? [] : json_decode($raw, true);
    if (!is_array($tasks)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        respond(['error' => 'tasks.json invalide'], 500);
    }

    [$code, $payload, $newList] = $fn($tasks);

    if ($newList !== null) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode(array_values($newList), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        fflush($fp);
    }

    flock($fp, LOCK_UN);
    fclose($fp);
    respond($payload, $code);
}