# missing-security-headers-lab-v1

Exemplo mínimo de **hardening fraco a nível de cabeçalhos**: o mapa devolvido **não** inclui políticas comuns (HSTS, CSP, controlo de framing, anti–MIME-sniffing, etc.), reflectindo um baseline negligenciado.

Este módulo **não** aplica cabeçalhos a pedidos reais; apenas expõe o objecto para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`web-monolith-10`](../../challenges/web-monolith-10/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/weakSecurityHeaders.js` — padrão intencionalmente fraco para discussão em laboratório.
