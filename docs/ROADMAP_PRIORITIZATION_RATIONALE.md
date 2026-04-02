# Roadmap Prioritization Rationale

**Estado (2026-03-30):** racional abaixo mantém-se válido como registo; o backlog PA aplicado foi concluído — ver [`PA021_FOCUSED_REAUDIT_POST_WAVE2.md`](./PA021_FOCUSED_REAUDIT_POST_WAVE2.md).

## 1. How priority was assigned
- **P0**: ambiguidade estrutural/documental com alto impacto em decisões de engenharia imediatas.
- **P1**: redução de risco técnico relevante para próximo ciclo, com escopo executável.
- **P2**: melhorias importantes, porém dependentes de decisões já estabilizadas.
- **P3**: QoL e ganho incremental sem bloqueio arquitetural.

## 2. Why “do now” vs “schedule later”
- **Do now** quando:
  - reduz risco estrutural imediato;
  - desbloqueia várias trilhas;
  - cabe em slice XS/S com verificação clara.
- **Schedule later** quando:
  - depende de discovery/hardening prévio;
  - escopo é M/L sem benefício de curto prazo proporcional;
  - mistura vários eixos de risco (evitado por disciplina de change control).

## 3. Priority bucket rationale
- **P0**
  - `PA-000`: semântica documental consistente evita decisões erradas no início do ciclo.
  - `PA-001`: sem definição de source-of-truth, qualquer evolução de leaderboard pode introduzir drift.
- **P1**
  - `PA-003/PA-004/PA-005`: modularização de UI reduz hotspot real sem rewrite.
  - `PA-006/PA-007/PA-008`: typing nas fronteiras reduz regressão silenciosa em CLI/workshop.
  - `PA-009/PA-010/PA-011`: execução dinâmica é área de hardening com risco operacional.
- **P2**
  - `PA-012/PA-014/PA-015/PA-017`: valor alto, mas melhor após estabilizar decisões P0/P1.
- **P3**
  - `PA-018/PA-019`: benefícios reais, porém não críticos para risco estrutural imediato.

## 4. Tradeoffs made
- Optou-se por **não** priorizar reescrita de frontend: risco alto, baixo controle incremental.
- Optou-se por discovery antes de hardening profundo em plugin/validator para evitar soluções especulativas.
- Optou-se por separar docs de estrutura e QoL para manter rastreabilidade e rollback simples.
- Optou-se por postergar automações de guardrail (`PA-017`) até estabilização da decisão arquitetural de leaderboard.

## 5. Why controlled evolution is better than broad rewrite here
- Estado atual já é funcional e verificável; rewrite amplo aumentaria risco de regressão sem evidência de necessidade.
- Há dívida residual localizada, tratável por fatias pequenas com critério de aceitação objetivo.
- Histórico recente de remediação bem-sucedida prova que abordagem incremental funciona neste repositório.
- Governança por waves + dependências mantém arquitetura íntegra enquanto melhora capacidade de evolução.
