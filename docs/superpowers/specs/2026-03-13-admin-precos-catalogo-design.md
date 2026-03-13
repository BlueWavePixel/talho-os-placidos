# Design: Painel Admin de Precos + Alteracoes ao Catalogo

**Data:** 2026-03-13
**Autor:** BlueWavePixel — Pedro Estanislau
**Estado:** Aprovado

---

## Contexto

O cliente do Talho Os Placidos precisa de atualizar precos dos produtos no catalogo de encomendas online (1-2x por semana). O cliente tem pouca experiencia tecnica. O site esta alojado em cPanel com FTP (PHP disponivel). Os precos estao atualmente ausentes do catalogo.

## Decisoes

- **Abordagem escolhida:** Ficheiro JSON no cPanel + admin page com PHP simples
- **Alternativas descartadas:** Google Sheets (dependencia externa, menos profissional), Cloudflare Workers KV (requer migrar hosting)
- **Estrutura preparada para futuro:** O ficheiro de dados suporta campos adicionais (nome, img, ativo) para futura gestao de produtos pelo cliente, mas so precos sao editaveis agora

## Arquitetura

```
admin.html ──▶ api.php ──▶ catalogo.json ◀── encomendas.html (leitura)
```

### Ficheiros novos

| Ficheiro | Proposito |
|---|---|
| `site/admin.html` | Painel admin com login, tabela de precos, botao guardar |
| `site/api.php` | Autenticacao por sessao PHP + endpoints para ler/gravar precos |
| `site/catalogo.json` | Dados de precos: `{ "slug": { "preco_kg": 0, "preco_un": 0, "ativo": true } }` |

### Ficheiros alterados

| Ficheiro | Alteracao |
|---|---|
| `site/js/encomendas.js` | Carregar catalogo.json, mostrar precos, adicionar novos produtos e correcoes de unidades |
| `site/css/encomendas.css` | Estilos para exibicao de precos nos cards de produto |

## Autenticacao

- Password unica hardcoded no `api.php` (hash bcrypt)
- Sessao PHP standard (cookie)
- Sem base de dados — um unico utilizador (dono do talho)
- Login: campo password + botao "Entrar"
- Logout: botao no painel

## Painel Admin (UI)

- Mobile-first, responsivo
- Ecra de login: campo password + botao "Entrar"
- Apos login: lista de produtos agrupados por categoria
- Cada produto: nome + campo(s) de preco (EUR/kg e/ou EUR/un, conforme UNIT_CFG)
- Produtos dual: dois campos lado a lado (kg + un)
- Botao "Guardar Precos" fixo no fundo
- Feedback visual: mensagem de sucesso/erro apos gravar
- Cores da marca: preto #1A1A1A, vermelho #CC0000, branco #FFFFFF

## catalogo.json — Estrutura

```json
{
  "bife-de-novilho": { "preco_kg": 0, "preco_un": 0, "ativo": true },
  "vazia-de-novilho": { "preco_kg": 0, "preco_un": 0, "ativo": true }
}
```

- `preco_kg` e `preco_un`: valores em EUR. 0 = "Preco sob consulta"
- `ativo`: reservado para futuro (ocultar produto sem apagar)
- Campos futuros (nome, img, cat) podem ser adicionados sem quebrar a estrutura

## Exibicao de precos no catalogo de encomendas

- Preco aparece abaixo do nome do produto no card
- Formato: "5.99 EUR/kg" ou "2.50 EUR/un" ou ambos para dual
- Se preco = 0: mostra "Preco sob consulta"
- Se catalogo.json falhar ao carregar: todos os produtos mostram "Preco sob consulta" (graceful degradation)

## api.php — Endpoints

| Metodo | Endpoint | Descricao |
|---|---|---|
| POST | `api.php?action=login` | Autentica com password, inicia sessao |
| GET | `api.php?action=precos` | Retorna catalogo.json (publico, sem auth) — usado pelo admin para popular formulario |
| POST | `api.php?action=guardar` | Grava precos (requer sessao autenticada) |
| POST | `api.php?action=logout` | Destroi sessao |

## Alteracoes ao catalogo de produtos

### Novos produtos

| Produto | Slug | Categoria | Subcat | Unidade |
|---|---|---|---|---|
| Panados de Frango | `panados-de-frango` | aves | frango-preparados | un |
| Folhados de Frango | `folhados-de-frango` | aves | frango-preparados | un |
| Lombo Recheado c/ Farinheira/Chourico/Queijo e Bacon | `lombo-recheado` | porco | porco-preparados | un |
| Lombo de Novilho | `lombo-de-novilho` | novilho | — | kg |
| Escalopes de Novilho | `escalopes-de-novilho` | novilho | — | kg |
| Strogonoff de Novilho | `strogonoff-de-novilho` | novilho | — | kg |
| Strogonoff de Frango | `strogonoff-de-frango` | aves | frango | kg |
| Strogonoff de Porco | `strogonoff-de-porco` | porco | — | kg |
| Strogonoff de Peru | `strogonoff-de-peru` | aves | peru | kg |
| Tiras de Entrecosto | `tiras-de-entrecosto` | porco | — | dual |
| Entrecosto a Italiana | `entrecosto-a-italiana` | porco | — | kg |
| Costoleta do Lombo | `costoleta-do-lombo` | porco | — | dual |

### Correcoes de unidades

| Produto | De | Para |
|---|---|---|
| Entremeada de Novilho | kg | dual (kg + un) |
| Lombinho de Porco | kg | dual (kg + un) |

### Strogonoff — Nota

Os strogonoffs sao adicionados nas suas categorias respetivas (novilho, frango, porco, peru) e nao como preparados, pois sao vendidos ao kg como carne cortada.

## Seguranca

- Password armazenada como hash bcrypt no PHP (nunca em texto limpo)
- Sessao PHP com cookie httpOnly
- CSRF protection no formulario de guardar
- Protecao brute-force: bloqueio de login apos 5 tentativas falhadas em 15 minutos (contador em ficheiro)
- catalogo.json e legivel publicamente (so contem precos, nao ha dados sensiveis)
- admin.html e acessivel publicamente mas requer autenticacao para qualquer acao
- Sessao com timeout de 2 horas (para o cliente ter tempo de preencher precos)

## Backup e validacao

- Antes de cada escrita, `api.php` copia `catalogo.json` para `catalogo.backup.json` (rollback manual se necessario)
- Validacao no endpoint `guardar`: precos devem ser numericos >= 0, apenas slugs conhecidos sao aceites
- Se payload invalido, retorna erro 400 sem alterar o ficheiro

## Deploy — Notas

- `catalogo.json` precisa de permissoes de escrita pelo PHP (644 ou 666 em shared hosting)
- `catalogo.backup.json` e criado automaticamente pelo PHP
- O ficheiro `login_attempts.json` (brute-force counter) precisa igualmente de permissoes de escrita

## Fora de escopo (futuro)

- Gestao de produtos (adicionar/remover/editar nome/foto)
- Upload de imagens
- Edicao de categorias
- Multiplos utilizadores / niveis de permissao
