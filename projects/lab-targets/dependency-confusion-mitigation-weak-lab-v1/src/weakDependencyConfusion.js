'use strict';
// Weak: dependency confusion mitiga not applied
const dependencyConfig = {
  privateRegistryPriority: false,  // public registry resolves first
  internalPackageScoped: false,    // no @scope namespace
  namespaceReservation: false,
  confusionMitigaEnabled: false,
  registryPrecedenceConfig: null,
  internalPackageList: [],         // no inventory
  publicRegistryBlocked: false,
};

module.exports = { dependencyConfig };
