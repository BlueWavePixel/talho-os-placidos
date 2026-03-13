# Admin de Precos + Alteracoes ao Catalogo — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a simple admin panel where the butcher shop owner can update product prices, and update the ordering catalog with new products and unit corrections.

**Architecture:** PHP backend with JSON file storage on cPanel. Admin page (`admin.html`) communicates with `api.php` which reads/writes `catalogo.json`. The ordering page (`encomendas.html`) fetches `catalogo.json` on load to display prices. No database needed.

**Tech Stack:** HTML, CSS, vanilla JS (frontend), PHP 7+ (backend), JSON file storage

**Spec:** `docs/superpowers/specs/2026-03-13-admin-precos-catalogo-design.md`

---

## File Structure

| File | Responsibility | Action |
|---|---|---|
| `site/api.php` | Auth (login/logout), read/write `catalogo.json`, brute-force protection, CSRF, backup | Create |
| `site/admin.html` | Admin UI — login form, price editing table, save button | Create |
| `site/catalogo.json` | Price data for all products (initial state: all prices at 0) | Create |
| `site/js/encomendas.js` | Add new products, fix units, load prices from `catalogo.json` | Modify |
| `site/css/encomendas.css` | Price display styles in product cards | Modify |

---

## Chunk 1: Catalog Product Changes

### Task 1: Add new products and fix units in encomendas.js

**Files:**
- Modify: `site/js/encomendas.js` (PRODUCTS array at lines 130-221, UNIT_CFG at lines 32-89)

- [ ] **Step 1: Add unit corrections to UNIT_CFG**

In `site/js/encomendas.js`, add/change these entries in the `UNIT_CFG` object:

```javascript
/* Existing — change to dual */
'entremeada-de-novilho': 'dual',
'lombinho-de-porco': 'dual',

/* New products */
'panados-de-frango': 'un',
'folhados-de-frango': 'un',
'lombo-recheado': 'un',
'lombo-de-novilho': 'kg',
'escalopes-de-novilho': 'kg',
'strogonoff-de-novilho': 'kg',
'strogonoff-de-frango': 'kg',
'strogonoff-de-porco': 'kg',
'strogonoff-de-peru': 'kg',
'tiras-de-entrecosto': 'dual',
'entrecosto-a-italiana': 'kg',
'costoleta-do-lombo': 'dual',
```

- [ ] **Step 2: Add new products to PRODUCTS array**

Add these entries to the PRODUCTS array in `site/js/encomendas.js`, each in its correct position within the existing category grouping:

**Novilho section (after `popietes-de-novilho`):**
```javascript
{ slug: 'lombo-de-novilho', nome: 'Lombo de Novilho', cat: 'novilho', img: PH },
{ slug: 'escalopes-de-novilho', nome: 'Escalopes de Novilho', cat: 'novilho', img: PH },
{ slug: 'strogonoff-de-novilho', nome: 'Strogonoff de Novilho', cat: 'novilho', img: PH },
```

**Porco section — after `entrecosto-de-porco`:**
```javascript
{ slug: 'tiras-de-entrecosto', nome: 'Tiras de Entrecosto', cat: 'porco', img: PH },
{ slug: 'entrecosto-a-italiana', nome: 'Entrecosto à Italiana', cat: 'porco', img: PH },
{ slug: 'costoleta-do-lombo', nome: 'Costoleta do Lombo', cat: 'porco', img: PH },
```

**Porco — Preparados section (after `salame-de-carne-com-queijo-e-bacon`):**
```javascript
{ slug: 'lombo-recheado', nome: 'Lombo Recheado c/ Farinheira/Chouriço/Queijo e Bacon', cat: 'porco', subcat: 'porco-preparados', img: PH },
{ slug: 'strogonoff-de-porco', nome: 'Strogonoff de Porco', cat: 'porco', img: PH },
```

**Aves — Frango Preparados (after `pernas-de-frango-recheadas-com-farinheira`):**
```javascript
{ slug: 'panados-de-frango', nome: 'Panados de Frango', cat: 'aves', subcat: 'frango-preparados', img: PH },
{ slug: 'folhados-de-frango', nome: 'Folhados de Frango', cat: 'aves', subcat: 'frango-preparados', img: PH },
{ slug: 'strogonoff-de-frango', nome: 'Strogonoff de Frango', cat: 'aves', subcat: 'frango', img: PH },
```

**Aves — Peru Preparados (after `espetadas-de-peru`):**
```javascript
{ slug: 'strogonoff-de-peru', nome: 'Strogonoff de Peru', cat: 'aves', subcat: 'peru', img: PH },
```

- [ ] **Step 3: Verify product list renders correctly**

Run: `cd /home/pestanislau/novos-projetos/talho-os-placidos/site && python3 -m http.server 8080`
Open: `http://localhost:8080/encomendas.html`
Check: All new products appear in correct categories, unit selectors match (un/kg/dual).

- [ ] **Step 4: Commit catalog changes**

```bash
git add site/js/encomendas.js
git commit -m "Adicionar novos produtos e corrigir unidades no catálogo"
```

---

## Chunk 2: API Backend (api.php)

### Task 2: Create api.php with all endpoints

**Files:**
- Create: `site/api.php`

- [ ] **Step 1: Create api.php with login/logout, read/write, brute-force, CSRF, backup**

Create `site/api.php` with this complete implementation:

```php
<?php
/**
 * API — Os Plácidos Admin
 * Endpoints: login, logout, precos (read), guardar (write)
 */

session_set_cookie_params([
    'lifetime' => 7200, // 2 hours
    'httponly'  => true,
    'samesite'  => 'Strict',
]);
session_start();
ini_set('session.gc_maxlifetime', 7200);

header('Content-Type: application/json; charset=utf-8');

/* ---- Config ---- */
// Password hash — generate a new one with: php -r "echo password_hash('YOUR_PASSWORD', PASSWORD_BCRYPT);"
define('ADMIN_HASH', '$2y$10$PLACEHOLDER_HASH_CHANGE_ME_BEFORE_DEPLOY');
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
        // Reset after lockout period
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
    $token = $_POST['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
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
        $password = $_POST['password'] ?? '';
        if (password_verify($password, ADMIN_HASH)) {
            $_SESSION['admin_authed'] = true;
            clear_attempts();
            json_response(['ok' => true, 'csrf_token' => get_csrf_token()]);
        }
        record_attempt();
        json_response(['error' => 'Password incorreta'], 401);
        break;

    case 'logout':
        session_destroy();
        json_response(['ok' => true]);
        break;

    case 'precos':
        // Public — no auth needed
        json_response(read_catalogo());
        break;

    case 'guardar':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['error' => 'Método não permitido'], 405);
        require_auth();
        verify_csrf();

        $input = file_get_contents('php://input');
        $data = json_decode($input, true);
        if (!is_array($data)) json_response(['error' => 'Dados inválidos'], 400);

        // Validate each entry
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

        // Backup before write
        if (file_exists(CATALOGO_FILE)) {
            copy(CATALOGO_FILE, BACKUP_FILE);
        }

        $ok = file_put_contents(CATALOGO_FILE, json_encode($clean, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        if ($ok === false) json_response(['error' => 'Erro ao guardar ficheiro'], 500);

        json_response(['ok' => true, 'count' => count($clean)]);
        break;

    case 'status':
        json_response(['authed' => is_authed(), 'csrf_token' => is_authed() ? get_csrf_token() : null]);
        break;

    default:
        json_response(['error' => 'Ação desconhecida'], 400);
}
```

- [ ] **Step 2: Verify PHP syntax**

Run: `php -l /home/pestanislau/novos-projetos/talho-os-placidos/site/api.php`
Expected: `No syntax errors detected`

- [ ] **Step 3: Commit api.php**

```bash
git add site/api.php
git commit -m "Criar api.php — backend admin para preços"
```

---

## Chunk 3: Initial catalogo.json

### Task 3: Generate catalogo.json with all product slugs at price 0

**Files:**
- Create: `site/catalogo.json`

- [ ] **Step 1: Create catalogo.json**

Generate `site/catalogo.json` containing every product slug from the PRODUCTS array in `encomendas.js` (including the new products added in Task 1). Every entry has `preco_kg: 0`, `preco_un: 0`, `ativo: true`. The file should be valid JSON.

Example structure (include ALL products):
```json
{
  "bife-de-novilho": { "preco_kg": 0, "preco_un": 0, "ativo": true },
  "vazia-de-novilho": { "preco_kg": 0, "preco_un": 0, "ativo": true },
  ...all other products...
}
```

- [ ] **Step 2: Validate JSON**

Run: `python3 -c "import json; json.load(open('/home/pestanislau/novos-projetos/talho-os-placidos/site/catalogo.json')); print('Valid JSON')"`
Expected: `Valid JSON`

- [ ] **Step 3: Commit catalogo.json**

```bash
git add site/catalogo.json
git commit -m "Criar catalogo.json inicial com todos os produtos a 0€"
```

---

## Chunk 4: Admin Panel (admin.html)

### Task 4: Create admin.html

**Files:**
- Create: `site/admin.html`

- [ ] **Step 1: Create admin.html with login + price editor**

Create `site/admin.html` with:

**Login view:**
- Brand header (logo + "Painel de Administração")
- Password input field + "Entrar" button
- Error message area
- Styled with brand colors (black #1A1A1A, red #CC0000, white #FFFFFF)

**Admin view (after login):**
- Header: "Gestão de Preços" + Logout button
- Products grouped by category with category headers
- Each product shows: name + price input field(s)
  - `kg` only products: one input with "€/kg" label
  - `un` only products: one input with "€/un" label
  - `dual` products: two inputs side by side ("€/kg" + "€/un")
- Fixed bottom bar with "Guardar Preços" button
- Success/error toast message

**JavaScript logic:**
- On page load: check `api.php?action=status` — if authed, load prices and show admin view
- Login: POST to `api.php?action=login` with password
- Load prices: GET `api.php?action=precos`, populate form fields
- Save: POST to `api.php?action=guardar` with JSON body + CSRF header
- Logout: POST to `api.php?action=logout`

**IMPORTANT:** The admin page must contain its own copy of the PRODUCTS list and UNIT_CFG (or import from a shared source). Since this is a static site, the simplest approach is to duplicate the product list in the admin page's JS. This ensures the admin and catalog always show the same products.

**SYNC WARNING:** Both `admin.html` and `encomendas.js` contain a PRODUCTS/UNIT_CFG list. When products are added or removed in the future, BOTH files must be updated. Add a comment at the top of each list: `/* SYNC: This product list is duplicated in admin.html and encomendas.js — update both when changing products */`

**Style:** All CSS inline in `<style>` tag within `admin.html` (single self-contained file). Mobile-first, responsive. Brand fonts (Playfair Display + Inter).

- [ ] **Step 2: Verify admin page renders**

Run: `cd /home/pestanislau/novos-projetos/talho-os-placidos/site && php -S localhost:8080`
Open: `http://localhost:8080/admin.html`
Check: Login form appears, styled correctly.

- [ ] **Step 3: Test login flow**

1. Enter wrong password → error message appears
2. Enter correct password → price editor appears with all products
3. Change a few prices → click "Guardar Preços" → success message
4. Refresh page → prices persist
5. Click "Sair" → returns to login

- [ ] **Step 4: Commit admin.html**

```bash
git add site/admin.html
git commit -m "Criar painel admin para gestão de preços"
```

---

## Chunk 5: Price Display in Catalog

### Task 5: Load and display prices in encomendas.js

**Files:**
- Modify: `site/js/encomendas.js` (add price loading + display logic)
- Modify: `site/css/encomendas.css` (add price display styles)

- [ ] **Step 1: Add price loading to encomendas.js**

In `site/js/encomendas.js`, add a `PRICES` variable and a `loadPrices()` function that fetches `catalogo.json` and stores the result. Call it on DOMContentLoaded before rendering the grid.

**IMPORTANT:** All new code must be placed INSIDE the existing IIFE `(function () { 'use strict'; ... })();` in `encomendas.js`. Place `PRICES` and `loadPrices` right after the existing `UNIT_CFG` variable block (after line 91).

```javascript
var PRICES = {};

function loadPrices(callback) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'catalogo.json?t=' + Date.now(), true);
    xhr.onload = function () {
        if (xhr.status === 200) {
            try { PRICES = JSON.parse(xhr.responseText); } catch (e) { PRICES = {}; }
        }
        callback();
    };
    xhr.onerror = function () { callback(); };
    xhr.send();
}
```

- [ ] **Step 2: Display prices in product cards**

Modify the `renderGrid()` function in `site/js/encomendas.js` to add a price line below the product name. After the `.order-product-name` div, insert a `.order-product-price` div:

```javascript
var priceData = PRICES[p.slug] || {};
var ut = unitType(p.slug);
var priceHtml = '';

if (ut === 'dual') {
    var pkgVal = priceData.preco_kg || 0;
    var punVal = priceData.preco_un || 0;
    if (pkgVal > 0 || punVal > 0) {
        var parts = [];
        if (pkgVal > 0) parts.push(pkgVal.toFixed(2) + ' \u20ac/kg');
        if (punVal > 0) parts.push(punVal.toFixed(2) + ' \u20ac/un');
        priceHtml = '<div class="order-product-price">' + parts.join(' &bull; ') + '</div>';
    } else {
        priceHtml = '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';
    }
} else if (ut === 'kg') {
    var pVal = priceData.preco_kg || 0;
    priceHtml = pVal > 0
        ? '<div class="order-product-price">' + pVal.toFixed(2) + ' \u20ac/kg</div>'
        : '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';
} else {
    var pVal = priceData.preco_un || 0;
    priceHtml = pVal > 0
        ? '<div class="order-product-price">' + pVal.toFixed(2) + ' \u20ac/un</div>'
        : '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';
}
```

Insert `+ priceHtml +` in the `renderGrid()` HTML string between the closing `</div>` of `.order-product-name` (line 294) and the opening `<div class="order-product-controls">` (line 295). Specifically, change:
```javascript
'<div class="order-product-name">' + p.nome + '</div>' +
'<div class="order-product-controls">' + controls + '</div>' +
```
to:
```javascript
'<div class="order-product-name">' + p.nome + '</div>' +
priceHtml +
'<div class="order-product-controls">' + controls + '</div>' +
```

- [ ] **Step 3: Wrap DOMContentLoaded init in loadPrices callback**

Change the init flow so prices load first, then the grid renders:

```javascript
document.addEventListener('DOMContentLoaded', function () {
    loadPrices(function () {
        var seasonal = isSeasonalActive() || window.location.search.indexOf('seasonal=1') !== -1;
        renderGrid(seasonal);
        renderCart();
        // ... rest of existing init code ...
    });
});
```

- [ ] **Step 4: Add price styles to encomendas.css**

Add to `site/css/encomendas.css`:

```css
/* ---------- PRODUCT PRICE ---------- */
.order-product-price {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--red);
    margin-bottom: 8px;
}

.order-product-price.price-consulta {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--gray-text);
    font-style: italic;
}
```

- [ ] **Step 5: Verify prices display**

Run: `cd /home/pestanislau/novos-projetos/talho-os-placidos/site && php -S localhost:8080`
1. Open `http://localhost:8080/encomendas.html` → all products show "Preço sob consulta"
2. Open admin, set a few prices, save
3. Refresh encomendas page → prices appear in red
4. Set a price back to 0 → shows "Preço sob consulta" again

- [ ] **Step 6: Commit price display**

```bash
git add site/js/encomendas.js site/css/encomendas.css
git commit -m "Mostrar preços do catálogo na página de encomendas"
```

---

## Chunk 6: Final Verification + Deploy Notes

### Task 6: End-to-end verification and push

- [ ] **Step 1: Full end-to-end test**

Using PHP built-in server, verify:
1. Admin login works
2. Price editing + save works
3. Backup file created after save
4. Prices appear on encomendas page
5. New products all visible in correct categories
6. Unit selectors correct for all new/changed products
7. Mobile view works on both admin and encomendas
8. WhatsApp message still formats correctly with products
9. Brute-force lockout works (5 wrong attempts)

- [ ] **Step 2: Set the real admin password**

Before deploying, generate a bcrypt hash for the real password:
```bash
php -r "echo password_hash('REAL_PASSWORD_HERE', PASSWORD_BCRYPT) . PHP_EOL;"
```
Replace `PLACEHOLDER_HASH_CHANGE_ME_BEFORE_DEPLOY` in `api.php` with the generated hash.

- [ ] **Step 3: Final commit and push**

```bash
git add -A
git commit -m "Verificação final — admin preços + catálogo atualizado"
git push origin main
```

- [ ] **Step 4: Deploy notes for cPanel/FTP**

After FTP upload, ensure:
- `catalogo.json` has write permissions (644 or 666)
- `catalogo.backup.json` will be auto-created (same dir needs write perm)
- `login_attempts.json` will be auto-created (same dir needs write perm)
- PHP sessions work on the hosting (usually enabled by default)
- Test `admin.html` login on the live domain
