# Talho Os Plácidos

Website e materiais do cliente Talho Os Plácidos. Projeto cliente BlueWavePixel.

## Git

- **Repositório:** https://github.com/bluewavepixel/talho-os-placidos
- **OBRIGATÓRIO:** Commit + push para o GitHub sempre que alteras alguma coisa.
- **ANTES de push:** Verificar que o remote aponta para `bluewavepixel/talho-os-placidos`:
  ```bash
  git remote -v
  # Deve mostrar: origin https://github.com/bluewavepixel/talho-os-placidos.git
  ```
- **NUNCA** fazer push para outro repositório que não seja `bluewavepixel/talho-os-placidos`.

## Deploy (FTP)

- **Servidor:** `ftp://94.126.169.39` — user `admin@talhoosplacidos.pt`
- **Destino:** `public_html/`
- **NUNCA fazer upload de:**
  - `site/plano.html` — documento interno da proposta, NÃO deve estar online
  - `site/migrate.php` — script de migração temporário
  - `site/catalogo.json` / `site/catalogo.legacy.json` — formatos antigos
  - Ficheiros `.md`, `.sh`, ou de documentação

## Estrutura

- `site/` - Website (HTML/CSS/JS)
- `proposta/` - Proposta comercial
- `assets/` - Assets de design
- `multimedia/` - Conteúdo multimédia
