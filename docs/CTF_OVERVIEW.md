# Visão geral do CTF (defensivo)

## Propósito

Laboratório **local** para treino em **AppSec** e **DevSecOps** com foco em:

- Ler código, configs e pipelines
- Encontrar falhas **intencionais** no contexto do lab
- Recolher evidência, explicar causa raiz e remediação
- Validar correcções com verificações automatizadas **no próprio PC**

## O que este CTF **não** é

- Não é plataforma de ataque a alvos reais.
- Não fornece infra-estrutura, credenciais ou instruções para uso ilícito.
- Não depende de serviços em nuvem para o fluxo principal.

## Componentes principais

| Componente | Função |
|------------|--------|
| **Catálogo** | `projects/catalog/master-challenge-matrix.json` lista projetos e desafios. |
| **Pacotes de desafio** | Em `projects/challenges/<id>/`: starter, validador, documentação. |
| **CLI** | Operações completas: bootstrap, perfil, start, validate, submit (conforme implementado). |
| **UI** | Navegação e acções que espelham a camada de aplicação, só em **localhost**. |
| **Validação** | Relatórios tipados consumidos pelo **scoring** sem duplicar lógica. |

## Progresso e pontuação

O estado do participante ficheiros JSON sob o diretório de runtime (por defeito `~/.appsec-ctf`). Detalhes: [PLAYER_GUIDE.md](./PLAYER_GUIDE.md) e [SCORING_MODEL.md](./SCORING_MODEL.md).

## Escala planeada

A visão de produto inclui múltiplos projetos e dezenas de desafios; o **código atual** contém um subconjunto mínimo. A matriz de planeamento está em [MASTER_VULNERABILITY_MATRIX.md](./MASTER_VULNERABILITY_MATRIX.md).
