'use strict';
// Weak: dependency confusion mitigation not applied
const dependencyConfig = {
  privateRegistryPriority: false,  // public registry resolves first
  internalPackageScoped: false,    // not published under an @scope namespace
  namespaceReservationtion: false,
  confusionMitigaEnabled: false,
  registryPrecedenceConfig: null,
  internalPackageList: [],         // no inventory of internal package names
  publicRegistryBlocked: false,
};

module.exports = { dependencyConfig };
