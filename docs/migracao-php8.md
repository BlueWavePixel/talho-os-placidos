# Migração de PHP 7.1 para 8.x · Talho Os Plácidos

Aberto a 19/08/2026 pela auditoria de segurança. **EXECUTADO 28/10/2026 pela dominios.pt: PHP 8.4.27** (ticket #270460).

> **PHP2Shell (CVE-2026-109618/109619), divulgada a 21/10/2026:** RCE sem autenticação,
> CVSS 9.2, explorada desde 17/10. Afecta PHP 5.4 até 8.5.11. O 7.1.33 deste alojamento
> está exposto e não vai ter correcção. Versões corrigidas: **8.5.12, 8.4.27, 8.3.36, 8.2.35**.
> Escolher **8.4 ou 8.5** no passo 3 e confirmar pela origem que a versão instalada é igual
> ou superior à corrigida (ver smoke test). O Cloudflare à frente não protege: a origem
> `94.126.169.39` responde directamente.
>
> **Actualização 22/10:** a dominios.pt desactivou o MultiPHP Manager no cPanel ("No versions
> of PHP are installed") e anunciou na área de cliente que actualiza ela própria todos os
> serviços geridos para 8.2.35, 8.3.36, 8.4.27 ou 8.5.12. Os passos 1 a 4 abaixo deixam de se
> aplicar: é esperar pela mudança e correr o smoke test. Ticket só se demorar.

## Porquê

O servidor corre **PHP 7.1.33**, anunciado no header `x-powered-by`. O 7.1 saiu de
suporte de segurança em **1 de Dezembro de 2019**: são quase sete anos sem patches.
Qualquer vulnerabilidade encontrada no interpretador desde então continua por corrigir
neste alojamento, e o site tem um `api.php` com login, sessões e escrita em ficheiros.

## Verificação de compatibilidade já feita (19/08/2026)

| Verificação | Resultado |
|---|---|
| `php -l` em todos os `.php` com PHP 8.3 | 2 ficheiros, 0 erros de sintaxe |
| `each()`, `create_function`, `ereg`, `split`, `mysql_*` | nenhum |
| `money_format`, `get_magic_quotes`, `FILTER_SANITIZE_STRING` | nenhum |
| Acesso a string com chavetas `$s{0}` (removido no 8.0) | nenhum |
| `utf8_encode` / `utf8_decode` / `strftime` (deprecados 8.2) | nenhum |
| Extensões necessárias | `gd`, `json`, `mbstring` e `password_*` do core |

Conclusão: **não há bloqueio conhecido**. Todas as extensões são standard em cPanel.

## Como fazer (no painel, sem pedir ao suporte)

O alojamento é cPanel (`webdomain02.dnscpanel.com`, painel em `:2083`), por isso a
versão muda-se sozinho:

1. Entrar no cPanel do domínio.
2. **Software → MultiPHP Manager**.
3. Selecionar `talhoosplacidos.pt` e escolher **PHP 8.2** (ou 8.3 se disponível).
   Não saltar directamente para a mais recente sem testar; o 8.2 é o compromisso seguro.
4. Aplicar.
5. Em **MultiPHP INI Editor**, pôr `expose_php = Off` para deixar de anunciar a versão
   no header `x-powered-by`.

## Smoke test imediatamente a seguir

```bash
# versão real na origem (o Cloudflare esconde o header); antes do expose_php = Off
curl -skI --resolve www.talhoosplacidos.pt:443:94.126.169.39 https://www.talhoosplacidos.pt/api.php | grep -i x-powered-by
curl -sI https://talhoosplacidos.pt/api.php | grep -i x-powered-by   # não deve aparecer
curl -s -o /dev/null -w '%{http_code}\n' https://talhoosplacidos.pt/          # 200
curl -s -o /dev/null -w '%{http_code}\n' https://talhoosplacidos.pt/api.php   # 400 (falta action)
curl -s -o /dev/null -w '%{http_code}\n' https://talhoosplacidos.pt/encomendas.html  # 200
```

Depois, no browser: entrar no admin, abrir a lista de produtos, gravar uma alteração
pequena e confirmar que persiste. É o caminho que usa sessões, bcrypt, CSRF e escrita
em JSON de uma vez.

## Rollback

O MultiPHP Manager reverte para 7.1 em segundos, na mesma página. Nenhum ficheiro do
site é alterado pela mudança de versão, por isso não há nada para repor.

## Nota

O `api.php` valida o login com `password_verify` e bcrypt, e o CSRF com `hash_equals`.
Ambos existem desde o PHP 5.5/5.6, não mudam de comportamento no 8.x.
