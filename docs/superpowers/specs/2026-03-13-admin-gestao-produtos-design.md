# Admin — Gestão Completa de Produtos

## Objetivo

Expandir o painel admin do Talho Os Plácidos para permitir gestão completa de produtos, categorias e imagens pelo cliente (utilizador não técnico), substituindo os arrays hardcoded por dados dinâmicos em JSON.

## Contexto

- Site: talhoosplacidos.pt (cPanel, PHP, single admin user)
- Admin existente: `admin.html` + `api.php` — apenas gestão de preços
- Produtos hardcoded em `encomendas.js` e duplicados em `admin.html` (77 produtos, 7 categorias)
- Preços em `catalogo.json` separado (atualmente todos a 0€)
- Imagens em `assets/images/produtos/{cat}/` (nota: peru tem pasta própria `peru/` apesar de cat ser `aves`)
- `preco_un` existe no schema atual mas foi descontinuado — todos os preços são €/kg (decisão anterior)

## Decisões de Design

1. **Abordagem:** JSON completo + PHP (Abordagem A)
2. **Nível de gestão:** Completo — CRUD de produtos, categorias, subcategorias
3. **Imagens:** Upload com resize automático (400x400px via PHP GD)
4. **Interface:** Single-page app (admin.html) com sidebar e 4 vistas via JS (Preços | Produtos | Categorias | Sazonais)
5. **Ordenação:** Manual (setas cima/baixo), inicialmente por nome
6. **Sazonalidade:** Toggle visível/escondido por categoria + área dedicada (substitui datas fixas no código)

---

## 1. Estrutura de Dados — produtos.json

Ficheiro único que substitui `catalogo.json` + arrays hardcoded:

```json
{
  "categorias": [
    {
      "id": "novilho",
      "nome": "Novilho",
      "emoji": "🥩",
      "ordem": 1,
      "sazonal": false,
      "visivel": true,
      "subcategorias": [
        { "id": "novilho-preparados", "nome": "Preparados", "ordem": 1 }
      ]
    },
    {
      "id": "cabrito",
      "nome": "Cabrito",
      "emoji": "🐐",
      "ordem": 8,
      "sazonal": true,
      "visivel": false,
      "subcategorias": []
    }
  ],
  "produtos": [
    {
      "slug": "bife-de-novilho",
      "nome": "Bife de Novilho",
      "cat": "novilho",
      "subcat": null,
      "img": "produtos/novilho/bife-de-novilho.jpg",
      "preco_kg": 0,
      "ativo": true,
      "ordem": 1
    }
  ]
}
```

### Campos de Categoria

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | string | Identificador kebab-case (ex: "novilho") |
| nome | string | Nome de apresentação (ex: "Novilho") |
| emoji | string | Emoji da categoria (usado no carrinho e WhatsApp) |
| ordem | int | Posição na lista (1-based) |
| sazonal | bool | Se é categoria sazonal |
| visivel | bool | Se aparece no catálogo público (true por defeito; toggle para sazonais) |
| subcategorias | array | Lista de subcategorias |

### Campos de Subcategoria

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | string | Identificador globalmente único (ex: "novilho-preparados") — prefixado com ID da categoria para evitar colisões |
| nome | string | Nome de apresentação (ex: "Preparados") |
| ordem | int | Posição dentro da categoria |

### Campos de Produto

| Campo | Tipo | Descrição |
|-------|------|-----------|
| slug | string | Identificador kebab-case único (auto-gerado do nome; sufixo `-2`, `-3` se colisão) |
| nome | string | Nome de apresentação |
| cat | string | ID da categoria |
| subcat | string/null | ID da subcategoria (ou null) |
| img | string | Path relativo da imagem |
| preco_kg | float | Preço por kg (0 = sob consulta) |
| ativo | bool | Se aparece no catálogo |
| ordem | int | Posição dentro da categoria/subcategoria |

### Regras de Unicidade

- **Slug de produto:** Globalmente único. Auto-gerado do nome via kebab-case. Se colisão, append `-2`, `-3`, etc.
- **ID de categoria:** Globalmente único. Auto-gerado do nome via kebab-case.
- **ID de subcategoria:** Globalmente único. Formato: `{cat-id}-{subcat-nome-kebab}` (ex: `novilho-preparados`).

### Migração

- Gerar `produtos.json` a partir dos dados existentes (arrays inline no script de migração, **não** parsed do JS)
- Merge preços do `catalogo.json` (campo `preco_kg`; `preco_un` descartado — validar que todos são 0)
- Imagens peru: mantêm path real (`produtos/peru/`) independentemente de cat ser `aves`
- `catalogo.json` renomeado para `catalogo.legacy.json`
- Backup de `encomendas.js` e `admin.html` originais antes da migração
- Script idempotente: se `produtos.json` já existe, aborta com mensagem

---

## 2. API PHP — Endpoints

### Existentes (mantidos)

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| POST | `?action=login` | N | Login |
| POST | `?action=logout` | N | Logout |
| GET | `?action=status` | N | Status da sessão |

### Novos

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| GET | `?action=produtos` | N | Lista pública (categorias + produtos visíveis/ativos) |
| GET | `?action=produtos-admin` | S | Lista completa incluindo inativos/escondidos |
| POST | `?action=produto-guardar` | S | Criar ou editar produto |
| POST | `?action=produto-apagar` | S | Remover produto + imagem |
| POST | `?action=produtos-ordem` | S | Reordenar produtos |
| POST | `?action=categorias-ordem` | S | Reordenar categorias |
| POST | `?action=categoria-guardar` | S | Criar ou editar categoria/subcategorias |
| POST | `?action=categoria-apagar` | S | Remover categoria (só se vazia — sem produtos E sem subcategorias com produtos) |
| POST | `?action=categoria-visibilidade` | S | Toggle visível/escondido |
| POST | `?action=upload-imagem` | S | Upload e resize de foto |
| POST | `?action=guardar-precos` | S | Guardar preços em bulk (vista Preços) |

### Removidos

| Endpoint | Razão |
|----------|-------|
| `?action=precos` | Substituído por `?action=produtos` |
| `?action=guardar` | Renomeado para `?action=guardar-precos` |

### Detalhes dos Endpoints

**GET ?action=produtos** (público)
```json
// Devolve apenas categorias com visivel:true e produtos com ativo:true
// Usado pelo frontend (encomendas.js)
{
  "categorias": [...],
  "produtos": [...]
}
```

**GET ?action=produtos-admin** (autenticado)
```json
// Devolve TUDO incluindo inativos e escondidos
// Usado pelo admin panel
{
  "categorias": [...],
  "produtos": [...]
}
```

**POST ?action=produto-guardar**
```json
// Request body:
{
  "slug": "bife-de-novilho",     // se editar; omitir ou null se novo
  "nome": "Bife de Novilho",
  "cat": "novilho",
  "subcat": null,
  "preco_kg": 12.99,
  "ativo": true
}
// slug auto-gerado a partir do nome se novo
// Se slug colide, appends -2, -3, etc.
// Se categoria muda num edit, move imagem para nova pasta
// Response: { "ok": true, "slug": "bife-de-novilho" }
```

**POST ?action=produto-apagar**
```json
{ "slug": "bife-de-novilho" }
// Apaga produto + remove imagem do servidor
// Response: { "ok": true }
```

**POST ?action=produtos-ordem**
```json
{ "slugs": ["bife-de-novilho", "vazia-de-novilho", "picanha"] }
// Atualiza campo ordem de cada produto pela posição no array
// Response: { "ok": true }
```

**POST ?action=categorias-ordem**
```json
{ "ids": ["novilho", "porco", "aves", "cabrito", "borrego", "coelho", "enchidos"] }
// Atualiza campo ordem de cada categoria pela posição no array
// Response: { "ok": true }
```

**POST ?action=categoria-guardar**
```json
{
  "id": "novilho",           // se editar; omitir se nova
  "nome": "Novilho",
  "emoji": "🥩",
  "sazonal": false,
  "visivel": true,
  "subcategorias": [
    { "id": "novilho-preparados", "nome": "Preparados" }
  ]
}
// Se subcategoria removida da lista, valida que nenhum produto a referencia
// Novas categorias recebem visivel:true por defeito (sazonal:true → visivel:false)
// ordem auto-atribuída (último +1) se nova categoria
// Response: { "ok": true, "id": "novilho" }
```

**POST ?action=categoria-apagar**
```json
{ "id": "novilho" }
// Falha se categoria tem produtos (400)
// Falha se subcategorias têm produtos associados (400)
// Remove pasta de imagens se vazia
// Response: { "ok": true }
```

**POST ?action=categoria-visibilidade**
```json
{ "id": "cabrito", "visivel": true }
// Response: { "ok": true }
```

**POST ?action=upload-imagem**
```
// multipart/form-data
// Fields: file (image), slug (product slug)
// Aceita: JPG, PNG, WebP (max 5MB)
// Valida MIME type real via getimagesize() (não só extensão)
// Resize: 400x400px crop centrado via GD
// Converte para JPEG, qualidade 85%
// Guarda em: assets/images/produtos/{cat}/{slug}.jpg
// Cria pasta da categoria se não existe
// Se falha move/resize, devolve erro sem alterar dados
// Response: { "ok": true, "img": "produtos/novilho/bife-de-novilho.jpg" }
```

**POST ?action=guardar-precos**
```json
{ "bife-de-novilho": 12.99, "vazia-de-novilho": 15.50 }
// Atualiza preco_kg de cada produto no produtos.json
// Response: { "ok": true, "count": 2 }
```

### Segurança

- Todos os POSTs autenticados requerem header X-CSRF-TOKEN
- Backup automático (`produtos.backup.json`) antes de cada escrita
- Validação de slugs: `/^[a-z0-9\-]+$/`
- Upload: validação MIME type real via `getimagesize()`, max 5MB
- Nomes de ficheiros sanitizados
- Verificar/definir `upload_max_filesize` e `post_max_size` via `.htaccess` (mínimo 6MB)

---

## 3. Interface Admin

### Layout Geral

Single-page app (`admin.html`) — 4 vistas trocadas via JS (sem reload de página, mantém sessão).

```
┌──────────────────────────────────────────┐
│  [Logo]  Gestão     Site  Encomendas  Sair│
├──────────┬───────────────────────────────┤
│          │                               │
│  Preços  │   [Conteúdo da página ativa]  │
│          │                               │
│ Produtos │                               │
│          │                               │
│Categorias│                               │
│          │                               │
│ Sazonais │                               │
│          │                               │
├──────────┴───────────────────────────────┤
```

Mobile: sidebar colapsa em hamburger menu no topo.

### Página: Preços

Vista simplificada (como existe hoje):
- Produtos agrupados por categoria (incluindo inativos, marcados visualmente)
- Cada produto: nome + campo €/kg
- Botão "Guardar Preços" no fundo
- Categorias colapsáveis

### Página: Produtos

- Botão "Adicionar Produto" no topo
- Produtos agrupados por categoria
- Cada produto mostra: miniatura (50x50), nome, categoria, preço, toggle ativo/inativo
- Botões por produto: Editar, Apagar (com confirmação), setas cima/baixo para reordenar
- Click em "Adicionar" ou "Editar" abre modal com formulário:
  - Nome (text)
  - Categoria (dropdown)
  - Subcategoria (dropdown, filtra por categoria selecionada, opcional)
  - Preço €/kg (number)
  - Foto (file upload com preview)
  - Ativo (checkbox)
- Confirmação antes de apagar ("Tem a certeza?")

### Página: Categorias

- Botão "Adicionar Categoria" no topo
- Lista de categorias com subcategorias aninhadas
- Cada categoria: nome, emoji, badge com nº de produtos, toggle sazonal, setas para reordenar
- Click em categoria expande subcategorias
- Botões: Editar (modal com nome + emoji + sazonal), Apagar (só se não tem produtos/subcats com produtos), Adicionar Subcategoria
- Apagar subcategoria: só se não tem produtos associados
- Confirmação antes de apagar

### Página: Sazonais

- Lista das categorias marcadas como sazonais
- Cada uma com toggle grande "Visível no catálogo" (switch on/off)
- Dentro de cada sazonal: lista dos produtos dessa categoria
- Pode adicionar/editar/remover produtos sazonais (reutiliza modal de Produtos)
- Botão "Tornar categoria sazonal" — dropdown com categorias não-sazonais

---

## 4. Upload de Imagens

### Flow

1. Cliente seleciona foto no formulário do produto
2. Preview da foto aparece no formulário antes de guardar
3. Ao guardar produto, JS envia foto via `FormData` para `?action=upload-imagem`
4. PHP valida: MIME type real via `getimagesize()` (image/jpeg, image/png, image/webp), max 5MB
5. GD library redimensiona para 400x400px (crop centrado mantendo proporção)
6. Converte para JPEG, qualidade 85%
7. Guarda em `assets/images/produtos/{cat}/{slug}.jpg`
8. Se categoria muda num edit, move imagem para nova pasta e atualiza path no JSON
9. Se move falha, operação inteira falha (não fica em estado inconsistente)
10. Devolve path relativo

### Organização de Pastas

```
assets/images/produtos/
├── novilho/
│   ├── bife-de-novilho.jpg
│   └── ...
├── porco/
│   └── ...
├── aves/
│   └── ...
├── peru/
│   └── ... (mantido da migração; novas aves vão para aves/)
└── placeholder.jpg  (fallback)
```

- Ao criar nova categoria, cria pasta automaticamente
- Ao apagar produto, remove imagem do servidor
- Ao apagar categoria (vazia), remove pasta se vazia
- Produto sem foto usa `produtos/placeholder.jpg`

### Requisitos PHP

- `.htaccess`: `php_value upload_max_filesize 6M` e `php_value post_max_size 7M`
- GD library com suporte JPEG (disponível em virtualmente todos os cPanels)

---

## 5. Frontend (encomendas.js)

### Alterações

- Remove arrays PRODUCTS, UNIT_CFG, CAT_LABELS, SUBCAT_LABELS, CATEGORY_EMOJI hardcoded
- `loadPrices()` → `loadProdutos()`: faz GET a `?action=produtos`
- `renderGrid()` usa dados do JSON recebido (categorias + produtos)
- Emojis e labels vêm do JSON (campos `emoji` e `nome` nas categorias/subcategorias)
- Filtra categorias com `visivel: false` (sazonais escondidos)
- Filtra produtos com `ativo: false`
- Ordena por campo `ordem`
- Parâmetro `?seasonal=1` na URL continua a funcionar (mostra tudo independentemente de `visivel`)

### Compatibilidade

- Todos os preços são €/kg (decisão anterior)
- Controles de quantidade (un/kg/dual) mantêm-se hardcoded no frontend via UNIT_CFG local
- Nota: UNIT_CFG pode ser movido para o JSON como campo futuro no produto, mas por agora mantém-se no frontend para limitar scope

---

## 6. Migração

Script PHP one-time (`migrate.php`) com dados inline (não parsed do JS):

1. Arrays PRODUCTS, UNIT_CFG, CAT_LABELS, CATEGORY_EMOJI copiados inline no script
2. Lê preços do `catalogo.json`
3. Valida que todos os `preco_un` são 0 (warning se algum não for)
4. Gera `produtos.json` com estrutura nova
5. Ordena produtos por nome dentro de cada categoria
6. Cria backup de ficheiros originais: `catalogo.json` → `catalogo.legacy.json`
7. Idempotente: se `produtos.json` já existe, aborta com mensagem

**Rollback:** Restaurar `catalogo.legacy.json` → `catalogo.json` + git checkout de `encomendas.js` e `admin.html`.

Executado uma vez via browser: `talhoosplacidos.pt/migrate.php` e depois removido do servidor.

---

## 7. Não Incluído (Futuro)

- Gestão de tipo de unidade por produto (un/kg/dual) no admin — mantém-se hardcoded no frontend
- Multi-idioma
- Histórico de alterações / audit log
- Multi-utilizador / permissões
- Importação/exportação em bulk (CSV/Excel)
- Drag & drop para reordenar (setas cima/baixo por agora)
