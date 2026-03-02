# Histórico de Alterações — Talho Os Plácidos

> Este ficheiro regista todas as alterações feitas ao projeto, por ordem cronológica.
> **Deve ser consultado no início de cada sessão e atualizado após cada tarefa.**

---

## 2026-02-24 — Sessão 1: Setup Inicial + Website + Plano

### 1. Configuração do Repositório Git
- Detetado que o remote apontava para o repositório errado (LockTop)
- Criado novo repositório GitHub: `pmmestanislau/Talho-Os-Placidos`
- Remote atualizado com `git remote set-url`
- Criado `CLAUDE.md` com instruções do projeto e dados do negócio

### 2. Recolha de Dados do Negócio
- Morada: Mercado de Brejos de Azeitão, R. Mário Viegas 1, 2925-656 São Lourenço
- Telefone/WhatsApp: 939 372 440
- Horário: Terça a Sábado, 07h–13h (encerra Domingo e Segunda)
- Tagline: "O Talho do Futuro... Com a tradição do passado!"
- Cores: Preto #1A1A1A, Vermelho #CC0000/#D4232A, Branco #FFFFFF

### 3. Auditoria Digital
- Pesquisa web por presença online existente
- Encontrados registos desatualizados no Portal Nacional, Racius (morada antiga: R. José Afonso)
- Identificadas 3 páginas de Facebook antigas que geram confusão
- Analisadas todas as imagens na pasta `/Multimedia` (logos, fotos, templates)

### 4. Criação do Website (`/website/`)
**Ficheiros criados:**
- `website/index.html` — Website single-page com 5 secções: Hero, Sobre Nós, Produtos, Localização/Horário, Contactos
- `website/css/style.css` — CSS responsivo com cores da marca, fontes Playfair Display + Inter
- `website/js/main.js` — Menu mobile, scroll navbar, active link, fade-in animations (IntersectionObserver)

**Funcionalidades:**
- Mobile-first responsivo (breakpoints: 992px, 768px, 400px)
- Botão flutuante WhatsApp com animação pulse
- Google Maps embebido (Mercado de Brejos de Azeitão)
- Links WhatsApp com mensagem pré-preenchida: `wa.me/351939372440?text=...`
- Links para Instagram (@talhoosplacidos) e Facebook (id=61580335174008)
- SEO meta tags e Open Graph

### 5. Organização e Otimização de Imagens
- Copiadas imagens de `/Multimedia` para `/website/assets/images/`
- **Otimização com Python Pillow** — total reduzido de 206 MB para 4.1 MB (98% redução)
- `hero-bg.png` (77 MB) convertido para `hero-bg.jpg` (713 KB)
- Referência atualizada no `style.css` de `hero-bg.png` para `hero-bg.jpg`

**Imagens no website:**
| Ficheiro | Uso | Tamanho |
|----------|-----|---------|
| `hero-bg.jpg` | Fundo da secção Hero | 713 KB |
| `logo-white-tagline.png` | Logo navbar/footer | 98 KB |
| `logo-black-tagline.png` | Logo versão escura | 77 KB |
| `logo-black.png` | Favicon | 57 KB |
| `foto-montra-aves.jpg` | Secção Produtos | ~120 KB |
| `foto-montra-carnes.jpg` | Secção Produtos | ~163 KB |
| `foto-montra-variedade.jpg` | Secção Produtos | ~140 KB |
| `foto-charcutaria.jpg` | Secção Produtos | ~130 KB |
| `foto-mercado.jpg` | Secção Localização | ~150 KB |
| `stock-carnes.jpg` | Secção Sobre | 789 KB |
| `stock-carnes-2.jpg` | Secção Sobre | 620 KB |
| `logo-whatsapp.png` | Botão WhatsApp | — |
| `template-reabertura.png` | Galeria plano | ~148 KB |
| `template-horario.png` | Galeria plano | ~120 KB |
| `template-frase.png` | Galeria plano | ~100 KB |
| `template-preview-horario.png` | Galeria plano | ~130 KB |
| `moldura-template.png` | Galeria plano | ~110 KB |
| `qr-instagram.png` | Galeria plano | ~80 KB |

### 6. Criação da Página de Plano (`/website/plano.html`)
- Página autónoma (CSS embebido) para apresentar ao dono do talho
- `<meta name="robots" content="noindex, nofollow">` para não ser indexada
- Header: "Proposta de Projeto Digital" — Pedro Estanislau, CEO & Founder, BlueWavePixel
- Navegação sticky com tabs para cada secção

**Secções do plano:**
1. **Situação Atual** — Galeria de 9 trabalhos já feitos + tabela de plataformas
2. **Plano de Ação** — 3 fases (Fundação, Crescimento, Expansão)
3. **Investimento** — 2 pacotes: Essencial (200€) / Completo (350-500€), com 50€ já pagos
4. **Cronograma** — Timeline visual
5. **Benefícios** — Grid com checkmarks
6. **Próximos Passos** — Lista numerada

**Funcionalidades:**
- Lightbox para ampliar imagens (com tecla Escape)
- Galeria com 9 thumbnails do trabalho já realizado
- Tabela de plataformas com badges de estado
- 3 páginas de Facebook antigas listadas com "Estratégia pendente"
- CTA: "Ver Conceito do Website" (não "Ver Website") + "Falar com a BlueWavePixel"
- Footer: BlueWavePixel branding + nota de confidencialidade

### 7. Decisões Estratégicas Aplicadas
- Website apresentado como **"conceito pendente aprovação"** (não como produto final)
- Apresentação como **CEO & Founder da BlueWavePixel** (empresa futura do Pedro)
- **Dois pacotes de preço** para dar opção ao cliente:
  - Essencial (200€): Setup digital completo (website + limpeza + diretórios)
  - Completo (350-500€): Inclui gestão mensal de redes sociais
- **50€ já pagos** pelo cliente (criação Instagram, Facebook, alterações Google)
- Restante a liquidar: Essencial 150€ / Completo 300-450€
- Páginas Facebook antigas: "A aguardar solução estratégica de Marketing" (não eliminar já)

### 8. Publicações Recentes Adicionadas ao Plano
- Nova subsecção **"Publicações Recentes"** no plano.html
- 9 posts da campanha de Natal 2025, otimizados com Pillow (max 800px, ~130-190 KB)

| Ficheiro | Conteúdo | Plataforma |
|----------|----------|------------|
| `post-natal-cover.jpg` | Menu de Natal 2025 — Capa vertical | Instagram Stories |
| `post-natal-cover-sq.jpg` | Menu de Natal 2025 — Capa quadrada | Instagram |
| `post-natal-recheadas-sq.jpg` | Carnes Recheadas — Menu (quadrado) | Instagram |
| `post-natal-frescas-sq.jpg` | Carnes Frescas — Menu (quadrado) | Instagram |
| `post-brand-logo.jpg` | Logo/Marca sobre fundo de carnes | Instagram & Facebook |
| `post-natal-encomendas.jpg` | Encomendas Natal — CTA WhatsApp | Facebook |
| `post-natal-recheadas-v.jpg` | Carnes Recheadas — Moldura Natal | Facebook |
| `post-natal-frescas-v.jpg` | Carnes Frescas — Moldura Natal | Facebook |
| `post-feliz-natal.jpg` | Feliz Natal — Boas Festas | Facebook |

### 9. Deploy no Netlify (Draft)
- Instalado e autenticado via `npx netlify-cli` (conta: pmmestanislau@gmail.com, team: BlueWavePixel)
- Criado site no Netlify: **talho-os-placidos**
- Deploy manual (draft) — **não gasta build minutes**
- Ficheiro `.netlify/state.json` criado automaticamente (liga pasta ao site)

**URLs:**
| Tipo | URL |
|------|-----|
| Admin Netlify | https://app.netlify.com/projects/talho-os-placidos |
| Produção | https://talho-os-placidos.netlify.app |
| Draft (preview) | https://699dc79c00bc3014c02d34a2--talho-os-placidos.netlify.app |

**Comandos usados:**
```bash
# Ver conta autenticada
npx netlify-cli status

# Criar site (uma só vez)
npx netlify-cli sites:create --name talho-os-placidos --account-slug pmmestanislau

# Deploy draft (preview URL temporário)
npx netlify-cli deploy --dir=website

# Deploy produção (quando aprovado pelo cliente)
npx netlify-cli deploy --dir=website --prod
```

### 10. Servidor Local (Redundância)
- Criado `servir-local.sh` — script bash que lança servidor Python na porta 8080
- Serve a pasta `website/` em `http://localhost:8080`
- Funciona como alternativa ao Netlify caso haja problemas de limites
- Testado: index.html e plano.html devolvem HTTP 200

**Como usar:**
```bash
./servir-local.sh
# Abre no browser: http://localhost:8080
# Plano: http://localhost:8080/plano.html
# Para parar: Ctrl+C
```

---

## Estrutura Atual do Projeto

```
Talho-Os-Plácidos/
├── CLAUDE.md                    # Instruções do projeto (ler sempre)
├── servir-local.sh              # Servidor local (redundância)
├── .gitignore                   # Exclui .netlify, Zone.Identifier, OS files
├── docs/
│   ├── HISTORICO.md             # Este ficheiro (changelog)
│   ├── RESUMO-PROJETO.md       # Resumo para partilha rápida (WhatsApp/Telegram)
│   ├── GUIA-NETLIFY.md         # Guia de deploy Netlify (reutilizável)
│   └── Plano-Projeto-OsPlacidos.md  # Plano em Markdown (versão inicial)
├── Multimedia/                  # Ficheiros originais (logos, fotos, templates, posts)
│   ├── Talho-OsPlácidos-*.png/pdf/psd  # Logos em vários formatos
│   ├── IMG_49*.JPG              # Fotos do talho (montra, mercado)
│   ├── *.jpg (IDs numéricos)    # Screenshots de posts Instagram/Facebook
│   └── ...                      # Templates, bases, stock images
└── website/
    ├── index.html               # Website principal (single-page)
    ├── plano.html               # Página de apresentação do plano ao cliente
    ├── css/
    │   └── style.css            # Estilos do website
    ├── js/
    │   └── main.js              # JavaScript do website
    └── assets/
        └── images/              # Imagens otimizadas para o website
            ├── hero-bg.jpg
            ├── logo-*.png
            ├── foto-*.jpg
            ├── stock-*.jpg
            ├── template-*.png
            ├── post-*.jpg       # Posts recentes (Natal 2025)
            └── ...
```

---

## Notas Técnicas

- **Stack:** HTML/CSS/JS puro (sem frameworks, sem build tools)
- **Fontes:** Google Fonts — Playfair Display (headings) + Inter (body)
- **Otimização de imagens:** Python Pillow (não há sudo para instalar ImageMagick)
- **Hosting:** Netlify (deploy manual, plano gratuito) — ver guia em `docs/GUIA-NETLIFY.md`
- **Site Netlify:** talho-os-placidos (ID: ea5aece5-cf97-4155-bea3-6b6fedc30867)
- **Domínio previsto:** talhoosplacidos.pt (a verificar disponibilidade)
- **Git:** Commit e push após cada tarefa (instrução no CLAUDE.md)
