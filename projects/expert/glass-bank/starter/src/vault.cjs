// Vault withdrawals. `settle()` books the movement with the core banking system and takes a
// moment (it returns a promise). Several withdrawal requests can arrive at the same time.

exports.createVault = function createVault({ balance, settle }) {
  const vault = {
    balance,
    paidOut: 0,
    async withdraw(amount) {
      const available = vault.balance;
      if (!(amount > 0) || amount > available) return { ok: false, error: "insufficient funds" };
      await settle(amount);
      vault.balance = available - amount;
      vault.paidOut += amount;
      return { ok: true };
    },
  };
  return vault;
};
