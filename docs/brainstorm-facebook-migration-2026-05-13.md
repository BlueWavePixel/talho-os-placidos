# Brainstorm · Migração de Seguidores Facebook (2026-05-13)

> **Estado:** brainstorming pausado, retomar próxima sessão.
> **Cliente:** Talho Os Plácidos
> **Pedido inicial:** enviar mensagens aos seguidores de duas páginas Facebook (~600 e ~500) a indicar para seguir o "novo espaço".

## Contexto recolhido até agora

- Cliente tem **2 páginas Facebook**: uma com ~600 seguidores, outra com ~500.
- Pretende enviar mensagem a esses seguidores a redirecionar para um "novo espaço" (página/marca nova).
- Brainstorm interrompido pelo Pedro (reinício de PC). Falta clarificar o cenário.

## Constrangimento técnico crítico (Meta/Facebook)

**Não é possível** mandar DM em massa a seguidores de uma página por API oficial:

- **Regra das 24 horas** do Messenger Platform: a página só pode enviar mensagem a um utilizador que tenha iniciado conversa com a página nas últimas 24h.
- Fora das 24h, só com `message_tags` específicos (`CONFIRMED_EVENT_UPDATE`, `POST_PURCHASE_UPDATE`, `ACCOUNT_UPDATE`) que **não cobrem marketing/promoção**.
- "Seguidores" não dão consentimento explícito para DM, logo a Meta bloqueia esse caso de uso.

## Alternativas viáveis (a discutir na próxima sessão)

| # | Abordagem | Esforço | Risco | Alcance |
|---|---|---|---|---|
| A | Post fixado + boost pago na página antiga a apontar para a nova | Baixo | Nenhum | Limitado pelo algoritmo (10-30% orgânico, > com boost) |
| B | Mensagem só a quem já conversou com a página (caixa de entrada) | Baixo/médio | Nenhum | Reduzido (depende de quantas conversas existem) |
| C | Automação não-oficial via browser/Selenium em conta pessoal | Médio | **Alto** (ban da página + violação ToS Meta + RGPD) | Total mas insustentável |
| D | Reconstruir lista por outro canal (email, telemóvel, QR no balcão) e fazer comms via email/SMS | Médio | Baixo (com opt-in) | Depende do que conseguir recolher |
| E | Híbrido: A (post + boost) + B (DM a quem conversou) + D (recolha no balcão para futuro) | Médio | Baixo | Bom |

**Recomendação preliminar:** opção E. Combina o que é legal e eficaz sem expor o talho a ban da página.

## Perguntas em aberto para a próxima sessão

1. **Qual é o cenário?** Rebrand / página nova de negócio diferente / página antiga perdida / outro?
2. O cliente tem **acesso admin** às duas páginas?
3. As páginas têm **conversas ativas no Messenger** (gente que já mandou mensagem alguma vez)?
4. Existe **lista de contactos** alternativa (emails de clientes, telemóveis, base de dados do talho)?
5. Qual é o **prazo**? Há uma data de inauguração / abertura?
6. Há **orçamento para Meta Ads** (boost) ou tem de ser 100% orgânico?
7. Qual é o **nome/morada/contexto do novo espaço**? É outro talho? Mudança de localização?

## Observações legais (RGPD + Lei 46/2012)

- Qualquer comunicação eletrónica de marketing (email, SMS, DM) precisa de **opt-in prévio explícito** do destinatário.
- "Seguir uma página" **não constitui opt-in** para comunicações diretas.
- Lista de emails recolhida no balcão precisa de checkbox/declaração clara para usar em marketing.
- Documentar a base legal antes de enviar qualquer comunicação em massa.

## Próximos passos

1. Pedro responde às 7 perguntas acima.
2. Confirmar abordagem (provavelmente E).
3. Se sim → criar plano detalhado: copy do post, segmentação do boost, copy das DMs para quem já conversou, mecanismo de recolha no balcão, comms subsequente.
4. Implementar.
