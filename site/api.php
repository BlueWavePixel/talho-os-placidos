<?php
/**
 * API — Os Plácidos Admin
 * Endpoints: login, logout, status, produtos (read/write), categorias (read/write), upload-imagem
 */

ini_set('serialize_precision', 14);
ini_set('precision', 14);
ini_set('session.gc_maxlifetime', 7200);
session_set_cookie_params(7200, '/; SameSite=Strict', '', isset($_SERVER['HTTPS']), true);
session_start();

header('Content-Type: application/json; charset=utf-8');

/* ---- Config ---- */
$ADMIN_USERS = [
    'vitorplacido' => [
        'hash' => '$2y$12$NrQg43rB7WOVhMyauEwbZudanRqJL6wg4it/OzKUuhE6a5h05Owby',
        'role' => 'admin',
    ],
    'pestanislau' => [
        'hash' => '$2y$12$vO3agghR7AHX7f9Fj/dD2.O.EDvhxkNi9D.H4I1DhzxqdCMPYpSRu',
        'role' => 'bwp',
    ],
];
define('DATA_FILE',       __DIR__ . '/produtos.json');
define('BACKUP_FILE',     __DIR__ . '/produtos.backup.json');
define('ATTEMPTS_FILE',   __DIR__ . '/data/login_attempts.json');
define('IMAGES_DIR',      __DIR__ . '/assets/images/produtos/');
define('DATA_DIR',        __DIR__ . '/data/');
define('ORDERS_FILE',     DATA_DIR . 'encomendas.json');
define('CLIENTS_FILE',    DATA_DIR . 'clientes.json');
define('PAGEVIEWS_FILE',  DATA_DIR . 'pageviews.json');
define('BWP_NOTES_FILE',  DATA_DIR . 'bwp-notes.json');
define('MAX_ATTEMPTS',    5);
define('MAX_ATTEMPTS_GLOBAL', 50);
define('LOCKOUT_MINS',    15);
define('MAX_UPLOAD_SIZE', 5 * 1024 * 1024);

/* ---- Auth helpers ---- */
function json_response($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/* Travões de força bruta (login do painel e consulta por PIN).
   rl_reserve() lê, verifica e soma num só passo, com flock: sem isso, cem pedidos em
   paralelo liam todos o mesmo contador antes de algum o gravar e passavam todos. A
   tentativa conta ANTES de verificar a password; se correr bem, rl_release() desconta.
   Cada chave tem limite, janela e modo: 'last' = o bloqueio dura a janela desde a
   última falha (por IP); 'fixed' = janela fixa desde a primeira (tectos globais e por
   telefone; pela última, um gotejar lento de falhas nunca deixava expirar).
   Contrapartida aceite: um ataque espalhado por muitos IPs atinge o tecto global e
   tranca o painel ao Vítor até a janela passar (auditoria de 10/11/2026). */
function rl_open($file) {
    $fh = @fopen($file, 'c+');
    if (!$fh) return [null, []];
    flock($fh, LOCK_EX);
    $data = json_decode(stream_get_contents($fh), true);
    if (!is_array($data)) $data = [];
    $now = time();
    foreach ($data as $k => $v) {
        $win = $v['win'] ?? 900;
        $ref = ($v['mode'] ?? 'last') === 'fixed' ? ($v['first'] ?? 0) : ($v['last'] ?? 0);
        if ($ref < $now - $win) unset($data[$k]);
    }
    return [$fh, $data];
}

function rl_close($fh, array $data) {
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($data));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
}

/* $limits: chave => [máximo, janela em segundos, 'last'|'fixed']. True = pode avançar. */
function rl_reserve($file, array $limits) {
    [$fh, $data] = rl_open($file);
    if (!$fh) return true; /* sem ficheiro de contagem não se tranca o painel */
    foreach ($limits as $k => $l) {
        if (($data[$k]['count'] ?? 0) >= $l[0]) { rl_close($fh, $data); return false; }
    }
    $now = time();
    foreach ($limits as $k => $l) {
        if (!isset($data[$k])) $data[$k] = ['count' => 0, 'first' => $now, 'last' => $now, 'win' => $l[1], 'mode' => $l[2]];
        $data[$k]['count']++;
        $data[$k]['last'] = $now;
    }
    rl_close($fh, $data);
    return true;
}

/* Tentativa que correu bem: apaga as chaves de $limpar e desconta 1 nas de $descontar. */
function rl_release($file, array $limpar, array $descontar = []) {
    [$fh, $data] = rl_open($file);
    if (!$fh) return;
    foreach ($limpar as $k) unset($data[$k]);
    foreach ($descontar as $k) {
        if (isset($data[$k])) {
            $data[$k]['count']--;
            if ($data[$k]['count'] <= 0) unset($data[$k]);
        }
    }
    rl_close($fh, $data);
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

/* ---- Data helpers ---- */
function read_data() {
    if (!file_exists(DATA_FILE)) return ['categorias' => [], 'produtos' => []];
    $data = json_decode(file_get_contents(DATA_FILE), true);
    if (!is_array($data)) return ['categorias' => [], 'produtos' => []];
    if (!isset($data['categorias'])) $data['categorias'] = [];
    if (!isset($data['produtos']))   $data['produtos']   = [];
    return $data;
}

function write_data($data) {
    if (file_exists(DATA_FILE)) {
        copy(DATA_FILE, BACKUP_FILE);
    }
    $ok = file_put_contents(DATA_FILE, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
    if ($ok === false) json_response(['error' => 'Erro ao guardar ficheiro'], 500);
}

function slugify($text) {
    $text = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
    $text = strtolower($text);
    $text = preg_replace('/[^a-z0-9\s\-]/', '', $text);
    $text = preg_replace('/[\s\-]+/', '-', $text);
    $text = trim($text, '-');
    return $text;
}

function unique_slug($base, $existing) {
    if (!in_array($base, $existing)) return $base;
    $i = 2;
    while (in_array($base . '-' . $i, $existing)) {
        $i++;
    }
    return $base . '-' . $i;
}

/* ---- Data directory helpers ---- */
function ensure_data_dir() {
    if (!is_dir(DATA_DIR)) mkdir(DATA_DIR, 0755, true);
}

function read_orders() {
    ensure_data_dir();
    if (!file_exists(ORDERS_FILE)) return [];
    $data = json_decode(file_get_contents(ORDERS_FILE), true);
    return is_array($data) ? $data : [];
}

function write_orders($orders) {
    ensure_data_dir();
    file_put_contents(ORDERS_FILE, json_encode($orders, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

function read_clients() {
    ensure_data_dir();
    if (!file_exists(CLIENTS_FILE)) return [];
    $data = json_decode(file_get_contents(CLIENTS_FILE), true);
    return is_array($data) ? $data : [];
}

function write_clients($clients) {
    ensure_data_dir();
    file_put_contents(CLIENTS_FILE, json_encode($clients, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

function read_pageviews() {
    ensure_data_dir();
    if (!file_exists(PAGEVIEWS_FILE)) return [];
    $data = json_decode(file_get_contents(PAGEVIEWS_FILE), true);
    return is_array($data) ? $data : [];
}

function write_pageviews($views) {
    ensure_data_dir();
    file_put_contents(PAGEVIEWS_FILE, json_encode($views, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

function sanitize_phone($phone) {
    return preg_replace('/[^\d+]/', '', $phone);
}

/* IP do visitante. A origem só aceita ligações das gamas da Cloudflare (ver o
   Require expr no topo do .htaccess), por isso o CF-Connecting-IP é de confiança:
   ninguém chega cá sem passar pela Cloudflare, que reescreve esse header. Sem isto,
   e se o servidor não tiver mod_remoteip, o REMOTE_ADDR é o IP do nó da Cloudflare:
   5 falhas de qualquer pessoa ligada ao mesmo nó trancavam o painel a todos, e um
   atacante espalhava as tentativas por vários nós (auditoria de 10/11/2026). */
function client_ip() {
    $cf = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '';
    $ip = ($cf !== '' && filter_var($cf, FILTER_VALIDATE_IP)) ? $cf : ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    /* IPv6: conta o prefixo /64, que é o que cada ligação recebe; o endereço completo
       muda-se à vontade dentro dele. */
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
        $bin = inet_pton($ip);
        return inet_ntop(substr($bin, 0, 8) . str_repeat("\0", 8)) . '/64';
    }
    return $ip;
}

function sanitize_pin($pin) {
    return preg_replace('/[^\d]/', '', $pin);
}

function generate_order_id() {
    $date = date('Ymd');
    $orders = read_orders();
    $todayCount = 0;
    foreach ($orders as $o) {
        if (strpos($o['id'] ?? '', 'ENC-' . $date) === 0) $todayCount++;
    }
    return 'ENC-' . $date . '-' . str_pad($todayCount + 1, 3, '0', STR_PAD_LEFT);
}

/* ---- Routing ---- */
$action = $_GET['action'] ?? '';

switch ($action) {

    /* ===================== AUTH ===================== */

    case 'login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        $ip = client_ip();
        if (!rl_reserve(ATTEMPTS_FILE, [$ip => [MAX_ATTEMPTS, LOCKOUT_MINS * 60, 'last'], '*' => [MAX_ATTEMPTS_GLOBAL, LOCKOUT_MINS * 60, 'fixed']])) {
            json_response(['error' => 'Demasiadas tentativas. Tente novamente em ' . LOCKOUT_MINS . ' minutos.'], 429);
        }
        $username = $_POST['username'] ?? '';
        $password = $_POST['password'] ?? '';
        if (isset($ADMIN_USERS[$username]) && password_verify($password, $ADMIN_USERS[$username]['hash'])) {
            $_SESSION['admin_authed'] = true;
            $_SESSION['admin_role'] = $ADMIN_USERS[$username]['role'];
            $_SESSION['admin_user'] = $username;
            rl_release(ATTEMPTS_FILE, [$ip], ['*']);
            json_response(['ok' => true, 'csrf_token' => get_csrf_token(), 'role' => $ADMIN_USERS[$username]['role']]);
        }
        json_response(['error' => 'Utilizador ou password incorretos'], 401);
        break;

    case 'logout':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        verify_csrf();
        session_destroy();
        json_response(['ok' => true]);
        break;

    case 'status':
        json_response([
            'authed'     => is_authed(),
            'csrf_token' => is_authed() ? get_csrf_token() : null,
            'role'       => is_authed() ? ($_SESSION['admin_role'] ?? 'admin') : null,
        ]);
        break;

    /* ===================== READ PRODUCTS ===================== */

    case 'produtos':
        // PUBLIC: return only visible categories + active products
        // ?all=1 returns everything (requires auth - for admin/seasonal preview)
        $all  = ($_GET['all'] ?? '') === '1';
        $data = read_data();

        if ($all) {
            require_auth();
            json_response($data);
        }

        $cats = array_values(array_filter($data['categorias'], function($c) { return !empty($c['visivel']); }));
        $visible_ids = array_column($cats, 'id');
        $prods = array_values(array_filter($data['produtos'], function($p) use ($visible_ids) { return !empty($p['ativo']) && in_array($p['cat'], $visible_ids); }));

        json_response(['categorias' => $cats, 'produtos' => $prods]);
        break;

    case 'produtos-admin':
        require_auth();
        json_response(read_data());
        break;

    /* ===================== PRODUCT CRUD ===================== */

    case 'produto-guardar':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) json_response(['error' => 'Dados inválidos'], 400);

        $nome  = trim($input['nome'] ?? '');
        $cat   = trim($input['cat']  ?? '');
        $subcat  = isset($input['subcat'])   ? (trim($input['subcat']) ?: null) : null;
        $preco   = isset($input['preco_kg']) ? floatval($input['preco_kg'])    : null;
        $ativo   = isset($input['ativo'])    ? (bool)$input['ativo']           : true;
        $slug_in = trim($input['slug'] ?? '');
        $unidade      = trim($input['unidade'] ?? 'kg');
        $preco_un_min = isset($input['preco_un_min']) ? floatval($input['preco_un_min']) : 0.0;
        $preco_un_max = isset($input['preco_un_max']) ? floatval($input['preco_un_max']) : 0.0;

        if ($nome === '') json_response(['error' => 'Nome obrigatório'], 400);
        if ($cat  === '') json_response(['error' => 'Categoria obrigatória'], 400);
        if (!in_array($unidade, ['kg', 'un', 'dual'])) json_response(['error' => 'Unidade inválida'], 400);

        $data      = read_data();
        $cat_ids   = array_column($data['categorias'], 'id');
        $subcat_ids = [];
        foreach ($data['categorias'] as $c) {
            foreach (($c['subcategorias'] ?? []) as $s) {
                $subcat_ids[] = $s['id'];
            }
        }

        if (!in_array($cat, $cat_ids)) json_response(['error' => 'Categoria inválida'], 400);
        if ($subcat !== null && !in_array($subcat, $subcat_ids)) json_response(['error' => 'Subcategoria inválida'], 400);

        $existing_slugs = array_column($data['produtos'], 'slug');

        $is_edit = $slug_in !== '' && in_array($slug_in, $existing_slugs);

        if ($is_edit) {
            // Validate slug format
            if (!preg_match('/^[a-z0-9\-]+$/', $slug_in)) json_response(['error' => 'Slug inválido'], 400);

            foreach ($data['produtos'] as &$p) {
                if ($p['slug'] !== $slug_in) continue;

                $old_cat = $p['cat'];
                $p['nome']  = $nome;
                $p['cat']   = $cat;
                $p['subcat'] = $subcat;
                if ($preco !== null) $p['preco_kg'] = round($preco, 2);
                $p['ativo'] = $ativo;
                $p['unidade'] = $unidade;
                $p['preco_un_min'] = round($preco_un_min, 2);
                $p['preco_un_max'] = round($preco_un_max, 2);

                // Move image if category changed and image is not placeholder
                if ($old_cat !== $cat && $p['img'] !== 'produtos/placeholder.jpg') {
                    $old_img_path = __DIR__ . '/assets/images/' . $p['img'];
                    $new_img_name = basename($p['img']);
                    $new_dir      = IMAGES_DIR . $cat . '/';
                    if (!is_dir($new_dir)) mkdir($new_dir, 0755, true);
                    $new_img_path = $new_dir . $new_img_name;
                    if (file_exists($old_img_path)) {
                        rename($old_img_path, $new_img_path);
                    }
                    $p['img'] = 'produtos/' . $cat . '/' . $new_img_name;
                }
                break;
            }
            unset($p);

            write_data($data);
            json_response(['ok' => true, 'slug' => $slug_in]);

        } else {
            // New product
            $base_slug = slugify($nome);
            if ($base_slug === '') json_response(['error' => 'Não foi possível gerar slug a partir do nome'], 400);
            $slug = unique_slug($base_slug, $existing_slugs);

            // ordem = max+1 within same category
            $max_ordem = 0;
            foreach ($data['produtos'] as $p) {
                if ($p['cat'] === $cat && $p['ordem'] > $max_ordem) {
                    $max_ordem = $p['ordem'];
                }
            }

            $data['produtos'][] = [
                'slug'     => $slug,
                'nome'     => $nome,
                'cat'      => $cat,
                'subcat'   => $subcat,
                'img'      => 'produtos/placeholder.jpg',
                'preco_kg'     => $preco !== null ? round($preco, 2) : 0.0,
                'unidade'      => $unidade,
                'preco_un_min' => round($preco_un_min, 2),
                'preco_un_max' => round($preco_un_max, 2),
                'ativo'        => $ativo,
                'ordem'        => $max_ordem + 1,
            ];

            write_data($data);
            json_response(['ok' => true, 'slug' => $slug]);
        }
        break;

    case 'produto-apagar':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        $slug  = trim($input['slug'] ?? '');
        if (!preg_match('/^[a-z0-9\-]+$/', $slug)) json_response(['error' => 'Slug inválido'], 400);

        $data = read_data();
        $found = false;
        $img_to_delete = null;

        foreach ($data['produtos'] as $key => $p) {
            if ($p['slug'] === $slug) {
                $found = true;
                if ($p['img'] !== 'produtos/placeholder.jpg') {
                    $img_to_delete = __DIR__ . '/assets/images/' . $p['img'];
                }
                array_splice($data['produtos'], $key, 1);
                break;
            }
        }

        if (!$found) json_response(['error' => 'Produto não encontrado'], 404);

        write_data($data);

        if ($img_to_delete && file_exists($img_to_delete)) {
            unlink($img_to_delete);
        }

        json_response(['ok' => true]);
        break;

    case 'produtos-ordem':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        $slugs = $input['slugs'] ?? null;
        if (!is_array($slugs)) json_response(['error' => 'slugs deve ser array'], 400);

        $data = read_data();
        $slug_map = [];
        foreach ($data['produtos'] as $p) {
            $slug_map[$p['slug']] = true;
        }

        foreach ($slugs as $s) {
            if (!preg_match('/^[a-z0-9\-]+$/', $s)) json_response(['error' => 'Slug inválido: ' . $s], 400);
            if (!isset($slug_map[$s])) json_response(['error' => 'Produto não encontrado: ' . $s], 404);
        }

        // Build ordem by position in slugs array
        $ordem_map = [];
        foreach ($slugs as $pos => $s) {
            $ordem_map[$s] = $pos + 1;
        }

        foreach ($data['produtos'] as &$p) {
            if (isset($ordem_map[$p['slug']])) {
                $p['ordem'] = $ordem_map[$p['slug']];
            }
        }
        unset($p);

        write_data($data);
        json_response(['ok' => true]);
        break;

    case 'guardar-precos':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) json_response(['error' => 'Dados inválidos'], 400);

        $data  = read_data();
        $count = 0;

        foreach ($data['produtos'] as &$p) {
            $slug = $p['slug'];
            if (!array_key_exists($slug, $input)) continue;
            $prices = $input[$slug];
            if (is_array($prices)) {
                if (isset($prices['preco_kg'])) $p['preco_kg'] = round(max(0, floatval($prices['preco_kg'])), 2);
                if (isset($prices['preco_un_min'])) $p['preco_un_min'] = round(max(0, floatval($prices['preco_un_min'])), 2);
                if (isset($prices['preco_un_max'])) $p['preco_un_max'] = round(max(0, floatval($prices['preco_un_max'])), 2);
            } else {
                // Backwards compatible: plain number = preco_kg
                $preco = max(0, floatval($prices));
                $p['preco_kg'] = round($preco, 2);
            }
            $count++;
        }
        unset($p);

        write_data($data);
        json_response(['ok' => true, 'count' => $count]);
        break;

    /* ===================== CATEGORY CRUD ===================== */

    case 'categoria-guardar':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) json_response(['error' => 'Dados inválidos'], 400);

        $id_in    = trim($input['id']    ?? '');
        $nome     = trim($input['nome']  ?? '');
        $emoji    = $input['emoji']      ?? null;
        $sazonal  = isset($input['sazonal'])  ? (bool)$input['sazonal']  : false;
        $visivel  = isset($input['visivel'])  ? (bool)$input['visivel']  : true;
        $subcats  = isset($input['subcategorias']) && is_array($input['subcategorias'])
                        ? $input['subcategorias'] : null;

        if ($nome === '') json_response(['error' => 'Nome obrigatório'], 400);

        $data    = read_data();
        $cat_ids = array_column($data['categorias'], 'id');

        $is_edit = $id_in !== '' && in_array($id_in, $cat_ids);

        if ($is_edit) {
            if (!preg_match('/^[a-z0-9\-]+$/', $id_in)) json_response(['error' => 'ID inválido'], 400);

            foreach ($data['categorias'] as &$c) {
                if ($c['id'] !== $id_in) continue;

                $c['nome']    = $nome;
                if ($emoji !== null) $c['emoji'] = $emoji;
                $c['sazonal'] = $sazonal;
                $c['visivel'] = $visivel;

                if ($subcats !== null) {
                    // Validate that removed subcats have no products
                    $existing_subcat_ids = array_column($c['subcategorias'] ?? [], 'id');
                    $new_subcat_ids      = array_column($subcats, 'id');
                    $removed = array_diff($existing_subcat_ids, $new_subcat_ids);

                    foreach ($removed as $removed_id) {
                        foreach ($data['produtos'] as $p) {
                            if ($p['subcat'] === $removed_id) {
                                json_response(['error' => 'Não é possível remover subcategoria com produtos: ' . $removed_id], 400);
                            }
                        }
                    }
                    $c['subcategorias'] = $subcats;
                }
                break;
            }
            unset($c);

            write_data($data);
            json_response(['ok' => true, 'id' => $id_in]);

        } else {
            // New category
            $base_id = slugify($nome);
            if ($base_id === '') json_response(['error' => 'Não foi possível gerar ID a partir do nome'], 400);
            $cat_id = unique_slug($base_id, $cat_ids);

            $max_ordem = 0;
            foreach ($data['categorias'] as $c) {
                if ($c['ordem'] > $max_ordem) $max_ordem = $c['ordem'];
            }

            $data['categorias'][] = [
                'id'            => $cat_id,
                'nome'          => $nome,
                'emoji'         => $emoji ?? '',
                'ordem'         => $max_ordem + 1,
                'sazonal'       => $sazonal,
                'visivel'       => $visivel,
                'subcategorias' => $subcats ?? [],
            ];

            // Create image directory
            $img_dir = IMAGES_DIR . $cat_id . '/';
            if (!is_dir($img_dir)) mkdir($img_dir, 0755, true);

            write_data($data);
            json_response(['ok' => true, 'id' => $cat_id]);
        }
        break;

    case 'categoria-apagar':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        $id    = trim($input['id'] ?? '');
        if (!preg_match('/^[a-z0-9\-]+$/', $id)) json_response(['error' => 'ID inválido'], 400);

        $data  = read_data();
        $found = false;

        foreach ($data['categorias'] as $c) {
            if ($c['id'] === $id) { $found = true; break; }
        }
        if (!$found) json_response(['error' => 'Categoria não encontrada'], 404);

        // Fail if any products belong to this category
        foreach ($data['produtos'] as $p) {
            if ($p['cat'] === $id) {
                json_response(['error' => 'Não é possível apagar categoria com produtos'], 400);
            }
        }

        $data['categorias'] = array_values(array_filter($data['categorias'], function($c) use ($id) { return $c['id'] !== $id; }));
        write_data($data);

        // Remove empty image directory
        $img_dir = IMAGES_DIR . $id . '/';
        if (is_dir($img_dir)) {
            $files = array_diff(scandir($img_dir), ['.', '..']);
            if (count($files) === 0) rmdir($img_dir);
        }

        json_response(['ok' => true]);
        break;

    case 'categorias-ordem':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        $ids   = $input['ids'] ?? null;
        if (!is_array($ids)) json_response(['error' => 'ids deve ser array'], 400);

        $data    = read_data();
        $cat_ids = array_column($data['categorias'], 'id');

        foreach ($ids as $cid) {
            if (!preg_match('/^[a-z0-9\-]+$/', $cid)) json_response(['error' => 'ID inválido: ' . $cid], 400);
            if (!in_array($cid, $cat_ids)) json_response(['error' => 'Categoria não encontrada: ' . $cid], 404);
        }

        $ordem_map = [];
        foreach ($ids as $pos => $cid) {
            $ordem_map[$cid] = $pos + 1;
        }

        foreach ($data['categorias'] as &$c) {
            if (isset($ordem_map[$c['id']])) {
                $c['ordem'] = $ordem_map[$c['id']];
            }
        }
        unset($c);

        write_data($data);
        json_response(['ok' => true]);
        break;

    case 'categoria-visibilidade':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input   = json_decode(file_get_contents('php://input'), true);
        $id      = trim($input['id'] ?? '');
        $visivel = isset($input['visivel']) ? (bool)$input['visivel'] : null;

        if (!preg_match('/^[a-z0-9\-]+$/', $id)) json_response(['error' => 'ID inválido'], 400);
        if ($visivel === null) json_response(['error' => 'visivel obrigatório'], 400);

        $data  = read_data();
        $found = false;

        foreach ($data['categorias'] as &$c) {
            if ($c['id'] === $id) {
                $c['visivel'] = $visivel;
                $found = true;
                break;
            }
        }
        unset($c);

        if (!$found) json_response(['error' => 'Categoria não encontrada'], 404);

        write_data($data);
        json_response(['ok' => true]);
        break;

    /* ===================== IMAGE UPLOAD ===================== */

    case 'upload-imagem':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $slug = trim($_POST['slug'] ?? '');
        if (!preg_match('/^[a-z0-9\-]+$/', $slug)) json_response(['error' => 'Slug inválido'], 400);

        if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
            $err = $_FILES['file']['error'] ?? -1;
            json_response(['error' => 'Erro no upload: código ' . $err], 400);
        }

        if ($_FILES['file']['size'] > MAX_UPLOAD_SIZE) {
            json_response(['error' => 'Ficheiro demasiado grande (máx. 5MB)'], 400);
        }

        // MIME validation via getimagesize (not trusting Content-Type)
        $img_info = @getimagesize($_FILES['file']['tmp_name']);
        if (!$img_info) json_response(['error' => 'Ficheiro não é uma imagem válida'], 400);

        $allowed_mime = ['image/jpeg', 'image/png', 'image/webp'];
        if (!in_array($img_info['mime'], $allowed_mime)) {
            json_response(['error' => 'Tipo de imagem não permitido. Use JPG, PNG ou WebP'], 400);
        }

        // Find the product to get its category
        $data  = read_data();
        $prod  = null;
        $p_idx = null;
        foreach ($data['produtos'] as $i => $p) {
            if ($p['slug'] === $slug) { $prod = $p; $p_idx = $i; break; }
        }
        if ($prod === null) json_response(['error' => 'Produto não encontrado'], 404);

        $cat     = $prod['cat'];
        $img_dir = IMAGES_DIR . $cat . '/';
        if (!is_dir($img_dir)) mkdir($img_dir, 0755, true);

        $dest_path = $img_dir . $slug . '.jpg';
        $dest_rel  = 'produtos/' . $cat . '/' . $slug . '.jpg';

        // Load source image via GD
        switch ($img_info['mime']) {
            case 'image/jpeg': $src = imagecreatefromjpeg($_FILES['file']['tmp_name']); break;
            case 'image/png':  $src = imagecreatefrompng($_FILES['file']['tmp_name']); break;
            case 'image/webp': $src = imagecreatefromwebp($_FILES['file']['tmp_name']); break;
            default: json_response(['error' => 'Formato de imagem não suportado'], 400);
        }

        if (!$src) json_response(['error' => 'Não foi possível processar a imagem'], 500);

        $orig_w = imagesx($src);
        $orig_h = imagesy($src);
        $target = 400;

        // Crop center to square, then resize to 400x400
        $min_dim = min($orig_w, $orig_h);
        $src_x   = (int)(($orig_w - $min_dim) / 2);
        $src_y   = (int)(($orig_h - $min_dim) / 2);

        $dst = imagecreatetruecolor($target, $target);

        // Preserve background for PNG transparency
        $bg = imagecolorallocate($dst, 255, 255, 255);
        imagefilledrectangle($dst, 0, 0, $target, $target, $bg);

        imagecopyresampled($dst, $src, 0, 0, $src_x, $src_y, $target, $target, $min_dim, $min_dim);
        imagedestroy($src);

        // Remove old image if different path
        $old_img = $prod['img'];
        if ($old_img !== 'produtos/placeholder.jpg' && $old_img !== $dest_rel) {
            $old_abs = __DIR__ . '/assets/images/' . $old_img;
            if (file_exists($old_abs)) unlink($old_abs);
        }

        // Save as JPEG quality 85
        $saved = imagejpeg($dst, $dest_path, 85);
        imagedestroy($dst);

        if (!$saved) json_response(['error' => 'Não foi possível guardar a imagem'], 500);

        // Update product img path in JSON
        $data['produtos'][$p_idx]['img'] = $dest_rel;
        write_data($data);

        json_response(['ok' => true, 'img' => $dest_rel]);
        break;

    /* ===================== GEOCODE (postal code lookup) ===================== */

    case 'geocode':
        $cp = trim($_GET['cp'] ?? '');
        if (!preg_match('/^\d{4}-\d{3}$/', $cp)) {
            json_response(['error' => 'Código postal inválido. Use o formato 0000-000.'], 400);
        }

        /* Check local cache */
        $cache_file = __DIR__ . '/geocode_cache.json';
        $cache = file_exists($cache_file) ? json_decode(file_get_contents($cache_file), true) : [];
        if (!is_array($cache)) $cache = [];

        if (isset($cache[$cp]) && is_array($cache[$cp])) {
            json_response($cache[$cp]);
        }

        /* Try GeoAPI.pt (best data for PT postal codes) — with 1 retry */
        $result = null;
        for ($attempt = 0; $attempt < 2 && !$result; $attempt++) {
            if ($attempt > 0) sleep(3); /* wait before retry */
            $ctx = stream_context_create(['http' => ['timeout' => 8, 'header' => "User-Agent: TalhoOsPlacidos/1.0\r\n", 'ignore_errors' => true]]);
            $geo_raw = @file_get_contents('https://json.geoapi.pt/cp/' . urlencode($cp), false, $ctx);

            if ($geo_raw !== false) {
                $geo = json_decode($geo_raw, true);
                if ($geo && isset($geo['centro']) && is_array($geo['centro'])) {
                    $parts = [];
                    if (!empty($geo['Localidade'])) $parts[] = $geo['Localidade'];
                    if (!empty($geo['Concelho'])) $parts[] = $geo['Concelho'];
                    if (!empty($geo['Distrito'])) $parts[] = $geo['Distrito'];
                    $result = [
                        'lat' => $geo['centro'][0],
                        'lng' => $geo['centro'][1],
                        'locality' => implode(', ', $parts),
                        'source' => 'geoapi'
                    ];
                }
                /* If rate limited (msg key), retry */
                if ($geo && isset($geo['msg'])) continue;
            }
        }

        /* Fallback 1: Nominatim with postalcode=CP4 */
        if (!$result) {
            $cp4 = substr($cp, 0, 4);
            $nom_ctx = stream_context_create(['http' => ['timeout' => 8, 'header' => "User-Agent: TalhoOsPlacidos/1.0\r\nAccept-Language: pt\r\n"]]);
            $nom_url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pt&postalcode=' . urlencode($cp4);
            $nom_raw = @file_get_contents($nom_url, false, $nom_ctx);

            if ($nom_raw !== false) {
                $nom = json_decode($nom_raw, true);
                if ($nom && count($nom) > 0) {
                    $name = $nom[0]['display_name'] ?? '';
                    $parts = explode(',', $name);
                    $locality = count($parts) > 2
                        ? trim(implode(',', array_slice($parts, 1, -1)))
                        : (count($parts) > 1 ? trim($parts[1]) : $cp4);
                    $result = [
                        'lat' => (float)$nom[0]['lat'],
                        'lng' => (float)$nom[0]['lon'],
                        'locality' => $locality,
                        'source' => 'nominatim'
                    ];
                }
            }
        }

        /* Fallback 2: Nominatim with q=CP4+Portugal (different search method) */
        if (!$result) {
            sleep(1); /* respect Nominatim rate limit */
            $cp4 = substr($cp, 0, 4);
            $nom_ctx2 = stream_context_create(['http' => ['timeout' => 8, 'header' => "User-Agent: TalhoOsPlacidos/1.0\r\nAccept-Language: pt\r\n"]]);
            $nom_url2 = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' . urlencode($cp4 . ' Portugal');
            $nom_raw2 = @file_get_contents($nom_url2, false, $nom_ctx2);

            if ($nom_raw2 !== false) {
                $nom2 = json_decode($nom_raw2, true);
                if ($nom2 && count($nom2) > 0) {
                    $name = $nom2[0]['display_name'] ?? '';
                    $parts = explode(',', $name);
                    $locality = count($parts) > 1 ? trim($parts[0]) : $cp4;
                    if (count($parts) > 2) $locality .= ', ' . trim($parts[1]);
                    $result = [
                        'lat' => (float)$nom2[0]['lat'],
                        'lng' => (float)$nom2[0]['lon'],
                        'locality' => $locality,
                        'source' => 'nominatim-q'
                    ];
                }
            }
        }

        /* Validate coordinates are in Portugal (lat 36-43, lng -10 to -6) */
        if ($result) {
            $lat = $result['lat'];
            $lng = $result['lng'];
            if ($lat < 36 || $lat > 43 || $lng < -10 || $lng > -6) {
                $result = null;
            }
        }

        /* Fallback 3: offline CP4 lookup table (zona de entrega + grandes cidades) */
        if (!$result) {
            $cp4 = substr($cp, 0, 4);
            $cp4_map = [
                /* Setúbal / Azeitão / Sesimbra */
                '2925' => ['lat'=>38.4998,'lng'=>-8.9972,'locality'=>'Azeitão'],
                '2900' => ['lat'=>38.5308,'lng'=>-8.8876,'locality'=>'Setúbal'],
                '2910' => ['lat'=>38.524,'lng'=>-8.894,'locality'=>'Setúbal'],
                '2950' => ['lat'=>38.5607,'lng'=>-8.9276,'locality'=>'Quinta do Anjo'],
                '2970' => ['lat'=>38.4452,'lng'=>-9.1018,'locality'=>'Sesimbra'],
                /* Margem Sul */
                '2800' => ['lat'=>38.6776,'lng'=>-9.1601,'locality'=>'Almada'],
                '2810' => ['lat'=>38.667,'lng'=>-9.158,'locality'=>'Almada'],
                '2820' => ['lat'=>38.6060,'lng'=>-9.1906,'locality'=>'Charneca de Caparica'],
                '2825' => ['lat'=>38.6496,'lng'=>-9.1966,'locality'=>'Costa de Caparica'],
                '2829' => ['lat'=>38.660,'lng'=>-9.195,'locality'=>'Caparica'],
                '2830' => ['lat'=>38.6477,'lng'=>-9.1051,'locality'=>'Amora'],
                '2835' => ['lat'=>38.622,'lng'=>-9.098,'locality'=>'Baixa da Banheira'],
                '2840' => ['lat'=>38.5958,'lng'=>-9.0894,'locality'=>'Seixal'],
                '2845' => ['lat'=>38.6161,'lng'=>-9.1137,'locality'=>'Amora'],
                '2855' => ['lat'=>38.6418,'lng'=>-9.1547,'locality'=>'Corroios'],
                '2860' => ['lat'=>38.653,'lng'=>-9.055,'locality'=>'Moita'],
                '2870' => ['lat'=>38.660,'lng'=>-9.013,'locality'=>'Montijo'],
                '2890' => ['lat'=>38.7427,'lng'=>-8.9512,'locality'=>'Alcochete'],
                /* Oeiras / Cascais / Sintra */
                '2730' => ['lat'=>38.747,'lng'=>-9.285,'locality'=>'Barcarena, Oeiras'],
                '2735' => ['lat'=>38.7707,'lng'=>-9.3003,'locality'=>'Cacém, Sintra'],
                '2740' => ['lat'=>38.757,'lng'=>-9.185,'locality'=>'Porto Salvo'],
                '2745' => ['lat'=>38.7603,'lng'=>-9.2566,'locality'=>'Queluz'],
                '2750' => ['lat'=>38.7023,'lng'=>-9.4152,'locality'=>'Cascais'],
                '2755' => ['lat'=>38.7249,'lng'=>-9.4291,'locality'=>'Alcabideche'],
                '2760' => ['lat'=>38.7020,'lng'=>-9.2827,'locality'=>'Oeiras'],
                '2765' => ['lat'=>38.6957,'lng'=>-9.3744,'locality'=>'Estoril'],
                '2770' => ['lat'=>38.710,'lng'=>-9.310,'locality'=>'Paço de Arcos'],
                '2775' => ['lat'=>38.6868,'lng'=>-9.3459,'locality'=>'Carcavelos'],
                '2780' => ['lat'=>38.6917,'lng'=>-9.3134,'locality'=>'Oeiras'],
                '2785' => ['lat'=>38.7043,'lng'=>-9.3543,'locality'=>'São Domingos de Rana'],
                '2790' => ['lat'=>38.7228,'lng'=>-9.2350,'locality'=>'Carnaxide'],
                '2795' => ['lat'=>38.7120,'lng'=>-9.2407,'locality'=>'Algés'],
                '2710' => ['lat'=>38.8029,'lng'=>-9.3797,'locality'=>'Sintra'],
                '2715' => ['lat'=>38.8251,'lng'=>-9.3129,'locality'=>'Pêro Pinheiro'],
                '2720' => ['lat'=>38.7555,'lng'=>-9.2335,'locality'=>'Amadora'],
                '2725' => ['lat'=>38.8020,'lng'=>-9.3270,'locality'=>'Mem Martins'],
                /* Amadora / Loures / Odivelas */
                '2600' => ['lat'=>38.884,'lng'=>-9.036,'locality'=>'Vila Franca de Xira'],
                '2610' => ['lat'=>38.7371,'lng'=>-9.2215,'locality'=>'Amadora'],
                '2614' => ['lat'=>38.7371,'lng'=>-9.2215,'locality'=>'Amadora'],
                '2620' => ['lat'=>38.801,'lng'=>-9.146,'locality'=>'Póvoa de Santo Adrião'],
                '2625' => ['lat'=>38.8692,'lng'=>-9.0756,'locality'=>'Vialonga'],
                '2630' => ['lat'=>38.942,'lng'=>-9.055,'locality'=>'Arruda dos Vinhos'],
                '2635' => ['lat'=>38.7840,'lng'=>-9.3238,'locality'=>'Rio de Mouro'],
                '2640' => ['lat'=>39.0339,'lng'=>-9.3677,'locality'=>'Mafra'],
                '2645' => ['lat'=>38.7334,'lng'=>-9.4072,'locality'=>'Alcabideche'],
                '2650' => ['lat'=>38.7667,'lng'=>-9.2159,'locality'=>'Amadora'],
                '2660' => ['lat'=>38.8312,'lng'=>-9.1688,'locality'=>'Loures'],
                '2670' => ['lat'=>38.8308,'lng'=>-9.1787,'locality'=>'Loures'],
                '2675' => ['lat'=>38.7907,'lng'=>-9.1811,'locality'=>'Odivelas'],
                '2680' => ['lat'=>38.7952,'lng'=>-9.1480,'locality'=>'Camarate'],
                '2685' => ['lat'=>38.7900,'lng'=>-9.1070,'locality'=>'Sacavém'],
                '2690' => ['lat'=>38.825,'lng'=>-9.140,'locality'=>'Santa Iria de Azoia'],
                '2695' => ['lat'=>38.8174,'lng'=>-9.0991,'locality'=>'Bobadela'],
                '2700' => ['lat'=>38.7586,'lng'=>-9.2246,'locality'=>'Amadora'],
                /* Lisboa */
                '1000' => ['lat'=>38.7437,'lng'=>-9.1396,'locality'=>'Lisboa, Areeiro'],
                '1050' => ['lat'=>38.732,'lng'=>-9.139,'locality'=>'Lisboa'],
                '1100' => ['lat'=>38.7133,'lng'=>-9.1345,'locality'=>'Lisboa, Santa Maria Maior'],
                '1150' => ['lat'=>38.720,'lng'=>-9.138,'locality'=>'Lisboa'],
                '1200' => ['lat'=>38.7106,'lng'=>-9.1548,'locality'=>'Lisboa, Estrela'],
                '1250' => ['lat'=>38.720,'lng'=>-9.155,'locality'=>'Lisboa'],
                '1300' => ['lat'=>38.6988,'lng'=>-9.1896,'locality'=>'Lisboa, Alcântara'],
                '1350' => ['lat'=>38.712,'lng'=>-9.151,'locality'=>'Lisboa'],
                '1400' => ['lat'=>38.7072,'lng'=>-9.2126,'locality'=>'Lisboa, Belém'],
                '1500' => ['lat'=>38.7477,'lng'=>-9.1921,'locality'=>'Lisboa, Benfica'],
                '1600' => ['lat'=>38.7538,'lng'=>-9.1705,'locality'=>'Lisboa, São Domingos de Benfica'],
                '1700' => ['lat'=>38.7527,'lng'=>-9.1454,'locality'=>'Lisboa, Alvalade'],
                '1800' => ['lat'=>38.7654,'lng'=>-9.1141,'locality'=>'Lisboa, Olivais'],
                '1900' => ['lat'=>38.7267,'lng'=>-9.1117,'locality'=>'Lisboa, Beato'],
                '1950' => ['lat'=>38.755,'lng'=>-9.105,'locality'=>'Lisboa'],
                '1990' => ['lat'=>38.773,'lng'=>-9.093,'locality'=>'Sacavém'],
            ];
            if (isset($cp4_map[$cp4])) {
                $m = $cp4_map[$cp4];
                $result = [
                    'lat' => $m['lat'],
                    'lng' => $m['lng'],
                    'locality' => $m['locality'],
                    'source' => 'offline'
                ];
            }
        }

        if (!$result) {
            json_response(['error' => 'Código postal não encontrado. Verifique e tente novamente.'], 404);
        }

        /* Delete bad cached entries */
        if (isset($cache[$cp])) unset($cache[$cp]);

        /* Save to cache */
        $cache[$cp] = $result;
        @file_put_contents($cache_file, json_encode($cache, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

        json_response($result);
        break;

    /* ===================== ORDER REGISTRATION (public) ===================== */

    case 'registar-encomenda':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);

        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) json_response(['error' => 'Dados inválidos'], 400);

        $nome = trim($input['nome'] ?? '');
        $telefone = sanitize_phone($input['telefone'] ?? '');
        $telefone_alt = sanitize_phone($input['telefone_alt'] ?? '');
        $produtos = $input['produtos'] ?? [];
        $total_min = floatval($input['total_min'] ?? 0);
        $total_max = floatval($input['total_max'] ?? 0);
        $metodo_recolha = in_array($input['metodo_recolha'] ?? '', ['loja', 'domicilio']) ? $input['metodo_recolha'] : 'loja';
        $cp = trim($input['cp'] ?? '');
        $localidade = trim($input['localidade'] ?? '');
        $pagamento = trim($input['pagamento'] ?? 'dinheiro');
        $taxa_entrega = floatval($input['taxa_entrega'] ?? 0);
        $distancia_km = isset($input['distancia_km']) ? floatval($input['distancia_km']) : null;
        $nif = preg_replace('/[^\d]/', '', $input['nif'] ?? '');
        $consente_armazenamento = !empty($input['consente_armazenamento']);
        $consente_marketing = !empty($input['consente_marketing']);
        $pin = sanitize_pin($input['pin'] ?? '');

        if ($nome === '' || $telefone === '') {
            json_response(['error' => 'Nome e telefone obrigatórios'], 400);
        }
        if (!is_array($produtos) || count($produtos) === 0) {
            json_response(['error' => 'Encomenda sem produtos'], 400);
        }
        if (!$consente_armazenamento) {
            json_response(['error' => 'Consentimento de armazenamento obrigatório'], 400);
        }

        /* Sanitize products */
        $clean_produtos = [];
        foreach ($produtos as $item) {
            if (!is_array($item)) continue;
            $clean_produtos[] = [
                'slug' => preg_replace('/[^a-z0-9\-]/', '', $item['slug'] ?? ''),
                'nome' => substr(trim($item['nome'] ?? ''), 0, 200),
                'kg'   => max(0, floatval($item['kg'] ?? 0)),
                'un'   => max(0, intval($item['un'] ?? 0)),
                'obs'  => substr(trim($item['obs'] ?? ''), 0, 500),
            ];
        }

        $order_id = generate_order_id();
        $order = [
            'id'       => $order_id,
            'data'     => date('c'),
            'cliente'  => [
                'nome'         => substr($nome, 0, 200),
                'telefone'     => substr($telefone, 0, 20),
                'telefone_alt' => substr($telefone_alt, 0, 20),
            ],
            'produtos'         => $clean_produtos,
            'total_estimado'   => ['min' => round($total_min, 2), 'max' => round($total_max, 2)],
            'metodo_recolha'   => $metodo_recolha,
            'morada'           => ['cp' => $cp, 'localidade' => substr($localidade, 0, 200)],
            'pagamento'        => $pagamento,
            'nif'              => $nif ? substr($nif, 0, 9) : '',
            'taxa_entrega'     => round($taxa_entrega, 2),
            'distancia_km'     => $distancia_km,
            'consente_marketing' => $consente_marketing,
        ];

        /* Save order */
        $orders = read_orders();
        $orders[] = $order;
        write_orders($orders);

        /* Update client record */
        $clients = read_clients();
        $phone_key = $telefone;
        if (!isset($clients[$phone_key])) {
            $clients[$phone_key] = [
                'nome'              => $order['cliente']['nome'],
                'telefone'          => $telefone,
                'telefone_alt'      => $telefone_alt,
                'total_encomendas'  => 0,
                'valor_total_min'   => 0,
                'valor_total_max'   => 0,
                'primeira_encomenda' => date('Y-m-d'),
                'ultima_encomenda'  => date('Y-m-d'),
                'consente_marketing' => $consente_marketing,
            ];
        }
        $clients[$phone_key]['nome'] = $order['cliente']['nome'];
        if ($telefone_alt) $clients[$phone_key]['telefone_alt'] = $telefone_alt;
        $clients[$phone_key]['total_encomendas']++;
        $clients[$phone_key]['valor_total_min'] = round($clients[$phone_key]['valor_total_min'] + $total_min, 2);
        $clients[$phone_key]['valor_total_max'] = round($clients[$phone_key]['valor_total_max'] + $total_max, 2);
        $clients[$phone_key]['ultima_encomenda'] = date('Y-m-d');
        if ($consente_marketing) $clients[$phone_key]['consente_marketing'] = true;
        /* Store PIN hash (only set on first order or if client provides a new one) */
        if ($pin !== '' && strlen($pin) === 4) {
            $clients[$phone_key]['pin_hash'] = password_hash($pin, PASSWORD_BCRYPT);
        }
        write_clients($clients);

        json_response(['ok' => true, 'id' => $order_id]);
        break;

    /* ===================== STATS (admin) ===================== */

    case 'stats':
        require_auth();

        $orders = read_orders();
        $clients = read_clients();
        $pageviews = read_pageviews();

        $now = time();
        $today = date('Y-m-d');
        $week_start = date('Y-m-d', strtotime('monday this week'));
        $month_start = date('Y-m-01');

        $stats = [
            'encomendas' => ['hoje' => 0, 'semana' => 0, 'mes' => 0, 'total' => count($orders)],
            'valor'      => ['hoje' => [0,0], 'semana' => [0,0], 'mes' => [0,0], 'total' => [0,0]],
            'top_produtos' => [],
            'encomendas_por_dia' => [],
            'total_clientes' => count($clients),
            'clientes_marketing' => 0,
        ];

        /* Product frequency counter */
        $product_counts = [];

        /* Orders per day (last 30 days) */
        $day_counts = [];
        for ($i = 29; $i >= 0; $i--) {
            $d = date('Y-m-d', strtotime("-{$i} days"));
            $day_counts[$d] = 0;
        }

        foreach ($orders as $o) {
            $order_date = substr($o['data'] ?? '', 0, 10);
            $tmin = $o['total_estimado']['min'] ?? 0;
            $tmax = $o['total_estimado']['max'] ?? 0;

            $stats['valor']['total'][0] += $tmin;
            $stats['valor']['total'][1] += $tmax;

            if ($order_date === $today) {
                $stats['encomendas']['hoje']++;
                $stats['valor']['hoje'][0] += $tmin;
                $stats['valor']['hoje'][1] += $tmax;
            }
            if ($order_date >= $week_start) {
                $stats['encomendas']['semana']++;
                $stats['valor']['semana'][0] += $tmin;
                $stats['valor']['semana'][1] += $tmax;
            }
            if ($order_date >= $month_start) {
                $stats['encomendas']['mes']++;
                $stats['valor']['mes'][0] += $tmin;
                $stats['valor']['mes'][1] += $tmax;
            }

            if (isset($day_counts[$order_date])) {
                $day_counts[$order_date]++;
            }

            foreach ($o['produtos'] ?? [] as $item) {
                $key = $item['slug'] ?? $item['nome'] ?? 'desconhecido';
                if (!isset($product_counts[$key])) {
                    $product_counts[$key] = ['nome' => $item['nome'] ?? $key, 'count' => 0, 'kg' => 0, 'un' => 0];
                }
                $product_counts[$key]['count']++;
                $product_counts[$key]['kg'] += $item['kg'] ?? 0;
                $product_counts[$key]['un'] += $item['un'] ?? 0;
            }
        }

        /* Sort top products */
        uasort($product_counts, function($a, $b) { return $b['count'] - $a['count']; });
        $stats['top_produtos'] = array_values(array_slice($product_counts, 0, 10));

        /* Orders per day */
        $stats['encomendas_por_dia'] = [];
        foreach ($day_counts as $d => $c) {
            $stats['encomendas_por_dia'][] = ['data' => $d, 'count' => $c];
        }

        /* Round values */
        foreach (['hoje', 'semana', 'mes', 'total'] as $k) {
            $stats['valor'][$k][0] = round($stats['valor'][$k][0], 2);
            $stats['valor'][$k][1] = round($stats['valor'][$k][1], 2);
        }

        /* Marketing consent count */
        foreach ($clients as $c) {
            if (!empty($c['consente_marketing'])) $stats['clientes_marketing']++;
        }

        /* Page views summary (last 30 days) */
        $pv_total = ['index' => 0, 'encomendas' => 0];
        for ($i = 29; $i >= 0; $i--) {
            $d = date('Y-m-d', strtotime("-{$i} days"));
            if (isset($pageviews[$d])) {
                $pv_total['index'] += $pageviews[$d]['index'] ?? 0;
                $pv_total['encomendas'] += $pageviews[$d]['encomendas'] ?? 0;
            }
        }
        $stats['pageviews_30d'] = $pv_total;

        json_response($stats);
        break;

    /* ===================== CLIENTS LIST (admin) ===================== */

    case 'clientes':
        require_auth();
        $clients = read_clients();
        /* Convert to array and sort by last order */
        $list = [];
        foreach ($clients as $phone => $c) {
            $c['telefone'] = $phone;
            $list[] = $c;
        }
        usort($list, function($a, $b) {
            return strcmp($b['ultima_encomenda'] ?? '', $a['ultima_encomenda'] ?? '');
        });
        json_response($list);
        break;

    /* ===================== DELETE CLIENT (admin) ===================== */

    case 'apagar-cliente':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = json_decode(file_get_contents('php://input'), true);
        $telefone = sanitize_phone($input['telefone'] ?? '');
        if ($telefone === '') json_response(['error' => 'Telefone obrigatório'], 400);

        /* Remove client */
        $clients = read_clients();
        if (!isset($clients[$telefone])) json_response(['error' => 'Cliente não encontrado'], 404);
        unset($clients[$telefone]);
        write_clients($clients);

        /* Remove their orders */
        $orders = read_orders();
        $orders = array_values(array_filter($orders, function($o) use ($telefone) {
            return ($o['cliente']['telefone'] ?? '') !== $telefone;
        }));
        write_orders($orders);

        json_response(['ok' => true]);
        break;

    /* ===================== CLIENT ORDERS (public - lookup by phone) ===================== */

    case 'minhas-encomendas':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);

        $input = json_decode(file_get_contents('php://input'), true);
        $telefone = sanitize_phone($input['telefone'] ?? '');
        $pin = sanitize_pin($input['pin'] ?? '');

        if ($telefone === '' || strlen($telefone) < 9) {
            json_response(['error' => 'Número de telefone inválido'], 400);
        }
        if ($pin === '' || strlen($pin) !== 4) {
            json_response(['error' => 'PIN de 4 dígitos obrigatório'], 400);
        }

        /* Travão: só contam falhas (o sucesso desconta). Por IP, 10 em 15 min; por
           telefone, 10 por hora, porque o PIN tem só 4 dígitos e quem muda de IP
           continuava a tentar o mesmo número; no total, 100 falhas em 15 min contra
           quem espalha tentativas por muitos telefones. Só depois de validar o
           formato, para pedidos malformados não gastarem o tecto de ninguém. */
        $lookup_file = DATA_DIR . 'lookup_attempts.json';
        $ip = client_ip();
        $chave_tel = 'tel:' . hash('sha256', $telefone);
        if (!rl_reserve($lookup_file, [$ip => [10, 900, 'last'], $chave_tel => [10, 3600, 'fixed'], '*' => [100, 900, 'fixed']])) {
            json_response(['error' => 'Demasiadas tentativas. Tente novamente daqui a uns minutos.'], 429);
        }

        /* Verify PIN */
        $clients = read_clients();
        if (!isset($clients[$telefone])) {
            /* Don't reveal if phone exists or not */
            json_response(['error' => 'Telefone ou PIN incorretos'], 401);
        }
        $client = $clients[$telefone];
        if (empty($client['pin_hash'])) {
            json_response(['error' => 'Conta sem PIN definido. Defina o PIN na próxima encomenda.'], 400);
        }
        if (!password_verify($pin, $client['pin_hash'])) {
            json_response(['error' => 'Telefone ou PIN incorretos'], 401);
        }

        /* PIN verified — return orders */
        rl_release($lookup_file, [], [$ip, $chave_tel, '*']);
        $orders = read_orders();
        $my_orders = array_values(array_filter($orders, function($o) use ($telefone) {
            return ($o['cliente']['telefone'] ?? '') === $telefone;
        }));

        $safe_orders = [];
        foreach ($my_orders as $o) {
            $safe_orders[] = [
                'id'       => $o['id'],
                'data'     => $o['data'],
                'produtos' => array_map(function($p) {
                    return ['nome' => $p['nome'], 'kg' => $p['kg'], 'un' => $p['un']];
                }, $o['produtos'] ?? []),
                'total_estimado' => $o['total_estimado'],
                'metodo_recolha' => $o['metodo_recolha'],
            ];
        }

        usort($safe_orders, function($a, $b) {
            return strcmp($b['data'], $a['data']);
        });

        json_response(['encomendas' => $safe_orders]);
        break;

    /* ===================== PAGE TRACKING (public, no cookies) ===================== */

    case 'track':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);

        $input = json_decode(file_get_contents('php://input'), true);
        $page = trim($input['page'] ?? '');
        if (!in_array($page, ['index', 'encomendas'])) {
            json_response(['error' => 'Página inválida'], 400);
        }

        $today = date('Y-m-d');
        $views = read_pageviews();
        if (!isset($views[$today])) $views[$today] = ['index' => 0, 'encomendas' => 0];
        $views[$today][$page]++;

        /* Clean entries older than 90 days */
        $cutoff = date('Y-m-d', strtotime('-90 days'));
        foreach (array_keys($views) as $d) {
            if ($d < $cutoff) unset($views[$d]);
        }

        write_pageviews($views);
        json_response(['ok' => true]);
        break;

    /* ===================== EXPORT CLIENTS CSV (admin) ===================== */

    case 'exportar-clientes':
        require_auth();

        $clients = read_clients();
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="clientes-talho-' . date('Y-m-d') . '.csv"');

        $out = fopen('php://output', 'w');
        /* UTF-8 BOM for Excel */
        fprintf($out, chr(0xEF) . chr(0xBB) . chr(0xBF));
        fputcsv($out, ['Nome', 'Telefone', 'Telefone Alt.', 'N.º Encomendas', 'Valor Total (mín)', 'Valor Total (máx)', 'Primeira Encomenda', 'Última Encomenda', 'Marketing']);

        foreach ($clients as $phone => $c) {
            fputcsv($out, [
                $c['nome'] ?? '',
                $phone,
                $c['telefone_alt'] ?? '',
                $c['total_encomendas'] ?? 0,
                number_format($c['valor_total_min'] ?? 0, 2, ',', '.') . ' €',
                number_format($c['valor_total_max'] ?? 0, 2, ',', '.') . ' €',
                $c['primeira_encomenda'] ?? '',
                $c['ultima_encomenda'] ?? '',
                !empty($c['consente_marketing']) ? 'Sim' : 'Não',
            ]);
        }
        fclose($out);
        exit;

    /* ===================== BWP NOTES (super admin only) ===================== */

    case 'bwp-notes':
        require_auth();
        if (($_SESSION['admin_role'] ?? '') !== 'bwp') {
            json_response(['error' => 'Acesso restrito'], 403);
        }

        ensure_data_dir();

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            verify_csrf();
            $input = json_decode(file_get_contents('php://input'), true);
            if (!is_array($input)) json_response(['error' => 'Dados inválidos'], 400);
            $notes = trim($input['notes'] ?? '');
            file_put_contents(BWP_NOTES_FILE, json_encode(['notes' => $notes, 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
            json_response(['ok' => true]);
        }

        /* GET */
        if (!file_exists(BWP_NOTES_FILE)) {
            json_response(['notes' => '', 'updated' => null]);
        }
        $data = json_decode(file_get_contents(BWP_NOTES_FILE), true);
        json_response(is_array($data) ? $data : ['notes' => '', 'updated' => null]);
        break;

    /* ===================== DEFAULT ===================== */

    default:
        json_response(['error' => 'Ação desconhecida'], 400);
}
