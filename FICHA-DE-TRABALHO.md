# Ficha de Trabalho — Talho Os Plácidos

> Gerado por BlueWavePixel | Última atualização: 2026-04-06

---

## Dados do Cliente

| Campo | Detalhe |
|-------|---------|
| **NIF** | 506 525 406 |
| **Empresa** | Os Plácidos — Talho e Charcutaria, Lda. |
| **Nome Comercial** | Talho Os Plácidos |
| **Contacto** | Vitor Plácido |
| **Telefone** | 939 372 440 |
| **Email** | talhoosplacidos@gmail.com |
| **Instagram** | @talhoosplacidos |
| **Morada** | Mercado de Brejos de Azeitão, R. Mário Viegas 1, 2925-656 São Lourenço |
| **Capital Social** | 5 000,00 EUR |
| **Matrícula** | 506525406, Conservatória do Registo Comercial de Sesimbra |

---

## Infraestrutura Técnica

| Campo | Detalhe |
|-------|---------|
| **Stack** | HTML5 / CSS3 / JavaScript (vanilla) / PHP (API) |
| **Hosting** | cPanel BWP (FTP 94.126.169.39) |
| **URL Produção** | https://talhoosplacidos.pt |
| **Repositório** | bluewavepixel/talho-os-placidos |
| **Deploy** | FTP (admin@talhoosplacidos.pt -> public_html/) |
| **Domínio** | talhoosplacidos.pt (expira 2027-03-01) |
| **Tipografia** | Inter (4 pesos) + Playfair Display (2 pesos) — self-hosted WOFF2 |
| **Integrações** | Google Maps embed, WhatsApp API, Schema.org JSON-LD, Leaflet (encomendas) |

---

## Páginas Desenvolvidas

| Página | Ficheiro | Estado |
|--------|----------|--------|
| Página Principal (landing page) | `site/index.html` | ✅ |
| Encomendas Online (wizard multi-step) | `site/encomendas.html` | ✅ |
| As Minhas Encomendas (histórico) | `site/minhas-encomendas.html` | ✅ |
| Painel de Administração (SPA) | `site/admin.html` | ✅ |
| API Backend (PHP) | `site/api.php` | ✅ |
| Erro 400 | `site/400.html` | ✅ |
| Erro 401 | `site/401.html` | ✅ |
| Erro 403 | `site/403.html` | ✅ |
| Erro 404 | `site/404.html` | ✅ |
| Erro 500 | `site/500.html` | ✅ |
| Plano/Proposta (interno, não publicado) | `site/plano.html` | ✅ |
| Robots.txt | `site/robots.txt` | ✅ |
| Sitemap XML | `site/sitemap.xml` | ✅ |

---

## Funcionalidades

| Funcionalidade | Estado |
|----------------|--------|
| Navbar sticky com efeito scroll | ✅ |
| Menu mobile hamburger responsivo | ✅ |
| Catálogo de produtos por categorias (aves, novilho, porco, peru, coelho, enchidos) | ✅ |
| Sistema de encomendas online multi-step (wizard) | ✅ |
| Carrinho de compras com quantidades (kg/un) e observações | ✅ |
| Envio de encomenda via WhatsApp | ✅ |
| Histórico de encomendas do cliente (por telefone) | ✅ |
| Campo NIF para faturação nas encomendas | ✅ |
| Painel de administração (gestão produtos, categorias, encomendas, clientes) | ✅ |
| API PHP completa (CRUD produtos, categorias, encomendas, upload imagens) | ✅ |
| Sistema de autenticação com brute-force protection e CSRF | ✅ |
| Upload e redimensionamento de imagens de produtos | ✅ |
| Google Maps embed com pin exato | ✅ |
| Botão WhatsApp flutuante | ✅ |
| SEO: Open Graph, meta tags, Schema.org JSON-LD | ✅ |
| Sitemap XML + Robots.txt | ✅ |
| Banner de cookies (Lei 46/2012) | ✅ |
| Botão persistente de preferências de cookies | ✅ |
| Banner sazonal (Boa Páscoa) | ✅ |
| Templates redes sociais (admin) | ✅ |
| Smooth scroll para âncoras | ✅ |
| Páginas de erro personalizadas (400, 401, 403, 404, 500) | ✅ |
| Estatísticas anónimas de pageviews (sem cookies) | ✅ |

---

## Catálogo de Produtos

| Categoria | N.º Produtos (fotos) |
|-----------|----------------------|
| Aves | 7 |
| Novilho | 8 |
| Porco | 16 |
| Peru | 6 |
| Coelho | 1 |
| Enchidos | 8 |
| **Total** | **46 fotos de produtos** |

---

## Painel de Administração

| Funcionalidade | Estado |
|----------------|--------|
| Login com 2 utilizadores (admin + BWP) | ✅ |
| Gestão de produtos (CRUD + ordenação) | ✅ |
| Gestão de categorias (CRUD + visibilidade + ordenação) | ✅ |
| Upload de imagens com redimensionamento | ✅ |
| Gestão de preços | ✅ |
| Visualização de encomendas | ✅ |
| Gestão de clientes | ✅ |
| Estatísticas de pageviews | ✅ |
| Templates redes sociais | ✅ |
| Proteção brute-force (5 tentativas, lockout 15 min) | ✅ |
| Tokens CSRF | ✅ |
| noindex, nofollow | ✅ |

---

## API Backend (api.php)

| Endpoint | Descrição |
|----------|-----------|
| `login` | Autenticação com bcrypt + rate limiting |
| `logout` | Terminar sessão |
| `status` | Estado da sessão + CSRF token |
| `produtos` | Listar produtos (público) |
| `produtos-admin` | Listar produtos (admin) |
| `produto-guardar` | Criar/editar produto |
| `produto-apagar` | Eliminar produto |
| `produtos-ordem` | Reordenar produtos |
| `guardar-precos` | Atualizar preços |
| `categoria-guardar` | Criar/editar categoria |
| `categoria-apagar` | Eliminar categoria |
| `categorias-ordem` | Reordenar categorias |
| `categoria-visibilidade` | Alternar visibilidade |
| `upload-imagem` | Upload + resize de imagem |

---

## Compliance Legal PT

| Requisito | Estado |
|-----------|--------|
| RGPD — Política de Privacidade completa (modal) | ✅ |
| Termos e Condições (modal) | ✅ |
| Dados fiscais no footer (NIF, morada, empresa) | ✅ |
| Livro de Reclamações Eletrónico (link) | ✅ |
| CACCL — Centro de Arbitragem de Lisboa | ✅ |
| CNIACC — Centro Nacional de Arbitragem | ✅ |
| RAL — Resolução Alternativa de Litígios (consumidor.gov.pt) | ✅ |
| Lei 46/2012 — Banner de cookies | ✅ |
| DL 7/2004 — Informação obrigatória (NIF, morada, contacto) | ✅ |
| Lei 58/2019 — Proteção de dados (referenciada) | ✅ |
| Consentimento explícito encomendas (RGPD art. 6.º) | ✅ |
| Direito de reclamação CNPD (referenciado) | ✅ |
| Proteção de menores (art. 16.º Lei 58/2019) | ✅ |
| Fontes self-hosted (sem Google Fonts CDN) | ✅ |
| Crédito BlueWavePixel no footer | ✅ |

---

## Segurança

| Header / Verificação | Estado |
|----------------------|--------|
| X-Frame-Options: SAMEORIGIN | ✅ |
| X-Content-Type-Options: nosniff | ✅ |
| Referrer-Policy: strict-origin-when-cross-origin | ✅ |
| HSTS (Strict-Transport-Security: max-age=31536000) | ✅ |
| Permissions-Policy (camera, mic, geo, payment bloqueados) | ✅ |
| Content-Security-Policy (self + Google Maps + Leaflet) | ✅ |
| Sessões PHP: HttpOnly + Secure + SameSite=Strict | ✅ |
| Brute-force protection (login) | ✅ |
| CSRF tokens | ✅ |
| Upload: limite 5MB + validação tipo | ✅ |
| Robots.txt: admin e API bloqueados | ✅ |
| Admin: noindex, nofollow | ✅ |

---

## Assets do Projeto

| Tipo | Detalhe |
|------|---------|
| Fotos gerais (hero, montra, fachada, etc.) | 39 imagens |
| Fotos de produtos | 46 imagens (6 categorias) |
| Logos | 6 variantes (white, black, tagline, WhatsApp, frase) |
| Fontes WOFF2 | 12 ficheiros (Inter 4 pesos + Playfair Display 2 pesos, latin + latin-ext) |
| CSS | 3 ficheiros (style.css, encomendas.css, fonts.css) |
| JavaScript | 4 ficheiros (main.js, encomendas.js, cookie-banner.js, easter-banner.js) |
| Dados JSON | 3 ficheiros (produtos.json, catalogo.json, catalogo.legacy.json) |
| Dados runtime | 3 ficheiros (encomendas.json, clientes.json, pageviews.json) |
| Templates social media | Posts Instagram/Facebook (Natal, marca, etc.) |
| QR Code Instagram | 1 imagem |

---

## Pendentes / Próximos Passos

| Tarefa | Prioridade | Estado |
|--------|------------|--------|
| ~~Adicionar HSTS (Strict-Transport-Security) ao .htaccess~~ | 🔴 Alta | ✅ Concluído (2026-04-06) |
| ~~Adicionar Permissions-Policy ao .htaccess~~ | 🔴 Alta | ✅ Concluído (2026-04-06) |
| ~~Adicionar Content-Security-Policy ao .htaccess~~ | 🟡 Média | ✅ Concluído (2026-04-06) |
| Obter telefone e WhatsApp do cliente para CRM | 🟡 Média | ⏳ Pendente |
| ~~Atualizar Instagram no clientes.json (@talhoosplacidos vs @osplacidos)~~ | 🟡 Média | ✅ Concluído (2026-04-06) |
| Configurar email com domínio (geral@talhoosplacidos.pt) | 🟡 Média | ⏳ Pendente |
| Otimização Google Business Profile | 🟢 Baixa | ⏳ Pendente |
| Estratégia redes sociais (templates já criados) | 🟢 Baixa | ⏳ Pendente |

---

*Gerado por BlueWavePixel Admin — bluewavepixel.pt*
