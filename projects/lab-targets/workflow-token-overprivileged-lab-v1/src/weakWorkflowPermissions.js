/**
 * Laboratório — mapa de permissions de workflow CI demasiado permissivo.
 * Não usar em produção. Ver desafio cicd-security-01.
 *
 * @returns {Record<string, string>}
 */
function unsafeDefaultWorkflowPermissions() {
  return {
    contents: "write",
    packages: "write",
    actions: "write",
    id_token: "write",
  };
}

module.exports = { unsafeDefaultWorkflowPermissions };
