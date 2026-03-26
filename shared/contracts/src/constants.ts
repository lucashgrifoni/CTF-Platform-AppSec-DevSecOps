/** Contrato serializável — incrementar apenas com migração documentada. */
export const CONTRACT_SCHEMA_VERSION = 1 as const;

export type ContractSchemaVersion = typeof CONTRACT_SCHEMA_VERSION;
