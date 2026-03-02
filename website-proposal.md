# Proposta de Website: Os Placidos - Talho e Charcutaria

**Preparado por:** BlueWavePixel -- Pedro Estanislau
**Data:** 2026-02-24

---

## 1. Estado Atual

### O Que Ja Existe

Ao contrario da maioria dos clientes que comecam sem website, Os Placidos ja tem um **conceito de website completo construido pela BlueWavePixel**. O website e um site single-page responsivo alojado em talho-os-placidos.netlify.app, desenhado com a identidade da marca (preto, vermelho, branco), otimizado para mobile, e incluindo todas as seccoes essenciais. O conceito foi construido durante a Sessao 1 e esta **pendente de aprovacao do cliente** para publicar.

### O Que o Conceito Inclui

| Seccao | Conteudo | Status |
|---|---|---|
| **Hero** | Logotipo, tagline ("O Talho do Futuro..."), imagem de fundo, CTA WhatsApp | Construido |
| **Sobre Nos** | Historia, valores, o que os diferencia | Construido |
| **Produtos** | Carnes frescas, charcutaria, especialidades com fotos | Construido |
| **Localizacao e Horario** | Mapa Google Maps incorporado, morada completa, horario de funcionamento | Construido |
| **Contactos** | Telefone, WhatsApp, links Instagram, Facebook | Construido |

### Detalhes Tecnicos do Conceito Existente

| Funcionalidade | Detalhes |
|---|---|
| **Tipo** | Single-page (uma pagina com scroll) |
| **Stack** | HTML/CSS/JS (sem frameworks, sem ferramentas de build) |
| **Fontes** | Playfair Display (titulos) + Inter (corpo) |
| **Responsivo** | Design mobile-first (breakpoints: 992px, 768px, 400px) |
| **WhatsApp** | Botao flutuante com mensagem pre-preenchida (wa.me/351939372440) |
| **Mapas** | Google Maps incorporado (Mercado de Brejos de Azeitao) |
| **Links sociais** | Instagram + Facebook ligados |
| **SEO** | Meta tags e Open Graph configurados |
| **Imagens** | Otimizadas de 206 MB para 4.1 MB (98% de reducao via Pillow) |
| **Alojamento** | Netlify (gratis, deploy manual) |
| **URL de preview** | talho-os-placidos.netlify.app |
| **URL de producao** | https://talho-os-placidos.netlify.app (quando aprovado) |

---

## 2. Melhorias Recomendadas

### 2.1 Imediato -- Antes do Lancamento

| # | Melhoria | Prioridade | Notas |
|---|---|---|---|
| 1 | **Revisao e aprovacao pelo cliente** do conceito atual | **CRITICO** | Agendar reuniao para rever em tablet/portatil |
| 2 | **Revisao de conteudo** -- verificar todo o texto, horario e informacao de contacto | **ALTO** | Cliente deve confirmar a exatidao |
| 3 | **Publicar em producao** -- publicar no URL principal do Netlify | **ALTO** | Um comando: `npx netlify-cli deploy --dir=website --prod` |
| 4 | **Adicionar Google Analytics** -- codigo de tracking | **MEDIO** | Gratis, essencial para medir desempenho |
| 5 | **Submeter ao Google Search Console** | **MEDIO** | Iniciar processo de indexacao |

### 2.2 Curto Prazo -- Apos Lancamento

| # | Melhoria | Prioridade | Notas |
|---|---|---|---|
| 6 | **Registar dominio talhoosplacidos.pt** | **ALTO** | URL profissional em vez de netlify.app |
| 7 | **Ligar website no perfil Google Business** | **ALTO** | Gera trafego de pesquisas locais |
| 8 | **Adicionar dados estruturados (schema.org)** para negocio local | **MEDIO** | Melhora aparencia nos resultados de pesquisa |
| 9 | **Adicionar seccao de testemunhos de clientes** | **MEDIO** | Prova social no website |
| 10 | **Adicionar formulario de contacto simples** ou formulario de "Encomendas" | **MEDIO** | Alternativa ao WhatsApp para alguns clientes |

### 2.3 Medio Prazo -- Melhorias

| # | Melhoria | Prioridade | Notas |
|---|---|---|---|
| 11 | **Atualizacoes sazonais de pagina/banner** -- Pascoa, Natal, churrascos | **MEDIO** | Manter conteudo fresco e relevante |
| 12 | **Expansao da galeria de fotos** -- mais fotos de produtos e loja | **MEDIO** | Conteudo visual vende comida |
| 13 | **Seccao de blog ou novidades** -- receitas, dicas, menus sazonais | **BAIXO** | Beneficios SEO + engagement |
| 14 | **Suporte multi-idioma** -- Ingles para turistas | **BAIXO** | Azeitao atrai visitantes internacionais |

---

## 3. Estrategia SEO

### 3.1 Estado SEO Atual

O conceito de website ja inclui meta tags basicas e Open Graph, o que e uma boa base. Contudo, ainda nao esta indexado pelos motores de busca porque nao foi publicado em producao. Uma vez ativo, uma estrategia de SEO local focada pode rapidamente tornar Os Placidos visivel para pesquisas relevantes.

### 3.2 Palavras-Chave Alvo

**Palavras-chave primarias:**
- "talho Azeitao"
- "talho Brejos de Azeitao"
- "charcutaria Azeitao"
- "carne fresca Azeitao"
- "Os Placidos talho"
- "mercado Brejos de Azeitao talho"

**Palavras-chave secundarias:**
- "talho Setubal"
- "talho perto de mim" (intencao local)
- "charcutaria Setubal"
- "carne de qualidade Azeitao"
- "talho tradicional Azeitao"
- "encomendas carne Azeitao"

**Palavras-chave de cauda longa:**
- "onde comprar carne fresca em Azeitao"
- "melhor talho em Azeitao"
- "encomendas de carne para Natal Azeitao"
- "charcutaria artesanal Azeitao"

### 3.3 Acoes SEO

| # | Acao | Prazo | Impacto |
|---|---|---|---|
| 1 | Publicar website em producao | Semana 1 | Base essencial |
| 2 | Submeter sitemap ao Google Search Console | Semana 1 | Iniciar indexacao |
| 3 | Adicionar markup schema.org LocalBusiness | Semana 2 | Resultados de pesquisa enriquecidos |
| 4 | Otimizar title tags e meta descriptions | Semana 2 | Melhor taxa de clique |
| 5 | Registar dominio talhoosplacidos.pt | Mes 1 | URL profissional |
| 6 | Construir citacoes locais (diretorios) | Mes 1-2 | Autoridade local |
| 7 | Ligar website em todos os perfis sociais | Semana 1 | Backlinks + trafego |
| 8 | Link do website no Google Business Profile | Semana 1 | Trafego de referencia direto |

### 3.4 Resultados SEO Esperados

| Prazo | Resultado Esperado |
|---|---|
| Mes 1 | Website indexado pelo Google, a aparecer para pesquisas de marca como "Os Placidos talho" |
| Mes 3 | Top 10 para "talho Azeitao" e "talho Brejos de Azeitao" |
| Mes 6 | 100-300 visitantes organicos mensais, a aparecer para pesquisas locais mais amplas |
| Mes 12 | 300-600 visitantes mensais, autoridade local estabelecida para pesquisas de talho em Azeitao |

---

## 4. Plano de Lancamento

### Lancamento Passo a Passo

```
PRE-LANCAMENTO (Semana 0)          LANCAMENTO (Semana 1)
-------------------------------     --------------------------------
1. Agendar reuniao com cliente      5. Publicar em producao (Netlify)
2. Rever website em tablet          6. Ligar a partir do Google Business
3. Cliente aprova (ou pede          7. Ligar a partir da bio do Instagram
   alteracoes)                      8. Ligar a partir da pagina de Facebook
4. Fazer ajustes pedidos            9. Submeter ao Google Search Console
                                   10. Partilhar no status do WhatsApp

POS-LANCAMENTO (Semana 2-4)        OTIMIZACAO (Mes 2-3)
-------------------------------     --------------------------------
11. Monitorizar Google Analytics    15. Registar talhoosplacidos.pt
12. Verificar estado de indexacao   16. Adicionar markup schema.org
    no Google                       17. Adicionar seccao de testemunhos
13. Primeiro post nas redes         18. Atualizacao de conteudo sazonal
    sociais a anunciar o website    19. Rever analitica e otimizar
14. Pedir feedback aos clientes
```

---

## 5. Dominio e Alojamento

### Configuracao Atual

| Item | Status | Notas |
|---|---|---|
| **Alojamento** | Netlify (plano gratis) | Deploy manual, sem minutos de build necessarios |
| **URL** | talho-os-placidos.netlify.app | URL de producao (quando publicado) |
| **SSL/HTTPS** | Incluido pelo Netlify | Certificado automatico |
| **CDN** | Incluido pelo Netlify | Distribuicao global |

### Registo de Dominio Recomendado

| Opcao | Dominio | Custo | Notas |
|---|---|---|---|
| **Recomendado** | talhoosplacidos.pt | 15 EUR -- 25 EUR/ano | Dominio portugues, profissional, facil de lembrar |
| Alternativa | osplacidos.pt | 15 EUR -- 25 EUR/ano | Mais curto mas menos descritivo |
| Alternativa | talhoosplacidos.com | 10 EUR -- 15 EUR/ano | Internacional mas menos local |

> **Recomendacao:** Registar **talhoosplacidos.pt** -- e profissional, descreve claramente o negocio, e sinaliza um negocio local portugues. Apontar para o site Netlify usando as definicoes DNS.

---

## 6. Investimento

| Item | Intervalo de Preco |
|---|---|
| **Conceito de website (ja construido)** | **Ja concluido pela BlueWavePixel** |
| **Lancamento (publicar em producao)** | **Incluido** |
| Registo de dominio (talhoosplacidos.pt) -- anual | 15 EUR -- 25 EUR/ano |
| Alojamento (plano gratis Netlify) | Gratis |
| Certificado SSL (incluido pelo Netlify) | Gratis |
| Configuracao Google Analytics | Gratis |
| Configuracao Google Search Console | Gratis |
| Adicao de markup schema.org | **Incluido** |
| **Atualizacoes de conteudo sazonal** (2-3 por ano) | 50 EUR -- 100 EUR cada |
| **Adicao de seccao de testemunhos** | **Incluido** |
| **Adicao de formulario de contacto** | **Incluido** |
| **Futuro: configuracao de email de dominio** | 0 EUR -- 70 EUR/ano |
| | |
| **Total Ano 1** | **115 EUR -- 395 EUR** |
| **Total continuo (anual)** | **15 EUR -- 95 EUR/ano** |

> *Nota:* A maior poupanca vem do facto de o conceito de website ja ter sido **construido** pela BlueWavePixel durante a sessao inicial. O investimento acima cobre apenas o lancamento, dominio e melhorias futuras -- nao o trabalho de design e desenvolvimento que ja esta feito. Isto representa um valor significativo comparado com construir um website do zero (tipicamente 500 EUR -- 2,000 EUR para um negocio deste tipo).

---

## 7. Resultados Esperados

| Prazo | Resultado Esperado |
|---|---|
| Semana 1 | Website ativo e acessivel a clientes via link direto |
| Mes 1 | Website indexado pelo Google, a aparecer em pesquisas de marca |
| Mes 3 | Primeiros resultados para "talho Azeitao" e pesquisas locais relacionadas |
| Mes 6 | 100-300 visitantes mensais, contactos via WhatsApp a partir do website |
| Mes 12 | 300-600 visitantes mensais, estabelecido como a casa digital dos Os Placidos |

---

*<- Voltar ao [Plano de Acao](action-plan.md)*

**Investimento: 115 EUR -- 395 EUR (Ano 1)** -- significativamente reduzido porque o conceito de website ja esta construido
