// Vault withdrawals. `settle()` books the movement with the core banking system and takes a
// moment (it returns a promise). Several withdrawal requests can arrive at the same time.

exports.createVault = function createVault({ balance, settle }) {
  const vault = {
    balance,
    paidOut: 0,
    async withdraw(amount) {
      if (!(amount > 0) || amount > vault.balance) return { ok: false, error: "insufficient funds" };
      // Check and reserve in the same step, before anything else can run.
      vault.balance -= amount;
      try {
        await settle(amount);
      } catch (error) {
        vault.balance += amount; // give the reservation back if booking fails
        return { ok: false, error: "settlement failed" };
      }
      vault.paidOut += amount;
      return { ok: true };
    },
  };
  return vault;
};
