<?php
/**
 * API — Os Plácidos Admin
 * Endpoints: login, logout, precos (read), guardar (write)
 */

ini_set('serialize_precision', 14);
ini_set('precision', 14);
ini_set('session.gc_maxlifetime', 7200);
session_set_cookie_params([
    'lifetime' => 7200, // 2 hours
    'httponly'  => true,
    'samesite'  => 'Strict',
    'secure'   => isset($_SERVER['HTTPS']),
]);
session_start();

header('Content-Type: application/json; charset=utf-8');

/* ---- Config ---- */
define('ADMIN_USER', 'vitorplacido');
define('ADMIN_HASH', '$2y$12$oGtNcLmi3E8A1Q91jzfOZeDpTNhdvCoinLviigHHgDnTu.Xa95Nhm');
define('CATALOGO_FILE', __DIR__ . '/catalogo.json');
define('BACKUP_FILE',   __DIR__ . '/catalogo.backup.json');
define('ATTEMPTS_FILE', __DIR__ . '/login_attempts.json');
define('MAX_ATTEMPTS',  5);
define('LOCKOUT_MINS',  15);

/* ---- Helpers ---- */
function json_response($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function is_locked_out() {
    if (!file_exists(ATTEMPTS_FILE)) return false;
    $data = json_decode(file_get_contents(ATTEMPTS_FILE), true);
    if (!$data) return false;
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (!isset($data[$ip])) return false;
    $entry = $data[$ip];
    if ($entry['count'] < MAX_ATTEMPTS) return false;
    $elapsed = time() - $entry['last'];
    if ($elapsed > LOCKOUT_MINS * 60) {
        unset($data[$ip]);
        file_put_contents(ATTEMPTS_FILE, json_encode($data));
        return false;
    }
    return true;
}

function record_attempt() {
    $data = file_exists(ATTEMPTS_FILE) ? json_decode(file_get_contents(ATTEMPTS_FILE), true) : [];
    if (!$data) $data = [];
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (!isset($data[$ip])) $data[$ip] = ['count' => 0, 'last' => 0];
    $data[$ip]['count']++;
    $data[$ip]['last'] = time();
    file_put_contents(ATTEMPTS_FILE, json_encode($data));
}

function clear_attempts() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (!file_exists(ATTEMPTS_FILE)) return;
    $data = json_decode(file_get_contents(ATTEMPTS_FILE), true);
    if ($data && isset($data[$ip])) {
        unset($data[$ip]);
        file_put_contents(ATTEMPTS_FILE, json_encode($data));
    }
}

function is_authed() {
    return !empty($_SESSION['admin_authed']);
}

function require_auth() {
    if (!is_authed()) json_response(['error' => 'Não autorizado'], 401);
}

function get_csrf_token() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf() {
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!hash_equals(get_csrf_token(), $token)) {
        json_response(['error' => 'Token CSRF inválido'], 403);
    }
}

function read_catalogo() {
    if (!file_exists(CATALOGO_FILE)) return [];
    $data = json_decode(file_get_contents(CATALOGO_FILE), true);
    return is_array($data) ? $data : [];
}

/* ---- Routing ---- */
$action = $_GET['action'] ?? '';

switch ($action) {

    case 'login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        if (is_locked_out()) json_response(['error' => 'Demasiadas tentativas. Tente novamente em ' . LOCKOUT_MINS . ' minutos.'], 429);
        $username = $_POST['username'] ?? '';
        $password = $_POST['password'] ?? '';
        if ($username === ADMIN_USER && password_verify($password, ADMIN_HASH)) {
            $_SESSION['admin_authed'] = true;
            clear_attempts();
            json_response(['ok' => true, 'csrf_token' => get_csrf_token()]);
        }
        record_attempt();
        json_response(['error' => 'Utilizador ou password incorretos'], 401);
        break;

    case 'logout':
        session_destroy();
        json_response(['ok' => true]);
        break;

    case 'precos':
        json_response(read_catalogo());
        break;

    case 'guardar':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = file_get_contents('php://input');
        $data = json_decode($input, true);
        if (!is_array($data)) json_response(['error' => 'Dados inválidos'], 400);

        $clean = [];
        foreach ($data as $slug => $entry) {
            if (!is_string($slug) || !preg_match('/^[a-z0-9\-]+$/', $slug)) continue;
            $preco_kg = isset($entry['preco_kg']) ? floatval($entry['preco_kg']) : 0;
            $preco_un = isset($entry['preco_un']) ? floatval($entry['preco_un']) : 0;
            $ativo    = isset($entry['ativo']) ? (bool)$entry['ativo'] : true;
            if ($preco_kg < 0) $preco_kg = 0;
            if ($preco_un < 0) $preco_un = 0;
            $clean[$slug] = [
                'preco_kg' => round($preco_kg, 2),
                'preco_un' => round($preco_un, 2),
                'ativo'    => $ativo,
            ];
        }

        if (file_exists(CATALOGO_FILE)) {
            copy(CATALOGO_FILE, BACKUP_FILE);
        }

        $ok = file_put_contents(CATALOGO_FILE, json_encode($clean, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
        if ($ok === false) json_response(['error' => 'Erro ao guardar ficheiro'], 500);

        json_response(['ok' => true, 'count' => count($clean)]);
        break;

    case 'status':
        json_response(['authed' => is_authed(), 'csrf_token' => is_authed() ? get_csrf_token() : null]);
        break;

    default:
        json_response(['error' => 'Ação desconhecida'], 400);
}
