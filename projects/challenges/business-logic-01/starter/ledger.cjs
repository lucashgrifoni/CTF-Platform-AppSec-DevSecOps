// Wallet ledger for the lab shop. Amounts are integer cents.
exports.createLedger = function createLedger(store) {
  return {
    async open(account, cents) {
      await store.write(account, cents);
    },
    async balance(account) {
      return store.read(account);
    },
    async withdraw(account, cents) {
      const current = await store.read(account);
      if (current === undefined || current < cents) return false;
      await store.write(account, current - cents);
      return true;
    },
  };
};
