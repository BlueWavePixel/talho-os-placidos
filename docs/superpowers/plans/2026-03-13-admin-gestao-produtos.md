# Admin — Gestão Completa de Produtos — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the admin panel to allow full product/category/image management via a JSON+PHP backend, replacing hardcoded JS arrays.

**Architecture:** Single `produtos.json` file replaces `catalogo.json` + hardcoded arrays. PHP API (`api.php`) handles all CRUD. Admin panel (`admin.html`) is a SPA with sidebar and 4 views. Frontend (`encomendas.js`) loads data dynamically via API.

**Tech Stack:** PHP 7+ (GD library), vanilla JS, JSON file storage, cPanel hosting with FTP deploy.

**Spec:** `docs/superpowers/specs/2026-03-13-admin-gestao-produtos-design.md`

**Important context:**
- No local PHP — all PHP testing happens on production server via FTP + curl
- Deploy: FTP to `ftp://94.126.169.39` with user `admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]` to `public_html/`
- Admin credentials: `vitorplacido` / `[PASSWORD REMOVIDA]`
- Current admin.html is ~1183 lines (will be rewritten)
- UNIT_CFG stays hardcoded in encomendas.js (out of scope)

---

## File Structure

| File | Action | Responsibility |
|------|--------|---------------|
| `site/produtos.json` | Create | Central data store (categories + products + prices) |
| `site/api.php` | Rewrite | All API endpoints (auth + CRUD + upload) |
| `site/admin.html` | Rewrite | SPA admin panel with sidebar + 4 views |
| `site/js/encomendas.js` | Modify | Replace hardcoded arrays with API fetch |
| `site/.htaccess` | Modify | Add upload size limits |
| `site/migrate.php` | Create (temporary) | One-time migration script |

---

## Chunk 1: Data Layer

### Task 1: Create produtos.json via migration script

**Files:**
- Create: `site/migrate.php`
- Create: `site/produtos.json` (output of migration)
- Existing: `site/catalogo.json` (renamed to `catalogo.legacy.json`)

This task creates the migration script with all 77 products inline, runs it to generate `produtos.json`, and verifies the output.

- [ ] **Step 1: Create migrate.php**

Create `site/migrate.php` with all product data inline. The script must:
- Check if `produtos.json` already exists → abort if so
- Define all categories with emoji, sazonal, visivel, subcategorias
- Define all 77 products with slug, nome, cat, subcat, img
- Read `catalogo.json` for prices, merge `preco_kg` into products
- Validate all `preco_un` values are 0 (warning if not)
- Sort products by nome within each category
- Assign `ordem` fields (1-based, by sort order)
- Write `produtos.json` with `JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE`
- Rename `catalogo.json` → `catalogo.legacy.json`
- Output HTML report of what was done

Categories to define (with emoji):
```
novilho  → 🥩 Novilho       (subcats: novilho-preparados "Preparados")
porco    → 🐷 Porco          (subcats: porco-preparados "Preparados")
aves     → 🐔 Aves           (subcats: frango "Frango", frango-preparados "Preparados Frango", peru "Peru", peru-preparados "Preparados Peru")
cabrito  → 🐐 Cabrito        (sazonal:true, visivel:false)
borrego  → 🐑 Borrego        (sazonal:true, visivel:false)
coelho   → 🐰 Coelho
enchidos → 🌭 Enchidos
```

All 77 products must be defined inline in the script — copy from the PRODUCTS array in `site/js/encomendas.js`. Each product needs: slug, nome, cat, subcat (or null), img path.

```php
<?php
// migrate.php — One-time migration to produtos.json
// Run once via browser, then DELETE from server

header('Content-Type: text/html; charset=utf-8');
echo '<h1>Migração para produtos.json</h1>';

$produtosFile = __DIR__ . '/produtos.json';
$catalogoFile = __DIR__ . '/catalogo.json';
$legacyFile   = __DIR__ . '/catalogo.legacy.json';

// Idempotent check
if (file_exists($produtosFile)) {
    echo '<p style="color:red">❌ produtos.json já existe. Migração abortada.</p>';
    exit;
}

// ... (full product/category data inline — see encomendas.js PRODUCTS array)
// ... (merge catalogo.json prices)
// ... (sort by nome, assign ordem)
// ... (write produtos.json)
// ... (rename catalogo.json)
```

The implementer must copy the full PRODUCTS array (77 items) from `site/js/encomendas.js:18-166` and convert to PHP arrays. Also copy CATEGORY_EMOJI from `site/js/encomendas.js` (search for `CATEGORY_EMOJI`).

- [ ] **Step 2: Deploy migrate.php and run it**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s -T migrate.php -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/migrate.php"
```

Then run via curl:
```bash
curl -k "https://talhoosplacidos.pt/migrate.php"
```

Expected: HTML report showing categories and products migrated, `produtos.json` created, `catalogo.json` renamed.

- [ ] **Step 3: Verify produtos.json on server**

```bash
curl -s "https://talhoosplacidos.pt/produtos.json" | python3 -m json.tool | head -50
```

Expected: Valid JSON with `categorias` array (7 categories) and `produtos` array (77 products).

Verify product count:
```bash
curl -s "https://talhoosplacidos.pt/produtos.json" | python3 -c "import json,sys; d=json.load(sys.stdin); print(f'Categories: {len(d[\"categorias\"])}'); print(f'Products: {len(d[\"produtos\"])}')"
```

Expected: Categories: 7, Products: 77

- [ ] **Step 4: Download produtos.json locally and commit**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s "https://talhoosplacidos.pt/produtos.json" -o produtos.json
git add produtos.json migrate.php
git commit -m "feat: migration script + produtos.json (77 produtos, 7 categorias)"
```

- [ ] **Step 5: Remove migrate.php from server**

```bash
curl -s -Q "DELE /public_html/migrate.php" -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/"
```

Or upload an empty placeholder and verify it's gone.

---

### Task 2: Rewrite api.php — Core helpers + read endpoints

**Files:**
- Rewrite: `site/api.php`

Rewrite `api.php` to use `produtos.json` instead of `catalogo.json`. Keep existing auth system (login, logout, status). Add read endpoints (`produtos`, `produtos-admin`).

- [ ] **Step 1: Rewrite api.php with core helpers**

Keep the existing auth, CSRF, brute-force protection system intact. Change the data layer:

```php
<?php
/**
 * API — Os Plácidos Admin
 * Data: produtos.json (categories + products + prices)
 */

ini_set('serialize_precision', 14);
ini_set('precision', 14);
ini_set('session.gc_maxlifetime', 7200);
session_set_cookie_params([
    'lifetime' => 7200,
    'httponly'  => true,
    'samesite'  => 'Strict',
    'secure'   => isset($_SERVER['HTTPS']),
]);
session_start();

header('Content-Type: application/json; charset=utf-8');

/* ---- Config ---- */
define('ADMIN_USER', 'vitorplacido');
define('ADMIN_HASH', '$2y$12$oGtNcLmi3E8A1Q91jzfOZeDpTNhdvCoinLviigHHgDnTu.Xa95Nhm');
define('DATA_FILE',     __DIR__ . '/produtos.json');
define('BACKUP_FILE',   __DIR__ . '/produtos.backup.json');
define('ATTEMPTS_FILE', __DIR__ . '/login_attempts.json');
define('IMAGES_DIR',    __DIR__ . '/assets/images/produtos/');
define('MAX_ATTEMPTS',  5);
define('LOCKOUT_MINS',  15);
define('MAX_UPLOAD_SIZE', 5 * 1024 * 1024); // 5MB
```

Core helper functions to implement:

```php
/* ---- Data helpers ---- */
function read_data() {
    if (!file_exists(DATA_FILE)) return ['categorias' => [], 'produtos' => []];
    $data = json_decode(file_get_contents(DATA_FILE), true);
    return is_array($data) ? $data : ['categorias' => [], 'produtos' => []];
}

function write_data($data) {
    if (file_exists(DATA_FILE)) {
        copy(DATA_FILE, BACKUP_FILE);
    }
    $ok = file_put_contents(
        DATA_FILE,
        json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE),
        LOCK_EX
    );
    if ($ok === false) json_response(['error' => 'Erro ao guardar ficheiro'], 500);
}

function slugify($text) {
    $text = mb_strtolower($text, 'UTF-8');
    // Remove accents
    $text = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    $text = trim($text, '-');
    return $text;
}

function unique_slug($base, $existing_slugs) {
    if (!in_array($base, $existing_slugs)) return $base;
    $i = 2;
    while (in_array($base . '-' . $i, $existing_slugs)) $i++;
    return $base . '-' . $i;
}
```

Keep ALL existing auth helpers unchanged: `json_response()`, `is_locked_out()`, `record_attempt()`, `clear_attempts()`, `is_authed()`, `require_auth()`, `get_csrf_token()`, `verify_csrf()`.

- [ ] **Step 2: Add read endpoints to the switch**

```php
case 'produtos':
    // Public: only visible categories + active products
    $data = read_data();
    $cats = array_values(array_filter($data['categorias'], function($c) {
        return $c['visivel'];
    }));
    $visibleCatIds = array_column($cats, 'id');
    $prods = array_values(array_filter($data['produtos'], function($p) use ($visibleCatIds) {
        return $p['ativo'] && in_array($p['cat'], $visibleCatIds);
    }));
    json_response(['categorias' => $cats, 'produtos' => $prods]);
    break;

case 'produtos-admin':
    require_auth();
    json_response(read_data());
    break;
```

- [ ] **Step 3: Deploy and test read endpoints**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s -T api.php -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/api.php"
```

Test public endpoint:
```bash
curl -s "https://talhoosplacidos.pt/api.php?action=produtos" | python3 -c "import json,sys; d=json.load(sys.stdin); print(f'Cats: {len(d[\"categorias\"])}, Prods: {len(d[\"produtos\"])}')"
```

Expected: Cats: 5 (7 minus 2 sazonal hidden), Prods: ~72 (minus cabrito+borrego products)

Test auth endpoint (should fail without login):
```bash
curl -s "https://talhoosplacidos.pt/api.php?action=produtos-admin"
```
Expected: `{"error":"Não autorizado"}`

- [ ] **Step 4: Commit**

```bash
git add site/api.php
git commit -m "feat: api.php rewrite with produtos.json + read endpoints"
```

---

### Task 3: API — Product CRUD endpoints

**Files:**
- Modify: `site/api.php`

Add endpoints: `produto-guardar`, `produto-apagar`, `produtos-ordem`, `guardar-precos`.

- [ ] **Step 1: Implement produto-guardar**

```php
case 'produto-guardar':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || empty($input['nome']) || empty($input['cat'])) {
        json_response(['error' => 'Dados inválidos (nome e cat obrigatórios)'], 400);
    }

    $data = read_data();
    $nome = trim($input['nome']);
    $cat = $input['cat'];
    $subcat = !empty($input['subcat']) ? $input['subcat'] : null;
    $preco_kg = isset($input['preco_kg']) ? round(floatval($input['preco_kg']), 2) : 0;
    if ($preco_kg < 0) $preco_kg = 0;
    $ativo = isset($input['ativo']) ? (bool)$input['ativo'] : true;

    // Validate category exists
    $catIds = array_column($data['categorias'], 'id');
    if (!in_array($cat, $catIds)) {
        json_response(['error' => 'Categoria não encontrada'], 400);
    }

    // Validate subcat if provided
    if ($subcat) {
        $found = false;
        foreach ($data['categorias'] as $c) {
            if ($c['id'] === $cat) {
                foreach ($c['subcategorias'] as $sc) {
                    if ($sc['id'] === $subcat) { $found = true; break 2; }
                }
            }
        }
        if (!$found) json_response(['error' => 'Subcategoria não encontrada'], 400);
    }

    $editSlug = !empty($input['slug']) ? $input['slug'] : null;
    $existingSlugs = array_column($data['produtos'], 'slug');

    if ($editSlug) {
        // Edit existing product
        $idx = array_search($editSlug, $existingSlugs);
        if ($idx === false) json_response(['error' => 'Produto não encontrado'], 404);

        $oldCat = $data['produtos'][$idx]['cat'];
        $data['produtos'][$idx]['nome'] = $nome;
        $data['produtos'][$idx]['cat'] = $cat;
        $data['produtos'][$idx]['subcat'] = $subcat;
        $data['produtos'][$idx]['preco_kg'] = $preco_kg;
        $data['produtos'][$idx]['ativo'] = $ativo;

        // If category changed, move image
        if ($oldCat !== $cat && $data['produtos'][$idx]['img'] !== 'produtos/placeholder.jpg') {
            $oldImg = IMAGES_DIR . '../' . $data['produtos'][$idx]['img'];
            // Remove the 'produtos/' prefix for directory operations
            $newDir = IMAGES_DIR . $cat . '/';
            if (!is_dir($newDir)) mkdir($newDir, 0755, true);
            $newPath = $newDir . $editSlug . '.jpg';
            if (file_exists($oldImg) && @rename($oldImg, $newPath)) {
                $data['produtos'][$idx]['img'] = 'produtos/' . $cat . '/' . $editSlug . '.jpg';
            }
        }

        write_data($data);
        json_response(['ok' => true, 'slug' => $editSlug]);
    } else {
        // Create new product
        $baseSlug = slugify($nome);
        $slug = unique_slug($baseSlug, $existingSlugs);

        // Calculate ordem (last in category)
        $catProds = array_filter($data['produtos'], function($p) use ($cat, $subcat) {
            return $p['cat'] === $cat && $p['subcat'] === $subcat;
        });
        $maxOrdem = 0;
        foreach ($catProds as $p) {
            if ($p['ordem'] > $maxOrdem) $maxOrdem = $p['ordem'];
        }

        $data['produtos'][] = [
            'slug' => $slug,
            'nome' => $nome,
            'cat' => $cat,
            'subcat' => $subcat,
            'img' => 'produtos/placeholder.jpg',
            'preco_kg' => $preco_kg,
            'ativo' => $ativo,
            'ordem' => $maxOrdem + 1,
        ];

        write_data($data);
        json_response(['ok' => true, 'slug' => $slug]);
    }
    break;
```

- [ ] **Step 2: Implement produto-apagar**

```php
case 'produto-apagar':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || empty($input['slug'])) {
        json_response(['error' => 'Slug obrigatório'], 400);
    }

    $data = read_data();
    $slug = $input['slug'];
    $idx = null;
    foreach ($data['produtos'] as $i => $p) {
        if ($p['slug'] === $slug) { $idx = $i; break; }
    }
    if ($idx === null) json_response(['error' => 'Produto não encontrado'], 404);

    // Remove image if not placeholder
    $img = $data['produtos'][$idx]['img'];
    if ($img !== 'produtos/placeholder.jpg') {
        $imgPath = __DIR__ . '/assets/images/' . $img;
        if (file_exists($imgPath)) @unlink($imgPath);
    }

    array_splice($data['produtos'], $idx, 1);
    write_data($data);
    json_response(['ok' => true]);
    break;
```

- [ ] **Step 3: Implement produtos-ordem**

```php
case 'produtos-ordem':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || !isset($input['slugs']) || !is_array($input['slugs'])) {
        json_response(['error' => 'Array slugs obrigatório'], 400);
    }

    $data = read_data();
    $slugOrder = array_flip($input['slugs']); // slug => position
    foreach ($data['produtos'] as &$p) {
        if (isset($slugOrder[$p['slug']])) {
            $p['ordem'] = $slugOrder[$p['slug']] + 1;
        }
    }
    unset($p);

    write_data($data);
    json_response(['ok' => true]);
    break;
```

- [ ] **Step 4: Implement guardar-precos**

```php
case 'guardar-precos':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) json_response(['error' => 'Dados inválidos'], 400);

    $data = read_data();
    $count = 0;
    foreach ($data['produtos'] as &$p) {
        if (isset($input[$p['slug']])) {
            $val = round(floatval($input[$p['slug']]), 2);
            if ($val < 0) $val = 0;
            $p['preco_kg'] = $val;
            $count++;
        }
    }
    unset($p);

    write_data($data);
    json_response(['ok' => true, 'count' => $count]);
    break;
```

- [ ] **Step 5: Deploy and test product endpoints**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s -T api.php -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/api.php"
```

Test login + create product:
```bash
# Login
COOKIE=$(mktemp)
RESP=$(curl -s -c "$COOKIE" -d "username=vitorplacido&password=[PASSWORD REMOVIDA]" "https://talhoosplacidos.pt/api.php?action=login")
CSRF=$(echo "$RESP" | python3 -c "import json,sys; print(json.load(sys.stdin).get('csrf_token',''))")
echo "CSRF: $CSRF"

# Create product
curl -s -b "$COOKIE" -H "X-CSRF-TOKEN: $CSRF" -H "Content-Type: application/json" \
  -d '{"nome":"Teste Produto","cat":"novilho","preco_kg":9.99}' \
  "https://talhoosplacidos.pt/api.php?action=produto-guardar"

# Verify it exists
curl -s "https://talhoosplacidos.pt/api.php?action=produtos" | python3 -c "import json,sys; d=json.load(sys.stdin); print([p['slug'] for p in d['produtos'] if 'teste' in p['slug']])"

# Delete it
curl -s -b "$COOKIE" -H "X-CSRF-TOKEN: $CSRF" -H "Content-Type: application/json" \
  -d '{"slug":"teste-produto"}' \
  "https://talhoosplacidos.pt/api.php?action=produto-apagar"

rm "$COOKIE"
```

- [ ] **Step 6: Commit**

```bash
git add site/api.php
git commit -m "feat: product CRUD endpoints (guardar, apagar, ordem, precos)"
```

---

### Task 4: API — Category CRUD + Image Upload endpoints

**Files:**
- Modify: `site/api.php`
- Modify: `site/.htaccess`

Add endpoints: `categoria-guardar`, `categoria-apagar`, `categorias-ordem`, `categoria-visibilidade`, `upload-imagem`.

- [ ] **Step 1: Implement category endpoints**

```php
case 'categoria-guardar':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || empty($input['nome'])) {
        json_response(['error' => 'Nome obrigatório'], 400);
    }

    $data = read_data();
    $nome = trim($input['nome']);
    $emoji = isset($input['emoji']) ? trim($input['emoji']) : '';
    $sazonal = isset($input['sazonal']) ? (bool)$input['sazonal'] : false;
    $visivel = isset($input['visivel']) ? (bool)$input['visivel'] : ($sazonal ? false : true);
    $subcats = isset($input['subcategorias']) && is_array($input['subcategorias']) ? $input['subcategorias'] : [];

    $editId = !empty($input['id']) ? $input['id'] : null;

    if ($editId) {
        // Edit existing category
        $idx = null;
        foreach ($data['categorias'] as $i => $c) {
            if ($c['id'] === $editId) { $idx = $i; break; }
        }
        if ($idx === null) json_response(['error' => 'Categoria não encontrada'], 404);

        // Validate subcategory removal — check no products reference removed subcats
        $oldSubIds = array_column($data['categorias'][$idx]['subcategorias'], 'id');
        $newSubIds = array_column($subcats, 'id');
        $removedSubs = array_diff($oldSubIds, $newSubIds);
        foreach ($removedSubs as $removedId) {
            foreach ($data['produtos'] as $p) {
                if ($p['subcat'] === $removedId) {
                    json_response(['error' => 'Subcategoria "' . $removedId . '" tem produtos associados'], 400);
                }
            }
        }

        // Build clean subcategories
        $cleanSubs = [];
        $ordem = 1;
        foreach ($subcats as $sc) {
            if (empty($sc['nome'])) continue;
            $scId = !empty($sc['id']) ? $sc['id'] : $editId . '-' . slugify($sc['nome']);
            $cleanSubs[] = [
                'id' => $scId,
                'nome' => trim($sc['nome']),
                'ordem' => $ordem++,
            ];
        }

        $data['categorias'][$idx]['nome'] = $nome;
        $data['categorias'][$idx]['emoji'] = $emoji;
        $data['categorias'][$idx]['sazonal'] = $sazonal;
        $data['categorias'][$idx]['visivel'] = $visivel;
        $data['categorias'][$idx]['subcategorias'] = $cleanSubs;

        write_data($data);
        json_response(['ok' => true, 'id' => $editId]);
    } else {
        // Create new category
        $existingIds = array_column($data['categorias'], 'id');
        $id = unique_slug(slugify($nome), $existingIds);

        $maxOrdem = 0;
        foreach ($data['categorias'] as $c) {
            if ($c['ordem'] > $maxOrdem) $maxOrdem = $c['ordem'];
        }

        $cleanSubs = [];
        $subOrdem = 1;
        foreach ($subcats as $sc) {
            if (empty($sc['nome'])) continue;
            $cleanSubs[] = [
                'id' => $id . '-' . slugify($sc['nome']),
                'nome' => trim($sc['nome']),
                'ordem' => $subOrdem++,
            ];
        }

        $data['categorias'][] = [
            'id' => $id,
            'nome' => $nome,
            'emoji' => $emoji,
            'ordem' => $maxOrdem + 1,
            'sazonal' => $sazonal,
            'visivel' => $visivel,
            'subcategorias' => $cleanSubs,
        ];

        // Create image directory
        $dir = IMAGES_DIR . $id;
        if (!is_dir($dir)) mkdir($dir, 0755, true);

        write_data($data);
        json_response(['ok' => true, 'id' => $id]);
    }
    break;

case 'categoria-apagar':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || empty($input['id'])) {
        json_response(['error' => 'ID obrigatório'], 400);
    }

    $data = read_data();
    $catId = $input['id'];

    // Check no products in this category
    foreach ($data['produtos'] as $p) {
        if ($p['cat'] === $catId) {
            json_response(['error' => 'Categoria tem produtos associados. Remova-os primeiro.'], 400);
        }
    }

    // Find and remove
    $idx = null;
    foreach ($data['categorias'] as $i => $c) {
        if ($c['id'] === $catId) { $idx = $i; break; }
    }
    if ($idx === null) json_response(['error' => 'Categoria não encontrada'], 404);

    array_splice($data['categorias'], $idx, 1);

    // Remove empty image directory
    $dir = IMAGES_DIR . $catId;
    if (is_dir($dir)) @rmdir($dir); // only removes if empty

    write_data($data);
    json_response(['ok' => true]);
    break;

case 'categorias-ordem':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || !isset($input['ids']) || !is_array($input['ids'])) {
        json_response(['error' => 'Array ids obrigatório'], 400);
    }

    $data = read_data();
    $idOrder = array_flip($input['ids']);
    foreach ($data['categorias'] as &$c) {
        if (isset($idOrder[$c['id']])) {
            $c['ordem'] = $idOrder[$c['id']] + 1;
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

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || empty($input['id']) || !isset($input['visivel'])) {
        json_response(['error' => 'ID e visivel obrigatórios'], 400);
    }

    $data = read_data();
    $found = false;
    foreach ($data['categorias'] as &$c) {
        if ($c['id'] === $input['id']) {
            $c['visivel'] = (bool)$input['visivel'];
            $found = true;
            break;
        }
    }
    unset($c);

    if (!$found) json_response(['error' => 'Categoria não encontrada'], 404);

    write_data($data);
    json_response(['ok' => true]);
    break;
```

- [ ] **Step 2: Implement upload-imagem**

```php
case 'upload-imagem':
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
    require_auth();
    verify_csrf();

    if (empty($_FILES['file']) || empty($_POST['slug'])) {
        json_response(['error' => 'Ficheiro e slug obrigatórios'], 400);
    }

    $file = $_FILES['file'];
    $slug = $_POST['slug'];

    // Validate slug exists
    $data = read_data();
    $prodIdx = null;
    foreach ($data['produtos'] as $i => $p) {
        if ($p['slug'] === $slug) { $prodIdx = $i; break; }
    }
    if ($prodIdx === null) json_response(['error' => 'Produto não encontrado'], 404);

    // Validate file
    if ($file['error'] !== UPLOAD_ERR_OK) {
        json_response(['error' => 'Erro no upload: ' . $file['error']], 400);
    }
    if ($file['size'] > MAX_UPLOAD_SIZE) {
        json_response(['error' => 'Ficheiro demasiado grande (max 5MB)'], 400);
    }

    // Validate MIME type via getimagesize
    $imgInfo = @getimagesize($file['tmp_name']);
    if (!$imgInfo || !in_array($imgInfo[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP])) {
        json_response(['error' => 'Formato inválido. Use JPG, PNG ou WebP.'], 400);
    }

    // Load image
    switch ($imgInfo[2]) {
        case IMAGETYPE_JPEG: $src = imagecreatefromjpeg($file['tmp_name']); break;
        case IMAGETYPE_PNG:  $src = imagecreatefrompng($file['tmp_name']); break;
        case IMAGETYPE_WEBP: $src = imagecreatefromwebp($file['tmp_name']); break;
        default: json_response(['error' => 'Formato não suportado'], 400);
    }
    if (!$src) json_response(['error' => 'Erro ao processar imagem'], 500);

    // Crop and resize to 400x400
    $srcW = imagesx($src);
    $srcH = imagesy($src);
    $size = min($srcW, $srcH);
    $srcX = ($srcW - $size) / 2;
    $srcY = ($srcH - $size) / 2;

    $dst = imagecreatetruecolor(400, 400);
    imagecopyresampled($dst, $src, 0, 0, $srcX, $srcY, 400, 400, $size, $size);
    imagedestroy($src);

    // Save as JPEG
    $cat = $data['produtos'][$prodIdx]['cat'];
    $dir = IMAGES_DIR . $cat . '/';
    if (!is_dir($dir)) mkdir($dir, 0755, true);

    $destFile = $dir . $slug . '.jpg';
    $ok = imagejpeg($dst, $destFile, 85);
    imagedestroy($dst);

    if (!$ok) json_response(['error' => 'Erro ao guardar imagem'], 500);

    // Update product image path
    $relPath = 'produtos/' . $cat . '/' . $slug . '.jpg';

    // Remove old image if different path and not placeholder
    $oldImg = $data['produtos'][$prodIdx]['img'];
    if ($oldImg !== $relPath && $oldImg !== 'produtos/placeholder.jpg') {
        $oldPath = __DIR__ . '/assets/images/' . $oldImg;
        if (file_exists($oldPath)) @unlink($oldPath);
    }

    $data['produtos'][$prodIdx]['img'] = $relPath;
    write_data($data);

    json_response(['ok' => true, 'img' => $relPath]);
    break;
```

- [ ] **Step 3: Update .htaccess for upload limits**

Add to `site/.htaccess`:
```apache
# Upload limits for image management
php_value upload_max_filesize 6M
php_value post_max_size 7M
```

- [ ] **Step 4: Deploy and test**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s -T api.php -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/api.php"
curl -s -T .htaccess -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/.htaccess"
```

Test category visibility toggle:
```bash
COOKIE=$(mktemp)
RESP=$(curl -s -c "$COOKIE" -d "username=vitorplacido&password=[PASSWORD REMOVIDA]" "https://talhoosplacidos.pt/api.php?action=login")
CSRF=$(echo "$RESP" | python3 -c "import json,sys; print(json.load(sys.stdin).get('csrf_token',''))")

# Toggle cabrito visible
curl -s -b "$COOKIE" -H "X-CSRF-TOKEN: $CSRF" -H "Content-Type: application/json" \
  -d '{"id":"cabrito","visivel":true}' \
  "https://talhoosplacidos.pt/api.php?action=categoria-visibilidade"

# Check it appears in public endpoint
curl -s "https://talhoosplacidos.pt/api.php?action=produtos" | python3 -c "import json,sys; d=json.load(sys.stdin); print([c['id'] for c in d['categorias']])"

# Toggle it back
curl -s -b "$COOKIE" -H "X-CSRF-TOKEN: $CSRF" -H "Content-Type: application/json" \
  -d '{"id":"cabrito","visivel":false}' \
  "https://talhoosplacidos.pt/api.php?action=categoria-visibilidade"

rm "$COOKIE"
```

- [ ] **Step 5: Commit**

```bash
git add site/api.php site/.htaccess
git commit -m "feat: category CRUD, image upload, .htaccess upload limits"
```

---

## Chunk 2: Admin UI

### Task 5: Admin HTML — Layout, sidebar, login, Preços view

**Files:**
- Rewrite: `site/admin.html`

Rewrite `admin.html` as a SPA with sidebar navigation and 4 views. This task implements the shell (login, sidebar, header) and the Preços view (simplest, already exists in a similar form).

- [ ] **Step 1: Write the full admin.html shell**

The admin.html file will be a self-contained SPA (~1500-2000 lines). Key structure:

```html
<!DOCTYPE html>
<html lang="pt">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>Admin — Os Plácidos</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
    <style>
        /* CSS variables matching existing theme */
        :root {
            --bg: #0d0d0d;
            --bg-card: #1a1a1a;
            --bg-hover: #2a2a2a;
            --red: #CC0000;
            --red-dark: #990000;
            --white: #ffffff;
            --gray: #333;
            --gray-light: #222;
            --gray-text: #999;
            --font-display: 'Playfair Display', serif;
            --font-body: 'Inter', sans-serif;
            --transition: 0.2s ease;
            --sidebar-width: 220px;
        }

        /* Reset + base */
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: var(--font-body); background: var(--bg); color: var(--white); min-height: 100vh; }

        /* LOGIN VIEW - keep same style as current */
        /* ... */

        /* ADMIN SHELL */
        .admin-shell { display: none; min-height: 100vh; }
        .admin-shell.active { display: flex; flex-direction: column; }

        /* Header */
        .admin-header { ... } /* sticky top bar with logo, nav links, logout */

        /* Body = sidebar + main */
        .admin-body { display: flex; flex: 1; }

        /* Sidebar */
        .admin-sidebar {
            width: var(--sidebar-width);
            background: var(--bg-card);
            border-right: 1px solid var(--gray);
            padding: 20px 0;
            flex-shrink: 0;
        }
        .sidebar-item {
            display: flex; align-items: center; gap: 10px;
            padding: 12px 20px; cursor: pointer;
            color: var(--gray-text); font-size: 0.9rem; font-weight: 500;
            transition: all var(--transition);
        }
        .sidebar-item:hover { background: var(--bg-hover); color: var(--white); }
        .sidebar-item.active { color: var(--white); background: var(--bg-hover); border-left: 3px solid var(--red); }

        /* Main content area */
        .admin-main { flex: 1; padding: 24px; overflow-y: auto; max-height: calc(100vh - 64px); }

        /* View containers - only one visible at a time */
        .view { display: none; }
        .view.active { display: block; }

        /* Mobile: sidebar becomes top tabs or hamburger */
        @media (max-width: 768px) {
            .admin-sidebar { /* collapse to horizontal tabs or hamburger */ }
        }
    </style>
</head>
<body>
    <!-- LOGIN VIEW (same as current) -->
    <div id="login-view">...</div>

    <!-- ADMIN SHELL -->
    <div id="admin-shell" class="admin-shell">
        <header class="admin-header">
            <div class="admin-header-inner">
                <div class="admin-header-left">
                    <img src="assets/images/logo-white.png" alt="Os Plácidos" class="admin-header-logo">
                    <h2>Gestão</h2>
                </div>
                <nav class="admin-nav">
                    <a href="index.html" class="admin-nav-link">Site</a>
                    <a href="encomendas.html" class="admin-nav-link">Encomendas</a>
                </nav>
                <button class="btn-logout" id="btn-logout">Sair</button>
            </div>
        </header>

        <div class="admin-body">
            <aside class="admin-sidebar" id="admin-sidebar">
                <div class="sidebar-item active" data-view="precos">💰 Preços</div>
                <div class="sidebar-item" data-view="produtos">📦 Produtos</div>
                <div class="sidebar-item" data-view="categorias">📂 Categorias</div>
                <div class="sidebar-item" data-view="sazonais">🌿 Sazonais</div>
            </aside>

            <main class="admin-main">
                <div id="view-precos" class="view active"><!-- Preços content --></div>
                <div id="view-produtos" class="view"><!-- Produtos content --></div>
                <div id="view-categorias" class="view"><!-- Categorias content --></div>
                <div id="view-sazonais" class="view"><!-- Sazonais content --></div>
            </main>
        </div>
    </div>

    <!-- MODAL (shared for all views) -->
    <div id="modal-overlay" class="modal-overlay">
        <div id="modal" class="modal">
            <div class="modal-header">
                <h3 id="modal-title"></h3>
                <button class="modal-close" id="modal-close">&times;</button>
            </div>
            <div id="modal-body" class="modal-body"></div>
            <div class="modal-footer">
                <button class="btn btn-cancel" id="modal-cancel">Cancelar</button>
                <button class="btn btn-save" id="modal-save">Guardar</button>
            </div>
        </div>
    </div>

    <!-- TOAST notification -->
    <div id="toast" class="toast"></div>

    <script>
    (function() {
        'use strict';

        /* ---- State ---- */
        var csrfToken = '';
        var adminData = null; // { categorias: [], produtos: [] }
        var currentView = 'precos';

        /* ---- DOM refs ---- */
        var loginView = document.getElementById('login-view');
        var adminShell = document.getElementById('admin-shell');
        // ... etc

        /* ---- View switching ---- */
        function switchView(view) {
            currentView = view;
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.querySelectorAll('.sidebar-item').forEach(s => s.classList.remove('active'));
            document.getElementById('view-' + view).classList.add('active');
            document.querySelector('[data-view="' + view + '"]').classList.add('active');
            renderCurrentView();
        }

        /* ---- API helpers ---- */
        function apiGet(action, callback) { /* fetch GET */ }
        function apiPost(action, data, callback) { /* fetch POST with CSRF */ }

        /* ---- Load admin data ---- */
        function loadAdminData(cb) {
            apiGet('produtos-admin', function(data) {
                adminData = data;
                if (cb) cb();
            });
        }

        /* ---- Render views ---- */
        function renderCurrentView() {
            switch (currentView) {
                case 'precos': renderPrecos(); break;
                case 'produtos': renderProdutos(); break;
                case 'categorias': renderCategorias(); break;
                case 'sazonais': renderSazonais(); break;
            }
        }

        /* ---- PREÇOS VIEW ---- */
        function renderPrecos() { /* ... */ }

        /* ---- PRODUTOS VIEW ---- */
        function renderProdutos() { /* ... */ }

        /* ---- CATEGORIAS VIEW ---- */
        function renderCategorias() { /* ... */ }

        /* ---- SAZONAIS VIEW ---- */
        function renderSazonais() { /* ... */ }

        /* ---- Init ---- */
        // Check session status, show login or admin
    })();
    </script>
</body>
</html>
```

The implementer must write the COMPLETE admin.html file. Use the existing `admin.html` login view styles and auth logic as reference. Key requirements:

**CSS:**
- Dark theme matching current site (black/red/white)
- Sidebar left, main content right
- Mobile responsive (sidebar collapses to horizontal menu on ≤768px)
- Modal overlay for add/edit forms
- Toast notifications for success/error

**JS Architecture:**
- Single `adminData` variable holds all data from `?action=produtos-admin`
- `switchView()` controls which view div is visible
- Each view has a `renderXxx()` function that rebuilds its DOM
- After any mutation (save/delete), call `loadAdminData()` then `renderCurrentView()`
- Shared modal system: `openModal(title, bodyHtml, onSave)` / `closeModal()`
- Shared toast: `showToast(message, type)`

**Preços View (this task):**
- Products grouped by category (collapsible sections)
- Each product: name + single €/kg input
- "Guardar Preços" button at bottom
- On save: collect all inputs, POST to `?action=guardar-precos`
- Inactive products shown with dimmed style

- [ ] **Step 2: Deploy and test login + preços view**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s -T admin.html -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/admin.html"
```

Open `talhoosplacidos.pt/admin.html` in browser:
1. Login with vitorplacido / [PASSWORD REMOVIDA]
2. Verify sidebar appears with 4 items
3. Verify Preços view loads with products grouped by category
4. Change a price, click Guardar, verify toast success
5. Refresh page — verify price persists
6. Test on mobile viewport — sidebar should adapt

- [ ] **Step 3: Commit**

```bash
git add site/admin.html
git commit -m "feat: admin SPA shell with sidebar + Preços view"
```

---

### Task 6: Admin HTML — Produtos view

**Files:**
- Modify: `site/admin.html`

Add the Produtos view with full CRUD: list, add, edit, delete, reorder, toggle ativo.

- [ ] **Step 1: Implement renderProdutos()**

The Produtos view must render:

```
┌─────────────────────────────────────────────┐
│  [+ Adicionar Produto]                       │
├─────────────────────────────────────────────┤
│  ▼ 🥩 Novilho (17 produtos)                 │
│  ┌──────────────────────────────────────┐   │
│  │ [img] Bife de Novilho   12.99€/kg  ● │   │
│  │       [↑] [↓] [Editar] [Apagar]      │   │
│  ├──────────────────────────────────────┤   │
│  │ [img] Vazia de Novilho   0.00€/kg  ○ │   │
│  │       [↑] [↓] [Editar] [Apagar]      │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  ▼ 🐷 Porco (20 produtos)                   │
│  ...                                         │
└─────────────────────────────────────────────┘
```

Each product row shows:
- Thumbnail (50x50, from product img or placeholder)
- Product name
- Price (formatted or "sob consulta")
- Active/inactive toggle (green dot / gray dot)
- Reorder arrows (↑ ↓)
- Edit button → opens modal
- Delete button → confirm dialog

**Add/Edit Modal:**
```
┌─────────────────────────────────────┐
│  Adicionar Produto            [×]   │
├─────────────────────────────────────┤
│  Nome:        [________________]    │
│  Categoria:   [▼ dropdown     ]     │
│  Subcategoria:[▼ dropdown     ]     │
│  Preço €/kg:  [______]              │
│  Foto:        [Escolher ficheiro]   │
│               [preview image]       │
│  Ativo:       [✓]                   │
├─────────────────────────────────────┤
│         [Cancelar]  [Guardar]       │
└─────────────────────────────────────┘
```

Key behaviors:
- Subcategoria dropdown filters by selected Categoria
- When Categoria changes, Subcategoria resets
- File input shows preview before saving
- On "Guardar": POST `produto-guardar`, then if file selected POST `upload-imagem`, then reload data
- On "Apagar": `confirm('Tem a certeza que quer apagar "Bife de Novilho"?')`, then POST `produto-apagar`
- Reorder: POST `produtos-ordem` with all slugs in current category, re-render

**Toggle ativo:**
- Click the active dot → POST `produto-guardar` with `ativo: !current`
- Inactive products shown with opacity 0.5

- [ ] **Step 2: Deploy and test**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s -T admin.html -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/admin.html"
```

Test in browser:
1. Navigate to Produtos view
2. Add a test product "Teste 123" in Novilho, save → verify it appears
3. Edit it (change name, price) → verify changes saved
4. Upload a photo → verify it appears as thumbnail
5. Toggle ativo → verify visual change
6. Reorder (move up/down) → verify order persists after reload
7. Delete the test product → verify confirmation dialog + removal
8. Test on mobile viewport

- [ ] **Step 3: Commit**

```bash
git add site/admin.html
git commit -m "feat: Produtos view — full CRUD with modal, reorder, image upload"
```

---

### Task 7: Admin HTML — Categorias view

**Files:**
- Modify: `site/admin.html`

Add the Categorias view: list categories with subcategories, CRUD, reorder.

- [ ] **Step 1: Implement renderCategorias()**

```
┌─────────────────────────────────────────────┐
│  [+ Adicionar Categoria]                     │
├─────────────────────────────────────────────┤
│  🥩 Novilho              17 produtos         │
│     [↑] [↓] [Editar] [Apagar]              │
│     └─ Preparados (2 produtos)              │
│        [Editar] [Apagar]                    │
│     [+ Adicionar Subcategoria]              │
├─────────────────────────────────────────────┤
│  🐷 Porco                20 produtos         │
│     ...                                      │
└─────────────────────────────────────────────┘
```

**Add/Edit Category Modal:**
- Nome (text)
- Emoji (text, emoji picker optional — simple text input is fine)
- Sazonal (checkbox) — "Categoria sazonal"

**Add/Edit Subcategory** (inline or small modal):
- Nome (text)

Key behaviors:
- Product count badge per category and subcategory
- Reorder categories with ↑ ↓ arrows → POST `categorias-ordem`
- Delete category: only enabled if 0 products, confirm dialog
- Delete subcategory: only enabled if 0 products reference it, confirm dialog
- When toggling "sazonal" on a category, it also appears in Sazonais view

- [ ] **Step 2: Deploy and test**

Test in browser:
1. Navigate to Categorias view
2. Verify all 7 categories listed with correct product counts
3. Add new category "Teste Cat" with emoji "🧪" → verify it appears
4. Add subcategory to it → verify nested
5. Try delete category with products → verify error message
6. Delete empty test category → verify removal
7. Reorder categories → verify order persists
8. Edit a category (change emoji) → verify saved

- [ ] **Step 3: Commit**

```bash
git add site/admin.html
git commit -m "feat: Categorias view — CRUD categories and subcategories"
```

---

### Task 8: Admin HTML — Sazonais view

**Files:**
- Modify: `site/admin.html`

Add the Sazonais view: seasonal category management with visibility toggles.

- [ ] **Step 1: Implement renderSazonais()**

```
┌─────────────────────────────────────────────┐
│  Categorias Sazonais                         │
│  [Tornar categoria sazonal ▼]               │
├─────────────────────────────────────────────┤
│  🐐 Cabrito                                  │
│  Visível no catálogo: [═══○  ] OFF          │
│  ┌──────────────────────────────────────┐   │
│  │ Cabrito Inteiro    0.00€/kg    [Edit]│   │
│  │ Metades de Cabrito 0.00€/kg    [Edit]│   │
│  └──────────────────────────────────────┘   │
│  [+ Adicionar Produto Sazonal]              │
├─────────────────────────────────────────────┤
│  🐑 Borrego                                  │
│  Visível no catálogo: [═══○  ] OFF          │
│  ...                                         │
└─────────────────────────────────────────────┘
```

Key behaviors:
- Lists only categories where `sazonal: true`
- Big toggle switch for `visivel` → POST `categoria-visibilidade`
- Shows products in each seasonal category
- "Adicionar Produto Sazonal" → opens same modal as Produtos view (pre-selecting the seasonal category)
- "Editar" product → same modal
- "Tornar categoria sazonal" dropdown → shows non-sazonal categories → marks selected as sazonal via `categoria-guardar`

- [ ] **Step 2: Deploy and test**

Test in browser:
1. Navigate to Sazonais view
2. Verify Cabrito and Borrego listed with toggles OFF
3. Toggle Cabrito visible → verify public endpoint now includes cabrito products
4. Toggle back off → verify hidden again
5. Use "Tornar categoria sazonal" to mark a category as seasonal → verify it appears
6. Unmark it (edit category, uncheck sazonal)
7. Add a product to a seasonal category → verify it appears

- [ ] **Step 3: Commit**

```bash
git add site/admin.html
git commit -m "feat: Sazonais view — seasonal category toggles and product management"
```

---

## Chunk 3: Frontend + Deploy

### Task 9: Refactor encomendas.js to use API

**Files:**
- Modify: `site/js/encomendas.js`

Replace hardcoded PRODUCTS, CAT_LABELS, SUBCAT_LABELS, CATEGORY_EMOJI arrays with data from `?action=produtos` API endpoint.

- [ ] **Step 1: Refactor data loading**

Current flow:
1. Hardcoded `PRODUCTS` array (lines 18-166)
2. Hardcoded `CAT_LABELS` object
3. Hardcoded `SUBCAT_LABELS` object
4. Hardcoded `CATEGORY_EMOJI` object
5. `loadPrices()` fetches `catalogo.json`

New flow:
1. `loadProdutos()` fetches `api.php?action=produtos`
2. Response contains `categorias` + `produtos` with all data
3. Build `PRODUCTS`, `CAT_LABELS`, `SUBCAT_LABELS`, `CATEGORY_EMOJI` from response
4. Keep `UNIT_CFG` hardcoded (out of scope)
5. Remove `loadPrices()` and `PRICES` global — prices now on each product

Key changes in `encomendas.js`:

```javascript
// Remove: var PRODUCTS = [...] (lines 18-166)
// Remove: var CAT_LABELS = {...}
// Remove: var SUBCAT_LABELS = {...}
// Remove: var CATEGORY_EMOJI = {...}
// Remove: var PRICES = {};
// Remove: function loadPrices(cb) {...}

// Add:
var PRODUCTS = [];
var CAT_LABELS = {};
var SUBCAT_LABELS = {};
var CATEGORY_EMOJI = {};

// Keep UNIT_CFG hardcoded (unchanged)
var UNIT_CFG = { /* ... existing ... */ };

function loadProdutos(cb) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'api.php?action=produtos');
    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                var data = JSON.parse(xhr.responseText);

                // Build category labels and emojis
                (data.categorias || []).forEach(function(c) {
                    CAT_LABELS[c.id] = c.emoji + ' ' + c.nome;
                    CATEGORY_EMOJI[c.id] = c.emoji;
                    (c.subcategorias || []).forEach(function(sc) {
                        SUBCAT_LABELS[sc.id] = sc.nome;
                    });
                });

                // Build products array (sorted by ordem)
                var prods = (data.produtos || []).sort(function(a, b) {
                    return (a.ordem || 0) - (b.ordem || 0);
                });

                // Group by category ordem for display
                var catOrder = {};
                (data.categorias || []).forEach(function(c) {
                    catOrder[c.id] = c.ordem || 0;
                });

                prods.sort(function(a, b) {
                    var catDiff = (catOrder[a.cat] || 0) - (catOrder[b.cat] || 0);
                    if (catDiff !== 0) return catDiff;
                    return (a.ordem || 0) - (b.ordem || 0);
                });

                PRODUCTS = prods;
            } catch (e) {
                console.error('Erro ao carregar produtos:', e);
            }
        }
        if (cb) cb();
    };
    xhr.onerror = function() { if (cb) cb(); };
    xhr.send();
}
```

- [ ] **Step 2: Update renderGrid() to use product data directly**

Replace the price lookup logic. Currently reads from `PRICES[p.slug]`. Now price is on the product object:

```javascript
// Old:
var priceData = PRICES[p.slug] || {};
var pVal = priceData.preco_kg || 0;

// New:
var pVal = p.preco_kg || 0;
```

Also update the seasonal check — instead of checking `SEASONAL_CATS[p.cat]`, check if the category is in the visible list (API already filters invisible categories, so no client-side check needed UNLESS `?seasonal=1` is used):

```javascript
// The API ?action=produtos already filters invisible categories.
// But ?seasonal=1 URL param should show everything.
// Solution: if seasonal=1, use ?action=produtos-admin (but that requires auth)
// Simpler: keep seasonal param logic — if seasonal=1, add param to API call
```

Actually, simpler approach: the `?seasonal=1` parameter is a preview/debug tool. Since the API already handles visibility, just load from the API and trust the response. For `?seasonal=1`, the backend should be adjusted to return everything — OR we add a public endpoint that ignores visibility. Simplest: add `?all=1` parameter to the `produtos` endpoint.

Add to api.php `produtos` case:
```php
case 'produtos':
    $data = read_data();
    $showAll = isset($_GET['all']) && $_GET['all'] === '1';
    if ($showAll) {
        json_response($data);
    } else {
        // filter as before
    }
    break;
```

Then in encomendas.js:
```javascript
var isSeasonalPreview = window.location.search.indexOf('seasonal=1') !== -1;
var apiUrl = 'api.php?action=produtos' + (isSeasonalPreview ? '&all=1' : '');
```

- [ ] **Step 3: Update DOMContentLoaded**

```javascript
// Old:
document.addEventListener('DOMContentLoaded', function() {
    loadPrices(function() {
        renderGrid(isSeasonal());
        // ... rest of init
    });
});

// New:
document.addEventListener('DOMContentLoaded', function() {
    loadProdutos(function() {
        renderGrid();
        // ... rest of init (no seasonal param needed, API handles it)
    });
});
```

Remove `isSeasonal()` function and `SEASONAL_CATS` object — no longer needed.

- [ ] **Step 4: Update buildMessage() for WhatsApp**

The WhatsApp message builder uses `CATEGORY_EMOJI` — verify it still works with the new data source. It should, since we populate `CATEGORY_EMOJI` from the API response.

Check `buildMessage()` function and ensure it uses the same variable names.

- [ ] **Step 5: Deploy and test**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
curl -s -T js/encomendas.js -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/js/encomendas.js"
curl -s -T api.php -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/public_html/api.php"
```

Test in browser:
1. Open `talhoosplacidos.pt/encomendas.html`
2. Verify all products load with correct categories, names, images
3. Verify prices show correctly (or "sob consulta" if 0)
4. Add items to cart, verify WhatsApp message
5. Test `?seasonal=1` parameter — verify seasonal products appear
6. Check console for JS errors

- [ ] **Step 6: Commit**

```bash
git add site/js/encomendas.js site/api.php
git commit -m "feat: encomendas.js loads products from API instead of hardcoded arrays"
```

---

### Task 10: Final deploy, cleanup, and verification

**Files:**
- All modified files
- Remove: `site/catalogo.json` (already renamed on server)
- Remove: `site/migrate.php` (already removed from server)

- [ ] **Step 1: Full FTP deploy**

Upload all changed files:
```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
for file in api.php admin.html js/encomendas.js .htaccess produtos.json; do
  [ -f "$file" ] && curl -s -T "$file" --ftp-create-dirs \
    -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" \
    "ftp://94.126.169.39/public_html/$file" && echo "OK: $file" || echo "FAIL: $file"
done
```

- [ ] **Step 2: End-to-end verification**

Test checklist:
1. **Public site** (`talhoosplacidos.pt`): Homepage loads normally
2. **Encomendas** (`/encomendas.html`): Products load from API, categories display, cart works, WhatsApp message works
3. **Admin login** (`/admin.html`): Login works with vitorplacido
4. **Admin Preços**: Edit prices, save, verify on encomendas page
5. **Admin Produtos**: Add, edit, delete product; upload photo; toggle ativo; reorder
6. **Admin Categorias**: Add, edit, delete category; add subcategory; reorder
7. **Admin Sazonais**: Toggle visibility; add seasonal product
8. **Mobile**: All views responsive

- [ ] **Step 3: Remove legacy files from server**

```bash
# Remove catalogo.json (now catalogo.legacy.json on server, kept as backup)
# Remove migrate.php (should already be gone)
curl -s -Q "DELE /public_html/migrate.php" -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" "ftp://94.126.169.39/" 2>/dev/null || true
```

- [ ] **Step 4: Git cleanup and final commit**

```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos
# Remove catalogo.json from git (data now in produtos.json)
git rm site/catalogo.json
git add -A site/
git commit -m "feat: gestão completa de produtos no admin — migração concluída

- produtos.json substitui catalogo.json + arrays hardcoded
- api.php com CRUD completo (produtos, categorias, imagens)
- admin.html SPA com sidebar (Preços, Produtos, Categorias, Sazonais)
- encomendas.js carrega dados da API
- Upload de imagens com resize 400x400px via GD"
git push origin main
```

- [ ] **Step 5: Deploy everything via FTP one final time**

Full deploy to ensure production matches git:
```bash
cd /home/pestanislau/novos-projetos/talho-os-placidos/site
find . -type f -not -path './.wrangler/*' -not -name 'catalogo.json' -not -name 'catalogo.legacy.json' -not -name 'catalogo.backup.json' -not -name 'login_attempts.json' -not -name 'produtos.backup.json' | while read file; do
  curl -s -T "$file" --ftp-create-dirs \
    -u "admin@talhoosplacidos.pt:[PASSWORD REMOVIDA]" \
    "ftp://94.126.169.39/public_html/${file#./}"
done
echo "Deploy completo!"
```
