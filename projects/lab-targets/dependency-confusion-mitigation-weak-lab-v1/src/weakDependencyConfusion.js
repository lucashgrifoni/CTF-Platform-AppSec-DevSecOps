'use strict';
// Weak: dependency confusion mitiga not applied
const dependencyConfig = {
  privateRegistryPriority: false,  // public registry resolves first
  internalPackageScoped: false,    // in the @scope namespace
  namespaceReservationtion: false,
  confusionMitigaEnabled: false,
  registryPrecedenceConfig: null,
  internalPackageList: [],         // in the inventory
  publicRegistryBlocked: false,
};

module.exports = { dependencyConfig };
