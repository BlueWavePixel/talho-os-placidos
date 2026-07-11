# Aviso de Férias · Agosto 2026 — Os Plácidos

**Confirmado pelo Vitor (11/07/2026):** último dia de trabalho sábado, 8 de agosto. Reabre terça, 25 de agosto. Encerrado de domingo, 9 a segunda, 24 de agosto (inclusive).

---

## Site (já feito)

Banner reaproveitado em `site/js/closure-banner.js` (mesmo mecanismo do encerramento de Abril/Maio):
- **1-8 agosto:** barra + caixa na homepage a avisar do fecho e a incentivar encomenda antecipada.
- **9-24 agosto:** barra + caixa a dizer "de férias, reabrimos dia 25".
- **A partir de 25 agosto:** desaparece sozinho.

Commit `ed2d976`, já no GitHub. Falta o deploy FTP para produção.

---

## Redes sociais

### Post de aviso (Instagram)

**Publicar:** 1-2 de agosto (substitui ou antecede o post "Agosto chegou" já agendado nesse dia)

**Hook:** Vamos parar para descansar, mas voltamos com tudo.

**Copy:** O Talho Os Plácidos vai fazer uma pausa de Verão. O nosso último dia de trabalho é sábado, 8 de agosto, e reabrimos terça-feira, 25 de agosto. Precisas de carne para esses dias? Faz a tua encomenda antes da pausa. Boas férias para todos, vemo-nos no regresso!

**Hashtags:** #OsPlacidos #TalhoOsPlacidos #Ferias #Azeitao #BrejosDeAzeitao #TalhoTradicional #MercadoDeBrejos

**CTA:** Encomenda antes da pausa: 939 372 440

### Post de aviso (Facebook, cross-post adaptado)

**Copy:** O Talho Os Plácidos vai fazer uma pausa de Verão. O nosso último dia de trabalho antes das férias é sábado, dia 8 de agosto, e reabrimos terça-feira, dia 25 de agosto. Se precisas de carne para esses dias, aproveita para fazer a tua encomenda antes da pausa, pelo WhatsApp 939 372 440. Um Talho do Futuro... com a tradição do passado, mas também com direito a descanso! Boas férias para todos, vemo-nos no regresso, no Mercado de Brejos de Azeitão.

**CTA:** Encomenda antes da pausa · 939 372 440

### Story · véspera do fecho (sábado, 8 de agosto)

"Hoje é o nosso último dia antes das férias. Obrigado por este Verão! Vemo-nos dia 25 de agosto." — sticker WhatsApp + coração

### Story · dia da reabertura (terça, 25 de agosto)

"Estamos de volta! Balcão cheio e a grelha à espera. Bem-vindos de volta ao Mercado de Brejos!" — sticker localização

---

## Conflito com o calendário de conteúdo já gerado

O plano `content-plan/2026-08.md` (gerado 27/06, imagens produzidas 30/06) assumia por defeito **mês aberto**, com o feriado da Assunção (15/08) como ponto alto. Com o fecho de 9-24/08 confirmado, os seguintes posts caem dentro das férias e já não fazem sentido:

| Data | Rede | Peça | Tema |
|---|---|---|---|
| 12/08 | IG | Post + Story | "A caminho do feriado: encomenda já" |
| 14/08 | IG | Story | "Última chamada feriado" |
| 15/08 | IG | Post + Reel + Story | Feriado da Assunção (loja aberta) |
| 19/08 | IG | Post + Story | "O Vitor não tira férias da tradição" (irónico agora) |
| 21/08 | IG | Story | "Sexta, dia de encomendar" |
| 22/08 | IG | Post + Reel + Story | Hambúrgueres de fim de Verão |
| 12/08 | FB | Post | Feriado da Assunção |
| 19/08 | FB | Post | "Quem não tira férias da tradição" |
| 15/08 | FB | Reel + Story | Feriado da Assunção |
| 22/08 | FB | Story | Fresco do dia |

11 peças com imagens já geradas (`content-plan/2026-08/images/`) que precisam de ser retiradas do calendário ou substituídas pelos avisos de férias acima. Os posts de 01, 05, 08, 26 e 29 de agosto continuam válidos (fora do período de fecho).
