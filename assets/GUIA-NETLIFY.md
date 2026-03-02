# Guia de Deploy no Netlify — Sem Gastar Build Minutes

> Guia reutilizável para qualquer projeto estático (HTML/CSS/JS).
> Conta: pmmestanislau@gmail.com | Team: BlueWavePixel | Slug: `pmmestanislau`

---

## Conceito Importante

O Netlify tem **dois tipos de deploy**:

| Tipo | Build Minutes | Como funciona |
|------|:---:|---|
| **Deploy automático (Git)** | Gasta | Liga o repo ao Netlify, faz build a cada push |
| **Deploy manual (CLI)** | Não gasta | Upload direto dos ficheiros, sem build |

**O deploy manual é gratuito.** Só gasta bandwidth (100 GB/mês no plano free — mais que suficiente).

---

## Setup Inicial (uma vez por projeto)

### 1. Verificar autenticação

```bash
npx netlify-cli status
```

Se não estiver autenticado:
```bash
npx netlify-cli login
```
Abre o browser para fazer login. Depois disso, fica guardado para sempre.

### 2. Criar o site no Netlify

```bash
npx netlify-cli sites:create --name NOME-DO-SITE --account-slug pmmestanislau
```

**Exemplo:**
```bash
npx netlify-cli sites:create --name talho-os-placidos --account-slug pmmestanislau
```

Isto cria:
- URL: `https://NOME-DO-SITE.netlify.app`
- Ficheiro `.netlify/state.json` na pasta do projeto (liga a pasta ao site)
- Painel admin: `https://app.netlify.com/projects/NOME-DO-SITE`

> **Nota:** O `--account-slug pmmestanislau` evita que o CLI pergunte o team interativamente.

### 3. Adicionar `.netlify` ao `.gitignore`

```bash
echo ".netlify" >> .gitignore
```

O ficheiro `.netlify/state.json` contém o ID do site e não precisa de ir para o Git.

---

## Deploy do Dia-a-Dia

### Deploy draft (preview — recomendado para mostrar ao cliente)

```bash
npx netlify-cli deploy --dir=PASTA-DO-SITE
```

**Exemplo:**
```bash
npx netlify-cli deploy --dir=website
```

Resultado:
- Cria um URL único de preview: `https://DEPLOY-ID--NOME-DO-SITE.netlify.app`
- Não afeta o URL de produção
- Não gasta build minutes
- Perfeito para mostrar ao cliente antes de aprovar

### Deploy de produção

```bash
npx netlify-cli deploy --dir=PASTA-DO-SITE --prod
```

**Exemplo:**
```bash
npx netlify-cli deploy --dir=website --prod
```

Resultado:
- Publica no URL definitivo: `https://NOME-DO-SITE.netlify.app`
- Também não gasta build minutes (é upload manual)

---

## Resumo Rápido para Novos Projetos

```bash
# 1. Criar site (uma vez)
npx netlify-cli sites:create --name MEU-PROJETO --account-slug pmmestanislau

# 2. Adicionar .netlify ao .gitignore
echo ".netlify" >> .gitignore

# 3. Deploy draft (preview para mostrar ao cliente)
npx netlify-cli deploy --dir=PASTA

# 4. Deploy produção (quando aprovado)
npx netlify-cli deploy --dir=PASTA --prod
```

---

## Domínio Personalizado (Opcional)

Se quiseres usar um domínio próprio (ex: `talhoosplacidos.pt`):

1. Ir ao painel Netlify > Domain Management
2. Adicionar o domínio personalizado
3. Atualizar os DNS do domínio para apontar para o Netlify
4. O Netlify gera certificado SSL (HTTPS) automaticamente

---

## Plano Gratuito — Limites

| Recurso | Limite | Notas |
|---------|--------|-------|
| Bandwidth | 100 GB/mês | Mais que suficiente para sites de cliente |
| Build minutes | 300 min/mês | **Deploy manual não conta!** |
| Sites | Ilimitados | Podes ter quantos projetos quiseres |
| Deploy previews | Ilimitados | Cada `deploy` cria um URL único |
| HTTPS/SSL | Incluído | Certificado automático |
| CDN global | Incluído | Site rápido em todo o mundo |

---

## Troubleshooting

**"This folder isn't linked to a project yet"**
→ Correr `npx netlify-cli link` e escolher o site, ou criar um novo com `sites:create`

**CLI pede input interativo (setas)**
→ Usar sempre os flags `--name` e `--account-slug` para evitar prompts interativos

**"command not found: netlify"**
→ Usar `npx netlify-cli` em vez de `netlify` (não precisa de instalar globalmente)
