# Infrastructure (`platform/core/src/infrastructure`)

Adaptadores de IO e utilitários de baixo nível:

- **`repo/`**: localização do repositório e dados versionados (`projects/`).
- **`state/`**: caminhos do estado do participante e escrita JSON atômica.
- **`fileUtils/`**: cópia recursiva de starters.
- **`crypto/`**: hash determinístico para evidence e integridade.

Nenhuma regra de **pontuação** ou **validação de negócio** deve ser adicionada aqui — apenas persistência e integração mecânica.
