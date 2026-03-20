<?php
/**
 * migrate.php — Talho Os Plácidos
 * Generates produtos.json from hardcoded product data + catalogo.json prices.
 *
 * Run once. Idempotent: aborts if produtos.json already exists.
 */

define('SITE_DIR', __DIR__);
define('PRODUTOS_JSON', SITE_DIR . '/produtos.json');
define('CATALOGO_JSON', SITE_DIR . '/catalogo.json');
define('CATALOGO_LEGACY', SITE_DIR . '/catalogo.legacy.json');

// ── Idempotency guard ──────────────────────────────────────────────────────────
if (file_exists(PRODUTOS_JSON)) {
    out_html('<p style="color:orange"><strong>ABORTED:</strong> produtos.json already exists. Delete it first to re-run the migration.</p>');
    exit(0);
}

// ── Category definitions ───────────────────────────────────────────────────────
$CATEGORIAS_DEF = [
    [
        'id'          => 'novilho',
        'nome'        => 'Novilho',
        'emoji'       => '🥩',
        'ordem'       => 1,
        'sazonal'     => false,
        'visivel'     => true,
        'subcategorias' => [
            ['id' => 'novilho-preparados', 'nome' => 'Preparados', 'ordem' => 1],
        ],
    ],
    [
        'id'          => 'porco',
        'nome'        => 'Porco',
        'emoji'       => '🐷',
        'ordem'       => 2,
        'sazonal'     => false,
        'visivel'     => true,
        'subcategorias' => [
            ['id' => 'porco-preparados', 'nome' => 'Preparados', 'ordem' => 1],
        ],
    ],
    [
        'id'          => 'aves',
        'nome'        => 'Aves',
        'emoji'       => '🐔',
        'ordem'       => 3,
        'sazonal'     => false,
        'visivel'     => true,
        'subcategorias' => [
            ['id' => 'frango',            'nome' => 'Frango',              'ordem' => 1],
            ['id' => 'frango-preparados', 'nome' => 'Preparados Frango',   'ordem' => 2],
            ['id' => 'peru',              'nome' => 'Peru',                'ordem' => 3],
            ['id' => 'peru-preparados',   'nome' => 'Preparados Peru',     'ordem' => 4],
        ],
    ],
    [
        'id'          => 'cabrito',
        'nome'        => 'Cabrito',
        'emoji'       => '🐐',
        'ordem'       => 4,
        'sazonal'     => true,
        'visivel'     => false,
        'subcategorias' => [],
    ],
    [
        'id'          => 'borrego',
        'nome'        => 'Borrego',
        'emoji'       => '🐑',
        'ordem'       => 5,
        'sazonal'     => true,
        'visivel'     => false,
        'subcategorias' => [],
    ],
    [
        'id'          => 'coelho',
        'nome'        => 'Coelho',
        'emoji'       => '🐰',
        'ordem'       => 6,
        'sazonal'     => false,
        'visivel'     => true,
        'subcategorias' => [],
    ],
    [
        'id'          => 'enchidos',
        'nome'        => 'Enchidos',
        'emoji'       => '🌭',
        'ordem'       => 7,
        'sazonal'     => false,
        'visivel'     => true,
        'subcategorias' => [],
    ],
];

// ── Product definitions (inline, from encomendas.js PRODUCTS array) ────────────
// PH = placeholder image
$PH = 'produtos/placeholder.jpg';

$PRODUCTS_RAW = [
    // ══════ NOVILHO ══════
    ['slug' => 'bife-de-novilho',          'nome' => 'Bife de Novilho',          'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/bife-de-novilho.jpg'],
    ['slug' => 'vazia-de-novilho',         'nome' => 'Vazia de Novilho',         'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/vazia-de-novilho.jpg'],
    ['slug' => 'picanha',                  'nome' => 'Picanha',                  'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/picanha.jpg'],
    ['slug' => 'costoleta-de-novilho',     'nome' => 'Costoleta de Novilho',     'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/costela-de-novilho.jpg'],
    ['slug' => 'entremeada-de-novilho',    'nome' => 'Entremeada de Novilho',    'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/entremeada-de-novilho.jpg'],
    ['slug' => 'guisar-de-novilho',        'nome' => 'Guisar de Novilho',        'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/guisar-de-novilho.jpg'],
    ['slug' => 'carne-de-cozer-novilho',   'nome' => 'Carne de Cozer',           'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/carne-de-cozer-novilho.jpg'],
    ['slug' => 'ganco-de-novilho',         'nome' => 'Ganço de Novilho',         'cat' => 'novilho', 'subcat' => null,                 'img' => 'produtos/novilho/ganco-de-novilho.jpg'],
    ['slug' => 'rabo-de-boi',              'nome' => 'Rabo de Boi',              'cat' => 'novilho', 'subcat' => null,                 'img' => $PH],
    ['slug' => 'mao-de-vaca',              'nome' => 'Mão de Vaca',              'cat' => 'novilho', 'subcat' => null,                 'img' => $PH],
    ['slug' => 'dobrada',                  'nome' => 'Dobrada',                  'cat' => 'novilho', 'subcat' => null,                 'img' => $PH],
    ['slug' => 'carne-picada-novilho',     'nome' => 'Carne Picada de Novilho',  'cat' => 'novilho', 'subcat' => null,                 'img' => $PH],
    // Novilho — Preparados
    ['slug' => 'hamburguer-de-novilho',    'nome' => 'Hambúrguer de Novilho',    'cat' => 'novilho', 'subcat' => 'novilho-preparados', 'img' => $PH],
    ['slug' => 'popietes-de-novilho',      'nome' => 'Popietes de Novilho',      'cat' => 'novilho', 'subcat' => 'novilho-preparados', 'img' => $PH],
    ['slug' => 'lombo-de-novilho',         'nome' => 'Lombo de Novilho',         'cat' => 'novilho', 'subcat' => null,                 'img' => $PH],
    ['slug' => 'escalopes-de-novilho',     'nome' => 'Escalopes de Novilho',     'cat' => 'novilho', 'subcat' => null,                 'img' => $PH],
    ['slug' => 'strogonoff-de-novilho',    'nome' => 'Strogonoff de Novilho',    'cat' => 'novilho', 'subcat' => null,                 'img' => $PH],

    // ══════ PORCO ══════
    ['slug' => 'bife-de-porco',                         'nome' => 'Bife de Porco',                         'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/bife-de-porco.jpg'],
    ['slug' => 'lombo-de-porco',                        'nome' => 'Lombo de Porco',                        'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/lombo-de-porco.jpg'],
    ['slug' => 'lombinho-de-porco',                     'nome' => 'Lombinho de Porco',                     'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/lombinho-de-porco.jpg'],
    ['slug' => 'entremeada-de-porco',                   'nome' => 'Entremeada de Porco',                   'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/entremeada-de-porco.jpg'],
    ['slug' => 'entrecosto-de-porco',                   'nome' => 'Entrecosto de Porco',                   'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/entrecosto-de-porco.jpg'],
    ['slug' => 'tiras-de-entrecosto',                   'nome' => 'Tiras de Entrecosto',                   'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'entrecosto-a-italiana',                 'nome' => 'Entrecosto à Italiana',                 'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'costoleta-do-lombo',                    'nome' => 'Costoleta do Lombo',                    'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'costoleta-do-pe',                       'nome' => 'Costoleta do Pé',                       'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/costela-do-pe-porco.jpg'],
    ['slug' => 'costoleta-do-fundo',                    'nome' => 'Costoleta do Fundo',                    'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/costela-do-fundo-porco.jpg'],
    ['slug' => 'pa-de-porco-com-osso',                  'nome' => 'Pá c/ Osso',                            'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/pa-de-porco-com-osso.jpg'],
    ['slug' => 'perna-de-porco-estufar',                'nome' => 'Perna Estufar',                         'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/perna-de-porco-estufar.jpg'],
    ['slug' => 'chispe-da-mao',                         'nome' => 'Chispe da Mão',                         'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/chispe-da-mao.jpg'],
    ['slug' => 'guisar-de-porco',                       'nome' => 'Guisar de Porco',                       'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/guisar-de-porco.jpg'],
    ['slug' => 'salsicha-fresca',                       'nome' => 'Salsicha Fresca',                       'cat' => 'porco', 'subcat' => null,              'img' => 'produtos/porco/salsicha-fresca.jpg'],
    ['slug' => 'carne-picada-porco',                    'nome' => 'Carne Picada de Porco',                 'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'orelha-de-porco',                       'nome' => 'Orelha de Porco',                       'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'bochechas-de-porco',                    'nome' => 'Bochechas de Porco',                    'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'queixadas-de-porco',                    'nome' => 'Queixadas de Porco',                    'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'rabo-de-porco',                         'nome' => 'Rabo de Porco',                         'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'figado-de-porco',                       'nome' => 'Fígado de Porco',                       'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    ['slug' => 'cabeca-de-porco',                       'nome' => 'Cabeça de Porco',                       'cat' => 'porco', 'subcat' => null,              'img' => $PH],
    // Porco — Preparados
    ['slug' => 'popietes-de-porco',                     'nome' => 'Popietes de Porco',                     'cat' => 'porco', 'subcat' => 'porco-preparados', 'img' => 'produtos/porco/popietes.jpg'],
    ['slug' => 'hamburguer-de-porco',                   'nome' => 'Hambúrguer de Porco',                   'cat' => 'porco', 'subcat' => 'porco-preparados', 'img' => $PH],
    ['slug' => 'hamburguer-misto',                      'nome' => 'Hambúrguer Misto',                      'cat' => 'porco', 'subcat' => 'porco-preparados', 'img' => $PH],
    ['slug' => 'espetadas-de-porco-com-bacon',          'nome' => 'Espetadas c/ Bacon',                    'cat' => 'porco', 'subcat' => 'porco-preparados', 'img' => 'produtos/porco/espetadas-de-porco-com-bacon.jpg'],
    ['slug' => 'almondegas',                            'nome' => 'Almôndegas',                            'cat' => 'porco', 'subcat' => 'porco-preparados', 'img' => 'produtos/porco/almondegas.jpg'],
    ['slug' => 'salame-de-carne-com-queijo-e-bacon',    'nome' => 'Salame c/ Queijo e Bacon',              'cat' => 'porco', 'subcat' => 'porco-preparados', 'img' => 'produtos/porco/salame-de-carne-com-queijo-e-bacon.jpg'],
    ['slug' => 'lombo-recheado',                        'nome' => 'Lombo Recheado c/ Farinheira/Chouriço/Queijo e Bacon', 'cat' => 'porco', 'subcat' => 'porco-preparados', 'img' => $PH],
    ['slug' => 'strogonoff-de-porco',                   'nome' => 'Strogonoff de Porco',                   'cat' => 'porco', 'subcat' => null,              'img' => $PH],

    // ══════ AVES — FRANGO ══════
    ['slug' => 'frango-do-campo',                       'nome' => 'Frango do Campo',                       'cat' => 'aves', 'subcat' => 'frango',            'img' => 'produtos/aves/frango-do-campo.jpg'],
    ['slug' => 'frango',                                'nome' => 'Frango',                                'cat' => 'aves', 'subcat' => 'frango',            'img' => 'produtos/aves/frango.jpg'],
    ['slug' => 'galinha-grande',                        'nome' => 'Galinha Grande',                        'cat' => 'aves', 'subcat' => 'frango',            'img' => 'produtos/aves/galinha-grande.jpg'],
    ['slug' => 'peito-de-frango',                       'nome' => 'Peito de Frango',                       'cat' => 'aves', 'subcat' => 'frango',            'img' => 'produtos/aves/peito-de-frango.jpg'],
    ['slug' => 'pernas-de-frango',                      'nome' => 'Pernas de Frango',                      'cat' => 'aves', 'subcat' => 'frango',            'img' => 'produtos/aves/pernas-de-frango.jpg'],
    ['slug' => 'miudos-de-frango',                      'nome' => 'Miúdos de Frango',                      'cat' => 'aves', 'subcat' => 'frango',            'img' => 'produtos/aves/miudos-de-frango.jpg'],
    ['slug' => 'carne-picada-frango',                   'nome' => 'Carne Picada de Frango',                'cat' => 'aves', 'subcat' => 'frango',            'img' => $PH],
    // Frango — Preparados
    ['slug' => 'popietes-de-frango',                    'nome' => 'Popietes de Frango',                    'cat' => 'aves', 'subcat' => 'frango-preparados', 'img' => $PH],
    ['slug' => 'hamburguer-de-frango',                  'nome' => 'Hambúrguer de Frango',                  'cat' => 'aves', 'subcat' => 'frango-preparados', 'img' => $PH],
    ['slug' => 'pernas-de-frango-recheadas-com-farinheira', 'nome' => 'Pernas Recheadas c/ Farinheira',   'cat' => 'aves', 'subcat' => 'frango-preparados', 'img' => 'produtos/aves/pernas-de-frango-recheadas-com-farinheira.jpg'],
    ['slug' => 'panados-de-frango',                     'nome' => 'Panados de Frango',                     'cat' => 'aves', 'subcat' => 'frango-preparados', 'img' => $PH],
    ['slug' => 'folhados-de-frango',                    'nome' => 'Folhados de Frango',                    'cat' => 'aves', 'subcat' => 'frango-preparados', 'img' => $PH],
    ['slug' => 'strogonoff-de-frango',                  'nome' => 'Strogonoff de Frango',                  'cat' => 'aves', 'subcat' => 'frango',            'img' => $PH],

    // ══════ AVES — PERU ══════
    ['slug' => 'perna-de-peru',                         'nome' => 'Perna de Peru',                         'cat' => 'aves', 'subcat' => 'peru',              'img' => 'produtos/peru/perna-de-peru.jpg'],
    ['slug' => 'asas-de-peru',                          'nome' => 'Asas de Peru',                          'cat' => 'aves', 'subcat' => 'peru',              'img' => 'produtos/peru/asas-de-peru.jpg'],
    ['slug' => 'bife-de-peru',                          'nome' => 'Bife de Peru',                          'cat' => 'aves', 'subcat' => 'peru',              'img' => 'produtos/peru/bife-de-peru-1.jpg'],
    ['slug' => 'carne-picada-peru',                     'nome' => 'Carne Picada de Peru',                  'cat' => 'aves', 'subcat' => 'peru',              'img' => $PH],
    // Peru — Preparados
    ['slug' => 'popietes-de-peru',                      'nome' => 'Popietes de Peru',                      'cat' => 'aves', 'subcat' => 'peru-preparados',   'img' => $PH],
    ['slug' => 'hamburguer-de-peru',                    'nome' => 'Hambúrguer de Peru',                    'cat' => 'aves', 'subcat' => 'peru-preparados',   'img' => $PH],
    ['slug' => 'espetadas-de-peru',                     'nome' => 'Espetadas de Peru',                     'cat' => 'aves', 'subcat' => 'peru-preparados',   'img' => 'produtos/peru/espetadas-de-peru-1.jpg'],
    ['slug' => 'strogonoff-de-peru',                    'nome' => 'Strogonoff de Peru',                    'cat' => 'aves', 'subcat' => 'peru',              'img' => $PH],

    // ══════ CABRITO (Páscoa / Natal) ══════
    ['slug' => 'cabrito-inteiro',   'nome' => 'Cabrito Inteiro',   'cat' => 'cabrito', 'subcat' => null, 'img' => $PH],
    ['slug' => 'metades-de-cabrito','nome' => 'Metades de Cabrito','cat' => 'cabrito', 'subcat' => null, 'img' => $PH],

    // ══════ BORREGO (Páscoa / Natal) ══════
    ['slug' => 'borrego-inteiro',   'nome' => 'Borrego Inteiro',   'cat' => 'borrego', 'subcat' => null, 'img' => $PH],
    ['slug' => 'metades-de-borrego','nome' => 'Metades de Borrego','cat' => 'borrego', 'subcat' => null, 'img' => $PH],
    ['slug' => 'quartos-de-borrego','nome' => 'Quartos de Borrego','cat' => 'borrego', 'subcat' => null, 'img' => $PH],

    // ══════ COELHO ══════
    ['slug' => 'coelho-pequeno', 'nome' => 'Coelho Pequeno', 'cat' => 'coelho', 'subcat' => null, 'img' => 'produtos/coelho/coelho-pequeno.jpg'],

    // ══════ ENCHIDOS ══════
    ['slug' => 'chourico-alentejano',               'nome' => 'Chouriço Alentejano',          'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/chourico-alentejano.jpg'],
    ['slug' => 'chourico-alentejano-especial',      'nome' => 'Chouriço Alentejano Especial', 'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/chourico-alentejano-especial.jpg'],
    ['slug' => 'chourico-corrente',                 'nome' => 'Chouriço Corrente',            'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/chourico-corrente.jpg'],
    ['slug' => 'farinheira',                        'nome' => 'Farinheira',                   'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/farinheira.jpg'],
    ['slug' => 'morcela-alentejana',                'nome' => 'Morcela Alentejana',           'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/morcela-alentejana.jpg'],
    ['slug' => 'morcela-de-assar',                  'nome' => 'Morcela de Assar',             'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/morcela-de-assar.jpg'],
    ['slug' => 'alheira-de-mirandela',              'nome' => 'Alheira de Mirandela',         'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/alheira-de-mirandela.jpg'],
    ['slug' => 'bacon',                             'nome' => 'Bacon',                        'cat' => 'enchidos', 'subcat' => null, 'img' => 'produtos/enchidos/bacon.jpg'],
    ['slug' => 'chourico-de-sangue',                'nome' => 'Chouriço de Sangue',           'cat' => 'enchidos', 'subcat' => null, 'img' => $PH],
];

// ── Load catalogo.json prices ──────────────────────────────────────────────────
$catalogo = [];
$warnings  = [];

if (file_exists(CATALOGO_JSON)) {
    $raw = file_get_contents(CATALOGO_JSON);
    $catalogo = json_decode($raw, true) ?: [];

    // Validate all preco_un are 0
    foreach ($catalogo as $slug => $data) {
        if (isset($data['preco_un']) && $data['preco_un'] != 0) {
            $warnings[] = "WARNING: catalogo.json — {$slug}.preco_un = {$data['preco_un']} (expected 0)";
        }
    }
} else {
    $warnings[] = 'WARNING: catalogo.json not found — prices will all be 0';
}

// ── Build produtos array ───────────────────────────────────────────────────────
// Group by (cat, subcat), sort within group by nome, assign ordem 1-based globally within category
// Strategy: sort within each (cat, subcat) group, then flatten preserving category/subcat grouping,
// and assign a running ordem per category

// Step 1: group products by cat then subcat
$by_cat = [];
foreach ($PRODUCTS_RAW as $p) {
    $cat    = $p['cat'];
    $subcat = $p['subcat'] ?? null;
    $key    = $subcat ?? '__none__';
    $by_cat[$cat][$key][] = $p;
}

// Step 2: for each cat/subcat group, sort by nome (locale-aware)
foreach ($by_cat as $cat => &$subcats) {
    foreach ($subcats as $key => &$group) {
        usort($group, function ($a, $b) {
            return strcmp(mb_strtolower($a['nome'], 'UTF-8'), mb_strtolower($b['nome'], 'UTF-8'));
        });
    }
    unset($group);
}
unset($subcats);

// Step 3: flatten in canonical order: for each cat, emit __none__ first, then subcats in definition order
// Build subcat order map per cat from $CATEGORIAS_DEF
$subcat_order = [];
foreach ($CATEGORIAS_DEF as $catDef) {
    $subcat_order[$catDef['id']] = [];
    foreach ($catDef['subcategorias'] as $sc) {
        $subcat_order[$catDef['id']][] = $sc['id'];
    }
}

$produtos_out = [];
foreach ($CATEGORIAS_DEF as $catDef) {
    $cat   = $catDef['id'];
    $ordem = 1;

    if (!isset($by_cat[$cat])) continue;

    // First, products with no subcat
    if (isset($by_cat[$cat]['__none__'])) {
        foreach ($by_cat[$cat]['__none__'] as $p) {
            $price    = $catalogo[$p['slug']] ?? [];
            $preco_kg = isset($price['preco_kg']) ? (float)$price['preco_kg'] : 0;

            $produtos_out[] = [
                'slug'     => $p['slug'],
                'nome'     => $p['nome'],
                'cat'      => $p['cat'],
                'subcat'   => null,
                'img'      => $p['img'],
                'preco_kg' => $preco_kg,
                'ativo'    => true,
                'ordem'    => $ordem++,
            ];
        }
    }

    // Then, products per subcat in definition order
    foreach ($subcat_order[$cat] as $sc_id) {
        if (!isset($by_cat[$cat][$sc_id])) continue;
        foreach ($by_cat[$cat][$sc_id] as $p) {
            $price    = $catalogo[$p['slug']] ?? [];
            $preco_kg = isset($price['preco_kg']) ? (float)$price['preco_kg'] : 0;

            $produtos_out[] = [
                'slug'     => $p['slug'],
                'nome'     => $p['nome'],
                'cat'      => $p['cat'],
                'subcat'   => $p['subcat'],
                'img'      => $p['img'],
                'preco_kg' => $preco_kg,
                'ativo'    => true,
                'ordem'    => $ordem++,
            ];
        }
    }
}

// ── Validate counts ────────────────────────────────────────────────────────────
$expected_total = 83;
$actual_total   = count($produtos_out);
if ($actual_total !== $expected_total) {
    $warnings[] = "WARNING: Expected {$expected_total} products but got {$actual_total}";
}

// ── Build final JSON structure ─────────────────────────────────────────────────
$output = [
    'categorias' => $CATEGORIAS_DEF,
    'produtos'   => $produtos_out,
];

$json = json_encode($output, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($json === false) {
    out_html('<p style="color:red"><strong>ERROR:</strong> json_encode failed: ' . json_last_error_msg() . '</p>');
    exit(1);
}

// ── Write files ────────────────────────────────────────────────────────────────
if (file_put_contents(PRODUTOS_JSON, $json) === false) {
    out_html('<p style="color:red"><strong>ERROR:</strong> Could not write produtos.json</p>');
    exit(1);
}

// Rename catalogo.json → catalogo.legacy.json
if (file_exists(CATALOGO_JSON)) {
    if (!rename(CATALOGO_JSON, CATALOGO_LEGACY)) {
        $warnings[] = 'WARNING: Could not rename catalogo.json → catalogo.legacy.json';
    }
}

// ── HTML report ───────────────────────────────────────────────────────────────
$cat_counts = array_fill_keys(array_column($CATEGORIAS_DEF, 'id'), 0);
foreach ($produtos_out as $p) {
    if (isset($cat_counts[$p['cat']])) $cat_counts[$p['cat']]++;
}

$has_warnings = !empty($warnings);

?><!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8">
<title>Migration Report — Talho Os Plácidos</title>
<style>
  body { font-family: sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; }
  h1 { color: #333; }
  .ok  { color: green; }
  .warn{ color: orange; }
  .err { color: red; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
  th, td { border: 1px solid #ccc; padding: 0.4rem 0.8rem; text-align: left; }
  th { background: #f5f5f5; }
  ul { margin: 0.5rem 0; }
  pre { background: #f9f9f9; padding: 0.5rem; border: 1px solid #ddd; font-size: 0.85rem; overflow-x: auto; }
</style>
</head>
<body>
<h1>Migration Report</h1>

<?php if ($has_warnings): ?>
<h2 class="warn">Warnings</h2>
<ul>
<?php foreach ($warnings as $w): ?>
  <li class="warn"><?= htmlspecialchars($w) ?></li>
<?php endforeach; ?>
</ul>
<?php endif; ?>

<h2>Result</h2>
<p class="ok"><strong>produtos.json written successfully.</strong> (<?= $actual_total ?> products)</p>
<?php if (file_exists(CATALOGO_LEGACY)): ?>
<p class="ok">catalogo.json renamed to catalogo.legacy.json.</p>
<?php endif; ?>

<h2>Products by category</h2>
<table>
<tr><th>Category</th><th>Count</th><th>Seasonal</th><th>Visible</th></tr>
<?php foreach ($CATEGORIAS_DEF as $catDef): ?>
<tr>
  <td><?= htmlspecialchars($catDef['emoji'] . ' ' . $catDef['nome']) ?></td>
  <td><?= $cat_counts[$catDef['id']] ?? 0 ?></td>
  <td><?= $catDef['sazonal'] ? 'Yes' : 'No' ?></td>
  <td><?= $catDef['visivel'] ? 'Yes' : 'No' ?></td>
</tr>
<?php endforeach; ?>
<tr><th>TOTAL</th><th><?= $actual_total ?></th><th></th><th></th></tr>
</table>

<h2>All products</h2>
<table>
<tr><th>#</th><th>Slug</th><th>Nome</th><th>Cat</th><th>Subcat</th><th>preco_kg</th><th>img</th></tr>
<?php foreach ($produtos_out as $i => $p): ?>
<tr>
  <td><?= $p['ordem'] ?></td>
  <td><?= htmlspecialchars($p['slug']) ?></td>
  <td><?= htmlspecialchars($p['nome']) ?></td>
  <td><?= htmlspecialchars($p['cat']) ?></td>
  <td><?= htmlspecialchars($p['subcat'] ?? '—') ?></td>
  <td><?= number_format($p['preco_kg'], 2) ?></td>
  <td style="font-size:0.8em"><?= htmlspecialchars($p['img']) ?></td>
</tr>
<?php endforeach; ?>
</table>
</body>
</html>
<?php

// ── Helper ─────────────────────────────────────────────────────────────────────
function out_html(string $msg): void {
    echo '<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body>' . $msg . '</body></html>';
}
