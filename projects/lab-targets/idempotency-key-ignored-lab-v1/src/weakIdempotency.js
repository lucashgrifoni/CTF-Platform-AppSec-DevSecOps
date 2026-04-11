/**
 * Laboratório — nunca reconhece reenvio com a mesma chave de idempotência.
 * Não armazena chaves. Ver desafio api-security-07.
 *
 * @param {string | undefined} idempotencyKey cabeçalho ou campo (laboratório)
 * @returns {{ treatAsDuplicate: boolean; keySeen: boolean }}
 */
function classifyIdempotentRequest(idempotencyKey) {
  // Intencional: sem lookup em store; replay e double-submit executam o efeito outra vez.
  void idempotencyKey;
  return { treatAsDuplicate: false, keySeen: false };
}

module.exports = { classifyIdempotentRequest };
