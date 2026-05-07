/** Serializable contract — only bump with a documented migration. */
export const CONTRACT_SCHEMA_VERSION = 1 as const;

export type ContractSchemaVersion = typeof CONTRACT_SCHEMA_VERSION;
