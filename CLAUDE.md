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

## Segurança · auditoria de 19/08/2026

Score 13/20, o segundo pior do portefólio à data. Remediado a 19-20/08. Detalhe completo
em https://relatorios.bluewavepixel.pt/bwp-seguranca/2026-08-832a9dc4351dbd02/

### RESOLVIDO 28/10/2026 · PHP 8.4.27 (PHP2Shell)
A dominios.pt mudou para 8.4.27 (ticket #270460). Smoke e catálogo JSON OK em 8.4. Histórico abaixo.
Admin testado pelo Pedro em 8.4: OK. **A regra «só Cloudflare» do `.htaccess` fica PERMANENTE** (origem directa
leva 403); se o Cloudflare mudar as gamas de IPs, actualizar o bloco ou o site cai.

### (histórico) PHP 7.1.33 → 8.4/8.5 (PHP2Shell, 22/10/2026)
Vulnerável à PHP2Shell (CVE-2026-109618/109619, RCE sem auth). Ver o aviso no topo do plano.
Desde 22/10 a versão já não se muda no cPanel: é a dominios.pt que a actualiza (aviso na área de cliente).
Ticket enviado 26/10, sem resposta a 28/10. **Mitigação LIVE 28/10:** o `.htaccess` só aceita pedidos
dos IPs do Cloudflare (origem directa leva 403). Retirar esse bloco quando o PHP estiver corrigido.
FTPS: ligar a `webdomain02.dnscpanel.com` (o certificado não cobre o IP de `TALHO_FTP_HOST`).
Plano em `docs/migracao-php8.md`, com a compatibilidade **já verificada** (`php -l` passa em
8.3, zero padrões removidos, extensões gd/json/mbstring/password todas standard). É só um
dropdown no **MultiPHP Manager do cPanel**, não precisa de ticket ao suporte. Só o Pedro
pode fazer. O 7.1 está em fim de vida desde 2019, sem patches de segurança.

### PENDENTE · email do cliente
O email de contacto do Vítor no admin é um Hotmail que reencaminha para Gmail, e o
reencaminhamento devolve `550-5.7.26` no destino. **Não é falha de SPF nossa**: o próprio
bounce mostra `spf=pass, dkim=pass, dmarc=pass` para a BWP. Actualizar para o Gmail directo.
Ver [[reference_email_bounces_reencaminhamento]] na memória.

### NÃO REGREDIR
- **As 3 credenciais são distintas desde 20/08** e têm de continuar a ser: FTP,
  admin `vitorplacido` e admin `pestanislau`. Antes de 20/08 a password do FTP era
  byte a byte a mesma do login admin **e** estava em 57 blobs no histórico do git.
  Todas em `~/.config/bwp/secrets.env`, actualizadas só via `~/scripts/bwp-secret-set.sh`.
- **Histórico limpo com `git filter-repo`** (force push feito pelo Pedro a 19/08). Backup
  do estado anterior em `~/backups-git/talho-os-placidos-pre-filterrepo.git`. Não fazer
  revert nem repor esse backup no remote.
- **`admin.html` e `api.php` levam `X-Robots-Tag: noindex` pelo `.htaccess`** (bloco
  `<FilesMatch>`). O `robots.txt` **não pode** voltar a ter `Disallow` para esses caminhos:
  o Disallow impede o crawler de chegar a ler o noindex, e o efeito é o contrário do
  pretendido. Regra igual à do site da BWP.
- Fora do upload por FTP: `plano.html`, `migrate.php`, `catalogo*.json`, `.md`, `.sh`
  (lista acima). Verificado em produção: `/data/` e `/plano.html` dão 403.
- `deploy.js` precisa de `basic-ftp` no `package.json`. Um `npm install X --save` isolado
  já apagou essa dependência uma vez e partiu o deploy em silêncio.
