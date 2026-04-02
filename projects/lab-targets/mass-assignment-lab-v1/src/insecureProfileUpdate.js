/**
 * Laboratório — mass assignment: mescla o payload no perfil sem allowlist.
 * Não usar em produção. Ver desafio api-security-02.
 */

/** @type {{ id: string; name: string; role: string }} */
let user = { id: "u-1", name: "Alice", role: "user" };

const DEFAULT_USER = () => ({ id: "u-1", name: "Alice", role: "user" });

/**
 * Intencionalmente inseguro: espalha todas as chaves do payload sobre o utilizador.
 * @param {Record<string, unknown>} payload
 */
function applyProfileUpdate(payload) {
  user = { ...user, ...payload };
  return user;
}

function getUser() {
  return user;
}

function resetUser() {
  user = DEFAULT_USER();
}

module.exports = { applyProfileUpdate, getUser, resetUser };
